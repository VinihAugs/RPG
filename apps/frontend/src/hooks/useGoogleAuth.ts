import { useEffect, useCallback } from 'react';

declare global {
  interface Window {
    google: any;
  }
}

interface GoogleAuthResponse {
  credential: string;
  select_by: string;
}

interface GoogleUser {
  sub: string;
  name: string;
  email: string;
  picture: string;
  email_verified: boolean;
}

export const useGoogleAuth = (onSuccess?: (data: any) => void) => {
  const initializeGoogleAuth = useCallback(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '565598324080-fc5ub11udaf50ufpih7483kd2r0epic9.apps.googleusercontent.com';
    console.log('Google Client ID:', clientId);
    console.log('Environment variables:', import.meta.env);
    
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: GoogleAuthResponse) => {
          const userData = handleCredentialResponse(response);
          if (onSuccess) {
            onSuccess(userData);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
    }
  }, [onSuccess]);

  const handleCredentialResponse = useCallback((response: GoogleAuthResponse) => {
    // Decodificar o JWT token
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    const user: GoogleUser = JSON.parse(jsonPayload);
    
    // Retornar os dados do usuário para o componente pai
    return {
      id: user.sub,
      name: user.name,
      email: user.email,
      avatar: user.picture,
      emailVerified: user.email_verified,
      credential: response.credential
    };
  }, []);

  const renderGoogleButton = useCallback((elementId: string) => {
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.renderButton(
        document.getElementById(elementId),
        {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
        }
      );
    }
  }, []);

  const promptGoogleSignIn = useCallback(() => {
    if (typeof window !== 'undefined' && window.google) {
      window.google.accounts.id.prompt();
    }
  }, []);

  useEffect(() => {
    // Verificar se o script já foi carregado
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    
    if (existingScript) {
      // Script já existe, apenas inicializar
      initializeGoogleAuth();
    } else {
      // Carregar o script do Google Identity Services apenas uma vez
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleAuth;
      
      document.head.appendChild(script);
    }

    return () => {
      // Não remover o script global, apenas limpar callbacks
      if (typeof window !== 'undefined' && window.google) {
        try {
          window.google.accounts.id.cancel();
        } catch (e) {
          // Ignorar erros de cleanup
        }
      }
    };
  }, [initializeGoogleAuth]);

  return {
    renderGoogleButton,
    promptGoogleSignIn,
    handleCredentialResponse
  };
};
