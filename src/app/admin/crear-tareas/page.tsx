"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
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
    Timestamp,
} from "firebase/firestore";
import { ClipboardList, Plus, Pencil, Trash2, X, Calendar, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminCrearTareasPage() {
    const { userData } = useAuth();
    const [tasks, setTasks] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<any>(null);
    const [saving, setSaving] = useState(false);
    const [filterCourse, setFilterCourse] = useState("");

    const [form, setForm] = useState({
        titulo: "",
        descripcion: "",
        courseId: "",
        fechaLimite: "",
    });

    const load = async () => {
        let coursesQuery = collection(db, "courses") as any;
        if (userData?.rol === "profesor") {
            coursesQuery = query(collection(db, "courses"), where("profesorId", "==", userData.uid));
        }

        const [taskSnap, courseSnap] = await Promise.all([
            getDocs(collection(db, "tasks")),
            getDocs(coursesQuery),
        ]);

        const loadedCourses = courseSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
        const courseIds = loadedCourses.map(c => c.id);

        let loadedTasks = taskSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));

        if (userData?.rol === "profesor") {
            loadedTasks = loadedTasks.filter(t => courseIds.includes(t.courseId));
        }

        setTasks(loadedTasks);
        setCourses(loadedCourses);
        setLoading(false);
    };

    useEffect(() => {
        if (userData) load();
    }, [userData]);

    const openCreate = () => {
        setEditing(null);
        setForm({ titulo: "", descripcion: "", courseId: courses[0]?.id || "", fechaLimite: "" });
        setShowForm(true);
    };

    const openEdit = (task: any) => {
        setEditing(task);
        setForm({
            titulo: task.titulo,
            descripcion: task.descripcion || "",
            courseId: task.courseId,
            fechaLimite: task.fechaLimite
                ? new Date(task.fechaLimite.seconds * 1000).toISOString().split("T")[0]
                : "",
        });
        setShowForm(true);
    };

    const save = async () => {
        if (!form.titulo.trim() || !form.courseId) return;
        setSaving(true);

        const data: any = {
            titulo: form.titulo,
            descripcion: form.descripcion,
            courseId: form.courseId,
            creadoPor: userData?.uid,
        };

        if (form.fechaLimite) {
            data.fechaLimite = Timestamp.fromDate(new Date(form.fechaLimite + "T23:59:59"));
        }

        if (editing) {
            await updateDoc(doc(db, "tasks", editing.id), data);
        } else {
            await addDoc(collection(db, "tasks"), { ...data, createdAt: serverTimestamp() });

            // Send notification to enrolled students
            const enrollSnap = await getDocs(
                query(collection(db, "enrollments"), where("courseId", "==", form.courseId), where("estado", "==", "aprobado"))
            );
            const courseName = courses.find((c) => c.id === form.courseId)?.titulo || "Curso";
            for (const enrollment of enrollSnap.docs) {
                await addDoc(collection(db, "notifications"), {
                    userId: (enrollment.data() as any).userId,
                    titulo: `Nueva tarea: ${form.titulo}`,
                    mensaje: `Se asignó una nueva tarea en ${courseName}${form.fechaLimite ? `. Fecha límite: ${form.fechaLimite}` : ""}`,
                    leido: false,
                    tipo: "task",
                    timestamp: serverTimestamp(),
                });
            }
        }

        setSaving(false);
        setShowForm(false);
        load();
    };

    const deleteTask = async (id: string) => {
        if (!confirm("¿Eliminar esta tarea?")) return;
        await deleteDoc(doc(db, "tasks", id));
        load();
    };

    const getCourseName = (courseId: string) => courses.find((c) => c.id === courseId)?.titulo || "—";

    const filtered = filterCourse
        ? tasks.filter((t) => t.courseId === filterCourse)
        : tasks;

    return (
        <div style={{ maxWidth: "900px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
                <div>
                    <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                        Crear Tareas 📋
                    </h1>
                    <p style={{ color: "var(--text-secondary)" }}>Asigna tareas a los cursos y notifica a los estudiantes.</p>
                </div>
                <button className="btn-primary" onClick={openCreate}>
                    <Plus size={16} /> Nueva Tarea
                </button>
            </div>

            {/* Course filter */}
            {courses.length > 1 && (
                <div style={{ marginBottom: "1rem" }}>
                    <select
                        className="input-field"
                        value={filterCourse}
                        onChange={(e) => setFilterCourse(e.target.value)}
                        style={{ maxWidth: "300px" }}
                    >
                        <option value="">Todos los cursos</option>
                        {courses.map((c) => (
                            <option key={c.id} value={c.id}>{c.titulo}</option>
                        ))}
                    </select>
                </div>
            )}

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", paddingTop: "3rem" }}><div className="spinner" /></div>
            ) : filtered.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                    <ClipboardList size={40} style={{ margin: "0 auto 1rem" }} />
                    <p>No hay tareas aún. ¡Crea la primera!</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                    {filtered.map((task) => (
                        <div key={task.id} className="card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.25rem" }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "0.125rem" }}>{task.titulo}</div>
                                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                                    <span style={{ fontSize: "0.75rem", color: "#a78bfa", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                        <BookOpen size={12} /> {getCourseName(task.courseId)}
                                    </span>
                                    {task.fechaLimite && (
                                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                            <Calendar size={12} /> {formatDate(new Date(task.fechaLimite.seconds * 1000))}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                                <button className="btn-secondary" style={{ padding: "0.4rem 0.75rem" }} onClick={() => openEdit(task)}>
                                    <Pencil size={14} />
                                </button>
                                <button className="btn-danger" style={{ padding: "0.4rem 0.75rem" }} onClick={() => deleteTask(task.id)}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showForm && (
                <div
                    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}
                    onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
                >
                    <div className="glass" style={{ width: "100%", maxWidth: "500px", padding: "2rem", animation: "fadeIn 0.3s ease" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                            <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                                {editing ? "Editar Tarea" : "Nueva Tarea"}
                            </h3>
                            <button onClick={() => setShowForm(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Curso *</label>
                                <select className="input-field" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                                    <option value="">Seleccionar curso</option>
                                    {courses.map((c) => (
                                        <option key={c.id} value={c.id}>{c.titulo}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Título *</label>
                                <input className="input-field" placeholder="Ej: Entrega del Proyecto Final" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Descripción</label>
                                <textarea className="input-field" rows={3} placeholder="Instrucciones de la tarea..." value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} style={{ resize: "vertical" }} />
                            </div>
                            <div>
                                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>Fecha límite</label>
                                <input className="input-field" type="date" value={form.fechaLimite} onChange={(e) => setForm({ ...form, fechaLimite: e.target.value })} />
                            </div>
                        </div>

                        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                            <button className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={save} disabled={saving || !form.titulo.trim() || !form.courseId}>
                                {saving ? "Guardando..." : editing ? "💾 Guardar" : "✅ Crear y Notificar"}
                            </button>
                            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
