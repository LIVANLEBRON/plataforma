"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    addDoc,
    serverTimestamp,
    limit,
} from "firebase/firestore";
import { Send, MessageSquare } from "lucide-react";
import { getInitials, formatDateTime } from "@/lib/utils";

interface Props {
    courseId: string;
}

export default function ChatBox({ courseId }: Props) {
    const { userData } = useAuth();
    const [messages, setMessages] = useState<any[]>([]);
    const [newMsg, setNewMsg] = useState("");
    const [sending, setSending] = useState(false);
    const messagesEnd = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const q = query(
            collection(db, "messages"),
            where("courseId", "==", courseId),
            orderBy("timestamp", "asc"),
            limit(100)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
            setTimeout(() => {
                messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        });

        return () => unsubscribe();
    }, [courseId]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMsg.trim() || !userData || sending) return;

        setSending(true);
        await addDoc(collection(db, "messages"), {
            courseId,
            userId: userData.uid,
            userName: userData.nombre,
            userPhoto: userData.photoURL,
            contenido: newMsg.trim(),
            timestamp: serverTimestamp(),
        });
        setNewMsg("");
        setSending(false);
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                height: "500px",
                background: "var(--bg-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "16px",
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: "0.875rem 1rem",
                    background: "var(--bg-secondary)",
                    borderBottom: "1px solid var(--border-subtle)",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                }}
            >
                <MessageSquare size={16} style={{ color: "var(--accent-primary)" }} />
                Chat del Curso
                <span
                    style={{
                        marginLeft: "auto",
                        fontSize: "0.7rem",
                        color: "var(--text-muted)",
                        background: "rgba(99,102,241,0.15)",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "999px",
                    }}
                >
                    {messages.length} mensajes
                </span>
            </div>

            {/* Messages area */}
            <div
                style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                }}
            >
                {messages.length === 0 ? (
                    <div
                        style={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--text-muted)",
                            gap: "0.5rem",
                        }}
                    >
                        <MessageSquare size={32} />
                        <p style={{ fontSize: "0.85rem" }}>No hay mensajes aún. ¡Sé el primero!</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.userId === userData?.uid;
                        return (
                            <div
                                key={msg.id}
                                style={{
                                    display: "flex",
                                    gap: "0.625rem",
                                    alignItems: "flex-start",
                                    flexDirection: isMe ? "row-reverse" : "row",
                                    animation: "fadeIn 0.2s ease",
                                }}
                            >
                                {/* Avatar */}
                                {msg.userPhoto ? (
                                    <img
                                        src={msg.userPhoto}
                                        alt=""
                                        style={{
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            flexShrink: 0,
                                        }}
                                    />
                                ) : (
                                    <div
                                        style={{
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontSize: "0.65rem",
                                            fontWeight: 700,
                                            color: "white",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {getInitials(msg.userName)}
                                    </div>
                                )}

                                {/* Bubble */}
                                <div
                                    style={{
                                        maxWidth: "70%",
                                        background: isMe
                                            ? "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.12))"
                                            : "rgba(255,255,255,0.05)",
                                        border: `1px solid ${isMe ? "rgba(99,102,241,0.3)" : "var(--border-subtle)"}`,
                                        borderRadius: isMe
                                            ? "14px 14px 4px 14px"
                                            : "14px 14px 14px 4px",
                                        padding: "0.625rem 0.875rem",
                                    }}
                                >
                                    {!isMe && (
                                        <div
                                            style={{
                                                fontSize: "0.7rem",
                                                fontWeight: 600,
                                                color: "#a78bfa",
                                                marginBottom: "0.25rem",
                                            }}
                                        >
                                            {msg.userName}
                                        </div>
                                    )}
                                    <p
                                        style={{
                                            fontSize: "0.85rem",
                                            color: "var(--text-primary)",
                                            lineHeight: 1.5,
                                            wordBreak: "break-word",
                                        }}
                                    >
                                        {msg.contenido}
                                    </p>
                                    <div
                                        style={{
                                            fontSize: "0.65rem",
                                            color: "var(--text-muted)",
                                            marginTop: "0.25rem",
                                            textAlign: isMe ? "right" : "left",
                                        }}
                                    >
                                        {msg.timestamp?.toDate
                                            ? formatDateTime(msg.timestamp.toDate())
                                            : "Ahora"}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEnd} />
            </div>

            {/* Input */}
            <form
                onSubmit={sendMessage}
                style={{
                    display: "flex",
                    gap: "0.5rem",
                    padding: "0.875rem 1rem",
                    borderTop: "1px solid var(--border-subtle)",
                    background: "var(--bg-secondary)",
                }}
            >
                <input
                    className="input-field"
                    placeholder="Escribe un mensaje..."
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    style={{ flex: 1 }}
                />
                <button
                    type="submit"
                    disabled={!newMsg.trim() || sending}
                    className="btn-primary"
                    style={{
                        padding: "0.625rem 1rem",
                        opacity: !newMsg.trim() || sending ? 0.5 : 1,
                    }}
                >
                    <Send size={16} />
                </button>
            </form>
        </div>
    );
}
