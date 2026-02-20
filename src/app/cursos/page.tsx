"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { BookOpen, Clock, DollarSign, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function CursosPublicosPage() {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const { user } = useAuth();

    useEffect(() => {
        const load = async () => {
            const q = query(collection(db, "courses"), where("activo", "==", true));
            const snap = await getDocs(q);
            setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoading(false);
        };
        load();
    }, []);

    const filtered = courses.filter((c) =>
        c.titulo?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen hero-gradient">
            {/* Navbar */}
            <nav className="glass fixed top-0 left-0 right-0 z-50 mx-4 mt-4 rounded-2xl">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
                        <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "10px", padding: "6px" }}>
                            <BookOpen size={18} color="white" />
                        </div>
                        <span style={{ fontWeight: 700, background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                            EduPlat
                        </span>
                    </Link>
                    <Link href={user ? "/dashboard" : "/login"} className="btn-primary" style={{ padding: "0.5rem 1rem" }}>
                        {user ? "Mi Panel" : "Iniciar Sesión"}
                    </Link>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-6" style={{ paddingTop: "8rem", paddingBottom: "4rem" }}>
                {/* Header */}
                <div style={{ marginBottom: "2.5rem", animation: "fadeIn 0.5s ease" }}>
                    <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                        Cursos <span className="gradient-text">Disponibles</span>
                    </h1>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
                        Elige el curso que quieres tomar y contáctanos para inscribirte.
                    </p>

                    {/* Buscador */}
                    <div style={{ position: "relative", maxWidth: "400px" }}>
                        <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                        <input
                            className="input-field"
                            style={{ paddingLeft: "2.75rem" }}
                            placeholder="Buscar cursos..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
                        <div className="spinner" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "4rem", color: "var(--text-muted)" }}>
                        <BookOpen size={48} style={{ margin: "0 auto 1rem" }} />
                        <p>No hay cursos disponibles aún. ¡Vuelve pronto!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((course, i) => (
                            <div
                                key={course.id}
                                className="card"
                                style={{ animation: `fadeIn 0.4s ease ${i * 0.07}s both`, display: "flex", flexDirection: "column" }}
                            >
                                {/* Course image */}
                                <div
                                    style={{
                                        height: "160px",
                                        borderRadius: "10px",
                                        background: course.imagenURL
                                            ? `url(${course.imagenURL}) center/cover`
                                            : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                        marginBottom: "1.25rem",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        overflow: "hidden",
                                    }}
                                >
                                    {!course.imagenURL && <BookOpen size={40} color="rgba(255,255,255,0.6)" />}
                                </div>

                                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                                    {course.titulo}
                                </h3>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "1rem", flex: 1 }}>
                                    {course.descripcion?.slice(0, 120)}{course.descripcion?.length > 120 ? "..." : ""}
                                </p>

                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: "#10b981", fontWeight: 700 }}>
                                        <DollarSign size={16} />
                                        {course.precio ? `RD$${course.precio.toLocaleString()}` : "Consultar precio"}
                                    </div>
                                    {course.duracion && (
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                                            <Clock size={14} />
                                            {course.duracion}
                                        </div>
                                    )}
                                </div>

                                <Link href={user ? "/dashboard" : "/login"} className="btn-primary" style={{ justifyContent: "center" }}>
                                    {user ? "Ver en mi panel" : "Quiero inscribirme"}
                                    <ChevronRight size={16} />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
