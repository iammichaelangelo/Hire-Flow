"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronRight,
  CircleUserRound,
  ExternalLink,
  FileSearch,
  Filter,
  LogOut,
  Mail,
  Search,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";
import type {
  CandidateBoardStatus,
  HireFlowCandidate,
} from "@/lib/google-sheets";

const columns: CandidateBoardStatus[] = [
  "New applicant",
  "For review",
  "Interview set",
  "Not selected",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function recommendationClass(recommendation: string) {
  const value = recommendation.toLowerCase();
  if (
    value.includes("interview") ||
    value.includes("recommended") ||
    value.includes("qualified")
  ) return "positive";
  if (value.includes("reject") || value.includes("not selected")) return "negative";
  return "review";
}

function hasPositiveRecommendation(candidate: HireFlowCandidate) {
  const value = candidate.recommendation.toLowerCase();
  return (
    value.includes("interview") ||
    value.includes("recommended") ||
    value.includes("qualified")
  );
}

function interviewTimestamp(candidate: HireFlowCandidate) {
  if (!candidate.interviewDate) return Number.MAX_SAFE_INTEGER;
  const value = `${candidate.interviewDate}${candidate.interviewTime ? ` ${candidate.interviewTime}` : ""}`;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

type Props = {
  candidates: HireFlowCandidate[];
  dataError: string | null;
  sheetUrl: string;
};

export default function HireFlowDashboard({candidates, dataError, sheetUrl}: Props) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<HireFlowCandidate | null>(candidates[0] ?? null);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    if (!selected && candidates.length) setSelected(candidates[0]);
    if (selected && !candidates.some((candidate) => candidate.id === selected.id)) {
      setSelected(candidates[0] ?? null);
    }
  }, [candidates, selected]);

  const recommendations = useMemo(
    () => Array.from(new Set(candidates.map((candidate) => candidate.recommendation))).sort(),
    [candidates],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return candidates.filter((candidate) => {
      const matchesQuery =
        !needle ||
        [
          candidate.name,
          candidate.position,
          candidate.id,
          candidate.skills.join(" "),
          candidate.recommendation,
          candidate.rawStatus,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesFilter = activeFilter === "All" || candidate.recommendation === activeFilter;
      return matchesQuery && matchesFilter;
    });
  }, [candidates, query, activeFilter]);

  const interviewReady = candidates.filter(hasPositiveRecommendation).length;
  const interviews = candidates.filter((candidate) => candidate.status === "Interview set").length;
  const scoredCandidates = candidates.filter((candidate) => candidate.score > 0);
  const averageScore = scoredCandidates.length
    ? Math.round(
        scoredCandidates.reduce((total, candidate) => total + candidate.score, 0) /
          scoredCandidates.length,
      )
    : 0;
  const interviewReminders = candidates
    .filter((candidate) => candidate.status === "Interview set" && candidate.interview)
    .sort((left, right) => interviewTimestamp(left) - interviewTimestamp(right))
    .slice(0, 3);

  const today = new Date();
  const weekday = new Intl.DateTimeFormat("en-US", {weekday: "long"}).format(today);
  const monthYear = new Intl.DateTimeFormat("en-US", {month: "long", year: "numeric"}).format(today);

  return (
    <main className="board-page">
      <header className="board-nav">
        <Link className="board-brand" href="/">
          <span>HF</span>
          <div>
            <b>HireFlow AI</b>
            <small>Candidate workspace</small>
          </div>
        </Link>
        <nav aria-label="Dashboard navigation">
          <a className="active" href="#overview">Overview</a>
          <a href="#candidates">Candidate board</a>
          <a href="#interviews">Interviews</a>
        </nav>
        <div className="board-nav-actions">
          <Link className="paper-link" href="/">
            Application site <ArrowUpRight size={15}/>
          </Link>
          <form action="/api/auth/logout" method="post">
            <button className="logout-button" type="submit">
              <LogOut size={14}/> Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="desk" id="overview">
        <div className="desk-heading">
          <div>
            <p className="hand-label"><Sparkles size={15}/> Recruitment desk</p>
            <h1>Candidate notes,<br/><em>neatly organized.</em></h1>
            <p>Live AI screening results from the HireFlow recruitment tracker.</p>
          </div>
          <div className="date-card">
            <span>{weekday}</span>
            <strong>{String(today.getDate()).padStart(2, "0")}</strong>
            <small>{monthYear}</small>
          </div>
        </div>

        {dataError ? (
          <div className="sheet-status error">
            <span>Google Sheets connection needs attention.</span>
            <p>{dataError}</p>
            <a href={sheetUrl} target="_blank" rel="noreferrer">Open spreadsheet <ExternalLink size={13}/></a>
          </div>
        ) : (
          <div className="sheet-status connected">
            <span>Live data connected</span>
            <p>The dashboard refreshes from the “Daily schedule” tab whenever this page is opened.</p>
            <a href={sheetUrl} target="_blank" rel="noreferrer">Open spreadsheet <ExternalLink size={13}/></a>
          </div>
        )}

        <div className="note-metrics" aria-label="Candidate metrics">
          <article className="metric-note yellow-note tilt-left">
            <span className="note-tape"/>
            <UsersRound/>
            <small>Total candidates</small>
            <strong>{candidates.length}</strong>
            <p>From the live ATS sheet</p>
          </article>
          <article className="metric-note blue-note tilt-right">
            <span className="note-tape"/>
            <Check/>
            <small>Interview ready</small>
            <strong>{interviewReady}</strong>
            <p>Based on AI recommendation</p>
          </article>
          <article className="metric-note pink-note tilt-left-soft">
            <span className="note-tape"/>
            <CalendarClock/>
            <small>Interviews set</small>
            <strong>{interviews}</strong>
            <p>With a booking date</p>
          </article>
          <article className="metric-note green-note tilt-right-soft">
            <span className="note-tape"/>
            <FileSearch/>
            <small>Average AI score</small>
            <strong>{averageScore}</strong>
            <p>Across scored applicants</p>
          </article>
        </div>

        <section className="workspace-grid">
          <div className="candidate-board" id="candidates">
            <div className="board-toolbar">
              <div>
                <p className="hand-label">Pinned candidates</p>
                <h2>Hiring board</h2>
              </div>
              <div className="toolbar-actions">
                <label className="board-search">
                  <Search size={16}/>
                  <input
                    value={query}
                    onChange={(event: {target: {value: string}}) => setQuery(event.target.value)}
                    placeholder="Search candidates"
                    aria-label="Search candidates"
                  />
                </label>
                <div className="filter-wrap">
                  <Filter size={15}/>
                  <select
                    value={activeFilter}
                    onChange={(event: {target: {value: string}}) => setActiveFilter(event.target.value)}
                    aria-label="Filter candidates"
                  >
                    <option>All</option>
                    {recommendations.map((recommendation) => (
                      <option key={recommendation}>{recommendation}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="kanban-board">
              {columns.map((column) => {
                const items = filtered.filter((candidate) => candidate.status === column);
                return (
                  <section className="kanban-column" key={column}>
                    <header>
                      <span>{column}</span>
                      <b>{items.length}</b>
                    </header>
                    <div className="candidate-stack">
                      {items.map((candidate, index) => (
                        <button
                          className={`candidate-note ${candidate.noteTone} ${selected?.id === candidate.id ? "selected" : ""}`}
                          key={candidate.id}
                          onClick={() => setSelected(candidate)}
                          style={{transform: `rotate(${index % 2 === 0 ? "-0.45deg" : "0.55deg"})`}}
                        >
                          <span className="push-pin"/>
                          <div className="candidate-note-top">
                            <span className="candidate-avatar">{initials(candidate.name)}</span>
                            <span className={`score-stamp ${candidate.score >= 85 ? "high" : candidate.score >= 75 ? "medium" : "low"}`}>
                              {candidate.score || "—"}
                            </span>
                          </div>
                          <strong>{candidate.name}</strong>
                          <small>{candidate.position}</small>
                          <div className="skill-row">
                            {candidate.skills.slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}
                            {!candidate.skills.length && <span>Skills pending</span>}
                          </div>
                          <div className="candidate-note-foot">
                            <span className={recommendationClass(candidate.recommendation)}>{candidate.recommendation}</span>
                            <ChevronRight size={15}/>
                          </div>
                        </button>
                      ))}
                      {items.length === 0 && <div className="empty-note">No matching candidates</div>}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          <aside className="review-panel" aria-label="Candidate details">
            {selected ? (
              <div className="review-paper">
                <span className="binder-hole one"/>
                <span className="binder-hole two"/>
                <div className="review-head">
                  <span className="large-avatar">{initials(selected.name)}</span>
                  <button aria-label="Close candidate details" onClick={() => setSelected(null)}><X size={17}/></button>
                </div>
                <p className="paper-kicker">Candidate file · {selected.id}</p>
                <h3>{selected.name}</h3>
                <p className="paper-role">{selected.position}</p>

                <div className="paper-score">
                  <div>
                    <small>AI match score</small>
                    <strong>{selected.score || "—"}<span>/100</span></strong>
                  </div>
                  <span className={recommendationClass(selected.recommendation)}>{selected.recommendation}</span>
                </div>

                <div className="paper-section">
                  <small>AI summary</small>
                  <p>{selected.summary}</p>
                </div>
                <div className="paper-section">
                  <small>Relevant skills</small>
                  <div className="paper-skills">
                    {selected.skills.length
                      ? selected.skills.map((skill) => <span key={skill}>{skill}</span>)
                      : <span>Not listed</span>}
                  </div>
                </div>
                {(selected.strengths || selected.concerns) && (
                  <div className="paper-review-grid">
                    <div><small>Strengths</small><p>{selected.strengths || "Not listed"}</p></div>
                    <div><small>Potential concerns</small><p>{selected.concerns || "None identified"}</p></div>
                  </div>
                )}
                <div className="paper-facts">
                  <div><small>Experience</small><b>{selected.experience}</b></div>
                  <div><small>Applied</small><b>{selected.appliedAt}</b></div>
                  <div><small>Recommended role</small><b>{selected.recommendedRole || "Not specified"}</b></div>
                  <div><small>Current status</small><b>{selected.rawStatus}</b></div>
                </div>
                {selected.interview && (
                  <div className="interview-slip">
                    <CalendarClock size={17}/>
                    <div><small>Interview schedule</small><b>{selected.interview}</b></div>
                    {selected.interviewLink && (
                      <a href={selected.interviewLink} target="_blank" rel="noreferrer" aria-label="Open interview meeting">
                        <ExternalLink size={15}/>
                      </a>
                    )}
                  </div>
                )}
                {selected.email && (
                  <a className="mail-candidate" href={`mailto:${selected.email}`}>
                    <Mail size={16}/> Contact candidate
                  </a>
                )}
              </div>
            ) : (
              <div className="review-empty">
                <CircleUserRound/>
                <b>Select a candidate note</b>
                <p>Their screening details will appear here.</p>
              </div>
            )}

            <div className="today-note" id="interviews">
              <span className="note-tape"/>
              <p className="hand-label">Coming up</p>
              <h3>Interview reminders</h3>
              {interviewReminders.length ? interviewReminders.map((candidate) => (
                <div key={candidate.id}>
                  <span>{candidate.interviewTime || "TBD"}</span>
                  <p><b>{candidate.name}</b><small>{candidate.position}</small></p>
                </div>
              )) : (
                <div className="no-interviews"><p><b>No interviews scheduled</b><small>Booked interviews will appear here.</small></p></div>
              )}
              <a className="tracker-button" href={sheetUrl} target="_blank" rel="noreferrer">
                <BriefcaseBusiness size={15}/> View booking tracker
              </a>
            </div>
          </aside>
        </section>
      </section>

      <footer className="board-footer">
        <div><b>HireFlow AI</b><span>Resume screening and interview tracking</span></div>
        <p>Designed and automated by Acuña Digital Solutions.</p>
      </footer>
    </main>
  );
}
