"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { revealAdminPanel, toggleAdminPanel } from "@/lib/adminPanel";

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

      if (!isAuthenticated()) {
        if (pathname !== "/admin/login") {
          router.push("/admin/login");
        }
        return;
      }

      if (pathname === "/" || pathname === "/projects") {
        toggleAdminPanel();
      } else {
        revealAdminPanel();
        router.push("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [pathname, router]);

  return null;
}
