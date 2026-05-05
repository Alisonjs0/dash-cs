"use client";

import { Video, CalendarCheck, TrendingUp, ArrowUpRight, Zap } from "lucide-react";
import { clsx } from "clsx";

export default function DashboardStats({ stats }) {
    const { total, closedCount, conversionRate, avgScore } = stats;

    const cards = [
        {
            title: "Total Auditorias",
            value: total,
            sub: "Reuniões analisadas",
            icon: Video,
            color: "text-primary",
            bg: "bg-primary/10",
            border: "border-primary/20",
            trend: "Ativo",
        },
        {
            title: "Nível Excelente",
            value: closedCount,
            sub: `${conversionRate}% do total`,
            icon: CalendarCheck,
            color: "text-primary",
            bg: "bg-primary/10",
            border: "border-primary/20",
            trend: "Qualidade",
        },
        {
            title: "Score Médio",
            value: avgScore,
            sub: "Desempenho geral CS",
            icon: Zap,
            color: "text-[#B78B3F]",
            bg: "bg-[#F2D5A4]/20",
            border: "border-[#F2D5A4]/40",
            trend: "Meta: 85%",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {cards.map((card, idx) => (
                <div
                    key={idx}
                    className="bg-card p-8 rounded-[2.5rem] flex flex-col justify-between relative overflow-hidden group hover:shadow-xl transition-all duration-300 cursor-default border border-border"
                >
                    <div className="flex justify-between items-start z-10">
                        <div className={clsx("p-4 rounded-2xl border transition-all group-hover:scale-110", card.bg, card.border)}>
                            <card.icon className={clsx("w-6 h-6", card.color)} />
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-border rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest shadow-sm">
                            {card.trend}
                        </div>
                    </div>

                    <div className="mt-8 z-10">
                        <h3 className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] leading-none mb-3">{card.title}</h3>
                        <div className="flex items-center gap-2">
                             <p className="text-4xl font-black text-foreground tracking-tighter leading-none">{card.value}</p>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-4 font-black uppercase tracking-tight">{card.sub}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
