"use client";

import { useEffect, useState, useCallback } from "react";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    query,
    where,
    doc,
    updateDoc,
    addDoc,
    serverTimestamp,
    orderBy,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import {
    ClipboardList,
    ExternalLink,
    Star,
    CheckCircle,
    Filter,
    Search,
} from "lucide-react";
import { formatDate, getGradeColor } from "@/lib/utils";

export default function AdminTareasPage() {
    const { userData } = useAuth();
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"entregado" | "calificado">("entregado");
    const [selected, setSelected] = useState<any>(null);
    const [nota, setNota] = useState("");
    const [comentario, setComentario] = useState("");
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        if (!userData) return;
        setLoading(true);

        let allowedCourseIds: string[] = [];
        if (userData.rol === "profesor") {
            const coursesSnap = await getDocs(query(collection(db, "courses"), where("profesorId", "==", userData.uid)));
            allowedCourseIds = coursesSnap.docs.map(d => d.id);
        }

        const q = query(collection(db, "submissions"), where("estado", "==", filter));
        const snap = await getDocs(q);

        const allTasksSnap = await getDocs(collection(db, "tasks"));
        const allTasks = allTasksSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));

        const rawData = await Promise.all(
            snap.docs.map(async (d) => {
                const sub = { id: d.id, ...d.data() } as any;
                const task = allTasks.find(t => t.id === sub.taskId);

                if (userData.rol === "profesor") {
                    if (!task || !allowedCourseIds.includes(task.courseId)) return null;
                }

                const userSnap = await getDocs(query(collection(db, "users"), where("uid", "==", sub.userId)));
                const user = userSnap.docs[0]?.data();
                return { ...sub, user, task };
            })
        );

        setSubmissions(rawData.filter(Boolean));
        setLoading(false);
    }, [filter, userData]);

    useEffect(() => { load(); }, [load]);

    const gradeSubmission = async () => {
        if (!selected || !nota) return;
        setSaving(true);
        await updateDoc(doc(db, "submissions", selected.id), {
            nota: Number(nota),
            comentario,
            estado: "calificado",
        });
        // Notify student
        await addDoc(collection(db, "notifications"), {
            userId: selected.userId,
            titulo: `Tarea calificada: ${selected.task?.titulo || "Tarea"}`,
            mensaje: `Tu nota: ${nota}/100. ${comentario ? `Comentario: ${comentario}` : ""}`,
            leido: false,
            tipo: "grade",
            timestamp: serverTimestamp(),
        });
        setSaving(false);
        setSelected(null);
        setNota("");
        setComentario("");
        load();
    };

    return (
        <div style={{ maxWidth: "960px" }}>
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                    Entregas de Tareas 📋
                </h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Revisa y califica las tareas entregadas por los estudiantes.
                </p>
            </div>

            {/* Filter */}
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
                {(["entregado", "calificado"] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: "0.5rem 1rem",
                            borderRadius: "8px",
                            border: "1px solid",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            transition: "all 0.2s",
                            background: filter === f
                                ? f === "entregado" ? "rgba(245,158,11,0.2)" : "rgba(16,185,129,0.2)"
                                : "transparent",
                            color: filter === f
                                ? f === "entregado" ? "#f59e0b" : "#10b981"
                                : "var(--text-muted)",
                            borderColor: filter === f
                                ? f === "entregado" ? "rgba(245,158,11,0.4)" : "rgba(16,185,129,0.4)"
                                : "var(--border-subtle)",
                        }}
                    >
                        {f === "entregado" ? "⏳ Por Calificar" : "✅ Calificadas"}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", paddingTop: "3rem" }}>
                    <div className="spinner" />
                </div>
            ) : submissions.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <ClipboardList size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No hay entregas {filter === "entregado" ? "por calificar" : "calificadas"} aún.</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {submissions.map((sub) => (
                        <div key={sub.id} className="card" style={{ padding: "1.25rem 1.5rem" }}>
                            <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                                {sub.user?.photoURL ? (
                                    <img src={sub.user.photoURL} alt="" style={{ width: "40px", height: "40px", borderRadius: "50%", flexShrink: 0 }} />
                                ) : (
                                    <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, flexShrink: 0 }}>
                                        {sub.user?.nombre?.[0] || "?"}
                                    </div>
                                )}

                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.125rem" }}>
                                        {sub.user?.nombre}
                                    </div>
                                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                                        📁 Tarea: <strong>{sub.task?.titulo}</strong>
                                    </div>

                                    {/* Drive file link */}
                                    <a
                                        href={sub.driveFileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-secondary"
                                        style={{ padding: "0.375rem 0.875rem", fontSize: "0.8rem", display: "inline-flex", marginBottom: "0.75rem" }}
                                    >
                                        <ExternalLink size={14} />
                                        Abrir en Google Drive: {sub.driveFileName}
                                    </a>

                                    {sub.estado === "calificado" ? (
                                        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                                            <span className="badge-approved"><CheckCircle size={12} style={{ display: "inline" }} /> Calificado</span>
                                            <span className={`${getGradeColor(sub.nota)} font-bold`} style={{ fontWeight: 700 }}>
                                                Nota: {sub.nota}/100
                                            </span>
                                            {sub.comentario && (
                                                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                                    "{sub.comentario}"
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <button
                                            className="btn-primary"
                                            style={{ padding: "0.375rem 0.875rem", fontSize: "0.8rem" }}
                                            onClick={() => { setSelected(sub); setNota(""); setComentario(""); }}
                                        >
                                            <Star size={14} /> Calificar
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Grading modal */}
            {selected && (
                <div
                    style={{
                        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
                        alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem",
                    }}
                    onClick={(e) => e.target === e.currentTarget && setSelected(null)}
                >
                    <div className="glass" style={{ width: "100%", maxWidth: "480px", padding: "2rem", animation: "fadeIn 0.3s ease" }}>
                        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                            Calificar Tarea
                        </h3>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                            {selected.user?.nombre} — {selected.task?.titulo}
                        </p>

                        <a
                            href={selected.driveFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary"
                            style={{ display: "flex", marginBottom: "1.5rem", justifyContent: "center" }}
                        >
                            <ExternalLink size={15} /> Ver entrega en Drive
                        </a>

                        <div style={{ marginBottom: "1rem" }}>
                            <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>
                                Nota (0 - 100) *
                            </label>
                            <input
                                className="input-field"
                                type="number"
                                min="0"
                                max="100"
                                placeholder="Ej: 85"
                                value={nota}
                                onChange={(e) => setNota(e.target.value)}
                            />
                        </div>

                        <div style={{ marginBottom: "1.5rem" }}>
                            <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>
                                Comentario (opcional)
                            </label>
                            <textarea
                                className="input-field"
                                rows={3}
                                placeholder="Retroalimentación para el estudiante..."
                                value={comentario}
                                onChange={(e) => setComentario(e.target.value)}
                                style={{ resize: "vertical" }}
                            />
                        </div>

                        <div style={{ display: "flex", gap: "0.75rem" }}>
                            <button className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={gradeSubmission} disabled={saving || !nota}>
                                {saving ? "Guardando..." : "✅ Guardar Calificación"}
                            </button>
                            <button className="btn-secondary" onClick={() => setSelected(null)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
