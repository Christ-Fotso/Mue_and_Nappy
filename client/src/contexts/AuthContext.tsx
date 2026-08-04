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
  const { user: clerkUser, isLoaded } = useUser();
  const { signOut, getToken } = useClerkAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [localUser, setLocalUser] = useState<any>(null);

  useEffect(() => {
    if (isLoaded && clerkUser) {
      // Sync user with our backend
      const syncUser = async () => {
        try {
          const token = await getToken();
          const response = await fetch("/api/auth/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              email: clerkUser.primaryEmailAddress?.emailAddress,
              name: clerkUser.fullName || clerkUser.firstName || clerkUser.username || "Client",
            }),
          });
          
          if (response.ok) {
            const data = await response.json();
            setLocalUser(data);
            setIsAdmin(data.role === "admin");
          }
        } catch (error) {
          console.error("Failed to sync user:", error);
        }
      };

      syncUser();
    } else {
      setLocalUser(null);
      setIsAdmin(false);
    }
  }, [isLoaded, clerkUser, getToken]);

  const logout = () => {
    signOut();
    setLocalUser(null);
    setIsAdmin(false);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user: localUser || clerkUser,
        isLoading: !isLoaded,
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
