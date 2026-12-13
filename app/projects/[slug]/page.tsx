import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LiquidGlassBackground from "@/components/effects/LiquidGlassBackground";
import ProjectDetailClient from "@/components/sections/ProjectDetailClient";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  return (
    <>
      <LiquidGlassBackground />
      <Navbar />
      <ProjectDetailClient slug={params.slug} />
      <Footer />
    </>
  );
}
