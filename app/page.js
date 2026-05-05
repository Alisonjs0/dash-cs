"use client";

import { useState, useMemo } from "react";
import DashboardContent from "@/components/DashboardContent";
import DashboardStats from "@/components/DashboardStats";
import ClientTable from "@/components/ClientTable";
import { useDashboardContext } from "@/lib/contexts/DashboardContext";
import {
    X, Filter, Search, Trophy, TrendingUp, Video, User,
    Calendar, Building2, Database, ExternalLink, ShieldCheck,
    ChevronLeft, ChevronRight
} from "lucide-react";
import { isClosed, parseRowDate, SCORE_KEYS, parseScore } from "@/lib/utils";
import { clsx } from "clsx";
import CallDetailsModal from "@/components/CallDetailsModal";

export default function Home() {
    const {
        data,
        loading,
        lastUpdated,
        sheetUrl,
        setSheetUrl,
        sheetInputValue,
        setSheetInputValue,
        fetchData,
        closers,
        activeTab,
        setActiveTab,
    } = useDashboardContext();

    // Local Filter State
    const [searchTerm, setSearchTerm] = useState("");
    const [sdrFilter, setSdrFilter] = useState("all");
    const [meetingFilter, setMeetingFilter] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [hideUseless, setHideUseless] = useState(true);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 20;

    // Reset pagination on filter change
    useMemo(() => {
        setCurrentPage(1);
    }, [searchTerm, sdrFilter, meetingFilter, dateFrom, dateTo, statusFilter, hideUseless]);

    // Memoized Filtered Data
    const filteredData = useMemo(() => {
        const filtered = data.filter((item) => {
            const empresa = (item["Empresa (Cliente)"] || "").toLowerCase();
            const closer = (item["Closer"] || "").toLowerCase();
            const status = (item["Status"] || "").toLowerCase();
            const header = item._parsedHeader || {};
            
            // Search filters
            const matchesSearch = empresa.includes(searchTerm.toLowerCase()) || (header.cliente || "").toLowerCase().includes(searchTerm.toLowerCase());
            const matchesSdr = sdrFilter === "all" || closer === sdrFilter.toLowerCase();
            const matchesStatus = statusFilter === "all" || status.includes(statusFilter.toLowerCase());
            
            // Date filters
            let rowDate = parseRowDate(item["Data"] || header.dataReuniao);

            const matchesFrom = !dateFrom || (rowDate !== null && rowDate >= new Date(dateFrom).getTime());
            const matchesTo = !dateTo || (rowDate !== null && rowDate <= new Date(dateTo + "T23:59:59").getTime());
            
            return matchesSearch && matchesSdr && matchesStatus && matchesFrom && matchesTo;
        });

        // Sort by date (desc) if available, otherwise keep sheet order
        return [...filtered].reverse();
    }, [data, searchTerm, sdrFilter, dateFrom, dateTo]);

    // Paginated Data
    const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredData.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredData, currentPage]);

    // Memoized Stats
    const stats = useMemo(() => {
        const total = filteredData.length;
        const criticalCount = filteredData.filter((row) => (row["Status"] || "").includes("Crítico") || (row["Status"] || "").includes("🔴")).length;
        const excellentCount = filteredData.filter((row) => (row["Status"] || "").includes("Excelente") || (row["Status"] || "").includes("🟢")).length;
        const conversionRate = total > 0 ? Math.round((excellentCount / total) * 100) : 0;

        let scoreSum = 0, scoreCount = 0;
        filteredData.forEach((row) => {
            if (row._parsedHeader && row._parsedHeader.pontuacaoGeral) {
                const score = parseFloat(row._parsedHeader.pontuacaoGeral.split("/")[0]);
                if (!isNaN(score)) {
                    scoreSum += score;
                    scoreCount++;
                }
            }
        });
        const avgScore = scoreCount > 0 ? (scoreSum / scoreCount).toFixed(1) : "—";

        return { total, closedCount: excellentCount, conversionRate, avgScore };
    }, [filteredData]);

    // Memoized Ranking
    const ranking = useMemo(() => {
        const sdrRank = Object.entries(
            filteredData.reduce((acc, row) => {
                const sdr = row["Closer"] || "Não informado";
                if (!acc[sdr]) acc[sdr] = 0;
                if (isClosed(row["Status"])) acc[sdr] += 1;
                return acc;
            }, {})
        )
            .map(([name, meetings]) => ({ name, meetings }))
            .sort((a, b) => b.meetings - a.meetings || a.name.localeCompare(b.name, "pt-BR"));

        return { sdrRank };
    }, [filteredData]);

    // Modal State
    const [rankingModalOpen, setRankingModalOpen] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalRow, setModalRow] = useState(null);

    const openModal = (row) => {
        setModalRow(row);
        setModalOpen(true);
    };

    return (
        <>
            <DashboardContent
                loading={loading}
                lastUpdated={lastUpdated}
                onRefresh={() => fetchData(sheetUrl)}
            >
                <div className="w-full space-y-8 py-6 md:py-10 px-4 md:pl-8 md:pr-10">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase italic leading-tight">Análise de Calls</h1>
                                <p className="text-muted-foreground font-black text-[11px] uppercase tracking-widest flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Monitoramento de qualidade e performance</p>
                            </div>
                            
                            <div className="flex bg-slate-100 p-1.5 rounded-[1.25rem] border border-border w-fit shadow-sm">
                                <button 
                                    onClick={() => setActiveTab("onboard")}
                                    className={clsx(
                                        "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                        activeTab === "onboard" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:text-primary"
                                    )}
                                >
                                    Onboard
                                </button>
                                <button 
                                    onClick={() => setActiveTab("diagnostico")}
                                    className={clsx(
                                        "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                        activeTab === "diagnostico" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:text-primary"
                                    )}
                                >
                                    Diagnóstico
                                </button>
                                <button 
                                    onClick={() => setActiveTab("all")}
                                    className={clsx(
                                        "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                        activeTab === "all" ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:text-primary"
                                    )}
                                >
                                    Ver Tudo
                                </button>
                            </div>
                        </div>
                    </div>

                    <DashboardStats stats={stats} />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-3 space-y-6">
                            <div className="bg-card p-8 rounded-[2.5rem] border border-border shadow-sm sticky top-24">
                                <div className="flex items-center gap-2 mb-6"><Filter size={18} className="text-primary" /><h3 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Filtros Avançados</h3></div>
                                <div className="space-y-5">
                                    <div className="space-y-1.5"><label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Buscar Empresa</label><div className="relative group"><Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" /><input type="text" placeholder="Ex: Acme Corp..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-50 border border-border rounded-xl py-3 pl-10 pr-4 text-xs text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:bg-white transition-all shadow-inner" /></div></div>
                                    <div className="space-y-1.5"><label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Filtrar por CS</label><select value={sdrFilter} onChange={(e) => setSdrFilter(e.target.value)} className="w-full bg-slate-50 border border-border rounded-xl py-3 px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer shadow-inner font-bold"><option value="all">Todos os CSs</option>{closers.map(s => (<option key={s} value={s}>{s}</option>))}</select></div>
                                    <div className="space-y-1.5"><label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Classificação</label><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full bg-slate-50 border border-border rounded-xl py-3 px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer shadow-inner font-bold"><option value="all">Todas as Classificações</option><option value="excelente">🟢 Excelente</option><option value="desenvolvimento">🟡 Desenvolvimento</option><option value="crítico">🔴 Crítico</option></select></div>
                                    <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Data Início</label><input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full bg-slate-50 border border-border rounded-xl py-3 px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 shadow-inner font-bold" /></div><div className="space-y-1.5"><label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Data Fim</label><input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full bg-slate-50 border border-border rounded-xl py-3 px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 shadow-inner font-bold" /></div></div>
                                    
                                    <div className="pt-2">
                                        <label className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-border cursor-pointer hover:bg-white transition-all select-none shadow-inner">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-foreground uppercase tracking-widest">Limpeza Automática</span>
                                                <span className="text-[9px] text-slate-400 font-black uppercase mt-1">Ocultar calls sem utilidade</span>
                                            </div>
                                            <div className="relative">
                                                <input 
                                                    type="checkbox" 
                                                    className="sr-only peer" 
                                                    checked={hideUseless}
                                                    onChange={(e) => setHideUseless(e.target.checked)}
                                                />
                                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-9 space-y-6">
                            <section className="bg-card rounded-[3rem] border border-border shadow-2xl overflow-hidden relative">
                                <div className="p-8 border-b border-border bg-slate-50 flex items-center justify-between">
                                    <h3 className="text-xl font-black text-foreground uppercase italic tracking-tight">Fluxo de Reuniões</h3>
                                    <div className="hidden sm:flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-border shadow-sm">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Database ativo
                                    </div>
                                </div>
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-y border-border">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Página <span className="text-foreground">{currentPage}</span> de <span className="text-foreground">{totalPages}</span></div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary hover:shadow-md transition-all disabled:opacity-30 disabled:cursor-not-allowed group"><ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />Anterior</button>
                                            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary hover:shadow-md transition-all disabled:opacity-30 disabled:cursor-not-allowed group">Próximo<ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" /></button>
                                        </div>
                                    </div>
                                )}
                                <ClientTable data={paginatedData} onOpenModal={openModal} activeTab={activeTab} />
                            </section>
                        </div>
                    </div>
                </div>
            </DashboardContent>

            {rankingModalOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#020617]/80 backdrop-blur-md">
                    <div className="glass-card max-w-2xl w-full max-h-[80vh] flex flex-col rounded-[2.5rem] border border-white/10 relative reveal-rise overflow-hidden">
                        <div className="flex justify-between items-center p-8 border-b border-white/5 bg-white/[0.02]">
                            <div className="flex items-center gap-3"><Trophy size={28} className="text-amber-400" /><h3 className="text-2xl font-black text-white tracking-tight uppercase italic">Hall da Fama</h3></div>
                            <button onClick={() => setRankingModalOpen(false)} className="p-2 rounded-full hover:bg-white/5 text-slate-500 transition-colors"><X size={20} /></button>
                        </div>
                        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 space-y-8">
                            <div><h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">🏆 Melhores em Conversão</h4><div className="space-y-3">{ranking.sdrRank.map((item, idx) => (<div key={item.name} className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-2xl p-4 group hover:border-primary/30 transition-all"><div className="flex items-center gap-4"><span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${idx === 0 ? 'bg-amber-400/20 text-amber-400' : idx === 1 ? 'bg-slate-300/20 text-slate-300' : 'bg-orange-400/20 text-orange-400'}`}>{idx + 1}</span><span className="text-sm font-bold text-slate-200">{item.name}</span></div><div className="text-right"><span className="text-sm font-black text-white">{item.meetings}</span><span className="text-[10px] text-slate-500 block font-bold uppercase tracking-widest">Fechamentos</span></div></div>))}</div></div>
                        </div>
                        <div className="p-6 bg-white/[0.02] border-t border-white/5 text-center"><button onClick={() => setRankingModalOpen(false)} className="text-xs font-bold text-slate-500 hover:text-white uppercase transition-colors">Fechar Ranking</button></div>
                    </div>
                </div>
            )}

            <CallDetailsModal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                row={modalRow} 
            />
        </>
    );
}
