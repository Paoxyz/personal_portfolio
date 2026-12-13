"use client";

import { projects as defaultProjects } from "@/data/projects";
import { Project } from "@/types/project";

export const PROJECTS_STORAGE_KEY = "portfolio_projects_v1";
export const PROJECTS_CHANGE_EVENT = "portfolio-projects-change";

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project"
  );
}

export function normalizeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function getSafeHostname(raw?: string): string | null {
  const safe = normalizeExternalUrl(raw);
  if (!safe) return null;
  try {
    return new URL(safe).hostname;
  } catch {
    return null;
  }
}

export function loadProjects(): Project[] {
  if (typeof window === "undefined") return defaultProjects;
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return defaultProjects;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultProjects;
    return parsed;
  } catch {
    return defaultProjects;
  }
}

export function saveProjects(projects: Project[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    window.dispatchEvent(new Event(PROJECTS_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function resetProjects(): Project[] {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROJECTS_STORAGE_KEY);
      window.dispatchEvent(new Event(PROJECTS_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return defaultProjects;
}

export function createUniqueSlug(title: string, existing: Project[]): string {
  const base = slugify(title);
  const used = new Set(existing.map((p) => p.slug));
  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}
