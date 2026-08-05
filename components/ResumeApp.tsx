"use client";

import {FormEvent, useRef, useState} from "react";
import Link from "next/link";
import {motion} from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  FileCheck2,
  FileText,
  LockKeyhole,
  Paperclip,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";

type Status = "idle" | "sending" | "success" | "error";

export default function ResumeApp() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  function acceptFile(candidate?: File) {
    if (!candidate) return;
    if (candidate.type !== "application/pdf") {
      setStatus("error");
      setMessage("Only PDF files are accepted.");
      return;
    }
    if (candidate.size > 5 * 1024 * 1024) {
      setStatus("error");
      setMessage("The PDF must be 5 MB or smaller.");
      return;
    }
    setFile(candidate);
    setStatus("idle");
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!file) {
      setStatus("error");
      setMessage("Please attach your resume in PDF format.");
      return;
    }

    setStatus("sending");
    setMessage("");
    const data = new FormData(form);
    data.set("resume", file);

    try {
      const response = await fetch("/api/apply", {method: "POST", body: data});
      const responseText = await response.text();
      let result: {error?: string} = {};
      if (responseText) {
        try { result = JSON.parse(responseText) as {error?: string}; } catch { result = {}; }
      }
      if (!response.ok) throw new Error(result.error || "Submission failed.");

      form.reset();
      setFile(null);
      setStatus("success");
      setMessage("Your application was submitted successfully.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Submission failed.");
    }
  }

  return (
    <main className="public-page">
      <header className="public-nav">
        <a className="public-brand" href="#top">
          <span>HF</span>
          <div><b>HireFlow AI</b><small>by Acuña Digital Solutions</small></div>
        </a>
        <nav aria-label="Public navigation">
          <a href="#how">How it works</a>
          <a href="#apply">Apply</a>
        </nav>
        <Link className="admin-link" href="/login"><LockKeyhole size={14}/> Admin sign in</Link>
      </header>

      <section id="top" className="paper-hero">
        <motion.div className="paper-hero-copy" initial={{opacity: 0, y: 24}} animate={{opacity: 1, y: 0}} transition={{duration: .65}}>
          <p className="paper-hand"><Sparkles size={15}/> A simpler way to apply</p>
          <h1>Your resume,<br/><em>placed on the right desk.</em></h1>
          <p className="paper-lead">Submit one PDF resume. HireFlow organizes your application and helps the recruitment team review your experience, skills, and role fit.</p>
          <div className="paper-actions">
            <a className="ink-button" href="#apply">Attach resume <Paperclip size={16}/></a>
            <a className="underlined-link" href="#how">See the process <ArrowRight size={15}/></a>
          </div>
          <div className="paper-trust">
            <span><Check size={14}/> PDF only</span>
            <span><Check size={14}/> Private submission</span>
            <span><Check size={14}/> Human-reviewed</span>
          </div>
        </motion.div>

        <motion.div className="hero-paper-stack" initial={{opacity: 0, x: 28, rotate: 2}} animate={{opacity: 1, x: 0, rotate: 0}} transition={{duration: .75, delay: .1}}>
          <div className="resume-sheet">
            <span className="sheet-clip"/>
            <div className="resume-sheet-head">
              <span className="sheet-avatar">MA</span>
              <div><b>Sample candidate</b><small>Automation Assistant</small></div>
              <FileText size={21}/>
            </div>
            <div className="resume-rule long"/><div className="resume-rule medium"/><div className="resume-rule short"/>
            <p className="sheet-label">Relevant skills</p>
            <div className="sheet-tags"><span>n8n</span><span>Google Sheets</span><span>Webhooks</span></div>
            <div className="resume-rule long"/><div className="resume-rule medium"/>
          </div>
          <div className="score-note">
            <span className="paper-tape"/>
            <small>Screening note</small>
            <strong>88<span>/100</span></strong>
            <b>Recommended<br/>for review</b>
          </div>
          <div className="privacy-note"><ShieldCheck size={18}/><span>Applicant data stays private</span></div>
        </motion.div>
      </section>

      <section id="how" className="process-board">
        <div className="process-heading">
          <p className="paper-hand">Three notes. One clear process.</p>
          <h2>From PDF to a<br/><em>organized candidate file.</em></h2>
        </div>
        <div className="process-notes">
          <article className="process-note process-yellow tilt-one">
            <span className="paper-tape"/><b>01</b><UploadCloud/>
            <h3>Attach</h3><p>Add your basic details and most recent PDF resume.</p>
          </article>
          <article className="process-note process-blue tilt-two">
            <span className="paper-tape"/><b>02</b><BrainCircuit/>
            <h3>Organize</h3><p>The workflow extracts skills, experience, and application details.</p>
          </article>
          <article className="process-note process-green tilt-three">
            <span className="paper-tape"/><b>03</b><FileCheck2/>
            <h3>Review</h3><p>The recruitment team receives a structured candidate file for review.</p>
          </article>
        </div>
      </section>

      <section id="apply" className="application-desk">
        <div className="application-layout">
          <aside className="application-note">
            <span className="paper-tape"/>
            <p className="paper-hand">Application reminder</p>
            <h2>Keep it simple.</h2>
            <p>Use your latest resume and double-check your contact details before submitting.</p>
            <div><ShieldCheck size={20}/><span><b>Private by design</b><small>Your information is used only for this recruitment workflow.</small></span></div>
            <ul><li>PDF format</li><li>Maximum 5 MB</li><li>One current resume</li></ul>
          </aside>

          <form onSubmit={submit} className="application-paper">
            <span className="application-clip"/>
            <p className="paper-hand">Candidate application</p>
            <h2>Tell us where to file your resume.</h2>
            <label>Full name<input name="name" placeholder="e.g. Juan Dela Cruz" required/></label>
            <div className="paper-fields">
              <label>Email address<input name="email" type="email" placeholder="you@email.com" required/></label>
              <label>Position applying for<input name="position" placeholder="e.g. Virtual Assistant" required/></label>
            </div>
            <label>Resume (PDF)</label>
            <div
              className={`paper-drop-zone ${file ? "has-file" : ""}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {event.preventDefault(); acceptFile(event.dataTransfer.files[0]);}}
            >
              <input ref={inputRef} name="resume" type="file" accept="application/pdf" hidden onChange={(event) => acceptFile(event.target.files?.[0])}/>
              {file ? (
                <>
                  <FileText/>
                  <div><b>{file.name}</b><span>{(file.size / 1024 / 1024).toFixed(2)} MB · ready to submit</span></div>
                  <button type="button" aria-label="Remove file" onClick={(event) => {event.stopPropagation(); setFile(null);}}><X/></button>
                </>
              ) : (
                <><Paperclip/><div><b>Drop your resume on this paper</b><span>or click to choose a PDF from your computer</span></div></>
              )}
            </div>
            {message && <p className={`paper-message ${status}`}>{message}</p>}
            <button className="paper-submit" disabled={status === "sending"}>
              {status === "sending" ? <><span className="dark-spinner"/> Filing application...</> : <>Submit application <ArrowRight size={16}/></>}
            </button>
            <small className="paper-consent">By submitting, you confirm that the information provided is accurate.</small>
          </form>
        </div>
      </section>

      <footer className="public-footer">
        <div><b>HireFlow AI</b><span>Smart solutions. Real results.</span></div>
        <p>Designed and automated by Acuña Digital Solutions.</p>
      </footer>
    </main>
  );
}
