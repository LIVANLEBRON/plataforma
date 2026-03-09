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
    LogOut,
    Users,
    UserCog,
    Settings,
    ShieldCheck,
    Menu,
    X,
} from "lucide-react";

const adminLinks = [
    { href: "/admin", label: "Panel Admin", icon: LayoutDashboard },
    { href: "/admin/cursos", label: "Gestionar Cursos", icon: BookOpen },
    { href: "/admin/crear-tareas", label: "Crear Tareas", icon: ClipboardList },
    { href: "/admin/estudiantes", label: "Inscripciones", icon: Users },
    { href: "/admin/tareas", label: "Calificar Entregas", icon: Settings },
    { href: "/admin/usuarios", label: "Usuarios y Roles", icon: UserCog },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, userData, loading, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user) router.push("/login");
            else if (userData && userData.rol === "estudiante") router.push("/dashboard");
        }
    }, [user, userData, loading, router]);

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

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Mobile hamburger */}
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Overlay */}
            <div className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />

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
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", padding: "0 0.5rem", marginBottom: "2rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "10px", padding: "6px" }}>
                        <GraduationCap size={20} color="white" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: "1.1rem", background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                        EduPlat
                    </span>
                </div>

                <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "0.5rem 0.875rem", marginBottom: "1.5rem", fontSize: "0.75rem", color: "#f87171", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <ShieldCheck size={13} />
                    {userData.rol === "admin" ? "Administrador" : "Profesor"}
                </div>

                <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    {adminLinks
                        .filter((link) => userData.rol === "admin" || link.href !== "/admin/usuarios")
                        .map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} className={`nav-link ${pathname === href ? "active" : ""}`}>
                                <Icon size={18} />
                                {label}
                            </Link>
                        ))}
                </nav>

                <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0 0.5rem", marginBottom: "0.75rem" }}>
                        {userData.photoURL ? (
                            <img src={userData.photoURL} alt="" style={{ width: "34px", height: "34px", borderRadius: "50%" }} />
                        ) : (
                            <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, color: "white" }}>
                                {getInitials(userData.nombre)}
                            </div>
                        )}
                        <div style={{ overflow: "hidden" }}>
                            <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{userData.nombre}</div>
                            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{userData.email}</div>
                        </div>
                    </div>
                    <button onClick={logout} className="nav-link" style={{ color: "#ef4444" }}>
                        <LogOut size={16} />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            <main className="dashboard-main" style={{ flex: 1, overflow: "auto", padding: "2rem", animation: "fadeIn 0.3s ease" }}>
                {children}
            </main>
        </div>
    );
}
