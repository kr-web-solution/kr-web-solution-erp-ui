'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { SessionUser } from '../types';
import { authApi } from '../api/client';

interface AuthContextType {
  user: SessionUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<SessionUser>;
  loginWithGoogle: (idToken: string) => Promise<SessionUser>;
  loginWithMicrosoft: (idToken: string) => Promise<SessionUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<SessionUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ['/login', '/forgot-password', '/reset-password', '/set-password'];
const ONBOARDING_ROUTE = '/onboarding/profile';

function homeFor(role: string) {
  return role === 'worker' ? '/staff/me' : '/dashboard';
}

function postAuthDestination(user: SessionUser) {
  if (!user.profile_completed) {
    return ONBOARDING_ROUTE;
  }
  return homeFor(user.role);
}

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  /** SSR-hydrated session — skips the immediate duplicate GET /auth/me on mount. */
  initialUser?: SessionUser | null;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [isLoading, setIsLoading] = useState<boolean>(!initialUser);
  const router = useRouter();
  const pathname = usePathname();
  const navigatingRef = useRef(false);
  const hydratedRef = useRef(!!initialUser);

  const refreshUser = useCallback(async (): Promise<SessionUser | null> => {
    try {
      const currentUser = await authApi.me();
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hydratedRef.current) {
      hydratedRef.current = false;
      setIsLoading(false);
      return;
    }
    refreshUser();
  }, [refreshUser]);

  // Warm likely post-login routes so Sign in does not sit on a cold compile
  useEffect(() => {
    router.prefetch('/dashboard');
    router.prefetch('/onboarding/profile');
    router.prefetch('/staff/me');
  }, [router]);

  // Route protection + progressive profile gate
  useEffect(() => {
    if (isLoading) return;

    const isPublic = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
    const isOnboarding = pathname.startsWith(ONBOARDING_ROUTE);

    if (!user && !isPublic) {
      navigatingRef.current = false;
      router.replace('/login');
      return;
    }

    if (user && isPublic) {
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      router.replace(postAuthDestination(user));
      return;
    }

    if (user && !user.profile_completed && !isOnboarding && !isPublic) {
      router.replace(ONBOARDING_ROUTE);
      return;
    }

    if (user && user.profile_completed && isOnboarding) {
      router.replace(homeFor(user.role));
    }

    if (user && !isPublic) {
      navigatingRef.current = false;
    }
  }, [user, isLoading, pathname, router]);

  const finishLogin = (loggedIn: SessionUser) => {
    setUser(loggedIn);
    navigatingRef.current = true;
    const dest = postAuthDestination(loggedIn);
    router.prefetch(dest);
    // Fire-and-forget — never block the login promise on route compilation
    router.replace(dest);
    return loggedIn;
  };

  const login = async (credentials: { email: string; password: string }): Promise<SessionUser> => {
    const res = await authApi.login(credentials);
    return finishLogin(res.user);
  };

  const loginWithGoogle = async (idToken: string): Promise<SessionUser> => {
    const res = await authApi.loginWithGoogle(idToken);
    return finishLogin(res.user);
  };

  const loginWithMicrosoft = async (idToken: string): Promise<SessionUser> => {
    const res = await authApi.loginWithMicrosoft(idToken);
    return finishLogin(res.user);
  };

  const logout = async () => {
    setIsLoading(true);
    navigatingRef.current = false;
    try {
      await authApi.logout();
    } catch {
      // Continue client cleanup even if network failed
    } finally {
      setUser(null);
      setIsLoading(false);
      router.replace('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        loginWithMicrosoft,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
