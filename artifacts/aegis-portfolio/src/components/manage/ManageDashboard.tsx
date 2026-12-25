import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetCurrentAuthUserQueryKey,
  getGetPortfolioQueryKey,
  useGetCurrentAuthUser,
  useGetAdminAccess,
  useGetPortfolio,
  useLoginAdmin,
  useLogoutAdmin,
  useUpdatePortfolio,
} from "@workspace/api-client-react";
import type { PortfolioContent } from "@workspace/api-client-react";
import AlertCircle from "lucide-react/dist/esm/icons/alert-circle.js";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down.js";
import CircleUserRound from "lucide-react/dist/esm/icons/circle-user-round.js";
import CloudUpload from "lucide-react/dist/esm/icons/cloud-upload.js";
import ExternalLink from "lucide-react/dist/esm/icons/external-link.js";
import FileImage from "lucide-react/dist/esm/icons/file-image.js";
import Layers3 from "lucide-react/dist/esm/icons/layers-3.js";
import LogOut from "lucide-react/dist/esm/icons/log-out.js";
import PanelLeftClose from "lucide-react/dist/esm/icons/panel-left-close.js";
import PanelLeftOpen from "lucide-react/dist/esm/icons/panel-left-open.js";
import Plus from "lucide-react/dist/esm/icons/plus.js";
import ShieldCheck from "lucide-react/dist/esm/icons/shield-check.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import "./manage-dashboard.css";

type Primitive = string | boolean;
type DraftValue = PortfolioContent;
const sidebarStorageKey = "aegis:manage-sidebar-collapsed";

const titleCase = (text: string) =>
  text.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function newEntry(path: string[]): Record<string, unknown> {
  const key = path[path.length - 1];
  if (key === "navigation") return { id: crypto.randomUUID(), label: "", href: "", icon: "home", visible: true };
  if (["quickLinks", "findMeLinks", "footerLinks", "items"].includes(key)) return { id: crypto.randomUUID(), label: "", value: "", href: "" };
  if (key === "projects") return { id: crypto.randomUUID(), name: "", description: "", language: "", stars: "", url: "", imageUrl: "", featured: false };
  if (key === "certificates") return { id: crypto.randomUUID(), title: "", issuer: "", description: "", milestone: "", imageUrl: "", imageAlt: "" };
  if (key === "photos") return { id: crypto.randomUUID(), title: "", description: "", imageUrl: "", imageAlt: "" };
  return {};
}

function FieldEditor({
  name,
  value,
  path,
  hideObjectHeading = false,
  rootArrayHeading,
  hideArrayCount = false,
  onChange,
  onUpload,
  onRemove,
  uploadBusy,
}: {
  name: string;
  value: unknown;
  path: string[];
    hideObjectHeading?: boolean;
    rootArrayHeading?: string;
    hideArrayCount?: boolean;
  onChange: (path: string[], value: unknown) => void;
  onUpload: (path: string[], file: File) => Promise<void>;
  onRemove?: () => void;
  uploadBusy: string | null;
}) {
  const label = path[0]?.toLowerCase() === "certificates" && name === "imageUrl"
    ? "Certificate image"
    : titleCase(name);
  const pathKey = path.join(".");
  const certificateCollection = path.length === 1 && path[0] === "certificates";
  const imageField = /(?:imageurl|faviconurl)$/i.test(name);
  const allowVideoUpload = name.toLowerCase() === "imageurl"
    && ["projects", "photos"].includes(path[0]?.toLowerCase() ?? "");
  if (typeof value === "boolean") {
    return <label className="manage-toggle" data-testid={`field-${pathKey}`}>
      <span>{label}</span>
      <input aria-label={label} type="checkbox" checked={value} onChange={(event) => onChange(path, event.target.checked)} data-testid={`input-${pathKey}`} />
      <span className="manage-switch" aria-hidden="true" />
    </label>;
  }
  if (Array.isArray(value)) {
    const scalarList = value.every((item) => typeof item === "string");
    return <section className={`manage-array ${["projects", "certificates", "photos"].includes(name) ? "manage-collection" : ""}`} data-testid={`section-${pathKey}`}>
      <div className="manage-array-heading">
        <div><h3>{rootArrayHeading ?? label}</h3>{!hideArrayCount && <span>{value.length} {value.length === 1 ? "entry" : "entries"}</span>}</div>
        <button type="button" className="manage-button manage-button-subtle" onClick={() => onChange(path, [...value, scalarList ? "" : newEntry(path)])} data-testid={`button-add-${pathKey}`}>
          <Plus size={15} /> Add {scalarList ? "item" : name === "certificates" ? "certificate" : name === "projects" ? "project" : "entry"}
        </button>
      </div>
      {value.length === 0 ? <p className="manage-empty">Nothing here yet. Add the first entry when you are ready.</p> : <div className={scalarList ? "manage-stack-list" : "manage-array-list"}>
        {value.map((item, index) => scalarList
          ? <div className="manage-inline-row" key={`${pathKey}-${index}`}>
              <FieldEditor name={`Item ${index + 1}`} value={item} path={[...path, String(index)]} onChange={onChange} onUpload={onUpload} uploadBusy={uploadBusy} />
              <button type="button" className="manage-icon-button manage-danger" aria-label={`Remove ${label} item ${index + 1}`} onClick={() => onChange(path, value.filter((_, i) => i !== index))} data-testid={`button-delete-${pathKey}-${index}`}><Trash2 size={16} /></button>
            </div>
          : <article className="manage-entry" key={`${pathKey}-${(item as { id?: string }).id ?? index}`}>
              <div className="manage-entry-top">
                <span className="manage-entry-index">{certificateCollection ? "CERTIFICATE" : "ENTRY"} {String(index + 1).padStart(2, "0")}</span>
                {certificateCollection && value.length > 1 && <label className="manage-entry-position">
                  <span>Move to</span>
                  <select
                    aria-label={`Move certificate ${index + 1} to position`}
                    value={index}
                    onChange={(event) => {
                      const targetIndex = Number(event.currentTarget.value);
                      if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= value.length || targetIndex === index) return;
                      const next = [...value];
                      const [movedCertificate] = next.splice(index, 1);
                      next.splice(targetIndex, 0, movedCertificate);
                      onChange(path, next);
                    }}
                    data-testid={`select-move-${pathKey}-${index}`}
                  >
                    {value.map((_, position) => <option key={position} value={position}>{String(position + 1).padStart(2, "0")}</option>)}
                  </select>
                </label>}
                <button type="button" className="manage-icon-button manage-danger" aria-label={`Delete ${label} entry ${index + 1}`} onClick={() => onChange(path, value.filter((_, i) => i !== index))} data-testid={`button-delete-${pathKey}-${index}`}><Trash2 size={16} /></button>
              </div>
              {Object.entries(item as Record<string, unknown>).map(([child, childValue]) => <FieldEditor key={child} name={child} value={childValue} path={[...path, String(index), child]} onChange={onChange} onUpload={onUpload} uploadBusy={uploadBusy} />)}
            </article>)}
      </div>}
    </section>;
  }
  if (value && typeof value === "object") {
    return <section className="manage-object" data-testid={`section-${pathKey}`}>
      {!hideObjectHeading && <div className="manage-object-title"><h3>{label}</h3><ChevronDown size={15} aria-hidden="true" /></div>}
      <div className="manage-field-grid">{Object.entries(value as Record<string, unknown>).map(([child, childValue]) =>
        <FieldEditor key={child} name={child} value={childValue} path={[...path, child]} onChange={onChange} onUpload={onUpload} uploadBusy={uploadBusy} />)}
      </div>
    </section>;
  }
  const primitiveValue = value as Primitive;
  const multiline = typeof primitiveValue === "string" && (primitiveValue.length > 95 || /description|intro|prompt/i.test(name));
  return <div className={`manage-field ${multiline ? "manage-field-wide" : ""}`} data-testid={`field-${pathKey}`}>
    <label htmlFor={`manage-${pathKey}`}>{label}</label>
    {imageField && <div className="manage-upload-line">
      <input id={`manage-${pathKey}`} type="url" value={String(primitiveValue ?? "")} onChange={(event) => onChange(path, event.target.value)} placeholder={path[0]?.toLowerCase() === "certificates" ? "Paste a certificate image URL or upload an image" : allowVideoUpload ? "Paste a media URL or upload an image/video" : "Paste an image URL or upload an image"} data-testid={`input-${pathKey}`} />
      <label className={`manage-upload-button ${uploadBusy === pathKey ? "is-busy" : ""}`} htmlFor={`upload-${pathKey}`} aria-label={`Upload ${label}`}>
        <CloudUpload size={15} /> {uploadBusy === pathKey ? "Uploading" : "Upload"}
      </label>
      <input className="manage-file-input" id={`upload-${pathKey}`} type="file" accept={allowVideoUpload
        ? "image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/ogg,video/quicktime"
        : "image/jpeg,image/png,image/webp,image/avif,image/gif"} aria-label={`Choose ${label} ${allowVideoUpload ? "image or video" : "image"}`} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        if (file) void onUpload(path, file);
        event.currentTarget.value = "";
      }} data-testid={`upload-${pathKey}`} />
      {primitiveValue && <a className="manage-preview-link" href={String(primitiveValue)} target="_blank" rel="noreferrer" aria-label={`Open ${label} image`}><ExternalLink size={14} /></a>}
    </div>}
    {!imageField && (multiline
      ? <textarea id={`manage-${pathKey}`} value={String(primitiveValue ?? "")} onChange={(event) => onChange(path, event.target.value)} rows={3} data-testid={`input-${pathKey}`} />
      : name === "icon" && path[0] === "navigation"
        ? <select id={`manage-${pathKey}`} value={String(primitiveValue)} onChange={(event) => onChange(path, event.target.value)} data-testid={`input-${pathKey}`}>
          {["home", "about", "work", "presence", "certificates", "photos", "contact"].map((icon) => <option key={icon} value={icon}>{icon}</option>)}
        </select>
        : <input id={`manage-${pathKey}`} value={String(primitiveValue ?? "")} onChange={(event) => onChange(path, event.target.value)} data-testid={`input-${pathKey}`} />)}
    {onRemove && <button type="button" className="manage-remove-field" onClick={onRemove} data-testid={`button-remove-${pathKey}`}><Trash2 size={13} /> Remove item</button>}
  </div>;
}

type EditorView = {
  key: string;
  label: string;
  description: string;
  path?: string[];
  fields?: string[];
  overview?: "projects" | "certificates" | "seo";
};

type EditorSection = {
  key: string;
  label: string;
  icon: typeof Layers3;
  group: string;
  views: EditorView[];
};

const navSections: EditorSection[] = [
  {
    key: "brand", label: "Brand", icon: Layers3, group: "Identity",
    views: [
      { key: "details", label: "Brand details", description: "Update the name and signature details shown across your portfolio.", path: ["brand"] },
      { key: "entry", label: "Entry prompt", description: "Set the invitation visitors see before they enter the site.", path: ["entry"] },
    ],
  },
  {
    key: "media", label: "Background & profile images", icon: FileImage, group: "Identity",
    views: [{ key: "default", label: "Background & profile images", description: "Choose the shared background and profile images used across your portfolio.", path: ["media"] }],
  },
  {
    key: "navigation", label: "Navigation", icon: ExternalLink, group: "Experience",
    views: [{ key: "default", label: "Navigation", description: "Manage the links visitors use to move around your portfolio.", path: ["navigation"] }],
  },
  {
    key: "home", label: "Home page", icon: Layers3, group: "Experience",
    views: [
      { key: "overview", label: "Overview", description: "Start with the hero subtitle visitors see on the home page.", path: ["home"], fields: ["heroSubtitle", "scrollCueLabel", "quickLinks"] },
      { key: "about", label: "About", description: "Edit the introduction and About section content.", path: ["home"], fields: ["aboutVisible", "aboutTitle", "aboutHeading", "aboutDescription"] },
      { key: "find-me", label: "Find me", description: "Edit your social links and the heading above them.", path: ["home"], fields: ["findMeTitle", "findMeLinks"] },
      { key: "tech-stack", label: "Tech stack", description: "Manage the technology heading and list shown on the home page.", path: ["home"], fields: ["techStackTitle", "techStack"] },
      { key: "work", label: "Projects preview", description: "Control the featured-projects section and its links.", path: ["home"], fields: ["workVisible", "workTitle", "exploreProjectsLabel", "githubLabel"] },
      { key: "presence", label: "Presence", description: "Update the live-presence section.", path: ["home"], fields: ["presenceVisible", "presenceTitle", "presenceStatus", "presenceHandle", "presenceActivity"] },
      { key: "footer", label: "Footer", description: "Edit the footer text and links.", path: ["home"], fields: ["footerText", "footerLinks"] },
    ],
  },
  {
    key: "projects", label: "Projects", icon: Layers3, group: "Collections",
    views: [
      { key: "overview", label: "Overview", description: "See your project collection and edit its search and empty-state copy.", overview: "projects", path: ["projectsPage"], fields: ["searchPlaceholder", "emptyTitle", "emptyDescription"] },
      { key: "introduction", label: "Page introduction", description: "Edit the title and introduction at the top of the Projects page.", path: ["projectsPage"], fields: ["eyebrow", "title", "intro"] },
      { key: "items", label: "Items", description: "Add, edit, and remove projects in your portfolio.", path: ["projects"] },
    ],
  },
  {
    key: "certificates", label: "Certificates", icon: Layers3, group: "Collections",
    views: [
      { key: "overview", label: "Overview", description: "See how many certificates are in your collection.", overview: "certificates" },
      { key: "introduction", label: "Page introduction", description: "Edit the title and introduction at the top of the Certificates page.", path: ["certificatesPage"], fields: ["eyebrow", "title", "intro"] },
      { key: "items", label: "Items", description: "Add, edit, remove, and reorder certificates and milestones.", path: ["certificates"] },
    ],
  },
  {
    key: "contact", label: "Contact", icon: ExternalLink, group: "Site details",
    views: [
      { key: "overview", label: "Overview", description: "Edit the title and introduction visitors see on your Contact page.", path: ["contact"], fields: ["eyebrow", "title", "intro"] },
      { key: "details", label: "Contact details", description: "Manage the ways visitors can get in touch.", path: ["contact"], fields: ["items"] },
    ],
  },
  {
    key: "seo", label: "SEO", icon: FileImage, group: "Site details",
    views: [
      { key: "overview", label: "Overview", description: "Choose a page to edit its search title and description.", overview: "seo" },
      { key: "home", label: "Home page", description: "Search title and description for the home page.", path: ["seo"], fields: ["homeTitle", "homeDescription"] },
      { key: "projects", label: "Projects", description: "Search title and description for the Projects page.", path: ["seo"], fields: ["projectsTitle", "projectsDescription"] },
      { key: "certificates", label: "Certificates", description: "Search title and description for the Certificates page.", path: ["seo"], fields: ["certificatesTitle", "certificatesDescription"] },
      { key: "contact", label: "Contact", description: "Search title and description for the Contact page.", path: ["seo"], fields: ["contactTitle", "contactDescription"] },
    ],
  },
];

const navGroups = [...new Set(navSections.map((section) => section.group))].map((group) => ({
  group,
  sections: navSections.filter((section) => section.group === group),
}));

function readPath(source: unknown, path: string[]): unknown {
  return path.reduce<unknown>((value, key) => {
    if (Array.isArray(value)) return value[Number(key)];
    if (value && typeof value === "object") return (value as Record<string, unknown>)[key];
    return undefined;
  }, source);
}

export default function ManageDashboard() {
  const authQuery = useGetCurrentAuthUser({ query: { queryKey: getGetCurrentAuthUserQueryKey(), retry: false } });
  const authUser = authQuery.data?.user ?? null;
  const isAuthenticated = Boolean(authUser);
  const loginMutation = useLoginAdmin();
  const logoutMutation = useLogoutAdmin();
  const accessQuery = useGetAdminAccess({ query: { enabled: isAuthenticated, queryKey: ["/api/admin/access"], retry: false } });
  const canEdit = Boolean((accessQuery.data as { canEdit?: boolean } | undefined)?.canEdit);
  const portfolioQuery = useGetPortfolio({ query: { enabled: isAuthenticated && canEdit, queryKey: getGetPortfolioQueryKey() } });
  const updateMutation = useUpdatePortfolio();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<DraftValue | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");
  const [uploadBusy, setUploadBusy] = useState<string | null>(null);
  const [localError, setLocalError] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeSection, setActiveSection] = useState("brand");
  const [activeViewKey, setActiveViewKey] = useState("details");
  const [expandedSection, setExpandedSection] = useState<string | null>("brand");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(sidebarStorageKey) === "true";
    } catch {
      return false;
    }
  });
  const draftRef = useRef<DraftValue | null>(null);
  const sourceContent = portfolioQuery.data?.content as PortfolioContent | undefined;

  useEffect(() => {
    try {
      window.localStorage.setItem(sidebarStorageKey, String(sidebarCollapsed));
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, [sidebarCollapsed]);
  useEffect(() => { draftRef.current = draft; }, [draft]);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    try {
      await loginMutation.mutateAsync({ data: { email: loginEmail.trim(), password: loginPassword } });
      setLoginPassword("");
      await authQuery.refetch();
      await queryClient.invalidateQueries({ queryKey: ["/api/admin/access"] });
    } catch (error) {
      const status = (error as { status?: number } | null)?.status;
      if (status === 503) setLoginError(import.meta.env.DEV
        ? "Dashboard sign-in is not configured. Check PORTFOLIO_ADMIN_EMAIL in the server environment and PORTFOLIO_ADMIN_PASSWORD in the workspace-root .env file (minimum 12 characters)."
        : "Dashboard sign-in is not configured. Contact the site owner.");
      else if (status === 429) setLoginError("Too many attempts. Wait a few minutes, then try again.");
      else if (status === 400) setLoginError("Enter a valid email address and password.");
      else setLoginError("Email or password is incorrect.");
    }
  };
  const handleSignOut = async () => {
    try {
      await logoutMutation.mutateAsync();
      draftRef.current = null;
      setDraft(null);
      setSavedAt(null);
      await authQuery.refetch();
      await queryClient.invalidateQueries({ queryKey: ["/api/admin/access"] });
    } catch {
      setLocalError("Sign out failed. Please try again.");
    }
  };

  if (authQuery.isLoading || (isAuthenticated && accessQuery.isLoading)) return <main className="manage-shell"><div className="manage-skeleton" aria-label="Checking dashboard access"><div /><div /><div /><div /></div></main>;
  if (authQuery.isError) return <main className="manage-shell"><GateMessage title="Sign-in status unavailable" detail="We could not check the current dashboard session." action="Try again" onAction={() => void authQuery.refetch()} /></main>;
  if (!isAuthenticated) return <main className="manage-shell manage-login-shell">
    <header className="manage-topbar manage-login-topbar"><div className="manage-identity"><span className="manage-orbit" aria-hidden="true" /><div><strong>Aegis Studio</strong><span>Portfolio / Owner access</span></div></div><span className="manage-privacy"><ShieldCheck size={15} /> Private workspace</span></header>
    <div className="manage-login-stage">
      <div className="manage-login-aside" aria-hidden="true"><div className="manage-constellation"><span /><span /><span /><span /></div><p className="manage-kicker">Aegis Studio / Control room</p><h2>Keep the signal<br />exactly yours.</h2><p>A quiet space to shape the work, words, and details visitors find on your portfolio.</p><div className="manage-aside-rule"><span />OWNER ACCESS ONLY</div></div>
      <section className="manage-gate" aria-labelledby="manage-login-title">
        <div className="manage-mark"><ShieldCheck size={21} /></div><p className="manage-kicker">Owner sign-in</p><h1 id="manage-login-title">Welcome back.</h1><p>Sign in with the owner account to edit the live portfolio.</p>
        {loginError && <p className="manage-alert" role="alert"><AlertCircle size={15} />{loginError}</p>}
        <form className="manage-login-form" onSubmit={handleSignIn}>
          <label className="manage-login-field" htmlFor="manage-login-email">Email address<input id="manage-login-email" type="email" name="email" autoComplete="username" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} required maxLength={254} data-testid="input-login-email" /></label>
          <label className="manage-login-field" htmlFor="manage-login-password">Password<input id="manage-login-password" type="password" name="password" autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required maxLength={256} data-testid="input-login-password" /></label>
          <button type="submit" className="manage-button manage-button-primary" disabled={loginMutation.isPending} data-testid="button-sign-in"><CircleUserRound size={17} />{loginMutation.isPending ? "Checking access…" : "Sign in securely"}<ArrowUpRight size={15} /></button>
        </form><div className="manage-login-foot"><ShieldCheck size={14} /><span>Your session is protected and available only to the portfolio owner.</span></div>
      </section>
    </div>
  </main>;
  if (accessQuery.isError) return <main className="manage-shell"><GateMessage title="Permission check failed" detail="We could not verify editing access right now." action="Try permission check again" onAction={() => void accessQuery.refetch()} /></main>;
  if (!canEdit) return <main className="manage-shell"><GateMessage title="Access not granted" detail="This session cannot edit this portfolio. No changes can be saved." action="Sign out" onAction={() => void handleSignOut()} /></main>;
  if (portfolioQuery.isLoading) return <main className="manage-shell"><div className="manage-skeleton" aria-label="Loading portfolio"><div /><div /><div /><div /></div></main>;
  if (portfolioQuery.isError || !portfolioQuery.data?.content) return <main className="manage-shell"><GateMessage title="Portfolio unavailable" detail="The saved portfolio could not be loaded." action="Retry loading" onAction={() => void portfolioQuery.refetch()} /></main>;

  const loadedContent = portfolioQuery.data.content as PortfolioContent;
  const content = draft ?? loadedContent;
  const isDirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(sourceContent);
  const updateAtPath = (path: string[], nextValue: unknown) => {
    setDraft((current) => {
      const root = structuredClone(current ?? sourceContent) as unknown as Record<string, unknown>;
      let target: Record<string, unknown> | unknown[] = root;
      for (const key of path.slice(0, -1)) target = (target as Record<string, unknown>)[Array.isArray(target) ? Number(key) : key] as Record<string, unknown> | unknown[];
      const last = path[path.length - 1];
      (target as Record<string, unknown>)[Array.isArray(target) ? Number(last) : last] = nextValue;
      return root as unknown as DraftValue;
    });
    setSaveError("");
    setLocalError("");
  };
  const handleSaveChanges = async () => {
    if (!canEdit || !draft || updateMutation.isPending) return;
    const snapshot = draft;
    const serializedSnapshot = JSON.stringify(snapshot);
    setSaveError("");
    try {
      const result = await updateMutation.mutateAsync({ data: { content: snapshot } });
      queryClient.setQueryData(getGetPortfolioQueryKey(), result);
      setSavedAt(result.updatedAt);
      if (JSON.stringify(draftRef.current) === serializedSnapshot) {
        draftRef.current = null;
        setDraft(null);
      }
    } catch (error) {
      setSaveError(error instanceof Error ? `Could not save changes. ${error.message}` : "Could not save changes. Your edits are still here. Try again.");
    }
  };
  const handleResetChanges = () => {
    if (updateMutation.isPending) return;
    draftRef.current = null;
    setDraft(null);
    setSaveError("");
    setLocalError("");
  };
  const uploadMedia = async (path: string[], file: File) => {
    const key = path.join(".");
    setUploadBusy(key); setLocalError("");
    try {
      const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
      const videoTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
      const allowVideo = path[path.length - 1]?.toLowerCase() === "imageurl" && ["projects", "photos"].includes(path[0]?.toLowerCase() ?? "");
      if (!imageTypes.includes(file.type) && !(allowVideo && videoTypes.includes(file.type))) throw new Error(allowVideo ? "Choose a JPEG, PNG, WebP, AVIF, GIF, MP4, WebM, OGG, or MOV file." : "Choose a JPEG, PNG, WebP, AVIF, or GIF image.");
      const maxBytes = file.type.startsWith("video/") ? 100 * 1024 * 1024 : 12 * 1024 * 1024;
      if (file.size > maxBytes) throw new Error(file.type.startsWith("video/") ? "Videos must be 100 MB or smaller." : "Images must be 12 MB or smaller.");
      const query = new URLSearchParams({ contentType: file.type, mediaKind: allowVideo ? "gallery" : "image" });
      const response = await fetch(`/api/storage/uploads?${query}`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/octet-stream" }, body: file,
      });
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? `Media upload failed (${response.status}).`);
      if (!result?.url) throw new Error("The upload completed without returning a media URL.");
      updateAtPath(path, result.url);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Media upload failed. Please try again.");
    } finally { setUploadBusy(null); }
  };

  const activeMeta = navSections.find((section) => section.key === activeSection) ?? navSections[0];
  const activeView = activeMeta.views.find((view) => view.key === activeViewKey) ?? activeMeta.views[0];
  const editorSource = activeView.path ? readPath(content, activeView.path) : undefined;
  const currentValue = activeView.fields && editorSource && typeof editorSource === "object"
    ? Object.fromEntries(activeView.fields.map((field) => [field, (editorSource as Record<string, unknown>)[field]]))
    : editorSource;
  const collection = (activeSection === "projects" || activeSection === "certificates") && activeView.key === "items";
  const collectionCount = activeSection === "projects" ? content.projects.length : activeSection === "certificates" ? content.certificates.length : 0;
  const selectSection = (section: EditorSection) => {
    setActiveSection(section.key);
    setActiveViewKey(section.views[0].key);
    if (section.views.length > 1) setExpandedSection(section.key);
  };
  const selectView = (sectionKey: string, viewKey: string) => {
    setActiveSection(sectionKey);
    setActiveViewKey(viewKey);
    setExpandedSection(sectionKey);
  };
  const toggleSubnav = (section: EditorSection) => {
    setExpandedSection((current) => current === section.key ? null : section.key);
  };
  const handleMobileSectionChange = (value: string) => {
    const [sectionKey, viewKey] = value.split("::");
    const section = navSections.find((item) => item.key === sectionKey);
    if (!section) return;
    setActiveSection(sectionKey);
    setActiveViewKey(section.views.some((view) => view.key === viewKey) ? viewKey : section.views[0].key);
    setExpandedSection(sectionKey);
  };
  const mobileSectionValue = `${activeSection}::${activeViewKey}`;

  return <main className={`manage-shell${isDirty ? " has-unsaved-changes" : ""}`}>
    <header className="manage-topbar">
      <div className="manage-identity"><span className="manage-orbit" aria-hidden="true" /><div><strong>{content.brand.name}</strong><span>Portfolio / Private editor</span></div></div>
      <div className="manage-account"><span className="manage-live-dot" /><span className="manage-account-status">Editing enabled</span><span className="manage-account-divider" /><span className="manage-owner-email">{authUser?.email ?? "Owner"}</span><button type="button" onClick={() => void handleSignOut()} className="manage-icon-button" aria-label="Sign out" title="Sign out" data-testid="button-sign-out"><LogOut size={16} /></button></div>
    </header>
    <div className={`manage-layout${sidebarCollapsed ? " is-collapsed" : ""}`}>
      <aside className="manage-sidebar" id="manage-content-navigation">
        <div className="manage-sidebar-head"><p className="manage-kicker">Editor</p><button type="button" className="manage-collapse-button" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={sidebarCollapsed ? "Expand content navigation" : "Collapse content navigation"} aria-expanded={!sidebarCollapsed} aria-controls="manage-content-navigation" title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"} data-testid="button-toggle-navigation">{sidebarCollapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}<span>{sidebarCollapsed ? "Expand" : "Collapse"}</span></button></div>
         <label className="manage-mobile-nav" htmlFor="manage-mobile-section">
           <span>Content section</span>
           <span className="manage-mobile-select-wrap"><select id="manage-mobile-section" value={mobileSectionValue} onChange={(event) => handleMobileSectionChange(event.target.value)} data-testid="select-mobile-section">
             {navGroups.map(({ group, sections }) => <optgroup label={group} key={group}>{sections.flatMap((section) => section.views.map((view, index) => <option value={`${section.key}::${view.key}`} key={`${section.key}-${view.key}`}>{section.key === "brand" && index === 0 ? content.brand.name : section.label} · {view.label}</option>))}</optgroup>)}
           </select><ChevronDown size={16} aria-hidden="true" /></span>
         </label>
        <nav aria-label="Content sections" className="manage-nav">
          {navGroups.map(({ group, sections }) => <div className="manage-nav-group-block" key={group}>
            <p className="manage-nav-group">{group}</p>
            {sections.map((section) => {
               const itemCount = section.key === "projects" ? content.projects.length : section.key === "certificates" ? content.certificates.length : null;
               const sectionLabel = section.key === "brand" ? content.brand.name : section.label;
               const hasSubnav = section.views.length > 1;
               return <div className={`manage-nav-item${activeSection === section.key ? " is-active" : ""}`} key={section.key}>
                 <div className="manage-nav-parent-row">
                   <button type="button" className={activeSection === section.key ? "active" : ""} onClick={() => selectSection(section)} aria-current={activeSection === section.key && activeViewKey === section.views[0].key ? "page" : undefined} aria-label={sidebarCollapsed ? sectionLabel : undefined} title={sidebarCollapsed ? sectionLabel : undefined} data-testid={`nav-${section.key}`}><section.icon size={16} /><span>{sectionLabel}</span>{itemCount !== null && <small>{itemCount}</small>}</button>
                   {hasSubnav && <button type="button" className={`manage-subnav-toggle${expandedSection === section.key ? " is-open" : ""}`} onClick={() => toggleSubnav(section)} aria-label={`${expandedSection === section.key ? "Close" : "Open"} ${sectionLabel} sections`} aria-expanded={expandedSection === section.key} aria-controls={`subnav-${section.key}`} data-testid={`toggle-subnav-${section.key}`}><ChevronDown size={15} aria-hidden="true" /></button>}
                 </div>
                 {hasSubnav && expandedSection === section.key && <div className="manage-subnav" id={`subnav-${section.key}`} role="group" aria-label={`${sectionLabel} sections`}>
                   {section.views.map((view) => <button type="button" key={view.key} className={activeSection === section.key && activeViewKey === view.key ? "active" : ""} onClick={() => selectView(section.key, view.key)} aria-current={activeSection === section.key && activeViewKey === view.key ? "page" : undefined} data-testid={`subnav-${section.key}-${view.key}`}><span>{view.label}</span></button>)}
                 </div>}
               </div>;
            })}
          </div>)}
        </nav>
        <div className="manage-sidebar-note"><ShieldCheck size={15} /><span>Only the verified owner can publish portfolio changes.</span></div>
      </aside>
      <section className="manage-editor">
         <div className="manage-breadcrumb"><span>{content.brand.name.toUpperCase()} / PRIVATE EDITOR</span></div>
        <div className="manage-heading">
           <div><p className="manage-kicker">{activeMeta.group}</p><h1>{activeView.label}</h1><p>{activeView.description}</p></div>
          <div className="manage-save-area"><span className={`manage-save-state ${isDirty ? "is-dirty" : ""}`} role="status" data-testid="status-save"><span className="manage-save-indicator" />{updateMutation.isPending ? "Saving changes…" : isDirty ? "Unsaved changes" : savedAt ? "Changes saved" : "All changes saved"}</span></div>
        </div>
        {localError && <div role="alert" className="manage-alert"><AlertCircle size={17} /><span>{localError}</span><button type="button" onClick={() => setLocalError("")} aria-label="Dismiss error">Dismiss</button></div>}
        <div className="manage-content-panel">
           {activeView.overview === "projects" || activeView.overview === "certificates" ? <>
             <div className="manage-overview-panel">
               <div className="manage-overview-stat"><span>{activeView.overview === "projects" ? "PROJECTS" : "CERTIFICATES"}</span><strong>{collectionCount}</strong><p>{activeView.overview === "projects" ? `${content.projects.filter((project) => project.featured).length} featured on the home page` : "Published in your certificates collection"}</p></div>
               <div className="manage-overview-copy"><h2>{activeMeta.label} collection</h2><p>Use the sections under {activeMeta.label} to edit the page introduction or manage each item.</p><button type="button" className="manage-button manage-button-subtle" onClick={() => selectView(activeSection, "items")}>Open items <ArrowUpRight size={14} /></button></div>
             </div>
             {activeView.fields && <FieldEditor name="Search and empty-state content" value={currentValue} path={activeView.path ?? [activeSection]} hideObjectHeading onChange={updateAtPath} onUpload={uploadMedia} uploadBusy={uploadBusy} />}
           </> : activeView.overview === "seo" ? <div className="manage-seo-overview">
             <div className="manage-section-intro"><div><h2>Search appearance</h2><p>Choose a page to edit its search title and description.</p></div></div>
             {activeMeta.views.filter((view) => view.key !== "overview").map((view) => <button type="button" className="manage-seo-page" key={view.key} onClick={() => selectView("seo", view.key)} data-testid={`button-seo-${view.key}`}><span><strong>{view.label}</strong><small>{String(readPath(content, ["seo", `${view.key}Title`]) ?? "")}</small></span><ArrowUpRight size={15} /></button>)}
           </div> : <>
             {collection && <div className="manage-panel-caption"><span>{activeMeta.label.toUpperCase()} ITEMS</span><span>{collectionCount} {collectionCount === 1 ? "item" : "items"}</span></div>}
             {collection && <FieldEditor name={activeSection} value={currentValue} path={activeView.path ?? [activeSection]} rootArrayHeading="Items" hideArrayCount onChange={updateAtPath} onUpload={uploadMedia} uploadBusy={uploadBusy} />}
             {!collection && activeSection === "projects" && activeView.key === "introduction" && <div className="manage-collection-settings"><div className="manage-section-intro"><div><h2>Page introduction</h2><p>Update the title and short introduction visitors see on this page.</p></div></div><FieldEditor name={activeView.label} value={currentValue} path={activeView.path ?? [activeSection]} hideObjectHeading onChange={updateAtPath} onUpload={uploadMedia} uploadBusy={uploadBusy} /></div>}
             {!collection && activeSection === "certificates" && activeView.key === "introduction" && <div className="manage-collection-settings"><div className="manage-section-intro"><div><h2>Page introduction</h2><p>Update the title and short introduction visitors see on this page.</p></div></div><FieldEditor name={activeView.label} value={currentValue} path={activeView.path ?? [activeSection]} hideObjectHeading onChange={updateAtPath} onUpload={uploadMedia} uploadBusy={uploadBusy} /></div>}
             {!collection && !((activeSection === "projects" || activeSection === "certificates") && activeView.key === "introduction") && <FieldEditor name={activeView.label} value={currentValue} path={activeView.path ?? [activeSection]} hideObjectHeading rootArrayHeading={Array.isArray(currentValue) ? activeSection === "navigation" ? "Links" : "Items" : undefined} hideArrayCount={Array.isArray(currentValue)} onChange={updateAtPath} onUpload={uploadMedia} uploadBusy={uploadBusy} />}
           </>}
        </div>
        <footer className="manage-footer"><span><Check size={14} /> Changes only go live when you choose Save changes.</span>{(savedAt ?? portfolioQuery.data.updatedAt) && <span>Last saved {new Date(savedAt ?? portfolioQuery.data.updatedAt!).toLocaleString()}</span>}</footer>
      </section>
    </div>
    {isDirty && <div className="manage-pending-bar" role="region" aria-label="Unsaved changes" data-testid="pending-changes-bar">
      <div className="manage-pending-copy" aria-live="polite"><strong>{updateMutation.isPending ? "Saving your changes…" : "Your draft is not published"}</strong><span>{updateMutation.isPending ? "Keep this page open while the save finishes." : "Review and publish these edits when you are ready."}</span>{saveError && <span className="manage-pending-error" role="alert">{saveError}</span>}</div>
      <div className="manage-pending-actions"><button type="button" className="manage-button manage-button-primary" onClick={() => void handleSaveChanges()} disabled={updateMutation.isPending} data-testid="button-save-changes">{updateMutation.isPending ? "Saving…" : "Save changes"}</button><button type="button" className="manage-button manage-button-reset" onClick={handleResetChanges} disabled={updateMutation.isPending} data-testid="button-reset-changes">Reset</button></div>
    </div>}
  </main>;
}

function GateMessage({ title, detail, action, onAction }: { title: string; detail: string; action: string; onAction: () => void }) {
  return <section className="manage-gate manage-gate-state"><div className="manage-mark"><AlertCircle size={21} /></div><p className="manage-kicker">Private workspace</p><h1>{title}</h1><p>{detail}</p><button type="button" className="manage-button manage-button-primary" onClick={onAction} data-testid="button-gate-action">{action}<ArrowUpRight size={16} /></button></section>;
}
