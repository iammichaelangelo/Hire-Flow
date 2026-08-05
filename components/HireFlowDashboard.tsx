"use client";

import {useMemo, useState} from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronRight,
  CircleUserRound,
  FileSearch,
  Filter,
  Mail,
  LogOut,
  Search,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";

type CandidateStatus = "New applicant" | "For review" | "Interview set";
type Recommendation = "Recommended" | "Review" | "Not selected";

type Candidate = {
  id: string;
  name: string;
  email: string;
  position: string;
  score: number;
  recommendation: Recommendation;
  status: CandidateStatus;
  skills: string[];
  experience: string;
  summary: string;
  appliedAt: string;
  interview?: string;
  noteTone: "yellow" | "blue" | "pink" | "green" | "cream";
};

const candidates: Candidate[] = [
  {
    id: "HF-1024",
    name: "Mia Santos",
    email: "mia.santos@example.com",
    position: "Executive Virtual Assistant",
    score: 91,
    recommendation: "Recommended",
    status: "Interview set",
    skills: ["Inbox management", "Calendar", "CRM"],
    experience: "4 years 2 months",
    summary: "Strong client communication and executive support background with consistent remote-work experience.",
    appliedAt: "Aug 4, 2026",
    interview: "Aug 7 · 10:00 AM",
    noteTone: "green",
  },
  {
    id: "HF-1023",
    name: "Noah Reyes",
    email: "noah.reyes@example.com",
    position: "Automation Assistant",
    score: 88,
    recommendation: "Recommended",
    status: "For review",
    skills: ["n8n", "Google Sheets", "Webhooks"],
    experience: "2 years 8 months",
    summary: "Relevant low-code automation work and clear experience handling structured business data.",
    appliedAt: "Aug 4, 2026",
    noteTone: "yellow",
  },
  {
    id: "HF-1022",
    name: "Alyssa Lim",
    email: "alyssa.lim@example.com",
    position: "Customer Support Specialist",
    score: 84,
    recommendation: "Recommended",
    status: "New applicant",
    skills: ["Email support", "Shopify", "Zendesk"],
    experience: "3 years 1 month",
    summary: "Customer-first support experience with solid e-commerce familiarity and strong written communication.",
    appliedAt: "Aug 3, 2026",
    noteTone: "blue",
  },
  {
    id: "HF-1021",
    name: "Carlo Mendoza",
    email: "carlo.mendoza@example.com",
    position: "Lead Generation VA",
    score: 76,
    recommendation: "Review",
    status: "For review",
    skills: ["Apollo", "LinkedIn", "Research"],
    experience: "1 year 6 months",
    summary: "Good research fundamentals. Portfolio evidence is limited, so a practical test is recommended.",
    appliedAt: "Aug 3, 2026",
    noteTone: "pink",
  },
  {
    id: "HF-1020",
    name: "Dana Cruz",
    email: "dana.cruz@example.com",
    position: "Social Media Assistant",
    score: 82,
    recommendation: "Recommended",
    status: "Interview set",
    skills: ["Canva", "Scheduling", "Analytics"],
    experience: "2 years 3 months",
    summary: "Balanced content support experience with practical reporting and campaign scheduling skills.",
    appliedAt: "Aug 2, 2026",
    interview: "Aug 6 · 2:30 PM",
    noteTone: "cream",
  },
  {
    id: "HF-1019",
    name: "Ethan Garcia",
    email: "ethan.garcia@example.com",
    position: "Data Entry Specialist",
    score: 69,
    recommendation: "Review",
    status: "New applicant",
    skills: ["Excel", "Data cleanup", "QA"],
    experience: "1 year 1 month",
    summary: "Accurate data-entry experience, but the resume needs more measurable examples and recent work samples.",
    appliedAt: "Aug 2, 2026",
    noteTone: "yellow",
  },
];

const columns: CandidateStatus[] = ["New applicant", "For review", "Interview set"];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function recommendationClass(recommendation: Recommendation) {
  if (recommendation === "Recommended") return "positive";
  if (recommendation === "Review") return "review";
  return "negative";
}

export default function HireFlowDashboard() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Candidate | null>(candidates[0]);
  const [activeFilter, setActiveFilter] = useState<"All" | Recommendation>("All");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return candidates.filter((candidate) => {
      const matchesQuery =
        !needle ||
        [candidate.name, candidate.position, candidate.id, candidate.skills.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesFilter = activeFilter === "All" || candidate.recommendation === activeFilter;
      return matchesQuery && matchesFilter;
    });
  }, [query, activeFilter]);

  const recommended = candidates.filter((candidate) => candidate.recommendation === "Recommended").length;
  const interviews = candidates.filter((candidate) => candidate.status === "Interview set").length;
  const averageScore = Math.round(candidates.reduce((total, candidate) => total + candidate.score, 0) / candidates.length);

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
            <p>AI screening results arranged like a practical hiring board—simple to scan, easy to review.</p>
          </div>
          <div className="date-card">
            <span>Wednesday</span>
            <strong>05</strong>
            <small>August 2026</small>
          </div>
        </div>

        <div className="note-metrics" aria-label="Candidate metrics">
          <article className="metric-note yellow-note tilt-left">
            <span className="note-tape"/>
            <UsersRound/>
            <small>Total candidates</small>
            <strong>{candidates.length}</strong>
            <p>2 added this week</p>
          </article>
          <article className="metric-note blue-note tilt-right">
            <span className="note-tape"/>
            <Check/>
            <small>Recommended</small>
            <strong>{recommended}</strong>
            <p>Ready for next step</p>
          </article>
          <article className="metric-note pink-note tilt-left-soft">
            <span className="note-tape"/>
            <CalendarClock/>
            <small>Interviews set</small>
            <strong>{interviews}</strong>
            <p>2 scheduled this week</p>
          </article>
          <article className="metric-note green-note tilt-right-soft">
            <span className="note-tape"/>
            <FileSearch/>
            <small>Average AI score</small>
            <strong>{averageScore}</strong>
            <p>Across active applicants</p>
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
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search candidates"
                    aria-label="Search candidates"
                  />
                </label>
                <div className="filter-wrap">
                  <Filter size={15}/>
                  <select
                    value={activeFilter}
                    onChange={(event) => setActiveFilter(event.target.value as "All" | Recommendation)}
                    aria-label="Filter candidates"
                  >
                    <option>All</option>
                    <option>Recommended</option>
                    <option>Review</option>
                    <option>Not selected</option>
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
                              {candidate.score}
                            </span>
                          </div>
                          <strong>{candidate.name}</strong>
                          <small>{candidate.position}</small>
                          <div className="skill-row">
                            {candidate.skills.slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}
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
              <>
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
                      <strong>{selected.score}<span>/100</span></strong>
                    </div>
                    <span className={recommendationClass(selected.recommendation)}>{selected.recommendation}</span>
                  </div>

                  <div className="paper-section">
                    <small>AI summary</small>
                    <p>{selected.summary}</p>
                  </div>
                  <div className="paper-section">
                    <small>Relevant skills</small>
                    <div className="paper-skills">{selected.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                  </div>
                  <div className="paper-facts">
                    <div><small>Experience</small><b>{selected.experience}</b></div>
                    <div><small>Applied</small><b>{selected.appliedAt}</b></div>
                  </div>
                  {selected.interview && (
                    <div className="interview-slip">
                      <CalendarClock size={17}/>
                      <div><small>Interview schedule</small><b>{selected.interview}</b></div>
                    </div>
                  )}
                  <a className="mail-candidate" href={`mailto:${selected.email}`}>
                    <Mail size={16}/> Contact candidate
                  </a>
                </div>
              </>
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
              <div><span>10:00</span><p><b>Mia Santos</b><small>Executive Virtual Assistant</small></p></div>
              <div><span>14:30</span><p><b>Dana Cruz</b><small>Social Media Assistant</small></p></div>
              <button><BriefcaseBusiness size={15}/> View booking tracker</button>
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
