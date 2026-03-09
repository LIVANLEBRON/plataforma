"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    serverTimestamp,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, Plus, Pencil, Trash2, Eye, EyeOff, X } from "lucide-react";

interface Course {
    id: string;
    titulo: string;
    descripcion: string;
    precio: number;
    imagenURL: string;
    activo: boolean;
    duracion?: string;
    profesorId?: string;
}

export default function AdminCursosPage() {
    const { userData } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Course | null>(null);
    const [saving, setSaving] = useState(false);
    const [profesores, setProfesores] = useState<any[]>([]);

    const [form, setForm] = useState({
        titulo: "",
        descripcion: "",
        precio: "",
        imagenURL: "",
        duracion: "",
        activo: true,
        profesorId: "",
    });

    const loadData = async () => {
        // Load teachers if admin
        if (userData?.rol === "admin") {
            const profSnap = await getDocs(query(collection(db, "users"), where("rol", "==", "profesor")));
            setProfesores(profSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
        }

        let q = collection(db, "courses") as any;
        if (userData?.rol === "profesor") {
            q = query(collection(db, "courses"), where("profesorId", "==", userData.uid));
        }

        const snap = await getDocs(q);
        setCourses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Course)));
        setLoading(false);
    };

    useEffect(() => { loadData(); }, [userData]);

    const openCreate = () => {
        setEditing(null);
        setForm({ titulo: "", descripcion: "", precio: "", imagenURL: "", duracion: "", activo: true, profesorId: "" });
        setShowForm(true);
    };

    const openEdit = (course: Course) => {
        setEditing(course);
        setForm({
            titulo: course.titulo,
            descripcion: course.descripcion,
            precio: String(course.precio),
            imagenURL: course.imagenURL || "",
            duracion: course.duracion || "",
            activo: course.activo,
            profesorId: course.profesorId || "",
        });
        setShowForm(true);
    };

    const save = async () => {
        if (!form.titulo.trim()) return;
        setSaving(true);
        const data: any = {
            titulo: form.titulo,
            descripcion: form.descripcion,
            precio: Number(form.precio) || 0,
            imagenURL: form.imagenURL,
            duracion: form.duracion,
            activo: form.activo,
        };

        if (userData?.rol === "admin") {
            data.profesorId = form.profesorId;
        } else if (!editing && userData?.rol === "profesor") {
            // Un profesor creando un curso se lo autoasigna
            data.profesorId = userData.uid;
        }

        if (editing) {
            await updateDoc(doc(db, "courses", editing.id), data);
        } else {
            await addDoc(collection(db, "courses"), { ...data, createdAt: serverTimestamp(), creadoPor: userData?.uid });
        }
        setSaving(false);
        setShowForm(false);
        loadData();
    };

    const toggleActive = async (course: Course) => {
        await updateDoc(doc(db, "courses", course.id), { activo: !course.activo });
        loadData();
    };

    const deleteCourse = async (id: string) => {
        if (!confirm("¿Estás seguro de eliminar este curso?")) return;
        await deleteDoc(doc(db, "courses", id));
        loadData();
    };

    return (
        <div style={{ maxWidth: "960px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
                <div>
                    <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                        Gestionar Cursos 📚
                    </h1>
                    <p style={{ color: "var(--text-secondary)" }}>Crea y administra los cursos de la plataforma.</p>
                </div>
                <button className="btn-primary" onClick={openCreate}>
                    <Plus size={16} /> Nuevo Curso
                </button>
            </div>

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", paddingTop: "3rem" }}><div className="spinner" /></div>
            ) : courses.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <BookOpen size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No hay cursos aún. ¡Crea el primero!</p>
                    <button className="btn-primary" onClick={openCreate} style={{ marginTop: "1rem" }}>
                        <Plus size={16} /> Crear Curso
                    </button>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {courses.map((course) => (
                        <div key={course.id} className="card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem 1.5rem" }}>
                            {/* Image preview */}
                            <div style={{
                                width: "60px", height: "60px", borderRadius: "10px", flexShrink: 0,
                                background: course.imagenURL ? `url(${course.imagenURL}) center/cover` : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                {!course.imagenURL && <BookOpen size={22} color="rgba(255,255,255,0.7)" />}
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.125rem" }}>{course.titulo}</div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {course.descripcion?.slice(0, 80)}
                                </div>
                                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.375rem" }}>
                                    <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: 600 }}>
                                        RD${course.precio?.toLocaleString()}
                                    </span>
                                    {course.duracion && <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{course.duracion}</span>}
                                    {userData?.rol === "admin" && course.profesorId && (
                                        <span style={{ fontSize: "0.75rem", color: "#8b5cf6", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                            👨‍🏫 Asignado
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                                {course.activo
                                    ? <span className="badge-approved">✅ Activo</span>
                                    : <span className="badge-rejected">❌ Inactivo</span>
                                }
                                <button className="btn-secondary" style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }} onClick={() => openEdit(course)}>
                                    <Pencil size={14} />
                                </button>
                                <button className="btn-secondary" style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }} onClick={() => toggleActive(course)} title={course.activo ? "Desactivar" : "Activar"}>
                                    {course.activo ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button className="btn-danger" style={{ padding: "0.4rem 0.75rem" }} onClick={() => deleteCourse(course.id)}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create/Edit Modal */}
            {showForm && (
                <div
                    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}
                    onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
                >
                    <div className="glass" style={{ width: "100%", maxWidth: "520px", padding: "2rem", animation: "fadeIn 0.3s ease" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                            <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                                {editing ? "Editar Curso" : "Nuevo Curso"}
                            </h3>
                            <button onClick={() => setShowForm(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Título *</label>
                                <input className="input-field" placeholder="Ej: Introducción a la Programación" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Descripción</label>
                                <textarea className="input-field" rows={3} placeholder="Describe el contenido del curso..." value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} style={{ resize: "vertical" }} />
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                                <div>
                                    <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Precio (RD$)</label>
                                    <input className="input-field" type="number" placeholder="3500" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Duración</label>
                                    <input className="input-field" placeholder="Ej: 8 semanas" value={form.duracion} onChange={(e) => setForm({ ...form, duracion: e.target.value })} />
                                </div>
                            </div>
                            {userData?.rol === "admin" && (
                                <div>
                                    <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Asignar Profesor</label>
                                    <select className="input-field" value={form.profesorId} onChange={(e) => setForm({ ...form, profesorId: e.target.value })}>
                                        <option value="">Sin profesor asignado</option>
                                        {profesores.map(p => (
                                            <option key={p.id} value={p.id}>{p.nombre || p.email}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>URL de imagen de portada</label>
                                <input className="input-field" placeholder="https://..." value={form.imagenURL} onChange={(e) => setForm({ ...form, imagenURL: e.target.value })} />
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                <input type="checkbox" id="activo" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} style={{ width: "16px", height: "16px", cursor: "pointer" }} />
                                <label htmlFor="activo" style={{ fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>Curso activo (visible al público)</label>
                            </div>
                        </div>

                        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                            <button className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={save} disabled={saving || !form.titulo.trim()}>
                                {saving ? "Guardando..." : editing ? "💾 Guardar Cambios" : "✅ Crear Curso"}
                            </button>
                            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
