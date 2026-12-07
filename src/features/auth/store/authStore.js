import { create } from "zustand";
import { invoke } from "../../../core/ipc.js";

// phase: loading | setup | login | authed | error
export const useAuth = create((set, get) => ({
  phase: "loading",
  user: null,
  permissions: [],
  business: null,
  error: null,

  bootstrap: async () => {
    try {
      const { needsSetup } = await invoke("auth:status");
      if (needsSetup) return set({ phase: "setup" });
      const me = await invoke("auth:me");
      set(me ? { phase: "authed", ...me } : { phase: "login" });
    } catch (e) {
      set({ phase: "error", error: e.message });
    }
  },

  setup: async (input) => {
    const snap = await invoke("auth:setup", input);
    set({ phase: "authed", ...snap });
  },

  login: async (userId, pin) => {
    const snap = await invoke("auth:login", { userId, pin });
    set({ phase: "authed", ...snap });
  },

  logout: async () => {
    try { await invoke("auth:logout"); } catch { /* ignore */ }
    set({ phase: "login", user: null, permissions: [] });
  },

  can: (perm) => get().permissions.includes(perm),
}));

export const useCan = (perm) => useAuth((s) => s.permissions.includes(perm));
