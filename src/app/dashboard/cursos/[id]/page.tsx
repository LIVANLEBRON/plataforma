"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    query,
    where,
    doc,
    getDoc,
} from "firebase/firestore";
import JitsiRoom from "@/components/JitsiRoom";
import ChatBox from "@/components/ChatBox";
import { BookOpen, Video, MessageSquare, ClipboardList, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function CursoDetallePage() {
    const { id } = useParams();
    const { userData } = useAuth();
    const [course, setCourse] = useState<any>(null);
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showJitsi, setShowJitsi] = useState(false);
    const [activeTab, setActiveTab] = useState<"info" | "chat" | "clase">("info");

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            const courseDoc = await getDoc(doc(db, "courses", id as string));
            if (courseDoc.exists()) setCourse({ id: courseDoc.id, ...courseDoc.data() });

            const taskSnap = await getDocs(
                query(collection(db, "tasks"), where("courseId", "==", id))
            );
            setTasks(taskSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoading(false);
        };
        load();
    }, [id]);

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
                <div className="spinner" />
            </div>
        );
    }

    if (!course) {
        return (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
                <p style={{ color: "var(--text-muted)" }}>Curso no encontrado.</p>
                <Link href="/dashboard/cursos" className="btn-primary" style={{ marginTop: "1rem", display: "inline-flex" }}>
                    Volver a Mis Cursos
                </Link>
            </div>
        );
    }

    const tabs = [
        { key: "info", icon: <BookOpen size={15} />, label: "Información" },
        { key: "chat", icon: <MessageSquare size={15} />, label: "Chat" },
        { key: "clase", icon: <Video size={15} />, label: "Clase en Vivo" },
    ];

    return (
        <div style={{ maxWidth: "900px" }}>
            {/* Header */}
            <div style={{ marginBottom: "1.5rem" }}>
                <Link
                    href="/dashboard/cursos"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem", textDecoration: "none" }}
                >
                    <ChevronLeft size={16} /> Volver a Mis Cursos
                </Link>
                <div
                    style={{
                        height: "160px",
                        borderRadius: "16px",
                        marginBottom: "1rem",
                        background: course.imagenURL
                            ? `url(${course.imagenURL}) center/cover`
                            : "linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)",
                        display: "flex",
                        alignItems: "flex-end",
                        padding: "1.25rem",
                    }}
                >
                    <h1
                        style={{
                            fontSize: "1.5rem",
                            fontWeight: 800,
                            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                        }}
                    >
                        {course.titulo}
                    </h1>
                </div>
            </div>

            {/* Tabs */}
            <div
                style={{
                    display: "flex",
                    gap: "0.25rem",
                    marginBottom: "1.5rem",
                    background: "var(--bg-secondary)",
                    borderRadius: "12px",
                    padding: "0.25rem",
                    border: "1px solid var(--border-subtle)",
                }}
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as any)}
                        style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.375rem",
                            padding: "0.625rem",
                            borderRadius: "10px",
                            border: "none",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            background: activeTab === tab.key ? "var(--accent-primary)" : "transparent",
                            color: activeTab === tab.key ? "white" : "var(--text-secondary)",
                        }}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === "info" && (
                <div style={{ animation: "fadeIn 0.3s ease" }}>
                    <div className="card" style={{ marginBottom: "1rem" }}>
                        <h3 style={{ fontWeight: 700, marginBottom: "0.75rem" }}>📖 Descripción</h3>
                        <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.8 }}>
                            {course.descripcion || "Sin descripción."}
                        </p>
                        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                            {course.duracion && (
                                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                                    ⏱️ {course.duracion}
                                </span>
                            )}
                            <span style={{ fontSize: "0.8rem", color: "#10b981", fontWeight: 600 }}>
                                RD${course.precio?.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {/* Tasks summary */}
                    <div className="card">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                            <h3 style={{ fontWeight: 700 }}>📋 Tareas del curso ({tasks.length})</h3>
                            <Link href="/dashboard/tareas" style={{ fontSize: "0.8rem", color: "var(--accent-primary)" }}>
                                Ver todas →
                            </Link>
                        </div>
                        {tasks.length === 0 ? (
                            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                                No hay tareas asignadas aún.
                            </p>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                {tasks.slice(0, 5).map((task) => (
                                    <div
                                        key={task.id}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "0.75rem",
                                            padding: "0.625rem 0.875rem",
                                            borderRadius: "8px",
                                            background: "rgba(255,255,255,0.03)",
                                            border: "1px solid var(--border-subtle)",
                                        }}
                                    >
                                        <ClipboardList size={15} style={{ color: "var(--accent-primary)", flexShrink: 0 }} />
                                        <span style={{ fontSize: "0.85rem", flex: 1 }}>{task.titulo}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === "chat" && (
                <div style={{ animation: "fadeIn 0.3s ease" }}>
                    <ChatBox courseId={id as string} />
                </div>
            )}

            {activeTab === "clase" && (
                <div style={{ animation: "fadeIn 0.3s ease" }}>
                    {showJitsi ? (
                        <JitsiRoom
                            roomName={`curso-${id}`}
                            displayName={userData?.nombre || "Estudiante"}
                            onClose={() => setShowJitsi(false)}
                        />
                    ) : (
                        <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
                            <Video size={48} style={{ color: "var(--accent-primary)", margin: "0 auto 1rem" }} />
                            <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>Clase en Vivo</h3>
                            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem", maxWidth: "400px", margin: "0 auto 1.5rem" }}>
                                Conéctate a la videollamada del curso. Funciona directamente en el navegador, sin instalar nada.
                            </p>
                            <button className="btn-primary" onClick={() => setShowJitsi(true)} style={{ fontSize: "0.9rem", padding: "0.75rem 2rem" }}>
                                🎥 Entrar a la Clase
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
