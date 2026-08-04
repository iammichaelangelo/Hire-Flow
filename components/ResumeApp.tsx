"use client";
import {FormEvent,useRef,useState} from "react";
import {motion} from "framer-motion";
import {ArrowRight,BrainCircuit,Check,FileText,ShieldCheck,Sparkles,UploadCloud,X} from "lucide-react";

type Status="idle"|"sending"|"success"|"error";

export default function ResumeApp(){
 const inputRef=useRef<HTMLInputElement>(null);
 const [file,setFile]=useState<File|null>(null);
 const [status,setStatus]=useState<Status>("idle");
 const [message,setMessage]=useState("");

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
    const res = await fetch("/api/apply", {
      method: "POST",
      body: data,
    });

    const responseText = await res.text();

    let json: { error?: string; message?: string } = {};

    if (responseText) {
    try {
        json = JSON.parse(responseText);
    } catch {
        json = {};
    }
    }

    if (!res.ok) {
      throw new Error(json.error || "Submission failed.");
    }

    form.reset();
    setFile(null);
    setStatus("success");
    setMessage("Your application was submitted successfully.");
  } catch (err) {
    setStatus("error");
    setMessage(
      err instanceof Error ? err.message : "Submission failed."
    );
  }
}

 return <main>
  <header className="nav shell">
   <a className="brand" href="#top"><span>HF</span><div><b>HireFlow AI</b><small>by Acuña Digital Solutions</small></div></a>
   <nav><a href="#how">How it works</a><a href="#apply">Apply</a></nav>
   <a className="dark-btn" href="#apply">Submit Resume <ArrowRight size={14}/></a>
  </header>

  <section id="top" className="hero shell">
   <motion.div className="hero-copy" initial={{opacity:0,y:35}} animate={{opacity:1,y:0}} transition={{duration:.8}}>
    <p className="eyebrow"><Sparkles size={15}/> Intelligent recruitment workflow</p>
    <h1>Turn every resume into a <em>clear hiring decision.</em></h1>
    <p className="lead">Upload a PDF resume and let our AI-powered workflow organize candidate information, identify relevant skills, and support faster screening.</p>
    <div className="hero-actions"><a className="blue-btn" href="#apply">Upload Resume <UploadCloud size={17}/></a><a className="text-link" href="#how">See how it works <ArrowRight size={15}/></a></div>
    <div className="trust"><span><Check/>PDF validation</span><span><Check/>Secure submission</span><span><Check/>AI-assisted review</span></div>
   </motion.div>
   <motion.div className="screening-card" initial={{opacity:0,rotate:4,x:30}} animate={{opacity:1,rotate:-2,x:0}} transition={{duration:.9,delay:.15}}>
    <div className="card-top"><div className="candidate-icon"><FileText/></div><div><small>Candidate analysis</small><strong>Resume screening</strong></div><span className="live-dot">AI</span></div>
    <div className="score"><div><small>Match score</small><b>88<span>/100</span></b></div><div className="ring">88%</div></div>
    <div className="mini-row"><span>Core skills</span><b>Next.js · TypeScript · APIs</b></div>
    <div className="mini-row"><span>Recommendation</span><b className="recommended">Recommended for interview</b></div>
    <div className="scan-line"/>
   </motion.div>
   <div className="giant-word">HIRE SMARTER</div>
  </section>

  <section id="how" className="process shell">
   <div className="section-title"><p className="eyebrow">Simple by design</p><h2>From application to insight<br/>in one connected flow.</h2></div>
   <div className="steps">
    {[ [UploadCloud,"01","Upload","Submit applicant details and a PDF resume."], [BrainCircuit,"02","Analyze","AI extracts key experience, skills, and fit."], [ShieldCheck,"03","Organize","Results are logged and sent to the recruitment team."] ].map(([Icon,num,title,text])=>{const I=Icon as typeof UploadCloud;return <article key={String(num)}><span>{String(num)}</span><I/><h3>{String(title)}</h3><p>{String(text)}</p></article>})}
   </div>
  </section>

  <section id="apply" className="application-wrap">
   <div className="application shell">
    <div className="application-copy"><p className="eyebrow">Start your application</p><h2>Your next opportunity could begin here.</h2><p>Complete the form and upload your most recent resume. Only PDF files up to 5 MB are accepted.</p><div className="privacy"><ShieldCheck/><div><b>Your information stays private</b><span>Data is used only for this demonstration recruitment workflow.</span></div></div></div>
    <form onSubmit={submit} className="form-card">
     <label>Full name<input name="name" placeholder="e.g. Juan Dela Cruz" required/></label>
     <div className="two-fields"><label>Email address<input name="email" type="email" placeholder="you@email.com" required/></label><label>Position applying for<input name="position" placeholder="e.g. Virtual Assistant" required/></label></div>
     <label>Resume (PDF)</label>
     <div className={`drop-zone ${file?"has-file":""}`} onClick={()=>inputRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f?.type==="application/pdf")setFile(f);else{setStatus("error");setMessage("Only PDF files are accepted.")}}}>
      <input ref={inputRef} name="resume" type="file" accept="application/pdf" hidden onChange={e=>setFile(e.target.files?.[0]||null)}/>
      {file?<><FileText/><div><b>{file.name}</b><span>{(file.size/1024/1024).toFixed(2)} MB</span></div><button type="button" aria-label="Remove file" onClick={e=>{e.stopPropagation();setFile(null)}}><X/></button></>:<><UploadCloud/><div><b>Drag and drop your resume here</b><span>or click to browse your files</span></div></>}
     </div>
     {message&&<p className={`form-message ${status}`}>{message}</p>}
     <button className="submit-btn" disabled={status==="sending"}>{status==="sending"?<><span className="spinner"/>Analyzing application...</>:<>Submit Application <ArrowRight/></>}</button>
     <small className="consent">By submitting, you confirm that the information provided is accurate.</small>
    </form>
   </div>
  </section>

  <footer className="shell"><div><b>HireFlow AI</b><span>Smart solutions. Real results.</span></div><p>Designed and automated by Acuña Digital Solutions.</p></footer>
 </main>
}
