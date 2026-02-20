"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Video,
  Star,
  ChevronRight,
  GraduationCap,
  Zap,
  Shield,
} from "lucide-react";

export default function HomePage() {
  const { user, userData, loading } = useAuth();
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
    <div className="min-h-screen hero-gradient">
      {/* Navbar */}
      <nav className="glass home-nav fixed top-0 left-0 right-0 z-50 mx-4 mt-4 rounded-2xl">
        <div className="nav-inner max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                borderRadius: "10px",
                padding: "6px",
              }}
            >
              <GraduationCap size={22} color="white" />
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: "1.2rem",
                background: "linear-gradient(135deg, #6366f1, #a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              EduPlat
            </span>
          </div>
          <div className="nav-btns flex items-center gap-3">
            <Link href="/cursos" className="btn-secondary" style={{ padding: "0.5rem 1rem" }}>
              Ver Cursos
            </Link>
            <Link href="/login" className="btn-primary" style={{ padding: "0.5rem 1rem" }}>
              Entrar <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section
        className="home-hero max-w-6xl mx-auto px-6 pt-40 pb-24 text-center"
        style={{ animation: "fadeIn 0.6s ease" }}
      >
        {/* Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            background: "rgba(99,102,241,0.15)",
            border: "1px solid rgba(99,102,241,0.3)",
            borderRadius: "999px",
            padding: "0.375rem 1rem",
            fontSize: "0.8rem",
            color: "#a78bfa",
            fontWeight: 600,
            marginBottom: "2rem",
          }}
        >
          <Zap size={13} />
          Plataforma de Cursos
        </div>

        <h1
          style={{
            fontSize: "clamp(2rem, 6vw, 4.5rem)",
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: "1.5rem",
          }}
        >
          Aprende. Crece.{" "}
          <span className="gradient-text">Transforma tu futuro.</span>
        </h1>

        <p
          className="hero-desc"
          style={{
            color: "var(--text-secondary)",
            fontSize: "1.25rem",
            maxWidth: "600px",
            margin: "0 auto 2.5rem",
            lineHeight: 1.7,
          }}
        >
          Accede a cursos en vivo, entrega tareas, recibe calificaciones y
          conecta con tu instructor en tiempo real.
        </p>

        <div className="hero-btns flex items-center justify-center gap-4 flex-wrap">
          <Link href="/cursos" className="btn-primary" style={{ fontSize: "1rem", padding: "0.875rem 2rem" }}>
            Ver Cursos Disponibles <ChevronRight size={18} />
          </Link>
          <Link href="/login" className="btn-secondary" style={{ fontSize: "1rem", padding: "0.875rem 2rem" }}>
            Iniciar Sesión
          </Link>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto"
          style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "2rem" }}
        >
          {[
            { num: "100%", label: "Clases en vivo" },
            { num: "24/7", label: "Acceso al material" },
            { num: "∞", label: "Sin límites" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: 800,
                  background: "linear-gradient(135deg, #6366f1, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {stat.num}
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "0.25rem" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2
          className="text-center"
          style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "3rem" }}
        >
          Todo lo que necesitas para aprender
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: <Video size={28} />,
              title: "Clases en Vivo",
              desc: "Participa en clases en tiempo real con pantalla compartida y chat.",
              color: "#6366f1",
            },
            {
              icon: <BookOpen size={28} />,
              title: "Tareas Online",
              desc: "Entrega tus tareas directamente desde Google Drive con un clic.",
              color: "#8b5cf6",
            },
            {
              icon: <Star size={28} />,
              title: "Calificaciones",
              desc: "Recibe notas y comentarios de tu instructor al instante.",
              color: "#a78bfa",
            },
            {
              icon: <Shield size={28} />,
              title: "Acceso Seguro",
              desc: "Inicio de sesión con Google. Solo estudiantes aprobados acceden.",
              color: "#38bdf8",
            },
          ].map((f) => (
            <div key={f.title} className="card text-center" style={{ padding: "2rem 1.5rem" }}>
              <div
                style={{
                  display: "inline-flex",
                  padding: "1rem",
                  borderRadius: "14px",
                  background: `${f.color}22`,
                  color: f.color,
                  marginBottom: "1rem",
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                {f.title}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div
          className="glass text-center"
          style={{
            padding: "4rem 2rem",
            background:
              "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))",
            borderColor: "rgba(99,102,241,0.25)",
          }}
        >
          <h2 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem" }}>
            ¿Listo para comenzar?
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
            Únete a nuestra plataforma y accede a los mejores cursos.
          </p>
          <Link href="/cursos" className="btn-primary" style={{ fontSize: "1rem", padding: "0.875rem 2rem" }}>
            Ver Cursos <ChevronRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border-subtle)",
          padding: "2rem",
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: "0.875rem",
        }}
      >
        © 2026 EduPlat — Todos los derechos reservados.
      </footer>
    </div>
  );
}
