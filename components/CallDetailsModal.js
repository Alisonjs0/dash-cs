"use client";

import { useState, useMemo, useEffect } from "react";
import {
    X, Building2, User, Calendar, Database, ExternalLink, ShieldCheck,
    MousePointer2, Ban, Lightbulb, Mic2, Scale, FileText, Target, Activity, Award, Zap, Flame,
    Copy, Check, Search, MessageSquare
} from "lucide-react";
import { formatDateTime, SCORE_KEYS, parseScore, parseAuditList, parseAuditHeader } from "@/lib/utils";
import { clsx } from "clsx";

const SCORE_ANALYSIS_MAP = {
    "Adesão ao Script": ["Script Analise", "Adesao Analise", "AdesÃ£o Analise", "Adesão Analise", "Adesão analise"],
    "Conexão/Rapport": ["Rapport analise", "Rapport Analise", "Conexão Analise", "Conexão analise"],
    "Apres. Autoridade": ["Autoridade Analise", "Autoridade analise", "Apresentação Analise", "ApresentaÃ§Ã£o Analise"],
    "Entendimento Dores": ["Dores Analise", "Dores analise", "Entendimento Dores Analise"],
    "Apres. Solução": ["Solução Analise", "Solução Anallise", "Solucao Analise", "Solução analise", "SoluÃ§Ã£o Anallise"],
    "Pitch": ["Pitch analise", "Pitch Analise"],
    "Negociação": ["Negociação Analise", "Negociacao Analise", "NegociaÃ§Ã£o Analise", "Negociação analise"],
    "Fechamento": ["Fechamento Analise", "Fechamento analise", "Fechamento Analise"],
    "Confiança": ["Confiança Analise", "Confianca Analise", "ConfianÃ§a analise", "Confiança analise"],
    "CTA": ["Cta Analise", "CTA Analise", "CTA analise", "Cta analise"],
    "Objeções": ["Objeções Analise", "Objecoes Analise", "ObjeÃ§Ãµes Analise", "Objeções analise"],
};

const TranscriptRenderer = ({ text }) => {
    if (!text) return null;

    const blocks = useMemo(() => {
        const result = [];
        const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
        let currentTable = null;

        lines.forEach(line => {
            if (line.startsWith('|')) {
                if (line.includes('---')) return;

                if (!currentTable) {
                    currentTable = { type: 'table', headers: [], rows: [] };
                    result.push(currentTable);
                }

                const cells = line.split('|').map(c => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);

                if (currentTable.headers.length === 0) {
                    currentTable.headers = cells;
                } else {
                    currentTable.rows.push(cells);
                }
            } else {
                currentTable = null;
                result.push({ type: 'line', content: line });
            }
        });
        return result;
    }, [text]);

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            {blocks.map((block, idx) => {
                if (block.type === 'table') {
                    return (
                        <div key={idx} className="my-8 overflow-hidden rounded-2xl border border-border bg-slate-50 shadow-sm">
                            <div className="overflow-x-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-100 border-b border-border">
                                            {block.headers.map((h, i) => (
                                                <th key={i} className="px-6 py-4 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                                                    {h.replace(/\*\*/g, '')}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {block.rows.map((row, i) => (
                                            <tr key={i} className="group hover:bg-white transition-colors">
                                                {row.map((cell, j) => {
                                                    const cleanCell = cell.replace(/\*\*/g, '');
                                                    const isScore = cleanCell.includes('/10');
                                                    const isPercentage = cleanCell.includes('%');
                                                    return (
                                                        <td key={j} className="px-6 py-4">
                                                            <span className={clsx(
                                                                "text-xs font-black",
                                                                isScore || isPercentage ? "text-primary" : "text-slate-500",
                                                                isScore && !cleanCell.startsWith('0/') && "text-primary"
                                                            )}>
                                                                {cleanCell}
                                                            </span>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                }

                const line = block.content;
                const cleanLine = line.replace(/\*\*/g, '');

                if (line.startsWith('# ')) {
                    return <h2 key={idx} className="text-2xl font-black text-white mt-8 mb-4 border-b border-primary/20 pb-2 uppercase italic tracking-tight">{line.replace('# ', '')}</h2>;
                }

                if (line.startsWith('### ') || line.startsWith('## ')) {
                    const content = line.replace(/^#+ /, '');
                    let colorClass = "text-primary";
                    if (content.toLowerCase().includes("dor")) colorClass = "text-amber-400";
                    if (content.toLowerCase().includes("plano") || content.toLowerCase().includes("ação")) colorClass = "text-emerald-400";
                    if (content.toLowerCase().includes("objetivo")) colorClass = "text-red-400";

                    return <h3 key={idx} className={clsx("text-base font-black uppercase tracking-[0.2em] mt-6 mb-2 flex items-center gap-3", colorClass)}>
                        <div className="w-1.5 h-1.5 rounded-full bg-current" />
                        {content}
                    </h3>;
                }

                if (line.startsWith('**') && line.endsWith('**') && line.length < 100) {
                    return <div key={idx} className="bg-white/5 border border-white/5 p-3 rounded-xl mb-2 font-bold text-slate-200 text-sm">
                        {cleanLine}
                    </div>;
                }

                if (line.startsWith('* ') || line.startsWith('- ')) {
                    return (
                        <div key={idx} className="flex gap-3 ml-4 mb-1 group">
                            <span className="text-primary mt-1 opacity-50 group-hover:opacity-100 transition-opacity">•</span>
                            <span className="text-slate-300 leading-relaxed text-sm">{cleanLine.replace(/^[*|-] /, '')}</span>
                        </div>
                    );
                }

                if (line.startsWith('> ')) {
                    return <blockquote key={idx} className="border-l-2 border-primary/20 pl-4 my-4 italic text-slate-400 leading-relaxed text-sm font-medium">
                        {cleanLine.replace(/^> /, '')}
                    </blockquote>;
                }

                return <p key={idx} className="text-slate-300 leading-relaxed mb-2 text-sm font-medium opacity-80">{cleanLine}</p>;
            })}
        </div>
    );
};

function AuditList({ title, items, colorClass, icon: Icon }) {
    const parsedItems = parseAuditList(items);
    if (parsedItems.length === 0) return null;

    return (
        <div className="space-y-4">
            <h4 className={clsx("text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-2", colorClass)}>
                <Icon size={12} /> {title}
            </h4>
            <div className={clsx("border p-6 rounded-[2.5rem] space-y-6 bg-slate-50 border-border shadow-sm")}>
                {parsedItems.map((item, idx) => {
                    // Handle complex objects (with status, observacao, etc.)
                    if (typeof item === 'object' && item !== null) {
                        const titleText = item._text || item.etapa || item.item || "Item";
                        const status = (item.status || "").toUpperCase();
                        const obs = item.observacao || item.detalhe || item.justificativa;

                        return (
                            <div key={idx} className="space-y-2 group">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className={clsx(
                                            "w-2 h-2 rounded-full shrink-0 shadow-sm",
                                            status === "OK" || status === "CONCLUÍDO" || status === "SIM" ? "bg-emerald-400" :
                                                status === "PENDENTE" || status === "EM ANDAMENTO" ? "bg-amber-400" :
                                                    status === "FALHA" || status === "NÃO" || status === "CRÍTICO" ? "bg-rose-400" :
                                                        colorClass.replace("text-", "bg-")
                                        )} />
                                        <span className="text-[13px] font-black uppercase tracking-tight text-foreground">{titleText}</span>
                                    </div>
                                    {status && (
                                        <span className={clsx(
                                            "text-[9px] font-black px-2 py-0.5 rounded-md border shadow-sm",
                                            status === "OK" || status === "CONCLUÍDO" || status === "SIM" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                                status === "PENDENTE" || status === "EM ANDAMENTO" ? "bg-amber-50 text-amber-600 border-amber-100" :
                                                    "bg-slate-100 text-slate-500 border-border"
                                        )}>
                                            {status}
                                        </span>
                                    )}
                                </div>
                                {obs && (
                                    <p className="text-[14px] text-slate-500 leading-relaxed font-bold italic pl-4.5 border-l-2 border-slate-200 ml-1 py-0.5">
                                        {obs}
                                    </p>
                                )}
                            </div>
                        );
                    }

                    const text = String(item);
                    // Match pattern: *Title*: Description or **Title**: Description
                    const match = text.match(/^\*+([^*]+)\*+[:\s-]*(.*)/s);

                    if (match) {
                        let [, itemTitle, itemDesc] = match;

                        // Handle weight (peso) in title or description
                        let weight = "";
                        const weightMatch = itemTitle.match(/\(peso:\s*(\d+%)\)/i) || itemDesc.match(/\(peso:\s*(\d+%)\)/i);
                        if (weightMatch) {
                            weight = weightMatch[1];
                            itemTitle = itemTitle.replace(/\(peso:\s*\d+%\)/i, "");
                            itemDesc = itemDesc.replace(/\(peso:\s*\d+%\)/i, "");
                        }

                        return (
                            <div key={idx} className="space-y-1.5 group">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className={clsx("w-1.5 h-1.5 rounded-full shrink-0", colorClass.replace("text-", "bg-"))} />
                                        <span className={clsx("text-[13px] font-black uppercase tracking-tight", colorClass)}>{itemTitle.trim()}</span>
                                    </div>
                                    {weight && (
                                        <span className="text-[10px] font-black px-2 py-1 bg-white rounded-full border border-border text-slate-400 shadow-sm">{weight}</span>
                                    )}
                                </div>
                                <p className="text-[15px] text-slate-600 leading-relaxed font-medium pl-3.5 group-hover:text-slate-900 transition-colors">
                                    {itemDesc.trim()}
                                </p>
                            </div>
                        );
                    }

                    // Fallback for simple list items that might still have weight
                    let textClean = text.replace(/^\*/, '').trim();
                    let weightFallback = "";
                    const weightMatchFallback = textClean.match(/\(peso:\s*(\d+%)\)/i);
                    if (weightMatchFallback) {
                        weightFallback = weightMatchFallback[1];
                        textClean = textClean.replace(/\(peso:\s*\d+%\)/i, "");
                    }

                    return (
                        <div key={idx} className="flex gap-3 group items-center justify-between">
                            <div className="flex gap-3">
                                <span className={clsx("mt-1 opacity-40 group-hover:opacity-100 transition-opacity", colorClass)}>•</span>
                                <span className="text-slate-600 leading-relaxed text-[15px] font-medium group-hover:text-slate-900">{textClean}</span>
                            </div>
                            {weightFallback && (
                                <span className="text-[10px] font-black px-2 py-1 bg-white rounded-full border border-border text-slate-400 shadow-sm">{weightFallback}</span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function CallDetailsModal({ isOpen, onClose, row }) {
    const [isCopied, setIsCopied] = useState(false);
    if (!isOpen || !row) return null;

    const header = row._parsedHeader || {};
    const score = header.pontuacaoGeral || "0/100";
    const [scoreVal, scoreMax] = score.split("/").map(Number);
    const scorePct = Math.min((scoreVal / (scoreMax || 100)) * 100, 100);
    const isOnboard = row._tabType === "onboard" || !!row["checklist"];
    const hasSidebar = isOnboard && (
        row["acaoImediataRecomendada"] ||
        row["lifetime"] ||
        row["churn"]
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4 bg-slate-900/40 backdrop-blur-md">
            <div className="bg-white w-full h-full md:max-w-6xl md:h-[90vh] flex flex-col md:rounded-[3rem] border-none md:border md:border-border shadow-2xl relative overflow-hidden reveal-rise">
                {/* Header */}
                <div className="flex-shrink-0 p-8 md:p-10 border-b border-border bg-slate-50 flex items-center justify-between gap-6">
                    <div className="space-y-4 max-w-[80%]">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                <Building2 size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight uppercase">
                                    {header.cliente || "Empresa Não Informada"}
                                </h2>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 mt-1">
                                    <User size={12} /> {row["Closer"] || "CS Não Informado"}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-border rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-500 shadow-sm">
                                <Calendar size={12} className="text-primary" /> {row["Data"] || "Data Pendente"}
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/10 rounded-xl text-[10px] font-black uppercase tracking-wider text-primary shadow-sm">
                                <Activity size={12} /> Score: {score}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className={clsx(
                            "hidden md:flex items-center gap-3 px-6 py-3 rounded-2xl border font-black text-[10px] uppercase tracking-[0.2em] shadow-sm",
                            scorePct >= 90 ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                                scorePct >= 70 ? "bg-amber-50 text-amber-600 border-amber-100" :
                                    "bg-rose-50 text-rose-600 border-rose-100"
                        )}>
                            <div className={clsx(
                                "w-2 h-2 rounded-full animate-pulse",
                                scorePct >= 90 ? "bg-emerald-500" :
                                    scorePct >= 70 ? "bg-amber-500" :
                                        "bg-rose-500"
                            )} />
                            {header.classificacao || "Pendente"}
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center transition-colors text-slate-400 hover:text-slate-600"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 md:p-10 overflow-y-auto custom-scrollbar flex-1 bg-background/50">
                    <div className={clsx(
                        "max-w-7xl mx-auto pb-12 flex flex-col gap-8",
                        hasSidebar ? "lg:flex-row" : "w-full"
                    )}>
                        {/* Main Content Area (Left) */}
                        <div className={clsx(
                            "space-y-8 min-w-0",
                            hasSidebar ? "flex-1" : "w-full"
                        )}>
                            {/* Resumo Executivo - Destaque */}
                            {row["resumoExecutivo"] && (
                                <div className="space-y-4">
                                    <h4 className="text-[11px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                                        <Activity size={12} /> Resumo Executivo
                                    </h4>
                                    <div className="bg-card border border-border p-8 rounded-[2.5rem] shadow-sm">
                                        <p className="text-[17px] text-foreground leading-relaxed font-black italic">
                                            "{row["resumoExecutivo"]}"
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Grid de Análise Principal */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <AuditList
                                    title="Pontos Fortes"
                                    items={row["pontosFortes"]}
                                    colorClass="text-primary"
                                    icon={Award}
                                />
                                <AuditList
                                    title="Falhas Críticas"
                                    items={row["falhasCriticas"]}
                                    colorClass="text-[#A44545]"
                                    icon={Ban}
                                />
                            </div>

                            {/* Ações e Alertas */}
                            <div className="space-y-8">
                                <AuditList
                                    title="Ações de Melhoria"
                                    items={row["acoesMelhoria"]}
                                    colorClass="text-primary"
                                    icon={Lightbulb}
                                />
                                <AuditList
                                    title="Alertas & Observações"
                                    items={row["alertas"]}
                                    colorClass="text-[#B78B3F]"
                                    icon={Activity}
                                />
                            </div>

                            {/* Status e Checklist - Moved here for better space usage */}
                            {(parseAuditList(row["etapas"]).length > 0 || (isOnboard && row["checklist"])) && (
                                <div className="space-y-8 pt-8 border-t border-border">
                                    <AuditList
                                        title="Etapas da Reunião"
                                        items={row["etapas"]}
                                        colorClass="text-primary"
                                        icon={Database}
                                    />

                                    {isOnboard && row["checklist"] && (
                                        <AuditList
                                            title="Checklist de Implementação"
                                            items={row["checklist"]}
                                            colorClass="text-primary"
                                            icon={ShieldCheck}
                                        />
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Sidebar Area (Right) */}
                        {hasSidebar && (
                            <div className="lg:w-[380px] space-y-8">
                                {/* Ação Imediata - Top Priority */}
                                {row["acaoImediataRecomendada"] && (
                                    <div className="space-y-4">
                                        <h4 className="text-[11px] font-black text-[#A44545] uppercase tracking-[0.3em] flex items-center gap-2">
                                            <Flame size={12} className="animate-pulse" /> Ação Imediata Recomendada
                                        </h4>
                                        <div className="bg-[#E8A9A9]/20 border border-[#E8A9A9] p-8 rounded-[2.5rem] shadow-md relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#A44545]" />
                                            <p className="text-[16px] text-[#A44545] leading-relaxed font-black italic">
                                                {row["acaoImediataRecomendada"]}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Perspectiva e Churn */}
                                <div className="space-y-8">
                                    {row["lifetime"] && (() => {
                                        const lt = parseAuditHeader(row["lifetime"]);
                                        return (
                                            <div className="space-y-4">
                                                <h4 className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-2">
                                                    <Target size={12} /> Perspectiva de Lifetime
                                                </h4>
                                                <div className="bg-card border border-border p-6 rounded-[2.5rem] space-y-6 shadow-sm">
                                                    {lt.perfil && (
                                                        <div>
                                                            <span className="text-[10px] font-black text-primary uppercase block mb-1 opacity-60">Perfil</span>
                                                            <div className="text-base font-black text-foreground uppercase italic">{lt.perfil}</div>
                                                        </div>
                                                    )}
                                                    {lt.justificativa && (
                                                        <div className="border-t border-border pt-4">
                                                            <p className="text-sm text-slate-500 leading-relaxed font-black">{lt.justificativa}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {row["churn"] && (() => {
                                        const churn = parseAuditHeader(row["churn"]);
                                        const sinais = Array.isArray(churn.sinais) ? churn.sinais : [];
                                        return (
                                            <div className="space-y-4">
                                                <h4 className="text-[11px] font-black text-[#A44545] uppercase tracking-[0.3em] flex items-center gap-2">
                                                    <Activity size={12} /> Risco de Churn
                                                </h4>
                                                <div className="bg-slate-50 border border-border p-6 rounded-[2.5rem] space-y-4">
                                                    <div className="flex items-center justify-between border-b border-border pb-3">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase">Nível Geral</span>
                                                        <span className="text-sm font-black text-[#A44545] uppercase italic">{churn.nivelGeral || "Analisando"}</span>
                                                    </div>
                                                    {sinais.length > 0 && (
                                                        <div className="space-y-4">
                                                            {sinais.map((s, idx) => (
                                                                <div key={idx} className="space-y-2">
                                                                    <div className="flex items-start gap-2">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-[#A44545] mt-1.5 shrink-0" />
                                                                        <p className="text-sm text-foreground font-black leading-tight uppercase tracking-tight">{s.sinal}</p>
                                                                    </div>
                                                                    <p className="text-[11px] text-slate-500 font-bold italic pl-3.5">{s.oQuePodeAcontecer}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-shrink-0 p-6 md:p-8 border-t border-border bg-slate-50 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        {(() => {
                            // Ultra-robust search for links in the row object keys
                            const findLink = (keywords) => {
                                // 1. Check known specific keys first (highest priority)
                                for (const kw of keywords) {
                                    if (row[kw]) return row[kw];
                                    if (header[kw]) return header[kw];
                                }

                                // 2. Dynamic search in row keys
                                const rowKey = Object.keys(row).find(key =>
                                    keywords.some(kw => key.toLowerCase().includes(kw.toLowerCase()))
                                );
                                if (rowKey && row[rowKey] && String(row[rowKey]).startsWith('http')) return row[rowKey];

                                // 3. Dynamic search in header keys
                                const headerKey = Object.keys(header).find(key =>
                                    keywords.some(kw => key.toLowerCase().includes(kw.toLowerCase()))
                                );
                                if (headerKey && header[headerKey] && String(header[headerKey]).startsWith('http')) return header[headerKey];

                                return null;
                            };

                            const reportKeywords = ["Link do Relatório", "Link do Relatorio", "Relatório", "Relatorio", "Link Relatório", "Relatorio Link", "linkRelatorio"];
                            const transcriptKeywords = ["Transcrição Completa", "Transcricao Completa", "Transcrição", "Transcricao", "Link Transcrição", "Transcricao Link", "linkTranscricao", "Transcrição da Call"];

                            const reportLink = findLink(reportKeywords);
                            const transcriptLink = findLink(transcriptKeywords);

                            return (
                                <>
                                    <a
                                        href={reportLink || "#"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={clsx(
                                            "flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex-1 md:flex-none",
                                            reportLink
                                                ? "bg-white border border-primary/20 text-primary hover:bg-primary/5 shadow-sm"
                                                : "bg-slate-100 text-slate-400 cursor-not-allowed opacity-50 border border-border"
                                        )}
                                    >
                                        <FileText size={14} /> Relatório
                                    </a>
                                    <a
                                        href={transcriptLink || "#"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={clsx(
                                            "flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex-1 md:flex-none",
                                            transcriptLink
                                                ? "bg-white border border-primary/20 text-primary hover:bg-primary/5 shadow-sm"
                                                : "bg-slate-100 text-slate-400 cursor-not-allowed opacity-50 border border-border"
                                        )}
                                    >
                                        <MessageSquare size={14} /> Transcrição
                                    </a>
                                </>
                            );
                        })()}
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full md:w-auto px-10 py-3 rounded-xl bg-primary text-white font-black text-[10px] uppercase tracking-widest transition-all hover:bg-primary/90 shadow-lg shadow-primary/20"
                    >
                        Fechar Auditoria
                    </button>
                </div>
            </div>
        </div>
    );
}

