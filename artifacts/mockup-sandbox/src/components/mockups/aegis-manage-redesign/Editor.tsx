import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ExternalLink,
  FileImage,
  Layers3,
  LogOut,
  PanelLeftClose,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import "./_group.css";

const groups = [
  { name: "Identity", items: [{ id: "brand", label: "Brand", icon: Layers3 }, { id: "media", label: "Global media", icon: FileImage }] },
  { name: "Experience", items: [{ id: "entry", label: "Entry prompt", icon: FileImage }, { id: "navigation", label: "Navigation", icon: ExternalLink }, { id: "home", label: "Homepage", icon: Layers3 }] },
  { name: "Collections", items: [{ id: "projects", label: "Projects", icon: Layers3, count: "22" }, { id: "certificates", label: "Certificates", icon: Layers3, count: "4" }, { id: "photos", label: "Photos", icon: FileImage, count: "0" }] },
  { name: "Site details", items: [{ id: "contact", label: "Contact", icon: ExternalLink }, { id: "seo", label: "SEO", icon: FileImage }] },
];

export function Editor() {
  return (
    <main className="manage-shell">
      <header className="manage-topbar">
        <div className="manage-identity"><span className="manage-orbit" aria-hidden="true" /><div><strong>Aegis</strong><span>Private editor</span></div></div>
        <div className="manage-account"><span className="manage-live-dot" /><span className="manage-account-status">Editing enabled</span><span className="manage-account-divider" /><span className="manage-owner-email">owner@aegis.dev</span><button className="manage-icon-button" aria-label="Sign out"><LogOut size={16} /></button></div>
      </header>
      <div className="manage-layout">
        <aside className="manage-sidebar" id="manage-content-navigation">
          <div className="manage-sidebar-head"><p className="manage-kicker">Editor</p><button className="manage-collapse-button" aria-label="Collapse content navigation"><PanelLeftClose size={17} /><span>Collapse</span></button></div>
          <label className="manage-mobile-nav" htmlFor="preview-section">
            <span>Content section</span>
            <span className="manage-mobile-select-wrap">
              <select id="preview-section" defaultValue="projects">
                {groups.map((group) => <optgroup key={group.name} label={group.name}>{group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </span>
          </label>
          <nav aria-label="Content sections" className="manage-nav">
            {groups.map((group) => <div className="manage-nav-group-block" key={group.name}>
              <p className="manage-nav-group">{group.name}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const count = "count" in item ? item.count : undefined;
                return <button type="button" key={item.id} className={item.id === "projects" ? "active" : ""}><Icon size={16} /><span>{item.label}</span>{count && <small>{count}</small>}</button>;
              })}
            </div>)}
          </nav>
          <div className="manage-sidebar-note"><ShieldCheck size={15} /><span>Only the verified owner can publish portfolio changes.</span></div>
        </aside>
        <section className="manage-editor">
          <div className="manage-breadcrumb"><span>AEGIS / PRIVATE EDITOR</span></div>
          <div className="manage-heading">
            <div><p className="manage-kicker">Collections</p><h1>Projects</h1><p>Manage the project archive and the copy shown above it.</p></div>
            <div className="manage-save-area"><span className="manage-save-state"><span className="manage-save-indicator" />All changes saved</span></div>
          </div>
          <div className="manage-content-panel">
            <div className="manage-panel-caption"><span>COLLECTION CONTENT</span><span>22 items</span></div>
            <div className="manage-collection-settings">
              <div className="manage-section-intro"><div><h2>Page introduction</h2><p>Update the title and short introduction visitors see on this page.</p></div></div>
              <section className="manage-object">
                <div className="manage-field-grid">
                  <div className="manage-field"><label htmlFor="preview-eyebrow">Eyebrow</label><input id="preview-eyebrow" defaultValue="Open source · Built in public" /></div>
                  <div className="manage-field"><label htmlFor="preview-title">Title</label><input id="preview-title" defaultValue="portfolio" /></div>
                  <div className="manage-field manage-field-wide"><label htmlFor="preview-intro">Intro</label><textarea id="preview-intro" rows={3} defaultValue="Every repository from github.com/itsfizys" /></div>
                </div>
              </section>
            </div>
            <div className="manage-collection-content">
              <section className="manage-array manage-collection">
                <div className="manage-array-heading"><div><h3>Items</h3></div><button type="button" className="manage-button manage-button-subtle"><Plus size={15} />Add entry</button></div>
                <div className="manage-array-list">
                  <article className="manage-entry">
                    <div className="manage-entry-top"><span className="manage-entry-index">ENTRY 01</span><button type="button" className="manage-icon-button manage-danger" aria-label="Delete project"><Trash2 size={16} /></button></div>
                    <div className="manage-field"><label htmlFor="preview-project-name">Name</label><input id="preview-project-name" defaultValue="AeroX-CV2-Music-Bot" /></div>
                    <div className="manage-field"><label htmlFor="preview-project-language">Language</label><input id="preview-project-language" defaultValue="JavaScript" /></div>
                  </article>
                </div>
              </section>
            </div>
          </div>
          <footer className="manage-footer"><span><Check size={14} /> Changes only go live when you choose Save changes.</span><span>Last saved Oct 7, 2026</span></footer>
        </section>
      </div>
      <div className="manage-pending-bar" role="region" aria-label="Unsaved changes">
        <div className="manage-pending-copy"><strong>Your draft is not published</strong><span>Review and publish these edits when you are ready.</span></div>
        <div className="manage-pending-actions"><button type="button" className="manage-button manage-button-primary">Save changes<ArrowUpRight size={14} /></button><button type="button" className="manage-button manage-button-reset">Reset</button></div>
      </div>
    </main>
  );
}
