import { ArrowUpRight, CircleUserRound, ShieldCheck } from "lucide-react";
import "./_group.css";

export function Login() {
  return (
    <main className="manage-shell manage-login-shell">
      <header className="manage-topbar manage-login-topbar">
        <div className="manage-identity">
          <span className="manage-orbit" aria-hidden="true" />
          <div><strong>Aegis</strong><span>Portfolio / Owner access</span></div>
        </div>
        <span className="manage-privacy"><ShieldCheck size={15} /> Private workspace</span>
      </header>
      <div className="manage-login-stage">
        <div className="manage-login-aside" aria-hidden="true">
          <div className="manage-constellation"><span /><span /><span /><span /></div>
          <p className="manage-kicker">Aegis / Control room</p>
          <h2>Keep the signal<br />exactly yours.</h2>
          <p>A quiet space to shape the work, words, and details visitors find on your portfolio.</p>
          <div className="manage-aside-rule"><span />OWNER ACCESS ONLY</div>
        </div>
        <section className="manage-gate" aria-labelledby="manage-login-title">
          <div className="manage-mark"><ShieldCheck size={21} /></div>
          <p className="manage-kicker">Owner sign-in</p>
          <h1 id="manage-login-title">Welcome back.</h1>
          <p>Sign in with the owner account to edit the live portfolio.</p>
          <form className="manage-login-form" onSubmit={(event) => event.preventDefault()}>
            <label className="manage-login-field" htmlFor="preview-login-email">Email address<input id="preview-login-email" type="email" autoComplete="username" /></label>
            <label className="manage-login-field" htmlFor="preview-login-password">Password<input id="preview-login-password" type="password" autoComplete="current-password" /></label>
            <button type="submit" className="manage-button manage-button-primary"><CircleUserRound size={17} />Sign in securely<ArrowUpRight size={15} /></button>
          </form>
          <div className="manage-login-foot"><ShieldCheck size={14} /><span>Your session is protected and available only to the portfolio owner.</span></div>
        </section>
      </div>
    </main>
  );
}
