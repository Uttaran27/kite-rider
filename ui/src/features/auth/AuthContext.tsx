import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { setUnauthorizedHandler } from '../../services/api/client';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../../services/api/tokenStorage';
import { Availability, Rider } from '../../types/rider';
import { updateAvailabilityRequest } from '../profile/ridersApi';
import { fetchCurrentRider, loginRequest } from './authApi';
import { LoginFormValues } from './loginSchema';

type AuthContextValue = {
  isSignedIn: boolean;
  isRestoringSession: boolean;
  rider: Rider | null;
  signIn: (values: LoginFormValues) => Promise<void>;
  signOut: () => Promise<void>;
  setAvailability: (availability: Availability) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [rider, setRider] = useState<Rider | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  const signOut = useCallback(async () => {
    await clearAccessToken();
    setRider(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearAccessToken();
      setRider(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const token = await getAccessToken();
        if (!token) {
          return;
        }
        const currentRider = await fetchCurrentRider();
        if (!cancelled) {
          setRider(currentRider);
        }
      } catch {
        await clearAccessToken();
        if (!cancelled) {
          setRider(null);
        }
      } finally {
        if (!cancelled) {
          setIsRestoringSession(false);
        }
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (values: LoginFormValues) => {
    const { accessToken, rider: loggedInRider } = await loginRequest(values);
    await setAccessToken(accessToken);
    setRider(loggedInRider);
  }, []);

  const setAvailability = useCallback(async (availability: Availability) => {
    const updated = await updateAvailabilityRequest(availability);
    setRider(updated);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isSignedIn: rider !== null,
      isRestoringSession,
      rider,
      signIn,
      signOut,
      setAvailability,
    }),
    [rider, isRestoringSession, signIn, signOut, setAvailability],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
