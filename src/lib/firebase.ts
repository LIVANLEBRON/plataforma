import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD7kZx-9ucDPhwIdhoZVTewONJdX7obJZY",
  authDomain: "plataforma-78ef1.firebaseapp.com",
  projectId: "plataforma-78ef1",
  storageBucket: "plataforma-78ef1.firebasestorage.app",
  messagingSenderId: "1008877039498",
  appId: "1:1008877039498:web:b7ff92ce1218b1c0f1a123",
  databaseURL: "https://plataforma-78ef1-default-rtdb.firebaseio.com",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Solicitar permisos de Google Drive al autenticar
googleProvider.addScope("https://www.googleapis.com/auth/drive.file");
googleProvider.addScope("https://www.googleapis.com/auth/drive.readonly");

export default app;
