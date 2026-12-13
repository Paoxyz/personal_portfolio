"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { projects as defaultProjects } from "@/data/projects";
import { Project } from "@/types/project";
import {
  AUTH_CHANGE_EVENT,
  isAuthenticated,
  setAuthenticated,
} from "@/lib/auth";
import {
  PROJECTS_CHANGE_EVENT,
  PROJECTS_STORAGE_KEY,
  loadProjects,
  resetProjects,
  saveProjects,
} from "@/lib/projectsStore";

// Cached snapshots in memory so useSyncExternalStore returns stable references
// and avoids re-parsing JSON across every subscribed component.
let cachedProjectsRaw: string | null | undefined = undefined;
let cachedProjectsSnapshot: Project[] = defaultProjects;

function getProjectsSnapshot(): Project[] {
  if (typeof window === "undefined") return defaultProjects;
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw === cachedProjectsRaw) {
      return cachedProjectsSnapshot;
    }
    cachedProjectsRaw = raw;
    cachedProjectsSnapshot = loadProjects();
    return cachedProjectsSnapshot;
  } catch {
    return defaultProjects;
  }
}

function getProjectsServerSnapshot(): Project[] {
  return defaultProjects;
}

function subscribeProjects(onStoreChange: () => void): () => void {
  const handleChange = () => {
    cachedProjectsRaw = undefined;
    onStoreChange();
  };
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === PROJECTS_STORAGE_KEY) {
      handleChange();
    }
  };
  window.addEventListener(PROJECTS_CHANGE_EVENT, handleChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROJECTS_CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", onStorage);
  };
}

function subscribeAuth(onStoreChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === "portfolio_crud_auth_v1") {
      onStoreChange();
    }
  };
  window.addEventListener(AUTH_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}

export function useProjectsStore() {
  const hydrated = useHydrated();
  const projects = useSyncExternalStore(
    subscribeProjects,
    getProjectsSnapshot,
    getProjectsServerSnapshot
  );

  const updateAll = useCallback((next: Project[]) => {
    cachedProjectsRaw = undefined;
    saveProjects(next);
  }, []);

  const resetAll = useCallback(() => {
    cachedProjectsRaw = undefined;
    resetProjects();
  }, []);

  return { projects, hydrated, updateAll, resetAll };
}

export function useAuthState() {
  const hydrated = useHydrated();
  const isAuthed = useSyncExternalStore(
    subscribeAuth,
    isAuthenticated,
    () => false
  );

  const logout = useCallback(() => {
    setAuthenticated(false);
  }, []);

  return { isAuthed, hydrated, logout };
}
