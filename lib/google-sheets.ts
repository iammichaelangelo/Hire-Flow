export type CandidateBoardStatus =
  | "New applicant"
  | "For review"
  | "Interview set"
  | "Not selected";

export type CandidateNoteTone = "yellow" | "blue" | "pink" | "green" | "cream";

export type HireFlowCandidate = {
  id: string;
  name: string;
  email: string;
  position: string;
  score: number;
  recommendation: string;
  status: CandidateBoardStatus;
  rawStatus: string;
  skills: string[];
  experience: string;
  summary: string;
  appliedAt: string;
  appliedAtRaw: string;
  interview?: string;
  interviewDate?: string;
  interviewTime?: string;
  interviewLink?: string;
  strengths?: string;
  concerns?: string;
  recommendedRole?: string;
  employmentTimeline?: string;
  noteTone: CandidateNoteTone;
};

export type HireFlowSheetResult = {
  candidates: HireFlowCandidate[];
  error: string | null;
  sheetUrl: string;
};

const DEFAULT_SHEET_ID = "1SCW_DkU_CEvbjjggn4KBDpy_lj4lo0JnSI4Aahkcets";
const DEFAULT_TAB = "Daily schedule";

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    const next = input[index + 1];

    if (character === '"') {
      if (inQuotes && next === '"') {
        value += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (character === "," && !inQuotes) {
      row.push(value);
      value = "";
      continue;
    }

    if ((character === "\n" || character === "\r") && !inQuotes) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
      continue;
    }

    value += character;
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getValue(row: Record<string, string>, ...keys: string[]) {
  for (const key of keys) {
    const value = row[normalize(key)];
    if (value?.trim()) return value.trim();
  }
  return "";
}

function formatDate(value: string) {
  if (!value) return "Not provided";
  const normalized = value.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatExperience(yearsValue: string, monthsValue: string) {
  if (yearsValue) return yearsValue;
  const totalMonths = Number.parseInt(monthsValue, 10);
  if (!Number.isFinite(totalMonths) || totalMonths < 0) return "Not provided";
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} year${years === 1 ? "" : "s"}`);
  if (months) parts.push(`${months} month${months === 1 ? "" : "s"}`);
  return parts.join(" ") || "Less than 1 month";
}

function splitSkills(value: string) {
  return value
    .split(/[,;\n|]+/)
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function deriveBoardStatus(
  recommendation: string,
  status: string,
  interviewDate: string,
): CandidateBoardStatus {
  const combined = `${recommendation} ${status}`.toLowerCase();
  if (combined.includes("reject") || combined.includes("not selected")) {
    return "Not selected";
  }
  if (
    interviewDate ||
    combined.includes("interview scheduled") ||
    combined.includes("interview booked")
  ) {
    return "Interview set";
  }
  if (
    combined.includes("consideration") ||
    combined.includes("review") ||
    combined.includes("interview") ||
    combined.includes("recommended") ||
    combined.includes("qualified")
  ) {
    return "For review";
  }
  return "New applicant";
}

function noteToneFor(value: string): CandidateNoteTone {
  const tones: CandidateNoteTone[] = ["yellow", "blue", "pink", "green", "cream"];
  const sum = Array.from(value).reduce((total, character) => total + character.charCodeAt(0), 0);
  return tones[sum % tones.length];
}

function toTimestamp(value: string) {
  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export async function getHireFlowCandidates(): Promise<HireFlowSheetResult> {
  const sheetId = process.env.GOOGLE_SHEETS_ID?.trim() || DEFAULT_SHEET_ID;
  const tab = process.env.GOOGLE_SHEETS_TAB?.trim() || DEFAULT_TAB;
  const sheetUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;
  const csvUrl =
    process.env.GOOGLE_SHEETS_CSV_URL?.trim() ||
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

  try {
    const response = await fetch(csvUrl, {
      cache: "no-store",
      headers: {Accept: "text/csv"},
    });

    if (!response.ok) {
      throw new Error(`Google Sheets returned ${response.status}.`);
    }

    const text = await response.text();
    const rows = parseCsv(text);
    if (rows.length < 2) {
      return {candidates: [], error: null, sheetUrl};
    }

    const headers = rows[0].map(normalize);
    const candidates: HireFlowCandidate[] = [];

    for (const cells of rows.slice(1)) {
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        if (header) row[header] = cells[index] ?? "";
      });

      const id = getValue(row, "Candidate ID");
      const name = getValue(row, "Full Name", "Name");
      if (!id && !name) continue;

      const recommendation = getValue(row, "Recommendation") || "Pending review";
      const rawStatus = getValue(row, "Status") || "New applicant";
      const interviewDate = getValue(row, "Interview Date");
      const interviewTime = getValue(row, "Interview Time");
      const interview = [formatDate(interviewDate), interviewTime]
        .filter((part) => part && part !== "Not provided")
        .join(" · ");
      const scoreValue = Number.parseFloat(getValue(row, "Candidate Score"));
      const appliedAtRaw = getValue(row, "Date Received");

      const candidate: HireFlowCandidate = {
        id: id || `HF-${name.replace(/\s+/g, "-").toUpperCase()}`,
        name: name || "Unnamed candidate",
        email: getValue(row, "Email"),
        position: getValue(row, "Position Applied for") || "Position not specified",
        score: Number.isFinite(scoreValue) ? Math.round(scoreValue) : 0,
        recommendation,
        status: deriveBoardStatus(recommendation, rawStatus, interviewDate),
        rawStatus,
        skills: splitSkills(getValue(row, "Skills")),
        experience: formatExperience(
          getValue(row, "Years of Experience"),
          getValue(row, "Total Experience Months"),
        ),
        summary: getValue(row, "Candidate Summary") || "AI summary is not available yet.",
        appliedAt: formatDate(appliedAtRaw),
        appliedAtRaw,
        noteTone: noteToneFor(id || name),
      };

      if (interview) candidate.interview = interview;
      if (interviewDate) candidate.interviewDate = interviewDate;
      if (interviewTime) candidate.interviewTime = interviewTime;

      const interviewLink = getValue(row, "Interview Link");
      const strengths = getValue(row, "Strengths");
      const concerns = getValue(row, "Potential Concerns");
      const recommendedRole = getValue(row, "Recommended Role");
      const employmentTimeline = getValue(row, "Employment Timeline", "Employment Periods");

      if (interviewLink) candidate.interviewLink = interviewLink;
      if (strengths) candidate.strengths = strengths;
      if (concerns) candidate.concerns = concerns;
      if (recommendedRole) candidate.recommendedRole = recommendedRole;
      if (employmentTimeline) candidate.employmentTimeline = employmentTimeline;

      candidates.push(candidate);
    }

    candidates.sort(
      (left, right) => toTimestamp(right.appliedAtRaw) - toTimestamp(left.appliedAtRaw),
    );

    return {candidates, error: null, sheetUrl};
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to read Google Sheets.";
    return {
      candidates: [],
      error: `${message} Make sure the sheet is shared as “Anyone with the link — Viewer”.`,
      sheetUrl,
    };
  }
}
