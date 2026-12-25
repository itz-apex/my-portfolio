import {
  Award,
  FolderGit2,
  Globe2,
  Home,
  Mail,
  UserRound,
} from "lucide-react";
import "./_group.css";

const links = [
  { label: "Home", icon: Home },
  { label: "About", icon: UserRound },
  { label: "My work", icon: FolderGit2 },
  { label: "Live presence", icon: Globe2 },
  { label: "Certificates", icon: Award },
  { label: "Contact", icon: Mail },
];

export function HoverExpand() {
  return (
    <div className="aegis-nav-preview">
      <nav className="aegis-hover-rail" aria-label="Hover expanded navigation">
        {links.map(({ label, icon: Icon }) => (
          <a href="#" key={label} onClick={(event) => event.preventDefault()} aria-label={label}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <main className="aegis-preview-content">
        <p className="aegis-preview-eyebrow">Aegis portfolio · scroll state</p>
        <h2 className="aegis-preview-title">My work</h2>
        <div className="aegis-preview-grid">
          {["AeroX-AIO-V3", "Yuna-CV2-AIO", "AeroX-Nothing-Music"].map((name) => (
            <article className="aegis-preview-card" key={name}>
              <strong>{name}</strong>
              <span>Open-source project · JavaScript</span>
            </article>
          ))}
        </div>
        <div className="aegis-preview-presence">Live presence · no activity right now</div>
      </main>
    </div>
  );
}
