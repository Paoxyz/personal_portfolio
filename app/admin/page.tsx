"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import LiquidGlassBackground from "@/components/effects/LiquidGlassBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProjectCrudSection from "@/components/sections/ProjectCrudSection";
import { useAuthState } from "@/lib/usePortfolioStore";

export default function AdminPage() {
  const router = useRouter();
  const { isAuthed, hydrated } = useAuthState();

  useEffect(() => {
    if (hydrated && !isAuthed) {
      router.replace("/admin/login");
    }
  }, [hydrated, isAuthed, router]);

  if (!hydrated || !isAuthed) {
    return null;
  }

  return (
    <>
      <LiquidGlassBackground />
      <Navbar />
      <main>
        <div className="mx-auto mt-10 w-[92%] max-w-5xl">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-sm text-mist/60 transition-colors hover:text-mist"
          >
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
        </div>
        <ProjectCrudSection />
      </main>
      <Footer />
    </>
  );
}
