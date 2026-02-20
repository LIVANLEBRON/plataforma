"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getInitials } from "@/lib/utils";
import {
    GraduationCap,
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    Bell,
    LogOut,
    Users,
    Settings,
    Menu,
    X,
} from "lucide-react";

const studentLinks = [
    { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
    { href: "/dashboard/cursos", label: "Mis Cursos", icon: BookOpen },
    { href: "/dashboard/tareas", label: "Mis Tareas", icon: ClipboardList },
    { href: "/dashboard/notificaciones", label: "Notificaciones", icon: Bell },
];

const adminLinks = [
    { href: "/admin", label: "Panel Admin", icon: LayoutDashboard },
    { href: "/admin/cursos", label: "Gestionar Cursos", icon: BookOpen },
    { href: "/admin/crear-tareas", label: "Crear Tareas", icon: ClipboardList },
    { href: "/admin/estudiantes", label: "Inscripciones", icon: Users },
    { href: "/admin/tareas", label: "Calificar Entregas", icon: Settings },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, userData, loading, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        setSidebarOpen(false);
    }, [pathname]);

    if (loading || !userData) {
        return (
            <div className="min-h-screen hero-gradient flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    const isAdmin = userData.rol === "admin" || userData.rol === "profesor";
    const links = isAdmin ? adminLinks : studentLinks;

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Mobile hamburger button */}
            <button
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Menu"
            >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar overlay (mobile) */}
            <div
                className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar */}
            <aside
                className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}
                style={{
                    width: "260px",
                    flexShrink: 0,
                    background: "var(--bg-secondary)",
                    borderRight: "1px solid var(--border-subtle)",
                    display: "flex",
                    flexDirection: "column",
                    padding: "1.5rem 1rem",
                    position: "sticky",
                    top: 0,
                    height: "100vh",
                    overflowY: "auto",
                }}
            >
                {/* Logo */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", padding: "0 0.5rem", marginBottom: "2rem" }}>
                    <div
                        style={{
                            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                            borderRadius: "10px",
                            padding: "6px",
                            flexShrink: 0,
                        }}
                    >
                        <GraduationCap size={20} color="white" />
                    </div>
                    <span
                        style={{
                            fontWeight: 700,
                            fontSize: "1.1rem",
                            background: "linear-gradient(135deg, #6366f1, #a78bfa)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        EduPlat
                    </span>
                </div>

                {/* Role badge */}
                <div
                    style={{
                        background: "rgba(99,102,241,0.1)",
                        border: "1px solid rgba(99,102,241,0.2)",
                        borderRadius: "8px",
                        padding: "0.5rem 0.875rem",
                        marginBottom: "1.5rem",
                        fontSize: "0.75rem",
                        color: "#a78bfa",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                    }}
                >
                    {userData.rol === "admin" ? "🛡️ Administrador" : userData.rol === "profesor" ? "📚 Profesor" : "🎓 Estudiante"}
                </div>

                {/* Navigation */}
                <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    {links.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`nav-link ${pathname === href ? "active" : ""}`}
                        >
                            <Icon size={18} />
                            {label}
                        </Link>
                    ))}
                </nav>

                {/* User info + logout */}
                <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1rem", marginTop: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0 0.5rem", marginBottom: "0.75rem" }}>
                        {userData.photoURL ? (
                            <img
                                src={userData.photoURL}
                                alt={userData.nombre || ""}
                                style={{ width: "34px", height: "34px", borderRadius: "50%", objectFit: "cover" }}
                            />
                        ) : (
                            <div
                                style={{
                                    width: "34px",
                                    height: "34px",
                                    borderRadius: "50%",
                                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    color: "white",
                                    flexShrink: 0,
                                }}
                            >
                                {getInitials(userData.nombre)}
                            </div>
                        )}
                        <div style={{ overflow: "hidden" }}>
                            <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {userData.nombre}
                            </div>
                            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {userData.email}
                            </div>
                        </div>
                    </div>
                    <button onClick={logout} className="nav-link" style={{ color: "#ef4444" }}>
                        <LogOut size={16} />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="dashboard-main" style={{ flex: 1, overflow: "auto", padding: "2rem", animation: "fadeIn 0.3s ease" }}>
                {children}
            </main>
        </div>
    );
}
