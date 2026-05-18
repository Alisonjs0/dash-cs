"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { parseRowDate, isClosed, SCORE_KEYS, parseScore, normalizeCloserName, isValidReport, parseAuditHeader, parseAuditList } from "../utils";

const DashboardContext = createContext();

const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/1LDBtI01mtXPhEncSGVO0tCvAkTr5bRU85eaM7hbaafQ";

export function DashboardProvider({ children }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sheetUrl, setSheetUrl] = useState(DEFAULT_SHEET_URL);
  const [sheetInputValue, setSheetInputValue] = useState(DEFAULT_SHEET_URL);
  const [activeTab, setActiveTab] = useState("onboard"); // "onboard" or "diagnostico"
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => setIsSidebarCollapsed((prev) => !prev);

  // GIDs for the new sheet
  const TAB_GIDS = {
    onboard: "0",
    diagnostico: "1211517947"
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("dash_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("dash_user");
      }
    }
  }, []);

  const login = async (username, password) => {
    try {
      const usersEnv = process.env.NEXT_PUBLIC_AUTH_USERS;
      if (!usersEnv) throw new Error("Configuração de usuários não encontrada");
      
      const usersData = JSON.parse(usersEnv);
      const foundUser = usersData.find(
        (u) => u.username === username.toLowerCase().trim() && String(u.password) === String(password).trim()
      );
      if (foundUser) {
        const userToSave = { ...foundUser };
        delete userToSave.password;
        setUser(userToSave);
        localStorage.setItem("dash_user", JSON.stringify(userToSave));
        return { success: true, user: userToSave };
      }
      return { success: false, message: "Usuário ou senha incorretos" };
    } catch (error) {
      console.error("Erro no login:", error);
      return { success: false, message: "Erro ao autenticar: Verifique as variáveis de ambiente" };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("dash_user");
  };

  const fetchData = async (url, tab) => {
    const targetUrl = url || sheetUrl;
    if (!targetUrl) return;
    
    const targetTab = tab || activeTab;
    
    setLoading(true);
    try {
      const fetchTab = async (t) => {
        const gid = TAB_GIDS[t];
        const cacheBuster = Date.now();
        const res = await fetch(`/api/sheets?url=${encodeURIComponent(targetUrl)}&gid=${gid}&_t=${cacheBuster}`, {
          cache: 'no-store'
        });
        const jsonData = await res.json();
        if (jsonData.error) throw new Error(jsonData.error);
        
        return (Array.isArray(jsonData.data) ? jsonData.data : [])
          .filter(isValidReport)
          .map(row => {
            if (row["cabecalho"]) {
              const header = parseAuditHeader(row["cabecalho"]);
              return {
                ...row,
                _parsedHeader: header,
                _tabType: t,
                "Closer": normalizeCloserName(header.csAvaliado || "Não informado"),
                "Empresa (Cliente)": header.cliente || "Não informado",
                "Status": header.classificacao || "Pendente",
                "Data": header.dataReuniao || ""
              };
            }
            return { ...row, _tabType: t, "Closer": normalizeCloserName(row["Closer"]) };
          });
      };

      let combinedData = [];
      if (targetTab === "all") {
        const [onboard, diagnostico] = await Promise.all([
          fetchTab("onboard"),
          fetchTab("diagnostico")
        ]);
        
        // Remove duplicates if the same call appears in both sheets
        const seen = new Set();
        combinedData = [...onboard, ...diagnostico].filter(row => {
          const header = row._parsedHeader || {};
          // Use client name and date as a unique identifier for the call
          const sig = `${header.cliente || ''}-${header.dataReuniao || ''}-${row["Closer"] || ''}`;
          
          // If the signature is basically empty, keep it to be safe
          if (sig === '--') return true;
          
          if (seen.has(sig)) return false;
          seen.add(sig);
          return true;
        });
      } else {
        combinedData = await fetchTab(targetTab);
      }

      setData(combinedData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sheetUrl) return;
    fetchData(sheetUrl, activeTab);
    const interval = setInterval(() => fetchData(sheetUrl, activeTab), 30000);
    return () => clearInterval(interval);
  }, [sheetUrl, activeTab]);

  const closers = useMemo(() => {
    const blacklist = ["NÃO INFORMADO", "NÃO IDENTIFICADO", "NÃO INFORMADA", "DESCONHECIDO"];
    const uniqueClosers = new Map();
    
    data.forEach(item => {
      const closer = item["Closer"];
      if (closer) {
        const lowerName = closer.toLowerCase().trim();
        if (!uniqueClosers.has(lowerName)) {
          uniqueClosers.set(lowerName, closer);
        }
      }
    });

    return Array.from(uniqueClosers.values())
      .filter(name => !blacklist.includes(name.toUpperCase().trim()))
      .sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [data]);

  const value = {
    data,
    loading,
    lastUpdated,
    sheetUrl,
    setSheetUrl,
    sheetInputValue,
    setSheetInputValue,
    activeTab,
    setActiveTab,
    fetchData,
    closers,
    user,
    login,
    logout,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    toggleSidebar,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboardContext() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardContext must be used within a DashboardProvider");
  }
  return context;
}
