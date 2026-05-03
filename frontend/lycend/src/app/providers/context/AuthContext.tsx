import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

/* ================= TYPES ================= */

export type AuthProviderType = 'local' | '42';

export interface User {
  id: string;
  username: string;
  email: string;
  display_name: string;
  name?: string;
  avatar?: string;
  avatarUrl?: string;
  auth_provider: AuthProviderType;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  accessToken: string | null;

  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    username: string,
    password: string,
    display_name?: string
  ) => Promise<void>;

  getOAuth42Url: () => Promise<string>;
  handleOAuth42Callback: (code: string) => Promise<void>;
  setAuthToken: (token: string, userId: string) => Promise<void>;

  logout: () => void;
}

/* ================= CONTEXT ================= */

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = 'lycend_auth';
const API_URL = import.meta.env.VITE_API_URL || '';

/* ================= HELPERS ================= */

function decodeJWT(token: string) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch {
    return null;
  }
}

/** Fetches the user's role from the backend and updates state + localStorage */
async function fetchRole(token: string): Promise<string> {
  console.log('[AuthContext] fetchRole → calling me query. API_URL:', API_URL);
  try {
    const res = await fetch(`${API_URL}/graphql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: `query { me { id role } }` }),
    });

    console.log('[AuthContext] fetchRole → HTTP status:', res.status);
    const json = await res.json();
    console.log('[AuthContext] fetchRole → response JSON:', JSON.stringify(json));

    const role = json?.data?.me?.role || 'user';
    console.log('[AuthContext] fetchRole → resolved role:', role);
    return role;
  } catch (err) {
    console.error('[AuthContext] fetchRole → ERROR:', err);
    return 'user';
  }
}

/* ================= PROVIDER ================= */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /* ---------- LOAD STORAGE ---------- */
  useEffect(() => {
    async function loadSession() {
      console.log('[AuthContext] loadSession → start');
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        console.log('[AuthContext] loadSession → stored key exists:', !!stored);

        if (stored) {
          const parsed = JSON.parse(stored);
          console.log('[AuthContext] loadSession → parsed user:', parsed?.user?.email, '| has token:', !!parsed?.token);

          if (parsed?.user && parsed?.token) {
            // Always fetch fresh role from backend on page load
            const role = await fetchRole(parsed.token);
            const updatedUser = { ...parsed.user, role };

            console.log('[AuthContext] loadSession → setting user with role:', role);
            setUser(updatedUser);
            setAccessToken(parsed.token);

            // Persist updated role back to storage
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({ user: updatedUser, token: parsed.token }),
            );
          }
        }
      } catch (err) {
        console.error('[AuthContext] loadSession → ERROR:', err);
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        setIsLoading(false);
        console.log('[AuthContext] loadSession → done, isLoading = false');
      }
    }

    loadSession();
  }, []);

  /* ---------- GRAPHQL ---------- */
  const graphqlRequest = useCallback(
    async (query: string, variables?: Record<string, any>) => {
      const res = await fetch(`${API_URL}/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : {}),
        },
        body: JSON.stringify({ query, variables }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();

      if (json.errors) {
        throw new Error(json.errors[0]?.message || 'GraphQL error');
      }

      return json.data;
    },
    [accessToken]
  );

  /* ---------- SAVE SESSION (with role fetch) ---------- */
  const saveSession = useCallback(async (newUser: User, token: string) => {
    console.log('[AuthContext] saveSession → user:', newUser.email);
    // Set immediately so UI is responsive
    setUser(newUser);
    setAccessToken(token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: newUser, token }));

    // Fetch role and update
    const role = await fetchRole(token);
    const userWithRole = { ...newUser, role };
    console.log('[AuthContext] saveSession → role fetched:', role);
    setUser(userWithRole);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: userWithRole, token }));
  }, []);

  /* ---------- LOGIN ---------- */
  const login = useCallback(
    async (email: string, password: string) => {
      const data = await graphqlRequest(
        `
        mutation Login($loginDto: LoginDto!) {
          login(loginDto: $loginDto) {
            access_token
            user_id
            email
            username
            auth_provider
          }
        }
        `,
        { loginDto: { email, password } }
      );

      const res = data.login;

      const newUser: User = {
        id: res.user_id,
        username: res.username,
        email: res.email,
        display_name: res.username,
        auth_provider: res.auth_provider,
      };

      await saveSession(newUser, res.access_token);
    },
    [graphqlRequest, saveSession]
  );

  /* ---------- SIGNUP ---------- */
  const signup = useCallback(
    async (
      email: string,
      username: string,
      password: string,
      display_name?: string
    ) => {
      const data = await graphqlRequest(
        `
        mutation Signup($signupDto: SignupDto!) {
          signup(signupDto: $signupDto) {
            access_token
            user_id
            email
            username
            auth_provider
          }
        }
        `,
        {
          signupDto: {
            email,
            username,
            password,
            display_name: display_name || username,
          },
        }
      );

      const res = data.signup;

      const newUser: User = {
        id: res.user_id,
        username: res.username,
        email: res.email,
        display_name: display_name || res.username,
        auth_provider: res.auth_provider,
      };

      await saveSession(newUser, res.access_token);
    },
    [graphqlRequest, saveSession]
  );

  /* ---------- OAUTH URL ---------- */
  const getOAuth42Url = useCallback(async () => {
    const data = await graphqlRequest(`
      query {
        oauth42AuthorizationUrl
      }
    `);

    return data.oauth42AuthorizationUrl;
  }, [graphqlRequest]);

  /* ---------- OAUTH CALLBACK ---------- */
  const handleOAuth42Callback = useCallback(
    async (code: string) => {
      const data = await graphqlRequest(
        `
        mutation OAuth42Callback($callbackDto: OAuth42CallbackDto!) {
          oauth42Callback(callbackDto: $callbackDto) {
            access_token
            user_id
            email
            username
            auth_provider
          }
        }
        `,
        { callbackDto: { code } }
      );

      const res = data.oauth42Callback;

      const newUser: User = {
        id: res.user_id,
        username: res.username,
        email: res.email,
        display_name: res.username,
        auth_provider: res.auth_provider,
      };

      await saveSession(newUser, res.access_token);
    },
    [graphqlRequest, saveSession]
  );

  /* ---------- SET TOKEN (JWT) ---------- */
  const setAuthToken = useCallback(async (token: string, userId: string) => {
    const decoded = decodeJWT(token);

    if (!decoded) throw new Error('Invalid token');

    const newUser: User = {
      id: userId,
      username: decoded.username || '',
      email: decoded.email || '',
      display_name: decoded.username || '',
      auth_provider: '42',
    };

    await saveSession(newUser, token);
  }, [saveSession]);

  /* ---------- LOGOUT ---------- */
  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  /* ---------- DEBUG LOG ---------- */
  useEffect(() => {
    console.log('[AuthContext] user state changed → role:', user?.role, '| isAdmin:', user?.role === 'admin');
  }, [user]);

  /* ---------- PROVIDER ---------- */
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        accessToken,
        login,
        signup,
        getOAuth42Url,
        handleOAuth42Callback,
        setAuthToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ================= HOOK ================= */

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return ctx;
}