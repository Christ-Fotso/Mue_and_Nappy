import { QueryClient, QueryFunction } from "@tanstack/react-query";

// Fonction pour déconnecter l'utilisateur
function handleUnauthorized() {
  // Éviter les boucles infinies - ne pas rediriger si déjà sur login
  if (window.location.pathname === "/login") {
    return;
  }

  // Supprimer le token
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // Rediriger vers la page de connexion
  window.location.href = "/login";
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Si erreur 401, déconnecter automatiquement
    if (res.status === 401) {
      handleUnauthorized();
    }

    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function getAuthToken() {
  let token = localStorage.getItem("token");
  if (token === "null" || token === "undefined") {
    token = null;
  }
  if (!token && typeof window !== "undefined" && typeof (window as any).__getClerkToken === "function") {
    try {
      token = await (window as any).__getClerkToken();
    } catch (e) {
      console.warn("Failed to get Clerk token", e);
    }
  }
  return token;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const token = await getAuthToken();
  const headers: Record<string, string> = data ? { "Content-Type": "application/json" } : {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
    async ({ queryKey }) => {
      const token = await getAuthToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(queryKey.join("/") as string, {
        headers,
        credentials: "include",
      });

      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        return null;
      }

      await throwIfResNotOk(res);
      return await res.json();
    };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
