"use client";

import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { navigationItems } from "@/data/navigation";
import { useTheme } from "@/hooks/use-theme";
import type { AuthUser } from "@/types/api";
import { BrandMark } from "./brand-mark";

const notifications = [
  { title: "Leave request awaiting review", detail: "Priya Nair · 12 minutes ago", unread: true },
  { title: "Payroll run is ready", detail: "June 2026 · 1 hour ago", unread: true },
  { title: "New company announcement", detail: "Quarterly town hall · Yesterday", unread: false },
];

export function AppShell({
  user,
  logout,
  children,
}: {
  user: AuthUser;
  logout: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const visibleItems = useMemo(
    () => navigationItems.filter((item) => item.roles.includes(user.role.key)),
    [user.role.key],
  );
  const currentItem =
    visibleItems
      .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0] ?? visibleItems[0];

  const sidebar = (
    <>
      <div className={`flex h-17 items-center border-b border-slate-800 px-4 ${collapsed ? "justify-center" : "justify-between"}`}>
        {!collapsed && <div className="sidebar-brand"><BrandMark /></div>}
        <button onClick={() => setCollapsed((value) => !value)} className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:block" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden" aria-label="Close navigation"><X className="h-5 w-5" /></button>
      </div>
      <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {visibleItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} title={collapsed ? item.label : undefined} className={`group flex h-10 items-center rounded-xl text-sm font-semibold transition ${collapsed ? "justify-center px-2" : "gap-3 px-3"} ${active ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-800 p-3">
        <div className={`flex items-center rounded-xl bg-slate-800/70 p-2 ${collapsed ? "justify-center" : "gap-3"}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400 text-xs font-extrabold text-slate-950">{user.firstName[0]}{user.lastName[0]}</span>
          {!collapsed && <div className="min-w-0"><p className="truncate text-xs font-bold text-white">{user.firstName} {user.lastName}</p><p className="truncate text-[11px] text-slate-400">{user.role.name}</p></div>}
        </div>
      </div>
    </>
  );

  return (
    <div className="shell-stage min-h-screen bg-canvas text-ink">
      {mobileOpen && <button className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex bg-slate-950 transition-all duration-200 lg:translate-x-0 ${collapsed ? "w-[76px]" : "w-[252px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex w-full flex-col">{sidebar}</div>
      </aside>

      <div className={`min-h-screen transition-[padding] duration-200 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[252px]"}`}>
        <header className="sticky top-0 z-30 flex h-[58px] items-center border-b bg-[hsl(var(--panel)/0.92)] px-4 backdrop-blur-xl sm:px-5">
          <button onClick={() => setMobileOpen(true)} className="mr-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0">
            <p className="text-xs text-muted">OrbitDesk HR <span className="mx-1 text-slate-300">/</span> {currentItem?.label}</p>
            <h1 className="truncate font-display text-lg font-extrabold">{currentItem?.label}</h1>
          </div>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button className="hidden h-10 w-64 items-center gap-2 rounded-xl border bg-canvas px-3 text-left text-sm text-muted transition hover:border-slate-300 md:flex" aria-label="Open global search"><Search className="h-4 w-4" /><span>Search people, pages…</span><kbd className="ml-auto rounded border bg-[hsl(var(--panel))] px-1.5 py-0.5 text-[10px]">⌘ K</kbd></button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="rounded-xl border p-2.5 text-muted transition hover:bg-canvas" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <div className="relative">
              <button onClick={() => { setNotificationsOpen((value) => !value); setProfileOpen(false); }} className="relative rounded-xl border p-2.5 text-muted transition hover:bg-canvas" aria-label="Notifications" aria-expanded={notificationsOpen}><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-[hsl(var(--panel))]" /></button>
              {notificationsOpen && (
                <div className="absolute right-0 top-12 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border bg-[hsl(var(--panel))] shadow-panel">
                  <div className="flex items-center justify-between border-b px-4 py-3"><div><p className="text-sm font-extrabold">Notifications</p><p className="text-xs text-muted">2 unread updates</p></div><button className="text-xs font-bold text-brand">Mark all read</button></div>
                  <div>{notifications.map((item) => <div key={item.title} className="flex gap-3 border-b px-4 py-3 last:border-0"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.unread ? "bg-emerald-500" : "bg-slate-300"}`} /><div><p className="text-sm font-bold">{item.title}</p><p className="mt-1 text-xs text-muted">{item.detail}</p></div></div>)}</div>
                </div>
              )}
            </div>
            <div className="relative">
              <button onClick={() => { setProfileOpen((value) => !value); setNotificationsOpen(false); }} className="flex items-center gap-2 rounded-xl border py-1.5 pl-1.5 pr-2 text-left transition hover:bg-canvas" aria-label="Open user menu" aria-expanded={profileOpen}>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-[10px] font-extrabold text-white">{user.firstName[0]}{user.lastName[0]}</span><ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-60 rounded-2xl border bg-[hsl(var(--panel))] p-2 shadow-panel">
                  <div className="border-b px-3 py-2"><p className="text-sm font-extrabold">{user.firstName} {user.lastName}</p><p className="truncate text-xs text-muted">{user.email}</p></div>
                  <button className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-canvas"><UserRound className="h-4 w-4" /> My profile</button>
                  <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-canvas"><Settings className="h-4 w-4" /> Preferences</button>
                  <button onClick={() => void logout()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="px-4 pb-5 pt-4 sm:px-5 sm:pb-6 sm:pt-5 lg:px-6 lg:pb-7 lg:pt-5">{children}</main>
      </div>
    </div>
  );
}
