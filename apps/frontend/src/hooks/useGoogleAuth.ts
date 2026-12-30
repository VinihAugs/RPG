import { useTranslation } from "react-i18next";
import { useRef, useEffect, useState } from "react";
import type { GoogleAuthData } from "../lib/api";
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          disableAutoSelect?(): void;
          initialize(options: {
            client_id: string;
            callback: (data: GoogleAuthData) => void;
          }): void;
          renderButton(
            element: HTMLElement,
            options: { theme: string; locale: string },
          ): void;
        };
      };
    };
  }
}
let initialized = false;
let deliver: ((data: GoogleAuthData) => void) | undefined;
export function useGoogleAuth(success: (data: GoogleAuthData) => void) {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  const ref = useRef(success);
  ref.current = success;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const client_id = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!client_id) return;
    if (!/^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(client_id)) {
      setFailed(true);
      return;
    }
    setFailed(false);
    let active = true;
    const render = () => {
      if (!active) return;
      const id = window.google?.accounts.id;
      const node = document.getElementById("google-signin-button");
      if (!node || !id) return setFailed(true);
      try {
        node.replaceChildren();
        deliver = ({ credential }) => {
          if (active && credential) ref.current({ credential });
        };
        if (!initialized) {
          id.initialize({ client_id, callback: (data) => deliver?.(data) });
          initialized = true;
        }
        id.renderButton(node, { theme: "outline", locale });
      } catch {
        setFailed(true);
      }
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
      deliver = undefined;
      script.onload = null;
      script.onerror = null;
      script.remove();
    };
  }, [locale]);
  return failed;
}
