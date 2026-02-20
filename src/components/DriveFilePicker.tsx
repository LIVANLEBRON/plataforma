"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

declare global {
    interface Window {
        gapi: any;
        google: any;
        pickerInited: boolean;
        gapiInited: boolean;
    }
}

interface DriveFile {
    name: string;
    url: string;
    id: string;
}

interface Props {
    onFileSelected: (file: DriveFile) => void;
    label?: string;
}

export default function DriveFilePicker({ onFileSelected, label = "Subir desde Google Drive" }: Props) {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);
    const [gapiLoaded, setGapiLoaded] = useState(false);
    const [pickerLoaded, setPickerLoaded] = useState(false);
    const pickerApiKey = process.env.NEXT_PUBLIC_GOOGLE_PICKER_API_KEY;
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    useEffect(() => {
        // Load Google API script
        const script1 = document.createElement("script");
        script1.src = "https://apis.google.com/js/api.js";
        script1.onload = () => {
            window.gapi.load("picker", () => setPickerLoaded(true));
            setGapiLoaded(true);
        };
        document.body.appendChild(script1);
        return () => { document.body.removeChild(script1); };
    }, []);

    const openPicker = () => {
        if (!accessToken) {
            alert("Por favor inicia sesión con Google primero para acceder a tu Drive.");
            return;
        }
        if (!pickerLoaded) {
            alert("El Picker de Google aún está cargando. Intenta en un momento.");
            return;
        }
        setLoading(true);

        const picker = new window.google.picker.PickerBuilder()
            .addView(window.google.picker.ViewId.DOCS)
            .addView(new window.google.picker.DocsUploadView())
            .setOAuthToken(accessToken)
            .setDeveloperKey(pickerApiKey!)
            .setCallback((data: any) => {
                setLoading(false);
                if (data.action === window.google.picker.Action.PICKED) {
                    const file = data.docs[0];
                    onFileSelected({
                        id: file.id,
                        name: file.name,
                        url: `https://drive.google.com/file/d/${file.id}/view`,
                    });
                }
            })
            .build();
        picker.setVisible(true);
    };

    return (
        <button
            type="button"
            onClick={openPicker}
            disabled={loading}
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.625rem",
                background: "white",
                color: "#1a1a2e",
                fontWeight: 600,
                fontSize: "0.875rem",
                padding: "0.625rem 1.25rem",
                borderRadius: "10px",
                border: "none",
                cursor: loading ? "wait" : "pointer",
                transition: "all 0.2s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                opacity: loading ? 0.7 : 1,
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
        >
            {/* Google Drive icon */}
            <svg width="18" height="18" viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg">
                <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da" />
                <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47" />
                <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335" />
                <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d" />
                <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc" />
                <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 27h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00" />
            </svg>
            {loading ? "Abriendo Drive..." : label}
        </button>
    );
}
