"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";

export default function SecretShortcutListener() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isEditable) return;

      const isShortcut =
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        !e.altKey &&
        (e.code === "KeyV" || e.key.toLowerCase() === "v");

      if (!isShortcut) return;

      e.preventDefault();

      if (isAuthenticated()) {
        if (pathname === "/" || pathname === "/projects") {
          const el = document.getElementById("project-crud");
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          router.push("/#project-crud");
        }
        return;
      }

      if (pathname !== "/admin/login") {
        router.push("/admin/login");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pathname, router]);

  return null;
}
