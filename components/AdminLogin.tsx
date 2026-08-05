"use client";

import {FormEvent, useState} from "react";
import Link from "next/link";
import {ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck} from "lucide-react";

type LoginStatus = "idle" | "sending" | "error";

export default function AdminLogin() {
  const [status, setStatus] = useState<LoginStatus>("idle");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
        }),
      });
      const result = (await response.json()) as {error?: string};
      if (!response.ok) throw new Error(result.error || "Sign in failed.");

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      window.location.assign(requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/dashboard");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    }
  }

  return (
    <main className="login-page">
      <Link className="login-back" href="/"><ArrowLeft size={15}/> Back to application site</Link>
      <section className="login-desk">
        <div className="login-intro">
          <p className="paper-hand"><ShieldCheck size={15}/> Private recruitment workspace</p>
          <h1>Admin notes stay<br/><em>behind the desk.</em></h1>
          <p>Only the authorized HireFlow administrator can open candidate screening records and interview details.</p>
          <div className="security-note">
            <span className="paper-tape"/>
            <LockKeyhole size={23}/>
            <b>Protected dashboard</b>
            <small>Session cookies are HTTP-only and expire automatically.</small>
          </div>
        </div>

        <form className="login-paper" onSubmit={submit}>
          <span className="login-clip"/>
          <p className="paper-hand">Administrator sign in</p>
          <h2>Open the hiring board</h2>
          <p className="login-help">Enter the private credentials stored in your Vercel environment variables.</p>

          <label>
            Admin email
            <input name="email" type="email" autoComplete="username" placeholder="admin@yourdomain.com" required/>
          </label>
          <label>
            Password
            <span className="password-field">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>} 
              </button>
            </span>
          </label>

          {message && <p className="login-error">{message}</p>}
          <button className="login-submit" disabled={status === "sending"}>
            {status === "sending" ? <><span className="dark-spinner"/> Checking access...</> : <>Sign in securely <ArrowRight size={16}/></>}
          </button>
          <small className="login-caption">Candidate records are not visible on the public application site.</small>
        </form>
      </section>
    </main>
  );
}
