import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  ExternalLink,
  FileImage,
  Layers3,
  LogOut,
  PanelLeftClose,
  ShieldCheck,
} from "lucide-react";
import "./_group.css";

const groups = [
  {
    name: "Identity",
    items: [
      { id: "brand", label: "Aegis Studio", icon: Layers3, children: ["Brand details", "Entry prompt"] },
      { id: "media", label: "Background & profile images", icon: FileImage },
    ],
  },
  {
    name: "Experience",
    items: [
      { id: "navigation", label: "Navigation", icon: ExternalLink },
      { id: "home", label: "Home page", icon: Layers3, children: ["Overview", "About", "Find me", "Tech stack", "Projects preview", "Presence", "Footer"] },
    ],
  },
  {
    name: "Collections",
    items: [
      { id: "projects", label: "Projects", icon: Layers3, count: "22", children: ["Overview", "Page introduction", "Items"] },
      { id: "certificates", label: "Certificates", icon: Award, count: "4", children: ["Overview", "Page introduction", "Items"] },
    ],
  },
  {
    name: "Site details",
    items: [
      { id: "contact", label: "Contact", icon: ExternalLink, children: ["Overview", "Contact details"] },
      { id: "seo", label: "SEO", icon: FileImage, children: ["Overview", "Home page", "Projects", "Certificates", "Contact"] },
    ],
  },
];

export function Redesign() {
  const [expanded, setExpanded] = useState("home");
  return (
    <main className="manage-shell">
      <header className="manage-topbar">
        <div className="manage-identity"><span className="manage-orbit" aria-hidden="true" /><div><strong>Aegis Studio</strong><span>Portfolio / Private editor</span></div></div>
        <div className="manage-account"><span className="manage-live-dot" /><span className="manage-account-status">Editing enabled</span><span className="manage-account-divider" /><span className="manage-owner-email">owner@aegis.dev</span><button className="manage-icon-button" aria-label="Sign out"><LogOut size={16} /></button></div>
      </header>
      <div className="manage-layout">
        <aside className="manage-sidebar" id="redesign-content-navigation">
          <div className="manage-sidebar-head"><p className="manage-kicker">Editor</p><button className="manage-collapse-button" aria-label="Collapse content navigation"><PanelLeftClose size={17} /><span>Collapse</span></button></div>
          <nav aria-label="Content sections" className="manage-nav">
            {groups.map((group) => <div className="manage-nav-group-block" key={group.name}>
              <p className="manage-nav-group">{group.name}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isExpanded = expanded === item.id;
                return <div className={`manage-nav-item${isExpanded ? " is-active" : ""}`} key={item.id}>
                  <div className="manage-nav-parent-row">
                    <button type="button" className={isExpanded ? "active" : ""} onClick={() => item.children && setExpanded(item.id)}><Icon size={16} /><span>{item.label}</span>{"count" in item && <small>{item.count}</small>}</button>
                    {item.children && <button type="button" className={`manage-subnav-toggle${isExpanded ? " is-open" : ""}`} aria-label={`Open ${item.label} sections`} aria-expanded={isExpanded} onClick={() => setExpanded(isExpanded ? "" : item.id)}><ChevronDown size={15} /></button>}
                  </div>
                  {item.children && isExpanded && <div className="manage-subnav">
                    {item.children.map((child) => <button type="button" className={item.id === "home" && child === "Overview" ? "active" : ""} key={child}><span>{child}</span></button>)}
                  </div>}
                </div>;
              })}
            </div>)}
          </nav>
          <div className="manage-sidebar-note"><ShieldCheck size={15} /><span>Only the verified owner can publish portfolio changes.</span></div>
        </aside>
        <section className="manage-editor">
          <div className="manage-breadcrumb"><span>AEGIS STUDIO / PRIVATE EDITOR</span></div>
          <div className="manage-heading">
            <div><p className="manage-kicker">Experience · Home page</p><h1>Overview</h1><p>Start with the hero subtitle visitors see on the home page.</p></div>
            <div className="manage-save-area"><span className="manage-save-state"><span className="manage-save-indicator" />All changes saved</span></div>
          </div>
          <div className="manage-content-panel">
            <section className="manage-object">
              <div className="manage-field-grid">
                <div className="manage-field manage-field-wide"><label htmlFor="preview-hero-subtitle">Hero subtitle</label><input id="preview-hero-subtitle" defaultValue="Developer · Creative · Builder" /></div>
                <div className="manage-field manage-field-wide"><label htmlFor="preview-scroll-cue">Scroll cue label</label><input id="preview-scroll-cue" defaultValue="Scroll to explore ↓" /></div>
              </div>
            </section>
            <section className="manage-array">
              <div className="manage-array-heading"><div><h3>Quick links</h3><span>6 entries</span></div><button type="button" className="manage-button manage-button-subtle">Add item</button></div>
              <div className="manage-stack-list">
                {["About me", "My work", "Live presence", "Projects", "Certificates", "Contact"].map((link, index) => <div className="manage-inline-row" key={link}><div className="manage-field"><label htmlFor={`quick-link-${index}`}>{`Link ${index + 1}`}</label><input id={`quick-link-${index}`} defaultValue={link} /></div></div>)}
              </div>
            </section>
          </div>
          <footer className="manage-footer"><span><Check size={14} /> Changes only go live when you choose Save changes.</span><span>Home page · Overview</span></footer>
        </section>
      </div>
    </main>
  );
}
