"use client";

import { useEffect, useState } from "react";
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
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Users, CheckCircle, XCircle, Search, Mail } from "lucide-react";

export default function AdminEstudiantesPage() {
    const { userData } = useAuth();
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"pendiente" | "aprobado" | "rechazado">("pendiente");
    const [search, setSearch] = useState("");

    const loadEnrollments = async () => {
        if (!userData) return;
        setLoading(true);
        const q = query(collection(db, "enrollments"), where("estado", "==", filter));
        const snap = await getDocs(q);

        const allCoursesSnap = await getDocs(collection(db, "courses"));
        const allCourses = allCoursesSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));

        let allowedCourseIds = allCourses.map(c => c.id);
        if (userData.rol === "profesor") {
            allowedCourseIds = allCourses.filter(c => c.profesorId === userData.uid).map(c => c.id);
        }

        const rawData = await Promise.all(
            snap.docs.map(async (d) => {
                const enrollment = { id: d.id, ...d.data() } as any;

                if (userData.rol === "profesor" && !allowedCourseIds.includes(enrollment.courseId)) {
                    return null;
                }

                const userSnap = await getDocs(query(collection(db, "users"), where("uid", "==", enrollment.userId)));
                const user = userSnap.docs[0]?.data();
                const course = allCourses.find((c) => c.id === enrollment.courseId);
                return { ...enrollment, user, course };
            })
        );

        setEnrollments(rawData.filter(Boolean));
        setLoading(false);
    };

    useEffect(() => {
        if (userData) loadEnrollments();
    }, [filter, userData]);

    const updateStatus = async (enrollmentId: string, userId: string, courseId: string, newStatus: string) => {
        await updateDoc(doc(db, "enrollments", enrollmentId), { estado: newStatus });

        // Notificar al estudiante
        if (newStatus === "aprobado") {
            await addDoc(collection(db, "notifications"), {
                userId,
                titulo: "¡Inscripción aprobada! 🎉",
                mensaje: "Tu inscripción fue aprobada. Ya puedes acceder al curso.",
                leido: false,
                tipo: "enrollment",
                timestamp: serverTimestamp(),
            });
        } else if (newStatus === "rechazado") {
            await addDoc(collection(db, "notifications"), {
                userId,
                titulo: "Inscripción no aprobada",
                mensaje: "Tu solicitud de inscripción no fue aprobada. Contáctanos para más información.",
                leido: false,
                tipo: "enrollment",
                timestamp: serverTimestamp(),
            });
        }
        loadEnrollments();
    };

    const filtered = enrollments.filter((e) =>
        e.user?.nombre?.toLowerCase().includes(search.toLowerCase()) ||
        e.user?.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: "960px" }}>
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Inscripciones 👥</h1>
                <p style={{ color: "var(--text-secondary)" }}>Aprueba o rechaza solicitudes de estudiantes.</p>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
                {(["pendiente", "aprobado", "rechazado"] as const).map((f) => (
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
                            transition: "all 0.2s ease",
                            background: filter === f
                                ? f === "pendiente" ? "rgba(245,158,11,0.2)"
                                    : f === "aprobado" ? "rgba(16,185,129,0.2)"
                                        : "rgba(239,68,68,0.2)"
                                : "transparent",
                            color: filter === f
                                ? f === "pendiente" ? "#f59e0b"
                                    : f === "aprobado" ? "#10b981"
                                        : "#ef4444"
                                : "var(--text-muted)",
                            borderColor: filter === f
                                ? f === "pendiente" ? "rgba(245,158,11,0.4)"
                                    : f === "aprobado" ? "rgba(16,185,129,0.4)"
                                        : "rgba(239,68,68,0.4)"
                                : "var(--border-subtle)",
                        }}
                    >
                        {f === "pendiente" ? "⏳ Pendientes" : f === "aprobado" ? "✅ Aprobados" : "❌ Rechazados"}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div style={{ position: "relative", maxWidth: "350px", marginBottom: "1.5rem" }}>
                <Search size={15} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="input-field" style={{ paddingLeft: "2.5rem" }} placeholder="Buscar estudiante..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", paddingTop: "3rem" }}><div className="spinner" /></div>
            ) : filtered.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <Users size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No hay inscripciones {filter}s.</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {filtered.map((e) => (
                        <div key={e.id} className="card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem 1.5rem" }}>
                            {/* Avatar */}
                            {e.user?.photoURL ? (
                                <img src={e.user.photoURL} alt="" style={{ width: "44px", height: "44px", borderRadius: "50%" }} />
                            ) : (
                                <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, flexShrink: 0 }}>
                                    {e.user?.nombre?.[0] || "?"}
                                </div>
                            )}

                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{e.user?.nombre || "Sin nombre"}</div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "0.375rem" }}>
                                    <Mail size={12} /> {e.user?.email}
                                </div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
                                    📚 {e.course?.titulo || "Curso desconocido"}
                                </div>
                            </div>

                            <div style={{ flexShrink: 0, display: "flex", gap: "0.5rem" }}>
                                {filter === "pendiente" && (
                                    <>
                                        <button className="btn-success" onClick={() => updateStatus(e.id, e.userId, e.courseId, "aprobado")}>
                                            <CheckCircle size={15} /> Aprobar
                                        </button>
                                        <button className="btn-danger" onClick={() => updateStatus(e.id, e.userId, e.courseId, "rechazado")}>
                                            <XCircle size={15} /> Rechazar
                                        </button>
                                    </>
                                )}
                                {filter === "aprobado" && <span className="badge-approved">✅ Aprobado</span>}
                                {filter === "rechazado" && <span className="badge-rejected">❌ Rechazado</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
