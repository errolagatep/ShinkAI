"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FlipHorizontal,
  MessageSquare,
  BarChart3,
  Trophy,
  BookOpen,
  Settings,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/study/flashcards", icon: FlipHorizontal, label: "Flashcards" },
  { href: "/study", icon: BookOpen, label: "Study Modes" },
  { href: "/chat", icon: MessageSquare, label: "AI Tutor" },
  { href: "/progress", icon: BarChart3, label: "Progress" },
  { href: "/achievements", icon: Trophy, label: "Achievements" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-56 flex-col bg-sidebar border-r border-sidebar-border z-40 transition-all duration-300">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center lg:justify-start px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground font-bold text-sm ja">日</span>
          </div>
          <span className="hidden lg:block font-bold text-sm text-sidebar-foreground truncate">
            AI Tutor
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className="size-4.5 shrink-0" />
              <span className="hidden lg:block truncate">{item.label}</span>
              {active && (
                <div className="hidden lg:block ml-auto size-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Study shortcut */}
      <div className="p-2 border-t border-sidebar-border">
        <Link
          href="/study/flashcards"
          title="Study Now"
          className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-sm font-semibold transition-all duration-150"
        >
          <Layers className="size-4.5 shrink-0" />
          <span className="hidden lg:block">Study Now</span>
        </Link>
      </div>
    </aside>
  );
}
