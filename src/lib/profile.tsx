"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { getDb } from "./local-db";

// There is no account. This only holds the display name (kept in the browser) so the header and
// the greeting can show it, and flips `ready` once the local data has been read.

type ProfileState = {
  name: string;
  ready: boolean;
  setName: (name: string) => void;
};

const ProfileContext = createContext<ProfileState | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [name, setNameState] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setNameState(getDb().profile.fullName);
    setReady(true);
  }, []);

  const setName = useCallback((next: string) => {
    setNameState(next);
    void api.updateMe({ fullName: next }).catch(() => undefined);
  }, []);

  const value = useMemo(() => ({ name, ready, setName }), [name, ready, setName]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}
