"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { ContactRequest, Member } from "./types";
import { cohorts, seedMembers, DEMO_MEMBER_ID } from "./mock-data";

const STORAGE_KEY = "mem-alumni-v1";

interface PersistedState {
  members: Member[];
  requests: ContactRequest[];
  currentUserId: string | null;
}

const initialState: PersistedState = {
  members: seedMembers,
  requests: [],
  currentUserId: null,
};

interface StoreValue extends PersistedState {
  hydrated: boolean;
  demoMemberId: string;
  currentUser: Member | null;
  login: (memberId?: string) => void;
  logout: () => void;
  getMember: (id: string) => Member | undefined;
  updateProfile: (patch: Partial<Member>) => void;
  hideMyProfile: () => void;
  sendRequest: (targetId: string, message: string) => void;
  respondRequest: (requestId: string, approve: boolean) => void;
  bioVisible: (member: Member) => boolean;
  contactOf: (targetId: string) => Member["contact"] | null;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        setState({
          members: parsed.members?.length ? parsed.members : seedMembers,
          requests: parsed.requests ?? [],
          currentUserId: parsed.currentUserId ?? null,
        });
      }
    } catch {
      // 存储损坏时退回初始数据，不打断使用
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.members.find((m) => m.id === state.currentUserId) ?? null,
    [state.members, state.currentUserId],
  );

  const login = useCallback((memberId?: string) => {
    setState((s) => ({ ...s, currentUserId: memberId ?? DEMO_MEMBER_ID }));
  }, []);

  const logout = useCallback(() => {
    setState((s) => ({ ...s, currentUserId: null }));
  }, []);

  const getMember = useCallback(
    (id: string) => state.members.find((m) => m.id === id),
    [state.members],
  );

  const updateProfile = useCallback((patch: Partial<Member>) => {
    setState((s) => ({
      ...s,
      members: s.members.map((m) =>
        m.id === s.currentUserId ? { ...m, ...patch } : m,
      ),
    }));
  }, []);

  const hideMyProfile = useCallback(() => {
    setState((s) => ({
      ...s,
      members: s.members.map((m) =>
        m.id === s.currentUserId ? { ...m, status: "hidden" } : m,
      ),
    }));
  }, []);

  const sendRequest = useCallback((targetId: string, message: string) => {
    setState((s) => {
      if (!s.currentUserId) return s;
      const exists = s.requests.some(
        (r) =>
          r.requesterId === s.currentUserId &&
          r.targetId === targetId &&
          (r.status === "pending" || r.status === "approved"),
      );
      if (exists) return s;
      const req: ContactRequest = {
        id: `req-${Date.now()}`,
        requesterId: s.currentUserId,
        targetId,
        message,
        status: "pending",
        createdAt: Date.now(),
      };
      return { ...s, requests: [req, ...s.requests] };
    });
  }, []);

  const respondRequest = useCallback((requestId: string, approve: boolean) => {
    setState((s) => ({
      ...s,
      requests: s.requests.map((r) =>
        r.id === requestId
          ? { ...r, status: approve ? "approved" : "rejected" }
          : r,
      ),
    }));
  }, []);

  const bioVisible = useCallback(
    (member: Member) => {
      if (!currentUser) return false;
      if (member.id === currentUser.id) return true;
      return member.cohortId === currentUser.cohortId;
    },
    [currentUser],
  );

  const contactOf = useCallback(
    (targetId: string) => {
      if (!currentUser) return null;
      if (targetId === currentUser.id) {
        return state.members.find((m) => m.id === targetId)?.contact ?? null;
      }
      const approved = state.requests.some(
        (r) =>
          r.requesterId === currentUser.id &&
          r.targetId === targetId &&
          r.status === "approved",
      );
      if (!approved) return null;
      return state.members.find((m) => m.id === targetId)?.contact ?? null;
    },
    [currentUser, state.members, state.requests],
  );

  const resetDemo = useCallback(() => {
    setState({ ...initialState, members: seedMembers });
  }, []);

  const value: StoreValue = {
    ...state,
    hydrated,
    demoMemberId: DEMO_MEMBER_ID,
    currentUser,
    login,
    logout,
    getMember,
    updateProfile,
    hideMyProfile,
    sendRequest,
    respondRequest,
    bioVisible,
    contactOf,
    resetDemo,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore 必须在 StoreProvider 内使用");
  return ctx;
}

export function cohortLabel(cohortId: string) {
  return cohorts.find((c) => c.id === cohortId)?.label ?? "未知届别";
}
