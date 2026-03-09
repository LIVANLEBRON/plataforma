"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { UserCog, ShieldCheck, User as UserIcon, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function AdminUsuariosPage() {
    const { userData, loading: authLoading } = useAuth();
    const router = useRouter();
    const [usuarios, setUsuarios] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);

    const loadUsers = async () => {
        const snap = await getDocs(collection(db, "users"));
        setUsuarios(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
    };

    useEffect(() => {
        if (!authLoading && userData) {
            if (userData.rol !== "admin") {
                router.push("/admin");
            } else {
                loadUsers();
            }
        }
    }, [authLoading, userData, router]);

    if (authLoading || (userData && userData.rol !== "admin")) {
        return null; // O un spinner
    }

    const changeRole = async (userId: string, newRole: string) => {
        // Prevenir auto-quitado de bloque de administrador
        if (userData?.uid === userId && newRole !== "admin") {
            alert("⚠️ No puedes quitarte tus propios permisos de administrador desde aquí.");
            return;
        }

        if (!confirm(`¿Estás seguro de cambiar el rol a ${newRole}?`)) return;

        setUpdating(userId);
        try {
            await updateDoc(doc(db, "users", userId), {
                rol: newRole
            });
            await loadUsers();
        } catch (error) {
            console.error("Error al actualizar rol:", error);
            alert("Hubo un error al actualizar el rol.");
        }
        setUpdating(null);
    };

    const getRoleBadge = (rol: string) => {
        switch (rol) {
            case "admin":
                return <span className="badge-approved" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}><ShieldCheck size={12} /> Admin</span>;
            case "profesor":
                return <span className="badge-pending" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", background: "rgba(139, 92, 246, 0.15)", color: "#8b5cf6", borderColor: "rgba(139, 92, 246, 0.3)" }}><UserIcon size={12} /> Profesor</span>;
            case "estudiante":
            default:
                return <span style={{ padding: "0.25rem 0.75rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 600, background: "rgba(255, 255, 255, 0.05)", border: "1px solid var(--border-subtle)", color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}><GraduationCap size={12} /> Estudiante</span>;
        }
    };

    return (
        <div style={{ maxWidth: "1000px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
                <div>
                    <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                        Gestión de Usuarios y Roles 👥
                    </h1>
                    <p style={{ color: "var(--text-secondary)" }}>
                        Administra todos los usuarios registrados y asigna permisos de profesor o administrador.
                    </p>
                </div>
            </div>

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", paddingTop: "3rem" }}>
                    <div className="spinner" />
                </div>
            ) : usuarios.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "4rem", color: "var(--text-muted)" }}>
                    <UserCog size={48} style={{ margin: "0 auto 1rem" }} />
                    <p>No se encontraron usuarios en la plataforma.</p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                            <thead>
                                <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-subtle)", textAlign: "left" }}>
                                    <th style={{ padding: "1rem 1.25rem", fontWeight: 600, color: "var(--text-secondary)" }}>Usuario</th>
                                    <th style={{ padding: "1rem 1.25rem", fontWeight: 600, color: "var(--text-secondary)" }}>Correo</th>
                                    <th style={{ padding: "1rem 1.25rem", fontWeight: 600, color: "var(--text-secondary)" }}>Rol Actual</th>
                                    <th style={{ padding: "1rem 1.25rem", fontWeight: 600, color: "var(--text-secondary)", textAlign: "right" }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map((u) => (
                                    <tr key={u.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                                        <td style={{ padding: "1rem 1.25rem" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                                {u.photoURL ? (
                                                    <img src={u.photoURL} alt="" style={{ width: "32px", height: "32px", borderRadius: "50%" }} />
                                                ) : (
                                                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold", fontSize: "0.8rem" }}>
                                                        {u.nombre?.charAt(0) || u.email?.charAt(0) || "?"}
                                                    </div>
                                                )}
                                                <span style={{ fontWeight: 600 }}>{u.nombre || "Usuario"}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: "1rem 1.25rem", color: "var(--text-secondary)" }}>
                                            {u.email}
                                        </td>
                                        <td style={{ padding: "1rem 1.25rem" }}>
                                            {updating === u.id ? <div className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px" }} /> : getRoleBadge(u.rol)}
                                        </td>
                                        <td style={{ padding: "1rem 1.25rem", textAlign: "right", verticalAlign: "middle" }}>
                                            <select
                                                className="input-field"
                                                value={u.rol || "estudiante"}
                                                onChange={(e) => changeRole(u.id, e.target.value)}
                                                disabled={updating === u.id || (u.rol === "admin" && u.id === userData?.uid)}
                                                style={{ width: "auto", display: "inline-block", padding: "0.4rem 2.5rem 0.4rem 0.75rem", fontSize: "0.85rem", margin: 0, height: "auto" }}
                                            >
                                                <option value="estudiante">Hacer Estudiante</option>
                                                <option value="profesor">Hacer Profesor</option>
                                                <option value="admin">Hacer Administrador</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
