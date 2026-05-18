"use client";

import { Search, Bell, RefreshCcw, Database, Menu } from "lucide-react";
import { useDashboardContext } from "@/lib/contexts/DashboardContext";
import { clsx } from "clsx";

export default function DashboardContent({ children, loading, lastUpdated, onRefresh, onSheetSettings }) {
  const { setIsMobileMenuOpen, toggleSidebar, isSidebarCollapsed } = useDashboardContext();
  return (
    <div className="flex-1 min-w-0 max-w-full h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Top Header / Search Bar */}
      <header className="flex-shrink-0 z-40 h-20 bg-card/80 backdrop-blur-xl border-b border-border px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            className="md:hidden p-2 rounded-xl bg-slate-100 border border-border text-slate-500 hover:text-primary"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          
          <button 
            className="hidden md:block p-2 rounded-xl bg-slate-100 border border-border text-slate-500 hover:text-primary transition-all"
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? "Expandir menu" : "Recolher menu"}
          >
            <Menu size={20} />
          </button>
        </div>
        
        <div className="flex-1" />

        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex flex-col items-end mr-4">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">Ultima Atualização</span>
            <span className="text-xs font-black text-foreground uppercase italic tracking-tight">
              {lastUpdated ? lastUpdated.toLocaleTimeString("pt-BR") : "---"}
            </span>
          </div>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-100 border border-border text-slate-500 hover:text-primary hover:bg-white transition-all relative group shadow-sm"
            title="Atualizar dados"
          >
            <RefreshCcw size={18} className={loading ? "animate-spin" : "group-hover:scale-110"} />
          </button>

          <button
            onClick={onSheetSettings}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all text-xs font-black uppercase tracking-widest group shadow-lg shadow-primary/20"
          >
            <Database size={16} className="group-hover:scale-110" />
            <span className="hidden sm:inline">Planilha</span>
          </button>

          <div className="w-px h-6 bg-border mx-1" />

          <button className="p-2.5 rounded-xl bg-slate-100 border border-border text-slate-500 hover:text-primary hover:bg-white transition-all relative shadow-sm">
            <Bell size={18} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-0 scroll-smooth transition-all duration-500 bg-background">
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
