"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    query,
    where,
    addDoc,
    serverTimestamp,
} from "firebase/firestore";
import DriveFilePicker from "@/components/DriveFilePicker";
import { ClipboardList, Clock, CheckCircle, Upload, ExternalLink } from "lucide-react";
import { formatDate, getGradeColor } from "@/lib/utils";

export default function MisTareasPage() {
    const { userData } = useAuth();
    const [tasks, setTasks] = useState<any[]>([]);
    const [submissions, setSubmissions] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (!userData) return;
        const load = async () => {
            // Get my enrolled courses
            const enrollSnap = await getDocs(
                query(collection(db, "enrollments"), where("userId", "==", userData.uid), where("estado", "==", "aprobado"))
            );
            const courseIds = enrollSnap.docs.map((d) => (d.data() as any).courseId);
            if (courseIds.length === 0) { setLoading(false); return; }

            // Get tasks for those courses
            const allTasks: any[] = [];
            for (const courseId of courseIds) {
                const taskSnap = await getDocs(query(collection(db, "tasks"), where("courseId", "==", courseId)));
                taskSnap.docs.forEach((d) => allTasks.push({ id: d.id, ...d.data() }));
            }
            setTasks(allTasks);

            // Get my submissions
            const subSnap = await getDocs(
                query(collection(db, "submissions"), where("userId", "==", userData.uid))
            );
            const subMap: Record<string, any> = {};
            subSnap.docs.forEach((d) => { subMap[(d.data() as any).taskId] = { id: d.id, ...d.data() }; });
            setSubmissions(subMap);
            setLoading(false);
        };
        load();
    }, [userData]);

    const handleFileSelected = async (taskId: string, file: { name: string; url: string; id: string }) => {
        if (!userData) return;
        setSubmitting(taskId);
        await addDoc(collection(db, "submissions"), {
            taskId,
            userId: userData.uid,
            driveFileId: file.id,
            driveFileName: file.name,
            driveFileUrl: file.url,
            estado: "entregado",
            nota: null,
            comentario: null,
            timestamp: serverTimestamp(),
        });
        setSubmissions((prev) => ({
            ...prev,
            [taskId]: { driveFileName: file.name, driveFileUrl: file.url, estado: "entregado" },
        }));
        setSubmitting(null);
        setSuccess(taskId);
        setTimeout(() => setSuccess(null), 3000);
    };

    if (loading) {
        return <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}><div className="spinner" /></div>;
    }

    return (
        <div style={{ maxWidth: "800px" }}>
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                    Mis Tareas 📂
                </h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Entrega tus tareas directamente desde Google Drive.
                </p>
            </div>

            {tasks.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <ClipboardList size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No tienes tareas asignadas aún.</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {tasks.map((task) => {
                        const sub = submissions[task.id];
                        const isSubmitted = !!sub;
                        const isGraded = sub?.estado === "calificado";
                        const isOverdue = task.fechaLimite && new Date(task.fechaLimite.seconds * 1000) < new Date();

                        return (
                            <div key={task.id} className="card" style={{ animation: "fadeIn 0.4s ease" }}>
                                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: "0.875rem" }}>
                                    <div>
                                        <h3 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.25rem" }}>
                                            {task.titulo}
                                        </h3>
                                        {task.descripcion && (
                                            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                                                {task.descripcion}
                                            </p>
                                        )}
                                    </div>
                                    {isGraded ? (
                                        <span className="badge-approved" style={{ flexShrink: 0 }}>Calificada</span>
                                    ) : isSubmitted ? (
                                        <span className="badge-pending" style={{ flexShrink: 0 }}>Entregada</span>
                                    ) : isOverdue ? (
                                        <span className="badge-rejected" style={{ flexShrink: 0 }}>Vencida</span>
                                    ) : (
                                        <span style={{ background: "rgba(99,102,241,0.15)", color: "#a78bfa", border: "1px solid rgba(99,102,241,0.3)", padding: "0.25rem 0.75rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 600, flexShrink: 0 }}>
                                            Pendiente
                                        </span>
                                    )}
                                </div>

                                {task.fechaLimite && (
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.8rem", color: isOverdue && !isSubmitted ? "#ef4444" : "var(--text-muted)", marginBottom: "1rem" }}>
                                        <Clock size={13} />
                                        Fecha límite: {formatDate(new Date(task.fechaLimite.seconds * 1000))}
                                    </div>
                                )}

                                {/* If graded: show grade */}
                                {isGraded && (
                                    <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "10px", padding: "1rem", marginBottom: "0.75rem" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
                                            <CheckCircle size={16} style={{ color: "#10b981" }} />
                                            <span style={{ fontWeight: 700, color: "#10b981" }}>Calificada</span>
                                            <span className={getGradeColor(sub.nota)} style={{ fontWeight: 800, fontSize: "1.1rem" }}>
                                                {sub.nota}/100
                                            </span>
                                        </div>
                                        {sub.comentario && (
                                            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                                💬 "{sub.comentario}"
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* If submitted but not graded */}
                                {isSubmitted && !isGraded && (
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem", padding: "0.75rem", background: "rgba(245,158,11,0.08)", borderRadius: "8px", border: "1px solid rgba(245,158,11,0.2)" }}>
                                        <CheckCircle size={15} style={{ color: "#f59e0b" }} />
                                        <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                            Entregaste: <strong>{sub.driveFileName}</strong>
                                        </span>
                                        <a href={sub.driveFileUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: "auto", color: "#a78bfa", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                            <ExternalLink size={13} /> Ver
                                        </a>
                                    </div>
                                )}

                                {/* Upload button if not submitted */}
                                {!isSubmitted && (
                                    <div>
                                        {success === task.id ? (
                                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#10b981", fontSize: "0.875rem" }}>
                                                <CheckCircle size={16} /> ¡Tarea entregada exitosamente!
                                            </div>
                                        ) : (
                                            <DriveFilePicker
                                                label={submitting === task.id ? "Subiendo..." : "Subir desde Google Drive"}
                                                onFileSelected={(file) => handleFileSelected(task.id, file)}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
