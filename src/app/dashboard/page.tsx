"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    query,
    where,
    getDocs,
    orderBy,
    limit,
} from "firebase/firestore";
import { BookOpen, ClipboardList, Bell, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function DashboardPage() {
    const { userData } = useAuth();
    const [enrolledCount, setEnrolledCount] = useState(0);
    const [pendingTasks, setPendingTasks] = useState<any[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userData) return;
        const load = async () => {
            // Inscripciones aprobadas
            const enrollQ = query(
                collection(db, "enrollments"),
                where("userId", "==", userData.uid),
                where("estado", "==", "aprobado")
            );
            const enrollSnap = await getDocs(enrollQ);
            setEnrolledCount(enrollSnap.size);

            // Notificaciones recientes (últimas 5)
            const notifQ = query(
                collection(db, "notifications"),
                where("userId", "==", userData.uid),
                orderBy("timestamp", "desc"),
                limit(5)
            );
            const notifSnap = await getDocs(notifQ);
            setNotifications(notifSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

            setLoading(false);
        };
        load();
    }, [userData]);

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div style={{ maxWidth: "900px" }}>
            {/* Header */}
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                    ¡Hola, {userData?.nombre?.split(" ")[0]}! 👋
                </h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Bienvenido de vuelta a tu plataforma de aprendizaje.
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4" style={{ marginBottom: "2rem" }}>
                {[
                    {
                        label: "Cursos Activos",
                        value: enrolledCount,
                        icon: <BookOpen size={20} />,
                        color: "#6366f1",
                        href: "/dashboard/cursos",
                    },
                    {
                        label: "Tareas Pendientes",
                        value: pendingTasks.length,
                        icon: <ClipboardList size={20} />,
                        color: "#f59e0b",
                        href: "/dashboard/tareas",
                    },
                    {
                        label: "Notificaciones",
                        value: notifications.filter((n: any) => !n.leido).length,
                        icon: <Bell size={20} />,
                        color: "#10b981",
                        href: "/dashboard/notificaciones",
                    },
                ].map((stat) => (
                    <Link key={stat.label} href={stat.href} style={{ textDecoration: "none" }}>
                        <div className="card" style={{ cursor: "pointer" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                                <div style={{ padding: "0.5rem", borderRadius: "10px", background: `${stat.color}22`, color: stat.color }}>
                                    {stat.icon}
                                </div>
                                <ChevronRight size={16} style={{ color: "var(--text-muted)" }} />
                            </div>
                            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)" }}>
                                {stat.value}
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                                {stat.label}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>Acciones Rápidas</h2>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Link href="/cursos" className="btn-secondary">
                        <BookOpen size={16} />
                        Ver cursos disponibles
                    </Link>
                    <Link href="/dashboard/tareas" className="btn-secondary">
                        <ClipboardList size={16} />
                        Ver mis tareas
                    </Link>
                    <Link href="/dashboard/notificaciones" className="btn-secondary">
                        <Bell size={16} />
                        Notificaciones
                    </Link>
                </div>
            </div>

            {/* Recent notifications */}
            <div className="card">
                <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>
                    Actividad Reciente
                </h2>
                {notifications.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                        <Bell size={32} style={{ margin: "0 auto 0.75rem" }} />
                        <p style={{ fontSize: "0.875rem" }}>No hay notificaciones aún.</p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {notifications.map((notif: any) => (
                            <div
                                key={notif.id}
                                style={{
                                    display: "flex",
                                    gap: "0.875rem",
                                    padding: "0.875rem",
                                    background: notif.leido ? "transparent" : "rgba(99,102,241,0.07)",
                                    borderRadius: "10px",
                                    border: "1px solid var(--border-subtle)",
                                }}
                            >
                                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: notif.leido ? "var(--text-muted)" : "var(--accent-primary)", marginTop: "0.35rem", flexShrink: 0 }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.125rem" }}>
                                        {notif.titulo}
                                    </div>
                                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                        {notif.mensaje}
                                    </div>
                                </div>
                                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", flexShrink: 0, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                    <Clock size={11} />
                                    {notif.timestamp?.toDate ? formatDate(notif.timestamp.toDate()) : ""}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
