export function parseJsonField(value) {
  if (!value) return null;
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        return JSON.parse(trimmed);
      } catch (e) { }
    }
  }
  return null;
}

export function parseAuditHeader(headerStr) {
  return parseJsonField(headerStr) || {};
}

export function parseAuditList(listStr) {
  const parsed = parseJsonField(listStr);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map(item => {
      if (typeof item === "string") return item.trim();
      if (typeof item === "object" && item !== null) {
        // If it's a simple text-only object, just return the text
        const text = item.text || item.label || item.descricao || item.etapa || item.item || item.pergunta;

        // If it has extra info like status or observacao, return the whole object
        if (item.status || item.observacao || item.detalhe) {
          return { ...item, _text: text || "Sem título" };
        }

        if (text && text.trim()) return text.trim();

        // Filter out empty placeholders
        const values = Object.values(item).filter(v => v && String(v).trim().length > 0);
        if (values.length === 0) return null;

        return JSON.stringify(item);
      }
      return String(item).trim();
    })
    .filter(item => item !== null && item !== "" && item !== "[]" && item !== "{}");
}

export function parseRowDate(value) {
  if (!value || typeof value !== "string") return null;
  const raw = value.trim();

  // Supports values like [DateTime: 2026-03-11T10:53:12.118-03:00]
  const dateTimeMatch = raw.match(/^\[DateTime:\s*(.+)\]$/);
  if (dateTimeMatch && dateTimeMatch[1]) {
    const parsed = new Date(dateTimeMatch[1]);
    if (!Number.isNaN(parsed.getTime())) return parsed.getTime();
  }

  // Handle Brazilian date format "29 Abr 2026"
  const brMonths = {
    'jan': 0, 'fev': 1, 'mar': 2, 'abr': 3, 'mai': 4, 'jun': 5,
    'jul': 6, 'ago': 7, 'set': 8, 'out': 9, 'nov': 10, 'dez': 11
  };
  const brMatch = raw.match(/(\d{1,2})\s+([a-z]{3})\s+(\d{4})/i);
  if (brMatch) {
    const [, day, monthStr, year] = brMatch;
    const month = brMonths[monthStr.toLowerCase()];
    if (month !== undefined) {
      return new Date(year, month, day).getTime();
    }
  }

  // Supports dd/mm/yyyy HH:mm (with time)
  const dtMatch = raw.match(/^(\d{2})[-\/](\d{2})[-\/](\d{4})\s+(\d{2}):(\d{2})/);
  if (dtMatch) {
    const [, day, month, year, hour, min] = dtMatch;
    return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(min)).getTime();
  }

  // Supports dd-mm-yyyy and dd/mm/yyyy from sheet exports
  const match = raw.match(/^(\d{2})[-\/](\d{2})[-\/](\d{4})$/);
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    return new Date(year, month, day).getTime();
  }

  // Supports direct ISO values if they come without wrapper
  const isoParsed = new Date(raw);
  if (!Number.isNaN(isoParsed.getTime())) return isoParsed.getTime();

  return null;
}

export function formatDateTime(value) {
  if (!value) return "—";
  const raw = String(value).trim();

  const match = raw.match(/^\[DateTime:\s*(.+)\]$/);
  if (match && match[1]) {
    const parsed = new Date(match[1]);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    }
  }

  return raw;
}

export function isClosed(status) {
  return (status || "").toLowerCase().includes("fechad");
}

export const SCORE_KEYS = [
  "Adesão ao Script",
  "Conexão/Rapport",
  "Apres. Autoridade",
  "Entendimento Dores",
  "Apres. Solução",
  "Pitch",
  "Negociação",
  "Fechamento",
  "Confiança",
  "CTA",
  "Objeções"
];

export function parseScore(v) {
  return parseFloat(String(v ?? "").replace(",", "."));
}

export function getAvgScore(row) {
  const vals = SCORE_KEYS.map((k) => parseScore(row[k])).filter((v) => !isNaN(v));
  if (vals.length === 0) return null;
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}
export function parseTimeFromField(value) {
  if (!value || typeof value !== "string") return null;
  const raw = value.trim();

  // Try parsing HH:mm or HH:mm:ss
  const timeMatch = raw.match(/^(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    return parseInt(timeMatch[1], 10);
  }

  // Try parsing the whole date if it's there
  const d = parseRowDate(raw);
  if (d) {
    return new Date(d).getHours();
  }

  return null;
}
export function normalizeCloserName(name) {
  if (!name || typeof name !== "string") return "Não informado";

  // Step 1: Remove anything in parentheses (e.g., "(Apoio: ...)")
  let clean = name.replace(/\s*\(.*?\)\s*/g, " ").trim();

  // Step 2: Take only the first name if multiple are present
  // Matches " e ", " & ", ",", "/", " and "
  const firstPart = clean.split(/\s+e\s+|\s+&\s+|,|\/|\s+and\s+/i)[0].trim();

  // Step 3: Mapping/Aliasing
  const mapping = {
    "gustavo": "Gustavo Emanuel",
    "bruno": "Bruno Borges",
    "carlos": "Carlos Silva",
    "carlos henrique": "Henrique",
    "henrique": "Henrique"
  };

  const lowerPart = firstPart.toLowerCase();

  // Special case for Bruno
  if (lowerPart === "bruno" || lowerPart.startsWith("bruno ")) {
    return "Bruno Borges";
  }

  const normalized = mapping[lowerPart];
  return normalized || firstPart;
}

export function isValidReport(row) {
  if (!row) return false;

  // New format validation (has cabecalho)
  if (row["cabecalho"]) {
    const header = parseAuditHeader(row["cabecalho"]);
    return !!(header.cliente || header.csAvaliado);
  }

  const blacklist = [
    "NÃO INFORMADO",
    "NÃO IDENTIFICADO",
    "NÃO INFORMADA",
    "DESCONHECIDO",
    "REUNIÃO INTERNA",
    "REUNIAO INTERNA",
    "REUNIÃO DE ALINHAMENTO",
    "TREINAMENTO INTERNO",
    "N/A",
    "N.A",
    "NI",
    "NÃO"
  ];

  const invalidPhrases = [
    "análise da call foi inviável",
    "ausência da transcrição completa",
    "material integral",
    "negociação perdida devido a falha técnica",
    "condução inadequada da chamada",
    "falha técnica e condução inadequada",
    "não aplicável",
    "não avaliável",
    "transcrição da call vazia",
    "prospect sem voz",
    "INVÁLIDA",
    "ERRO DE REGISTRO",
    "Não houve interação comercial",
    "Não houve cliente",
    "N/A - NÃO IDENTIFICADO"
  ];

  const closerWhitelist = [
    "HENRIQUE",
    "BRUNO",
    "BRUNO BORGES",
    "CARLOS SILVA",
    "GUSTAVO EMANUEL"
  ];

  // 1. Check Closer field specifically
  const closer = (row["Closer"] || "").toString().toUpperCase().trim();
  const hasReportData = !!(row["ranking"] || row["estrategia"] || row["ranking_closers"] || row["decisoes_estrategicas"]);

  // If it's a regular call row (no report data), it MUST be in the whitelist
  if (!hasReportData) {
    const isWhitelisted = closerWhitelist.some(name => closer === name || closer.includes(name));
    if (!isWhitelisted) return false;
  }

  // Additionally, explicitly block blacklisted names for summary rows if they somehow have one
  if (blacklist.includes(closer)) return false;

  // 2. Check ALL fields for invalid phrases or blacklisted values
  const rowValues = Object.values(row).map(v => (v || "").toString());

  for (const val of rowValues) {
    const trimmedVal = val.trim();

    // Skip JSON fields (they usually start with [ or {)
    if (trimmedVal.startsWith('[') || trimmedVal.startsWith('{')) continue;

    const upperVal = trimmedVal.toUpperCase();
    const lowerVal = trimmedVal.toLowerCase();

    // Check for blacklisted exact matches in any field (like "REUNIÃO INTERNA")
    if (blacklist.includes(upperVal)) return false;

    // Check for invalid substrings in any field (like "falha técnica")
    if (invalidPhrases.some(phrase => lowerVal.includes(phrase.toLowerCase()))) {
      return false;
    }
  }

  return true;
}
