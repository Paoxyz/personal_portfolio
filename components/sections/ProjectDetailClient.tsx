"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import LiveFrame from "@/components/ui/LiveFrame";
import { normalizeExternalUrl } from "@/lib/projectsStore";
import { useProjectsStore } from "@/lib/usePortfolioStore";

export default function ProjectDetailClient({ slug }: { slug: string }) {
  const { projects, hydrated } = useProjectsStore();
  const project = projects.find((p) => p.slug === slug);
  const safeLiveUrl = normalizeExternalUrl(project?.liveUrl);
  const safeRepoUrl = normalizeExternalUrl(project?.repoUrl);

  if (!project && hydrated) {
    return (
      <main className="mx-auto mt-24 w-[92%] max-w-3xl">
        <GlassCard className="text-center">
          <h1 className="font-display text-2xl font-semibold">Project not found</h1>
          <p className="mt-2 text-sm text-mist/60">
            This project may have been removed or renamed.
          </p>
          <Link
            href="/#work"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal2"
          >
            <ArrowLeft size={15} /> Back to Selected work
          </Link>
        </GlassCard>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="mx-auto mt-24 w-[92%] max-w-3xl">
        <div className="h-64 animate-pulse rounded-glass bg-white/5" />
      </main>
    );
  }

  return (
    <main className="mx-auto mt-24 w-[92%] max-w-3xl">
      <Link
        href="/#work"
        className="mb-6 inline-flex items-center gap-2 text-sm text-mist/55 transition-colors hover:text-mist"
      >
        <ArrowLeft size={15} /> Back to work
      </Link>

      <p className="text-sm text-mist/45">
        {project.period} · {project.role}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
        {project.title}
      </h1>
      <p className="mt-4 text-lg text-mist/70">{project.summary}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {project.stack.map((tech) => (
          <Badge key={tech}>{tech}</Badge>
        ))}
      </div>

      <div className="mt-8">
        <LiveFrame url={safeLiveUrl} title={project.title} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {safeRepoUrl && (
          <a
            href={safeRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/25"
          >
            <Github size={16} /> Source
          </a>
        )}
        {safeLiveUrl && (
          <a
            href={safeLiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal2"
          >
            View Live <ArrowUpRight size={16} />
          </a>
        )}
      </div>

      {project.highlights.length > 0 && (
        <GlassCard className="mt-10">
          <p className="text-sm text-mist/50">What it does</p>
          <ul className="mt-4 space-y-3">
            {project.highlights.map((point) => (
              <li key={point} className="text-mist/85">
                {point}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}
    </main>
  );
}
