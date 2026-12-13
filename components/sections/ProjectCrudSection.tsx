"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  Check,
  Copy,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import { Project } from "@/types/project";
import {
  getAdminPanelVisibility,
  hideAdminPanel,
  subscribeAdminPanel,
} from "@/lib/adminPanel";
import { createUniqueSlug, normalizeExternalUrl } from "@/lib/projectsStore";
import { useAuthState, useProjectsStore } from "@/lib/usePortfolioStore";

interface FormState {
  title: string;
  category: string;
  role: string;
  period: string;
  summary: string;
  stackText: string;
  highlightsText: string;
  liveUrl: string;
  repoUrl: string;
}

const emptyForm: FormState = {
  title: "",
  category: "Full-Stack",
  role: "Full-Stack Developer",
  period: String(new Date().getFullYear()),
  summary: "",
  stackText: "",
  highlightsText: "",
  liveUrl: "",
  repoUrl: "",
};

function projectToForm(project: Project): FormState {
  return {
    title: project.title,
    category: project.category,
    role: project.role,
    period: project.period,
    summary: project.summary,
    stackText: project.stack.join(", "),
    highlightsText: project.highlights.join("\n"),
    liveUrl: project.liveUrl || "",
    repoUrl: project.repoUrl || "",
  };
}

export default function ProjectCrudSection() {
  const { isAuthed, logout } = useAuthState();
  const isAdminPanelVisible = useSyncExternalStore(
    subscribeAdminPanel,
    getAdminPanelVisibility,
    () => false
  );
  const { projects, hydrated, updateAll, resetAll } = useProjectsStore();

  const sectionRef = useRef<HTMLElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!hydrated || !isAuthed || !isAdminPanelVisible) return;
    requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [hydrated, isAuthed, isAdminPanelVisible]);

  const existingCategories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack.some((tech) => tech.toLowerCase().includes(q))
    );
  }, [projects, searchQuery]);

  if (!hydrated || !isAuthed || !isAdminPanelVisible) {
    return null;
  }

  const handleLogout = () => {
    hideAdminPanel();
    logout();
  };

  const handleField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setEditingSlug(null);
    setForm(emptyForm);
    setErrorMessage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const title = form.title.trim();
    const summary = form.summary.trim();
    if (!title || !summary) {
      setErrorMessage("Title and Summary are required.");
      return;
    }

    const rawLive = form.liveUrl.trim();
    const normalizedLive = rawLive ? normalizeExternalUrl(rawLive) : undefined;
    if (rawLive && !normalizedLive) {
      setErrorMessage("Live URL is invalid. Example: https://my-app.vercel.app");
      return;
    }

    const rawRepo = form.repoUrl.trim();
    const normalizedRepo = rawRepo ? normalizeExternalUrl(rawRepo) : undefined;
    if (rawRepo && !normalizedRepo) {
      setErrorMessage("GitHub Repo URL is invalid. Example: https://github.com/user/repo");
      return;
    }

    const stack = form.stackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = form.highlightsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = editingSlug
      ? projects.find((p) => p.slug === editingSlug)
      : undefined;

    const nextProject: Project = {
      slug: existing ? existing.slug : createUniqueSlug(title, projects),
      title,
      role: form.role.trim() || "Developer",
      period: form.period.trim() || String(new Date().getFullYear()),
      summary,
      highlights,
      stack,
      category: form.category.trim() || "Full-Stack",
      image: existing?.image || "",
      liveUrl: normalizedLive,
      repoUrl: normalizedRepo,
      featured: existing?.featured,
    };

    if (editingSlug && existing) {
      const nextList = projects.map((p) =>
        p.slug === editingSlug ? nextProject : p
      );
      updateAll(nextList);
      setStatusMessage(`Updated "${nextProject.title}".`);
    } else {
      updateAll([nextProject, ...projects]);
      setStatusMessage(`Added "${nextProject.title}" to Selected work.`);
    }

    resetForm();
  };

  const startEdit = (project: Project) => {
    setEditingSlug(project.slug);
    setForm(projectToForm(project));
    setConfirmDeleteSlug(null);
    setConfirmReset(false);
    setStatusMessage("");
    setErrorMessage("");
    titleInputRef.current?.focus();
    titleInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleDelete = (slug: string) => {
    const target = projects.find((p) => p.slug === slug);
    const nextList = projects.filter((p) => p.slug !== slug);
    updateAll(nextList);
    setConfirmDeleteSlug(null);
    if (editingSlug === slug) {
      resetForm();
    }
    if (target) {
      setStatusMessage(`Removed "${target.title}".`);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(projects, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Unable to copy to clipboard.");
    }
  };

  const handleResetDefaults = () => {
    resetAll();
    resetForm();
    setConfirmReset(false);
    setConfirmDeleteSlug(null);
    setSearchQuery("");
    setStatusMessage("Restored default portfolio projects.");
  };

  return (
    <section
      ref={sectionRef}
      id="project-crud"
      className="mx-auto mt-24 w-[92%] max-w-5xl scroll-mt-24"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-signal/35 bg-signal/10 px-3 py-1 text-xs font-medium text-signal2">
            Owner Mode
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Manage Projects
          </h2>
          <p className="mt-1 max-w-xl text-sm text-mist/60">
            Add, edit, or remove projects in Selected work. Changes sync live in
            this browser without a backend.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs text-mist/80 transition-colors hover:border-white/35"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied JSON" : "Copy JSON"}
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-signal/40 bg-signal/10 px-3 py-1.5 text-xs">
              <span className="text-red-200">Reset all?</span>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="font-semibold text-white hover:underline"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-mist/60 hover:text-mist"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setConfirmDeleteSlug(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs text-mist/80 transition-colors hover:border-white/35"
            >
              <RotateCcw size={14} /> Reset defaults
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111111] px-3.5 py-2 text-xs font-medium text-mist transition-colors hover:border-signal/60 hover:text-white"
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mt-5 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-mist/85">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            aria-label="Dismiss message"
            className="text-mist/45 hover:text-mist"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create / Update Form */}
        <GlassCard className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">
              {editingSlug ? "Edit project" : "Add new project"}
            </h3>
            {editingSlug && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-mist/60 hover:text-mist"
              >
                <X size={14} /> Cancel edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="text-xs text-mist/55">Title *</label>
              <input
                ref={titleInputRef}
                type="text"
                required
                value={form.title}
                onChange={(e) => handleField("title", e.target.value)}
                placeholder="e.g. Inventory Tracker"
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs text-mist/55">Category</label>
                <input
                  type="text"
                  list="crud-categories"
                  value={form.category}
                  onChange={(e) => handleField("category", e.target.value)}
                  placeholder="Full-Stack"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
                />
                <datalist id="crud-categories">
                  {existingCategories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="text-xs text-mist/55">Role</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={(e) => handleField("role", e.target.value)}
                  placeholder="Full-Stack Developer"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
                />
              </div>
              <div>
                <label className="text-xs text-mist/55">Period</label>
                <input
                  type="text"
                  value={form.period}
                  onChange={(e) => handleField("period", e.target.value)}
                  placeholder="2026"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-mist/55">Summary *</label>
              <textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) => handleField("summary", e.target.value)}
                placeholder="Brief description of what the project does..."
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>

            <div>
              <label className="text-xs text-mist/55">
                Tech stack (comma-separated)
              </label>
              <input
                type="text"
                value={form.stackText}
                onChange={(e) => handleField("stackText", e.target.value)}
                placeholder="Next.js, TypeScript, Tailwind CSS"
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>

            <div>
              <label className="text-xs text-mist/55">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => handleField("highlightsText", e.target.value)}
                placeholder={"Role-based access control\nReal-time filtering"}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-mist/55">Live URL</label>
                <input
                  type="text"
                  value={form.liveUrl}
                  onChange={(e) => handleField("liveUrl", e.target.value)}
                  placeholder="https://example.vercel.app"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
                />
              </div>
              <div>
                <label className="text-xs text-mist/55">GitHub Repo URL</label>
                <input
                  type="text"
                  value={form.repoUrl}
                  onChange={(e) => handleField("repoUrl", e.target.value)}
                  placeholder="https://github.com/Paoxyz/..."
                  className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-signal"
                />
              </div>
            </div>

            {errorMessage && (
              <p className="rounded-lg border border-signal/40 bg-signal/10 px-3 py-2 text-xs text-red-200">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal2"
            >
              {editingSlug ? (
                <>
                  <Check size={16} /> Save changes
                </>
              ) : (
                <>
                  <Plus size={16} /> Add project
                </>
              )}
            </button>
          </form>
        </GlassCard>

        {/* Read + Delete List */}
        <GlassCard className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold">
              Current projects ({projects.length})
            </h3>

            {projects.length > 3 && (
              <div className="relative w-full sm:w-48">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist/40"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter projects..."
                  className="w-full rounded-full border border-white/10 bg-black/30 py-1.5 pl-8 pr-3 text-xs text-mist outline-none focus:border-signal"
                />
              </div>
            )}
          </div>

          {projects.length === 0 ? (
            <p className="mt-6 text-sm text-mist/50">
              No projects left. Add one using the form or reset to defaults.
            </p>
          ) : visibleProjects.length === 0 ? (
            <p className="mt-6 text-sm text-mist/50">
              No projects match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <ul className="mt-5 max-h-[560px] space-y-3 overflow-y-auto pr-1">
              {visibleProjects.map((project) => {
                const isEditing = editingSlug === project.slug;
                const isConfirmingDelete = confirmDeleteSlug === project.slug;

                return (
                  <li
                    key={project.slug}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      isEditing
                        ? "border-signal/60 bg-signal/10"
                        : "border-white/10 bg-black/25"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-mist">
                          {project.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <Badge>{project.category}</Badge>
                          <span className="text-xs text-mist/45">
                            {project.period}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(project)}
                          title="Edit project"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs text-mist/80 transition-colors hover:border-white/35 hover:text-white"
                        >
                          <Pencil size={12} /> Edit
                        </button>

                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1 rounded-full border border-signal/50 bg-signal/20 px-2.5 py-1 text-xs">
                            <button
                              type="button"
                              onClick={() => handleDelete(project.slug)}
                              className="font-medium text-white hover:underline"
                            >
                              Confirm
                            </button>
                            <span className="text-mist/40">/</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlug(null)}
                              className="text-mist/70 hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteSlug(project.slug);
                              setConfirmReset(false);
                            }}
                            title="Remove project"
                            className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-1 text-xs text-red-200 transition-colors hover:bg-signal hover:text-white"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </GlassCard>
      </div>
    </section>
  );
}
