"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    query,
    where,
    doc,
    addDoc,
    serverTimestamp,
} from "firebase/firestore";
import { BookOpen, ChevronRight, Clock, Video } from "lucide-react";
import Link from "next/link";

export default function MisCursosPage() {
    const { userData } = useAuth();
    const [courses, setCourses] = useState<any[]>([]);
    const [available, setAvailable] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [requesting, setRequesting] = useState<string | null>(null);
    const [done, setDone] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (!userData) return;
        const load = async () => {
            // My enrolled courses
            const enrollSnap = await getDocs(
                query(collection(db, "enrollments"), where("userId", "==", userData.uid), where("estado", "==", "aprobado"))
            );
            const enrolledIds = new Set(enrollSnap.docs.map((d) => (d.data() as any).courseId));

            // All pending requests
            const pendingSnap = await getDocs(
                query(collection(db, "enrollments"), where("userId", "==", userData.uid), where("estado", "==", "pendiente"))
            );
            const pendingIds = new Set(pendingSnap.docs.map((d) => (d.data() as any).courseId));

            // All active courses
            const courseSnap = await getDocs(query(collection(db, "courses"), where("activo", "==", true)));
            const allCourses = courseSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as any[];

            setCourses(allCourses.filter((c) => enrolledIds.has(c.id)));
            setAvailable(allCourses.filter((c) => !enrolledIds.has(c.id)));
            setDone(pendingIds as Set<string>);
            setLoading(false);
        };
        load();
    }, [userData]);

    const requestEnrollment = async (courseId: string) => {
        if (!userData) return;
        setRequesting(courseId);
        await addDoc(collection(db, "enrollments"), {
            userId: userData.uid,
            courseId,
            estado: "pendiente",
            createdAt: serverTimestamp(),
        });
        setDone((prev) => new Set([...prev, courseId]));
        setRequesting(null);
    };

    if (loading) {
        return <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}><div className="spinner" /></div>;
    }

    return (
        <div style={{ maxWidth: "900px" }}>
            <div style={{ marginBottom: "2rem" }}>
                <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.25rem" }}>Mis Cursos 📚</h1>
                <p style={{ color: "var(--text-secondary)" }}>Accede a tus cursos activos o solicita inscripción a nuevos.</p>
            </div>

            {/* My active courses */}
            {courses.length > 0 && (
                <div style={{ marginBottom: "2.5rem" }}>
                    <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", color: "var(--text-secondary)" }}>
                        ✅ Cursos Activos ({courses.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {courses.map((course) => (
                            <div key={course.id} className="card" style={{ display: "flex", flexDirection: "column" }}>
                                <div
                                    style={{
                                        height: "120px", borderRadius: "10px", marginBottom: "1rem",
                                        background: course.imagenURL ? `url(${course.imagenURL}) center/cover` : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                    }}
                                >
                                    {!course.imagenURL && <BookOpen size={32} color="rgba(255,255,255,0.6)" />}
                                </div>
                                <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.375rem" }}>{course.titulo}</h3>
                                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", flex: 1, marginBottom: "1rem" }}>
                                    {course.descripcion?.slice(0, 80)}...
                                </p>
                                <div style={{ display: "flex", gap: "0.5rem" }}>
                                    <Link href={`/dashboard/cursos/${course.id}`} className="btn-primary" style={{ flex: 1, justifyContent: "center", fontSize: "0.85rem" }}>
                                        Entrar al Curso
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Available courses */}
            <div>
                <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", color: "var(--text-secondary)" }}>
                    🌐 Cursos Disponibles ({available.length})
                </h2>

                {available.length === 0 ? (
                    <div className="card" style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                        Ya estás inscrito en todos los cursos disponibles. 🎉
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {available.map((course) => {
                            const isPending = done.has(course.id);
                            return (
                                <div key={course.id} className="card" style={{ display: "flex", flexDirection: "column" }}>
                                    <div
                                        style={{
                                            height: "120px", borderRadius: "10px", marginBottom: "1rem",
                                            background: course.imagenURL ? `url(${course.imagenURL}) center/cover` : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            position: "relative",
                                        }}
                                    >
                                        {!course.imagenURL && <BookOpen size={32} color="rgba(255,255,255,0.6)" />}
                                        {course.precio > 0 && (
                                            <div style={{ position: "absolute", top: "10px", right: "10px", background: "rgba(0,0,0,0.6)", color: "#10b981", fontWeight: 700, fontSize: "0.8rem", padding: "0.25rem 0.625rem", borderRadius: "999px" }}>
                                                RD${course.precio?.toLocaleString()}
                                            </div>
                                        )}
                                    </div>
                                    <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.375rem" }}>{course.titulo}</h3>
                                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", flex: 1, marginBottom: "1rem" }}>
                                        {course.descripcion?.slice(0, 80)}{course.descripcion?.length > 80 ? "..." : ""}
                                    </p>
                                    {isPending ? (
                                        <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "8px", padding: "0.625rem", textAlign: "center", fontSize: "0.8rem", color: "#f59e0b", fontWeight: 600 }}>
                                            ⏳ Solicitud enviada — esperando aprobación
                                        </div>
                                    ) : (
                                        <button className="btn-secondary" style={{ justifyContent: "center" }} disabled={requesting === course.id} onClick={() => requestEnrollment(course.id)}>
                                            {requesting === course.id ? "Enviando..." : "Solicitar Inscripción"}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
