"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";
import {
    User,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    GoogleAuthProvider,
    signOut,
    onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";

// Emails que siempre serán admin
const ADMIN_EMAILS = ["andreslivancon@gmail.com"];

interface UserData {
    uid: string;
    email: string | null;
    nombre: string | null;
    photoURL: string | null;
    rol: "admin" | "profesor" | "estudiante";
}

interface AuthContextType {
    user: User | null;
    userData: UserData | null;
    loading: boolean;
    accessToken: string | null;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userData: null,
    loading: true,
    accessToken: null,
    signInWithGoogle: async () => { },
    logout: async () => { },
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [accessToken, setAccessToken] = useState<string | null>(null);

    // Handle redirect result (for browsers that block popups)
    useEffect(() => {
        getRedirectResult(auth).then(async (result) => {
            if (result) {
                const credential = GoogleAuthProvider.credentialFromResult(result);
                if (credential?.accessToken) {
                    setAccessToken(credential.accessToken);
                    localStorage.setItem("gAccessToken", credential.accessToken);
                }
                const userRef = doc(db, "users", result.user.uid);
                const userSnap = await getDoc(userRef);
                if (!userSnap.exists()) {
                    const isAdmin = ADMIN_EMAILS.includes(result.user.email || "");
                    const newUser: UserData = {
                        uid: result.user.uid,
                        email: result.user.email,
                        nombre: result.user.displayName,
                        photoURL: result.user.photoURL,
                        rol: isAdmin ? "admin" : "estudiante",
                    };
                    await setDoc(userRef, newUser);
                    setUserData(newUser);
                } else {
                    const data = userSnap.data() as UserData;
                    // Auto-upgrade to admin if email is in ADMIN_EMAILS
                    if (ADMIN_EMAILS.includes(data.email || "") && data.rol !== "admin") {
                        await updateDoc(userRef, { rol: "admin" });
                        data.rol = "admin";
                    }
                    setUserData(data);
                }
            }
        }).catch(console.error);
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                const userRef = doc(db, "users", firebaseUser.uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    const data = userSnap.data() as UserData;
                    if (ADMIN_EMAILS.includes(data.email || "") && data.rol !== "admin") {
                        await updateDoc(userRef, { rol: "admin" });
                        data.rol = "admin";
                    }
                    setUserData(data);
                } else {
                    const isAdmin = ADMIN_EMAILS.includes(firebaseUser.email || "");
                    const newUser: UserData = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        nombre: firebaseUser.displayName,
                        photoURL: firebaseUser.photoURL,
                        rol: isAdmin ? "admin" : "estudiante",
                    };
                    await setDoc(userRef, newUser);
                    setUserData(newUser);
                }
                // Restore access token from localStorage
                const savedToken = localStorage.getItem("gAccessToken");
                if (savedToken) setAccessToken(savedToken);
            } else {
                setUser(null);
                setUserData(null);
                setAccessToken(null);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            // Try popup first, fall back to redirect
            try {
                const result = await signInWithPopup(auth, googleProvider);
                const credential = GoogleAuthProvider.credentialFromResult(result);
                if (credential?.accessToken) {
                    setAccessToken(credential.accessToken);
                    localStorage.setItem("gAccessToken", credential.accessToken);
                }

                const userRef = doc(db, "users", result.user.uid);
                const userSnap = await getDoc(userRef);

                if (!userSnap.exists()) {
                    const newUser: UserData = {
                        uid: result.user.uid,
                        email: result.user.email,
                        nombre: result.user.displayName,
                        photoURL: result.user.photoURL,
                        rol: "estudiante",
                    };
                    await setDoc(userRef, newUser);
                    setUserData(newUser);
                } else {
                    setUserData(userSnap.data() as UserData);
                }
            } catch (popupError: any) {
                // If popup blocked, use redirect
                if (popupError?.code === "auth/popup-blocked" || popupError?.code === "auth/cancelled-popup-request") {
                    await signInWithRedirect(auth, googleProvider);
                } else {
                    throw popupError;
                }
            }
        } catch (error) {
            console.error("Error al iniciar sesión:", error);
        }
    };

    const logout = async () => {
        await signOut(auth);
        localStorage.removeItem("gAccessToken");
    };

    return (
        <AuthContext.Provider
            value={{ user, userData, loading, accessToken, signInWithGoogle, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
