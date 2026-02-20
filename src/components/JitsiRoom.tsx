"use client";

import { useEffect, useRef, useState } from "react";
import { Video, VideoOff, Maximize2, Minimize2 } from "lucide-react";

interface Props {
    roomName: string;
    displayName: string;
    onClose?: () => void;
}

export default function JitsiRoom({ roomName, displayName, onClose }: Props) {
    const jitsiContainer = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    // Sanitize room name for Jitsi
    const sanitizedRoom = roomName
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .toLowerCase();

    const jitsiUrl = `https://meet.jit.si/${sanitizedRoom}#userInfo.displayName="${encodeURIComponent(displayName)}"&config.startWithAudioMuted=true&config.prejoinConfig.enabled=false`;

    useEffect(() => {
        setIsLoaded(true);
    }, []);

    const toggleFullscreen = () => {
        if (!jitsiContainer.current) return;
        if (!isFullscreen) {
            jitsiContainer.current.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
        setIsFullscreen(!isFullscreen);
    };

    return (
        <div
            ref={jitsiContainer}
            style={{
                position: "relative",
                width: "100%",
                borderRadius: "16px",
                overflow: "hidden",
                border: "1px solid var(--border)",
                background: "var(--bg-card)",
                animation: "fadeIn 0.4s ease",
            }}
        >
            {/* Header bar */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.75rem 1rem",
                    background: "var(--bg-secondary)",
                    borderBottom: "1px solid var(--border-subtle)",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <div
                        style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: "#10b981",
                            animation: "pulse 2s infinite",
                        }}
                    />
                    <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                        🎥 Clase en Vivo — {roomName}
                    </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                        onClick={toggleFullscreen}
                        className="btn-secondary"
                        style={{ padding: "0.375rem 0.625rem", fontSize: "0.75rem" }}
                    >
                        {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="btn-danger"
                            style={{ padding: "0.375rem 0.625rem", fontSize: "0.75rem" }}
                        >
                            <VideoOff size={14} /> Salir
                        </button>
                    )}
                </div>
            </div>

            {/* Jitsi iframe */}
            {isLoaded && (
                <iframe
                    src={jitsiUrl}
                    style={{
                        width: "100%",
                        height: "600px",
                        border: "none",
                    }}
                    allow="camera; microphone; display-capture; autoplay; clipboard-write"
                    allowFullScreen
                />
            )}

            {/* Pulse animation */}
            <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
        </div>
    );
}
