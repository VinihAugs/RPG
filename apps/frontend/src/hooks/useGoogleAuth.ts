import { useRef, useEffect, useState } from "react";
import type { GoogleAuthData } from "../lib/api";
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: {
            client_id: string;
            callback: (data: GoogleAuthData) => void;
          }): void;
          renderButton(element: HTMLElement, options: { theme: string }): void;
        };
      };
    };
  }
}
export function useGoogleAuth(success: (data: GoogleAuthData) => void) {
  const ref = useRef(success);
  ref.current = success;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const client_id = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!client_id) return;
    let active = true;
    const render = () => {
      const id = window.google?.accounts.id;
      const node = document.getElementById("google-signin-button");
      if (!node || !id) return setFailed(true);
      id.initialize({
        client_id,
        callback: ({ credential }) => {
          if (active && credential) ref.current({ credential });
        },
      });
      id.renderButton(node, { theme: "outline" });
    };
    if (window.google) render();
    const script = document.createElement("script");
    if (!window.google) {
      script.onload = render;
      script.onerror = () => setFailed(true);
      script.src = "https://accounts.google.com/gsi/client";
      document.head.append(script);
    }
    return () => {
      active = false;
      script.remove();
    };
  }, []);
  return failed;
}
