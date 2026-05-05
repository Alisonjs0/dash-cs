"use client";

import { LayoutDashboard, LogOut, Zap, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { clsx } from "clsx";
import { useDashboardContext } from "@/lib/contexts/DashboardContext";

const MENU_ITEMS = [
  { icon: LayoutDashboard, label: "Análise de Calls", id: "overview", href: "/", roles: ["ADMIN"] },
  { icon: LayoutDashboard, label: "Análise de Calls", id: "historico-cs", href: "/historico-cs", roles: ["CS"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout, isMobileMenuOpen, setIsMobileMenuOpen } = useDashboardContext();

  const filteredMenuItems = MENU_ITEMS.filter(item =>
    !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      <aside
        className={clsx(
          "fixed left-0 top-0 h-screen w-64 transition-transform duration-300 z-50 bg-card flex flex-col border-r border-border",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo Section */}
        <div className="p-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 animate-float">
              <Zap size={20} className="text-white fill-current" />
            </div>
            <span className="font-black text-xl tracking-tight text-foreground italic uppercase">Wayslanne</span>
          </div>
          <button
            className="md:hidden p-2 text-slate-400 hover:text-foreground"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 mt-4 px-4 space-y-1.5">
          {filteredMenuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={clsx(
                  "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group relative",
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-accent hover:text-primary"
                )}
              >
                <item.icon size={20} className={clsx(isActive ? "text-white" : "group-hover:text-primary")} />
                <span className="font-bold text-sm tracking-tight">{item.label}</span>
                {isActive && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer / User Section */}
        <div className="p-6 border-t border-border">
          {user && (
            <div className="px-4 py-3 bg-background rounded-2xl flex items-center gap-3 border border-border">
              <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-black text-primary uppercase">
                {user.role === "ADMIN" ? "W" : user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-foreground uppercase tracking-tight truncate">
                  {user.role === "ADMIN" ? "Wayslanne" : user.name}
                </p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider truncate">{user.role}</p>
              </div>
              <LogOut
                size={16}
                className="text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                onClick={logout}
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
