'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: string;
      theme?: string;
      size?: string;
      text?: string;
      shape?: string;
      logo_alignment?: string;
      width?: number;
    }
  ) => void;
  prompt?: () => void;
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId;
      };
    };
  }
}

type Props = {
  clientId: string;
  onCredential: (idToken: string) => void | Promise<void>;
  onError?: (message: string) => void;
  disabled?: boolean;
};

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4 16.1 4 9.2 8.5 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.2C29.2 35.3 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-7.9l-6.5 5C9.1 39.4 16 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.1-3.5 5.5-6.5 6.6l.1.1 6.3 5.2C36.9 41.4 44 36 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

export function GoogleSignInButton({ clientId, onCredential, onError, disabled }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.google?.accounts?.id)
  );
  const [buttonRendered, setButtonRendered] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const callbackRef = useRef(onCredential);
  const errorRef = useRef(onError);

  useEffect(() => {
    callbackRef.current = onCredential;
    errorRef.current = onError;
  }, [onCredential, onError]);

  // Handle cached script / SPA remount where onLoad may not fire again
  useEffect(() => {
    if (scriptReady) return;
    if (typeof window === 'undefined') return;
    if (window.google?.accounts?.id) {
      setScriptReady(true);
      return;
    }
    const timer = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        setScriptReady(true);
        window.clearInterval(timer);
      }
    }, 150);
    const stop = window.setTimeout(() => {
      window.clearInterval(timer);
    }, 6000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(stop);
    };
  }, [scriptReady]);

  useEffect(() => {
    if (!scriptReady || !clientId || !hostRef.current) return;
    if (!window.google?.accounts?.id) return;

    const el = hostRef.current;
    el.innerHTML = '';

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          const token = response?.credential;
          if (!token) {
            errorRef.current?.('Google did not return a sign-in token.');
            return;
          }
          try {
            await callbackRef.current(token);
          } catch (err: unknown) {
            const message =
              err && typeof err === 'object' && 'message' in err
                ? String((err as { message: unknown }).message)
                : 'Google sign-in failed.';
            errorRef.current?.(message);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      const parent = el.parentElement;
      const width = Math.max(Math.min(parent?.offsetWidth || el.offsetWidth || 356, 400), 240);
      window.google.accounts.id.renderButton(el, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width,
      });
      setButtonRendered(true);
    } catch {
      setButtonRendered(false);
      errorRef.current?.('Could not initialize Google sign-in.');
    }
  }, [scriptReady, clientId]);

  const handleFallbackClick = () => {
    if (disabled) return;
    if (scriptFailed) {
      errorRef.current?.(
        'Failed to load Google sign-in. Disable ad/tracker blockers for this page or sign in with email.'
      );
      return;
    }
    if (window.google?.accounts?.id?.prompt) {
      try {
        window.google.accounts.id.prompt();
        return;
      } catch {
        // Fall through to helpful error
      }
    }
    errorRef.current?.(
      'Google sign-in is still loading or blocked by your browser. Please wait a moment or try email sign-in.'
    );
  };

  if (!clientId) return null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => {
          setScriptFailed(false);
          if (window.google?.accounts?.id) {
            setScriptReady(true);
          }
        }}
        onLoad={() => {
          setScriptFailed(false);
          setScriptReady(true);
        }}
        onError={() => {
          setScriptFailed(true);
          errorRef.current?.(
            'Failed to load Google sign-in. Check your connection or browser blocker.'
          );
        }}
      />
      <div
        className={`group relative h-11 w-full overflow-hidden rounded-[10px] ${
          disabled ? 'pointer-events-none opacity-60' : 'cursor-pointer'
        }`}
      >
        {/* Visual twin matched to Microsoft button; acts as clickable fallback if GIS iframe isn't ready */}
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={disabled}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-[#E6E8EE] bg-white text-sm font-semibold text-[#0F172A] transition-colors group-hover:bg-[#F6F7F9]"
          aria-label="Continue with Google"
        >
          <GoogleMark />
          Continue with Google
        </button>

        {/* Real GIS button on top — near-transparent so clicks hit Google's iframe directly */}
        <div
          ref={hostRef}
          className={`absolute inset-0 z-10 flex items-center justify-center opacity-[0.001] [&>div]:!h-full [&>div]:!w-full [&>div]:!max-w-none [&_iframe]:!h-full [&_iframe]:!min-h-11 [&_iframe]:!w-full ${
            buttonRendered && !disabled ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
          }`}
          aria-hidden
        />
      </div>
    </>
  );
}
