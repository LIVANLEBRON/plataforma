"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    query,
    where,
    orderBy,
    updateDoc,
    doc,
} from "firebase/firestore";
import { Bell, CheckCheck, BookOpen, Star, Users } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

const tipoIcon: Record<string, any> = {
    enrollment: <Users size={16} style={{ color: "#6366f1" }} />,
    grade: <Star size={16} style={{ color: "#f59e0b" }} />,
    task: <BookOpen size={16} style={{ color: "#10b981" }} />,
};

export default function NotificacionesPage() {
    const { userData } = useAuth();
    const [notifs, setNotifs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        if (!userData) return;
        const q = query(
            collection(db, "notifications"),
            where("userId", "==", userData.uid),
            orderBy("timestamp", "desc")
        );
        const snap = await getDocs(q);
        setNotifs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
    };

    useEffect(() => { load(); }, [userData]);

    const markAllRead = async () => {
        const unread = notifs.filter((n) => !n.leido);
        await Promise.all(unread.map((n) => updateDoc(doc(db, "notifications", n.id), { leido: true })));
        setNotifs((prev) => prev.map((n) => ({ ...n, leido: true })));
    };

    const unreadCount = notifs.filter((n) => !n.leido).length;

    if (loading) {
        return <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}><div className="spinner" /></div>;
    }

    return (
        <div style={{ maxWidth: "700px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
                <div>
                    <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                        Notificaciones 🔔
                    </h1>
                    <p style={{ color: "var(--text-secondary)" }}>
                        {unreadCount > 0 ? `${unreadCount} sin leer` : "Todo al día"}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button className="btn-secondary" onClick={markAllRead} style={{ fontSize: "0.85rem" }}>
                        <CheckCheck size={15} /> Marcar todo como leído
                    </button>
                )}
            </div>

            {notifs.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <Bell size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No tienes notificaciones aún.</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                    {notifs.map((notif, i) => (
                        <div
                            key={notif.id}
                            className="card"
                            style={{
                                padding: "1rem 1.25rem",
                                background: notif.leido ? "var(--bg-card)" : "rgba(99,102,241,0.08)",
                                borderColor: notif.leido ? "var(--border-subtle)" : "rgba(99,102,241,0.25)",
                                animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                            }}
                        >
                            <div style={{ display: "flex", gap: "0.875rem", alignItems: "flex-start" }}>
                                <div style={{ marginTop: "0.125rem", flexShrink: 0 }}>
                                    {tipoIcon[notif.tipo] || <Bell size={16} style={{ color: "var(--text-muted)" }} />}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                                        <span style={{ fontSize: "0.9rem", fontWeight: notif.leido ? 500 : 700 }}>
                                            {notif.titulo}
                                        </span>
                                        {!notif.leido && (
                                            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--accent-primary)", flexShrink: 0, marginTop: "0.35rem" }} />
                                        )}
                                    </div>
                                    <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.125rem", lineHeight: 1.5 }}>
                                        {notif.mensaje}
                                    </p>
                                    {notif.timestamp?.toDate && (
                                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.375rem", display: "block" }}>
                                            {formatDateTime(notif.timestamp.toDate())}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
