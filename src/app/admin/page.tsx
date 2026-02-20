"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Users, BookOpen, ClipboardList, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function AdminHomePage() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCourses: 0,
        pendingEnrollments: 0,
        pendingSubmissions: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const [studentsSnap, coursesSnap, pendingEnrollSnap, pendingSubmSnap] =
                await Promise.all([
                    getDocs(query(collection(db, "users"), where("rol", "==", "estudiante"))),
                    getDocs(collection(db, "courses")),
                    getDocs(query(collection(db, "enrollments"), where("estado", "==", "pendiente"))),
                    getDocs(query(collection(db, "submissions"), where("estado", "==", "entregado"))),
                ]);

            setStats({
                totalStudents: studentsSnap.size,
                totalCourses: coursesSnap.size,
                pendingEnrollments: pendingEnrollSnap.size,
                pendingSubmissions: pendingSubmSnap.size,
            });
            setLoading(false);
        };
        load();
    }, []);

    const cards = [
        { label: "Estudiantes registrados", value: stats.totalStudents, icon: <Users size={22} />, color: "#6366f1", href: "/admin/estudiantes" },
        { label: "Cursos activos", value: stats.totalCourses, icon: <BookOpen size={22} />, color: "#8b5cf6", href: "/admin/cursos" },
        { label: "Inscripciones pendientes", value: stats.pendingEnrollments, icon: <TrendingUp size={22} />, color: "#f59e0b", href: "/admin/estudiantes", alert: true },
        { label: "Tareas por calificar", value: stats.pendingSubmissions, icon: <ClipboardList size={22} />, color: "#10b981", href: "/admin/tareas", alert: true },
    ];

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;
    }

    return (
        <div style={{ maxWidth: "960px" }}>
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Panel de Administración 🛡️</h1>
                <p style={{ color: "var(--text-secondary)" }}>Gestiona tu plataforma educativa desde aquí.</p>
            </div>

            <div className="grid grid-cols-2 gap-4" style={{ marginBottom: "2.5rem" }}>
                {cards.map((card) => (
                    <Link key={card.label} href={card.href} style={{ textDecoration: "none" }}>
                        <div className="card" style={{ cursor: "pointer" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
                                <div style={{ padding: "0.75rem", borderRadius: "12px", background: `${card.color}22`, color: card.color }}>
                                    {card.icon}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{card.label}</div>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        <span style={{ fontSize: "2rem", fontWeight: 800 }}>{card.value}</span>
                                        {card.alert && card.value > 0 && (
                                            <span style={{ background: "rgba(245,158,11,0.2)", color: "#f59e0b", fontSize: "0.7rem", padding: "0.2rem 0.5rem", borderRadius: "999px", fontWeight: 600 }}>
                                                Acción requerida
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="card">
                <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>Acciones rápidas</h2>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Link href="/admin/cursos" className="btn-primary">
                        <BookOpen size={16} />
                        Nuevo Curso
                    </Link>
                    <Link href="/admin/estudiantes" className="btn-secondary">
                        <Users size={16} />
                        Ver Inscripciones
                    </Link>
                    <Link href="/admin/tareas" className="btn-secondary">
                        <ClipboardList size={16} />
                        Calificar Entregas
                    </Link>
                </div>
            </div>
        </div>
    );
}
