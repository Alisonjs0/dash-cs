"use client";

import { ExternalLink, Calendar, Building2, User, CheckCircle2, Clock, MoreHorizontal } from "lucide-react";
import { formatDateTime, getAvgScore, parseScore } from "../lib/utils";
import { clsx } from "clsx";

function getStatusBadge(value) {
    const v = (value || "").toLowerCase();

    if (v.includes("crítico") || v.includes("vermelho") || v.includes("🔴")) {
        return (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8A9A9]/20 text-[#A44545] border border-[#E8A9A9] text-[10px] font-black uppercase tracking-widest shadow-sm">
                🔴 Crítico
            </div>
        );
    }

    if (v.includes("desenvolvimento") || v.includes("amarelo") || v.includes("🟡")) {
        return (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2D5A4]/20 text-[#B78B3F] border border-[#F2D5A4] text-[10px] font-black uppercase tracking-widest shadow-sm">
                🟡 Desenvolvimento
            </div>
        );
    }

    if (v.includes("excelente") || v.includes("verde") || v.includes("🟢")) {
        return (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest shadow-sm">
                🟢 Excelente
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-black uppercase tracking-widest">
            {value || "Pendente"}
        </div>
    );
}

function ScoreBar({ value, row }) {
    let score = parseScore(value);
    let max = 10;

    // Check if it's from the new audit format (cabecalho.pontuacaoGeral)
    if (row && row._parsedHeader && row._parsedHeader.pontuacaoGeral) {
        const parts = row._parsedHeader.pontuacaoGeral.split("/");
        score = parseFloat(parts[0]);
        max = parseFloat(parts[1]) || 100;
    }

    if (isNaN(score)) return <span className="text-slate-300 text-[11px] font-bold">—</span>;

    const pct = Math.min((score / max) * 100, 100);
    const color = pct >= 80 ? "bg-primary" : pct >= 50 ? "bg-[#B78B3F]" : "bg-[#A44545]";
    const textColor = pct >= 80 ? "text-primary" : pct >= 50 ? "text-[#B78B3F]" : "text-[#A44545]";

    return (
        <div className="flex items-center gap-3">
            <div className="flex-1 w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${color} shadow-sm`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className={`text-[11px] font-black tabular-nums ${textColor}`}>{score}{max === 100 ? "%" : ""}</span>
        </div>
    );
}

export default function ClientTable({ data, onOpenModal, hideActions = false, activeTab }) {
    if (!data || data.length === 0) {
        return (
            <div className="text-center py-20 bg-white/5 rounded-[2rem] border border-white/5">
                <p className="text-slate-500 text-sm font-medium">Nenhuma call encontrada com os filtros aplicados.</p>
            </div>
        );
    }

    return (
        <div className="glass-card rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/5 bg-white/[0.02]">
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                                <div className="flex items-center gap-2"><Calendar size={12} /> Data</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                                <div className="flex items-center gap-2"><Building2 size={12} /> Empresa</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                                <div className="flex items-center gap-2"><User size={12} /> Closer</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Status</th>
                            {!hideActions && <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 hidden lg:table-cell">Score</th>}
                            {!hideActions && <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 text-center">Ações</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.map((row, idx) => {
                            const avg = getAvgScore(row);
                            return (
                                <tr
                                    key={idx}
                                    className="group hover:bg-slate-50 transition-all duration-200 cursor-pointer"
                                    onClick={() => onOpenModal && onOpenModal(row)}
                                >
                                    <td className="px-6 py-6">
                                        <div className="text-[11px] font-black text-slate-400 group-hover:text-primary transition-colors uppercase tracking-tight">
                                            {formatDateTime(row["Data"]).split(" ")[0]}
                                            <span className="block text-[10px] text-slate-300 mt-0.5">{formatDateTime(row["Data"]).split(" ")[1]}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="text-sm font-black text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">
                                                {row["Empresa (Cliente)"]}
                                            </div>
                                            {activeTab === "all" && row._tabType && (
                                                <span className={clsx(
                                                    "w-fit px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
                                                    row._tabType === "onboard"
                                                        ? "bg-blue-100 text-blue-600 border-blue-200"
                                                        : "bg-purple-100 text-purple-600 border-purple-200"
                                                )}>
                                                    {row._tabType === "onboard" ? "Onboard" : "Diagnóstico"}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-primary border border-border group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                                                {row["Closer"]?.charAt(0)}
                                            </div>
                                            <span className="text-xs font-black text-slate-500 uppercase tracking-tight group-hover:text-foreground transition-colors">{row["Closer"]}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        {getStatusBadge(row["Status"])}
                                    </td>
                                    {!hideActions && (
                                        <td className="px-6 py-6 hidden lg:table-cell min-w-[120px]">
                                            <ScoreBar value={avg} row={row} />
                                        </td>
                                    )}
                                    {!hideActions && (
                                        <td className="px-6 py-6" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-3">
                                                {row["Transcrição Completa"] ? (
                                                    <a
                                                        href={row["Transcrição Completa"]}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2.5 rounded-xl bg-slate-50 border border-border text-slate-400 hover:text-primary hover:bg-white hover:shadow-md transition-all"
                                                    >
                                                        <ExternalLink size={16} />
                                                    </a>
                                                ) : (
                                                    <div className="w-10 h-10 flex items-center justify-center">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                                                    </div>
                                                )}
                                                <button className="p-2 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-all">
                                                    <MoreHorizontal size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
