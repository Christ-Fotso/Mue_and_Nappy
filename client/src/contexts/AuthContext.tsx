import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { queryClient } from "@/lib/queryClient";

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  isAdmin: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  let clerkUser: any = null;
  let isClerkLoaded = true;
  let signOutClerk = () => {};
  let getClerkToken: any = async () => null;

  try {
    const clerkUserRes = useUser();
    clerkUser = clerkUserRes.user;
    isClerkLoaded = clerkUserRes.isLoaded;
    const clerkAuthRes = useClerkAuth();
    signOutClerk = clerkAuthRes.signOut;
    getClerkToken = clerkAuthRes.getToken;
    
    if (typeof window !== "undefined") {
      (window as any).__getClerkToken = () => clerkAuthRes.getToken();
    }
  } catch (err) {
    console.warn("Clerk context not available, fallback to local auth");
  }

  const [localUser, setLocalUser] = useState<any>(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  // When Clerk is loaded, stop loading indicator
  useEffect(() => {
    if (isClerkLoaded) {
      setIsLoading(false);
    }
  }, [isClerkLoaded]);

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
            try {
              localStorage.setItem("user", JSON.stringify(data));
            } catch {}
          }
        } catch (error) {
          console.error("Failed to sync Clerk user:", error);
        }
      };

      syncUser();
    }
  }, [isClerkLoaded, clerkUser]);

  const logout = () => {
    try {
      signOutClerk();
    } catch (err) {}
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } catch {}
    setLocalUser(null);
    queryClient.clear();
  };

  const activeUser = localUser || clerkUser;
  const isAdmin = activeUser?.role?.toUpperCase() === "ADMIN" || localUser?.role?.toUpperCase() === "ADMIN";

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        isLoading: isLoading,
        isAdmin,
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
