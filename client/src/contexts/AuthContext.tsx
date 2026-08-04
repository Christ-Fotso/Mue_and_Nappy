import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { queryClient } from "@/lib/queryClient";

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  isAdmin: boolean;
  loginLocal: (email: string, password: string) => Promise<any>;
  registerLocal: (email: string, name: string, password: string) => Promise<any>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  let clerkUser: any = null;
  let isClerkLoaded = true;
  let signOutClerk = () => {};
  let getClerkToken = async () => null;

  try {
    const clerkUserRes = useUser();
    clerkUser = clerkUserRes.user;
    isClerkLoaded = clerkUserRes.isLoaded;
    const clerkAuthRes = useClerkAuth();
    signOutClerk = clerkAuthRes.signOut;
    getClerkToken = clerkAuthRes.getToken;
  } catch (err) {
    console.warn("Clerk context not available, fallback to local auth");
  }

  const [localUser, setLocalUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check local token on mount
  useEffect(() => {
    const initLocalAuth = async () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          const res = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const user = await res.json();
            setLocalUser(user);
          } else {
            localStorage.removeItem("authToken");
            setLocalUser(null);
          }
        } catch (error) {
          console.error("Local auth check failed:", error);
          localStorage.removeItem("authToken");
          setLocalUser(null);
        }
      }
      setIsLoading(false);
    };

    initLocalAuth();
  }, []);

  // Sync Clerk user if logged in via Clerk
  useEffect(() => {
    if (isClerkLoaded && clerkUser) {
      const syncUser = async () => {
        try {
          const token = await getClerkToken();
          const response = await fetch("/api/auth/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: token ? `Bearer ${token}` : "",
            },
            body: JSON.stringify({
              email: clerkUser.primaryEmailAddress?.emailAddress,
              name: clerkUser.fullName || clerkUser.firstName || clerkUser.username || "Client",
            }),
          });

          if (response.ok) {
            const data = await response.json();
            setLocalUser(data);
          }
        } catch (error) {
          console.error("Failed to sync Clerk user:", error);
        }
      };

      syncUser();
    }
  }, [isClerkLoaded, clerkUser]);

  const loginLocal = async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Email ou mot de passe incorrect");
    }

    const data = await res.json();
    localStorage.setItem("authToken", data.token);
    setLocalUser(data.user);
    return data.user;
  };

  const registerLocal = async (email: string, name: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Erreur lors de l'inscription");
    }

    const data = await res.json();
    localStorage.setItem("authToken", data.token);
    setLocalUser(data.user);
    return data.user;
  };

  const logout = () => {
    try {
      signOutClerk();
    } catch (err) {}
    localStorage.removeItem("authToken");
    setLocalUser(null);
    queryClient.clear();
  };

  const activeUser = localUser || clerkUser;
  const isAdmin = activeUser?.role?.toUpperCase() === "ADMIN";

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        isLoading: isLoading && !isClerkLoaded,
        isAdmin,
        loginLocal,
        registerLocal,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
