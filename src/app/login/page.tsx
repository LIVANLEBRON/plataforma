"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { GraduationCap, Shield, ArrowLeft } from "lucide-react";

export default function LoginPage() {
    const { user, userData, loading, signInWithGoogle } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user && userData) {
            if (userData.rol === "admin") router.push("/admin");
            else router.push("/dashboard");
        }
    }, [user, userData, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen hero-gradient flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div
            className="min-h-screen hero-gradient flex flex-col items-center justify-center px-4 relative"
            style={{ animation: "fadeIn 0.5s ease" }}
        >
            {/* Back Button */}
            <Link
                href="/"
                style={{
                    position: "absolute",
                    top: "2rem",
                    left: "2rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "var(--text-secondary)",
                    textDecoration: "none",
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    transition: "color 0.2s ease",
                    zIndex: 10,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >
                <ArrowLeft size={18} />
                Volver al inicio
            </Link>

            {/* Background blobs */}
            <div
                style={{
                    position: "fixed",
                    top: "-200px",
                    left: "-200px",
                    width: "600px",
                    height: "600px",
                    background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />
            <div
                style={{
                    position: "fixed",
                    bottom: "-200px",
                    right: "-200px",
                    width: "600px",
                    height: "600px",
                    background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />

            <div
                className="glass"
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    padding: "3rem 2.5rem",
                    textAlign: "center",
                    animation: "fadeIn 0.5s ease",
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        display: "inline-flex",
                        padding: "1rem",
                        borderRadius: "18px",
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        marginBottom: "1.5rem",
                        boxShadow: "0 8px 32px rgba(99,102,241,0.35)",
                    }}
                >
                    <GraduationCap size={36} color="white" />
                </div>

                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                    Bienvenido a{" "}
                    <span className="gradient-text">EduPlat</span>
                </h1>
                <p style={{ color: "var(--text-secondary)", marginBottom: "2.5rem", lineHeight: 1.6 }}>
                    Inicia sesión con tu cuenta de Google para acceder a tus cursos.
                </p>

                {/* Google Sign In Button */}
                <button
                    onClick={signInWithGoogle}
                    style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.875rem",
                        background: "white",
                        color: "#1a1a2e",
                        fontWeight: 600,
                        fontSize: "0.95rem",
                        padding: "0.875rem 1.5rem",
                        borderRadius: "12px",
                        border: "none",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.2)";
                    }}
                >
                    {/* Google icon SVG */}
                    <svg width="20" height="20" viewBox="0 0 48 48">
                        <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9L37.4 9.3C34 6.2 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-9 20-20 0-1.3-.1-2.7-.4-4z" />
                        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.7 1.1 7.8 2.9l5.7-5.6C34 7.2 29.2 5 24 5 16.2 5 9.4 8.9 6.3 14.7z" />
                        <path fill="#4CAF50" d="M24 43c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 34.6 26.8 36 24 36c-5.3 0-9.5-3.4-11.2-8.1l-6.5 5C9.4 39.2 16.2 43 24 43z" />
                        <path fill="#1976D2" d="M43.6 20H24v8h11.3C33.6 32.6 31 35 27.8 36.8l6.2 5.2C38.6 38.6 44 32 44 24c0-1.3-.1-2.7-.4-4z" />
                    </svg>
                    Continuar con Google
                </button>

                {/* Security note */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        marginTop: "1.5rem",
                        color: "var(--text-muted)",
                        fontSize: "0.8rem",
                    }}
                >
                    <Shield size={13} />
                    Acceso seguro. Solo usuarios aprobados pueden ver los cursos.
                </div>

                {/* How it works */}
                <div
                    style={{
                        marginTop: "2rem",
                        paddingTop: "2rem",
                        borderTop: "1px solid var(--border-subtle)",
                    }}
                >
                    <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "0.75rem" }}>
                        ¿Primera vez? Así funciona:
                    </p>
                    <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {[
                            "1. Inicia sesión con tu cuenta Google",
                            "2. Elige el curso que te interesa",
                            "3. Escríbenos y realiza tu pago",
                            "4. Te aprobamos y accedes al curso",
                        ].map((step) => (
                            <div
                                key={step}
                                style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}
                            >
                                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--accent-primary)", flexShrink: 0 }} />
                                {step}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
