// @ts-nocheck
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getUserData, saveUserData } from "@/lib/user-data";
import { trackFavorite } from "@/lib/analytics";

const KEY = "iconvault.favorites";
const FavoritesContext = createContext(null);

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState([]);
  const [ready, setReady] = useState(false);
  const { user, isPending } = useCurrentUserState();
  const hydrated = useRef(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    setIds(read());
    setReady(true);
  }, []);

  // Signed-in sync: hydrate from the server once, then push local changes.
  useEffect(() => {
    if (!ready || isPending || hydrated.current) return;
    hydrated.current = true;
    if (!user) return;
    getUserData()
      .then((data) => {
        if (!data) return;
        const remote = new Set(data.favorites || []);
        setIds((current) => {
          const merged = [...new Set([...current, ...remote])];
          return merged;
        });
      })
      .catch(() => {});
  }, [ready, isPending, user]);

  useEffect(() => {
    if (!ready || !hydrated.current || !user) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveUserData({ data: { favorites: ids } }).catch(() => {});
    }, 800);
    return () => clearTimeout(saveTimer.current);
  }, [ids, ready, user]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids, ready]);

  const value = useMemo(() => {
    const set = new Set(ids);
    return {
      ids,
      ready,
      count: ids.length,
      has: (id) => set.has(id),
      toggle: (id) => {
        setIds((current) => {
          const removing = current.includes(id);
          trackFavorite(id, !removing);
          return removing ? current.filter((item) => item !== id) : [id, ...current];
        });
      },
      clear: () => setIds([]),
    };
  }, [ids, ready]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error("useFavorites must be used within FavoritesProvider");
  return value;
}
