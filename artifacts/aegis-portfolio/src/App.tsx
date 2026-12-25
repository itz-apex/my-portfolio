import { useEffect, useRef, useState, type AnchorHTMLAttributes, type CSSProperties } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Route, Switch, useLocation, Router as WouterRouter, Link } from 'wouter';
import HomeIcon from 'lucide-react/dist/esm/icons/home.js';
import UserRound from 'lucide-react/dist/esm/icons/user-round.js';
import FolderGit2 from 'lucide-react/dist/esm/icons/folder-git-2.js';
import Award from 'lucide-react/dist/esm/icons/award.js';
import Mail from 'lucide-react/dist/esm/icons/mail.js';
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.js';
import Code2 from 'lucide-react/dist/esm/icons/code-2.js';
import Globe2 from 'lucide-react/dist/esm/icons/globe-2.js';
import Cpu from 'lucide-react/dist/esm/icons/cpu.js';
import Terminal from 'lucide-react/dist/esm/icons/terminal.js';
import Download from 'lucide-react/dist/esm/icons/download.js';
import X from 'lucide-react/dist/esm/icons/x.js';
import type { PortfolioContent, ProjectItem, CertificateItem } from '@workspace/portfolio-content';
import ManageDashboard from '@/components/manage/ManageDashboard';
import { PortfolioProvider, usePortfolioContent } from '@/lib/portfolio-context';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();
const github = 'https://github.com/itsfizys';

function PortfolioMedia({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (/\.(?:mp4|webm|ogv|mov)(?:[?#].*)?$/i.test(src)) {
    return <video
      className={className}
      src={src}
      controls
      playsInline
      preload="metadata"
      aria-label={alt || "Portfolio video"}
      onClick={(event) => event.stopPropagation()}
    />;
  }
  return <img className={className} src={src} alt={alt} loading="lazy" />;
}

type Project = { name: string; description: string; language: string; stars: string };
const projects: Project[] = [
  { name: 'AeroX-CV2-Music-Bot', description: 'A modern Discord music bot built with Components V2 — developed by AeroX Development.', language: 'JavaScript', stars: '20' },
  { name: 'Cypher-All-In-One-Discord-Bot', description: 'Cypher — a full-featured all-in-one Discord bot.', language: 'Python', stars: '14' },
  { name: 'Groove-Music', description: 'Groove Discord Music Bot.', language: 'JavaScript', stars: '11' },
  { name: 'AeroX-AIO-V3', description: 'AeroX All In One Discord Bot V3.', language: 'JavaScript', stars: '13' },
  { name: 'Yuna-CV2-AIO', description: 'Yuna — Components V2 All-In-One Discord bot.', language: 'Python', stars: '8' },
  { name: 'AeroX-Nothing-Music', description: 'A chill, all-in-one Discord bot coded by anishkulhy.', language: 'JavaScript', stars: '11' },
  { name: 'Bot-NameStyles', description: 'A complete guide to Discord bot name styles — fonts, effects, colors, and implementation.', language: 'Unknown', stars: '10' },
  { name: 'AeroX-Security-Bot', description: 'A focused set of safety tools for growing Discord communities.', language: 'JavaScript', stars: '7' },
  { name: 'Falcron', description: 'A feature-rich, modular Discord bot built with Discord.js — featuring music, tracking, giveaways, teams, great messages, and more.', language: 'JavaScript', stars: '6' },
  { name: 'discordjs-components-v2-guide', description: 'A beginner-friendly components v2 guide for discord.js.', language: 'Unknown', stars: '8' },
  { name: 'Strelizia-All-In-One-Bot', description: 'All-in-One Discord Bot.', language: 'Python', stars: '6' },
  { name: 'GuildTag-Bot', description: 'A modern Discord bot written in Python that automatically manages roles and sends notifications when users adopt your server’s guild tag.', language: 'Python', stars: '7' },
  { name: 'Moddall-Bot', description: 'A lightweight moderation toolkit for growing servers.', language: 'JavaScript', stars: '7' },
  { name: 'Lavalink-Setup', description: 'Lavalink server setup with configured plugins and sources.', language: 'Unknown', stars: '8' },
  { name: 'AeroX-AIO-V2', description: 'AeroX All-In-One Bot V2.', language: 'JavaScript', stars: '11' },
  { name: 'Discord-Intent-Verification', description: 'A practical guide to Discord privileged Gateway intent verification.', language: 'Unknown', stars: '5' },
  { name: 'MC-APIX-BOT', description: 'Discord-controlled Minecraft AFK bot by Aegis development.', language: 'JavaScript', stars: '6' },
  { name: 'discord.py-components-v2-guide', description: 'A complete guide to using Components V2 buttons, selects, modals in discord.py.', language: 'Unknown', stars: '3' },
  { name: 'Logging-Bot-With-Dashboard', description: 'A Discord logging bot with a web-based dashboard.', language: 'HTML', stars: '5' },
  { name: 'minecraft-dev-guide', description: 'A comprehensive Minecraft development reference covering Paper plugins, Forge & Fabric mods, Folia, and the full plugin ecosystem.', language: 'Unknown', stars: '4' },
  { name: 'gifcdn', description: 'A curated collection of anime roleplay GIFs, organized by action category for bots, apps, and more.', language: 'Unknown', stars: '4' },
  { name: 'Container-Builder', description: 'Interactive Components V2 container builder for Discord — discord.py.', language: 'Python', stars: '4' },
  { name: 'TopGG-Bot-Approval-Guide', description: 'A guide to the Top.gg bot approval process — what gets your bot approved and what gets it declined.', language: 'Unknown', stars: '4' },
];

const navItems = [
  { label: 'Home', href: '/', icon: HomeIcon, section: null },
  { label: 'About', href: '/#about', icon: UserRound, section: 'about' },
  { label: 'My work', href: '/#work', icon: FolderGit2, section: 'work' },
  { label: 'Live presence', href: '/#presence', icon: Globe2, section: 'presence' },
  { label: 'Certificates', href: '/certificates', icon: Award, section: null },
  { label: 'Contact', href: '/contact', icon: Mail, section: null },
];

const revealEase = [.22, .61, .36, 1] as const;
const transitionPanelDuration = .42;
const entryGateStorageKey = 'aegis:entry-gate-complete';
const pendingHomeSection = { current: null as string | null };
const navIconMap: Record<string, typeof HomeIcon> = {
  home: HomeIcon,
  about: UserRound,
  work: FolderGit2,
  presence: Globe2,
  certificates: Award,
  contact: Mail,
};

function isRemovedPhotosLink(href: string) {
  if (href.startsWith("/photos")) return true;
  try {
    const link = new URL(href, window.location.origin);
    return link.origin === window.location.origin && /^\/photos(?:\/|$)/i.test(link.pathname);
  } catch {
    return false;
  }
}

function ContentLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  if (href.startsWith('/') && !href.startsWith('//')) return <Link href={href} {...props} />;
  return <a href={href} {...props} />;
}

function playTransitionClick(audio: AudioContext) {
  const startAt = audio.currentTime;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(1120, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(480, startAt + .04);
  volume.gain.setValueAtTime(.0001, startAt);
  volume.gain.exponentialRampToValueAtTime(.028, startAt + .003);
  volume.gain.exponentialRampToValueAtTime(.0001, startAt + .05);
  oscillator.connect(volume);
  volume.connect(audio.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + .052);
}

function playEntryChime(audio: AudioContext) {
  const startAt = audio.currentTime;
  const notes = [
    { frequency: 523.25, delay: 0, duration: .36, level: .032 },
    { frequency: 783.99, delay: .1, duration: .46, level: .024 },
    { frequency: 1046.5, delay: .2, duration: .58, level: .018 },
  ];

  notes.forEach(({ frequency, delay, duration, level }) => {
    const noteStart = startAt + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, noteStart);
    envelope.gain.setValueAtTime(.0001, noteStart);
    envelope.gain.exponentialRampToValueAtTime(level, noteStart + .018);
    envelope.gain.exponentialRampToValueAtTime(.0001, noteStart + duration);
    oscillator.connect(envelope);
    envelope.connect(audio.destination);
    oscillator.start(noteStart);
    oscillator.stop(noteStart + duration + .01);
  });
}

function hasDismissedEntryGate() {
  try {
    return window.sessionStorage.getItem(entryGateStorageKey) === 'true';
  } catch (error) {
    console.error('Could not read the entry-gate session state.', error);
    return false;
  }
}

function revealMotion(reduceMotion: boolean | null, delay = 0, amount = .14) {
  if (reduceMotion) return { initial: false as const };
  return {
    initial: { opacity: 0, y: 28, filter: 'blur(7px)' },
    whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
    viewport: { once: true, amount },
    transition: { duration: .72, delay, ease: revealEase },
  };
}

function Navigation() {
  const [location, setLocation] = useLocation();
  const { content } = usePortfolioContent();
  const reduceMotion = useReducedMotion();
  const [homeHeroEnd, setHomeHeroEnd] = useState<number | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const pendingSection = useRef<string | null>(null);
  useEffect(() => {
    const target = pendingSection.current ?? pendingHomeSection.current ?? window.location.hash.slice(1);
    if (location !== '/') return;
    pendingSection.current = null;
    pendingHomeSection.current = null;
    let attempts = 0;
    let frame = 0;
    const positionHomeRoute = () => {
      const destination = target
        ? document.getElementById(target)
        : document.getElementById('home');
      if (destination) {
        if (target) {
          destination.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
        return;
      }
      if (attempts++ < 90) frame = requestAnimationFrame(positionHomeRoute);
    };
    frame = requestAnimationFrame(positionHomeRoute);
    return () => cancelAnimationFrame(frame);
  }, [location, reduceMotion]);
  useEffect(() => {
    if (location !== '/') {
      setHomeHeroEnd(null);
      setScrollY(window.scrollY);
      return;
    }

    setHomeHeroEnd(null);
    setScrollY(window.scrollY);
    let frame = 0;
    let attempts = 0;
    let resizeObserver: ResizeObserver | null = null;
    let observedHero: HTMLElement | null = null;
    const updateHomePosition = () => {
      const hero = document.getElementById('home');
      if (!hero || !hero.isConnected || hero.offsetHeight === 0) {
        if (attempts++ < 120) frame = requestAnimationFrame(updateHomePosition);
        return;
      }
      attempts = 0;
      if (hero !== observedHero) {
        resizeObserver?.disconnect();
        observedHero = hero;
        resizeObserver?.observe(hero);
      }
      setHomeHeroEnd(hero.getBoundingClientRect().bottom + window.scrollY);
      setScrollY(window.scrollY);
    };

    resizeObserver = new ResizeObserver(updateHomePosition);
    window.addEventListener('scroll', updateHomePosition, { passive: true });
    window.addEventListener('resize', updateHomePosition);
    frame = requestAnimationFrame(updateHomePosition);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', updateHomePosition);
      window.removeEventListener('resize', updateHomePosition);
    };
  }, [location]);

  if (!content) return null;
  const showNavigation = location !== '/' || (homeHeroEnd !== null && scrollY >= homeHeroEnd);
  return <AnimatePresence initial={false}>
    {showNavigation && <motion.nav
        key="site-navigation"
        className="rail"
        aria-label="Main navigation"
        initial={reduceMotion ? false : { opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
        transition={{ duration: reduceMotion ? .12 : .24, ease: revealEase }}
      >
        {content.navigation.filter((item) => item.visible && !isRemovedPhotosLink(item.href)).map(({ id, label, href, icon }) => {
          const Icon = navIconMap[icon] ?? HomeIcon;
          const section = href.startsWith("/#") ? href.slice(2).split(/[?&]/)[0] : null;
          const isActive = location === href || (href === '/' && location === '/');
          const onNavigate: AnchorHTMLAttributes<HTMLAnchorElement>["onClick"] = (event) => {
            if (event.detail > 0) event.currentTarget.blur();
            if (section) {
              event.preventDefault();
              if (location === '/') {
                document.getElementById(section)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
              } else {
                pendingSection.current = section;
                setLocation('/');
              }
              return;
            }
            if (href === '/' && location === '/') {
              event.preventDefault();
              document.getElementById('home')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            }
          };
          return <ContentLink
            key={id}
            href={href}
            className={`rail-link ${isActive ? 'active' : ''}`}
            onClick={onNavigate}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noreferrer' : undefined}
          >
            <Icon aria-hidden="true" /><span>{label}</span>
          </ContentLink>;
        })}
      </motion.nav>}
  </AnimatePresence>;
}

function Topline() {
  const { content } = usePortfolioContent();
  const reduceMotion = useReducedMotion();
  if (!content) return null;
  return <motion.header
    className="topline"
    initial={reduceMotion ? false : { opacity: 0, y: -16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .65, ease: revealEase }}
  >
    <Link href="/" className="mark">{content.brand.name.toLowerCase()}</Link><span>{content.brand.tagline} · {content.brand.location}</span>
  </motion.header>;
}

function SectionTitle({ children }: { children: string }) {
  const reduceMotion = useReducedMotion();
  return <motion.div className="section-heading" {...revealMotion(reduceMotion, 0, .3)}>
    <h2>{children}</h2>
  </motion.div>;
}

function PortfolioFooter({ content, home = false }: { content: PortfolioContent; home?: boolean }) {
  return <footer className={`footer${home ? ' page' : ''}`}>
    <span>{content.home.footerText}</span>
    <div>{content.home.footerLinks.filter((link) => !isRemovedPhotosLink(link.href)).map((link) => (
      <ContentLink key={link.id} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noreferrer' : undefined}>
        {link.label}
      </ContentLink>
    ))}</div>
  </footer>;
}

function ProjectCard({ project, index = 0 }: { project: ProjectItem; index?: number }) {
  const reduceMotion = useReducedMotion();
  return <motion.a
    className="project-card"
    href={project.url || undefined}
    target="_blank"
    rel="noreferrer"
    aria-label={`View ${project.name}`}
    {...revealMotion(reduceMotion, (index % 4) * .07, .1)}
    whileHover={reduceMotion ? undefined : { y: -7, scale: 1.015 }}
    whileTap={reduceMotion ? undefined : { scale: .99 }}
  >
    {project.imageUrl && <PortfolioMedia className="project-image" src={project.imageUrl} alt={`Preview for ${project.name}`} />}
    <h3>{project.name}</h3><p>{project.description}</p><div className="project-meta"><span>{project.stars}</span><span>{project.language}</span></div>
  </motion.a>;
}

function HomePage() {
  const reduceMotion = useReducedMotion();
  const { content } = usePortfolioContent();
  if (!content) return null;
  const githubLink = content.home.findMeLinks.find((link) => /github/i.test(link.label));
  const featuredProjects = content.projects.filter((project) => project.featured).slice(0, 6);
  return <main>
    <motion.section
      className="hero page"
      id="home"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.15, ease: 'easeOut' }}
    >
      <motion.div className="hero-center" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .25, ease: revealEase }}>
        <motion.h1 className="hero-title" initial={reduceMotion ? false : { opacity: 0, scale: .78, filter: 'blur(14px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: .35 }}>
          {content.brand.name}
        </motion.h1>
        <motion.p className="hero-sub" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .58, ease: revealEase }}>
          {content.home.heroSubtitle}
        </motion.p>
      </motion.div>
      <motion.div className="hero-bottom" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .45, ease: revealEase }}>
        <nav aria-label="Explore sections">
          {content.home.quickLinks.filter((link) => !isRemovedPhotosLink(link.href)).map((link, index) => (
            <ContentLink key={link.id} href={link.href.replace(/^\/#/, '#')}>
              <span>{link.value || String(index + 1).padStart(2, '0')}</span> {link.label}
            </ContentLink>
          ))}
        </nav>
        <div className="scroll-cue">{content.home.scrollCueLabel}</div>
      </motion.div>
    </motion.section>
    {content.home.aboutVisible && <motion.section className="section page" id="about" {...revealMotion(reduceMotion, 0, .08)}>
      <SectionTitle>{content.home.aboutTitle}</SectionTitle>
      <motion.div className="about-card" {...revealMotion(reduceMotion, .08, .12)} whileHover={reduceMotion ? undefined : { y: -4, borderColor: 'rgba(142,221,236,.34)' }}>
        <div className="avatar" aria-hidden="true">{content.media.profileImageUrl ? <img src={content.media.profileImageUrl} alt="" loading="lazy" /> : content.brand.name.slice(0, 1)}</div><div><h3>{content.home.aboutHeading}</h3><p>{content.home.aboutDescription}</p></div>
      </motion.div>
      <motion.p className="sub-label" {...revealMotion(reduceMotion, .12, .1)}>{content.home.findMeTitle}</motion.p>
      <motion.div className="personal-links" {...revealMotion(reduceMotion, .16, .12)}>
        {content.home.findMeLinks.map((link) => <motion.a key={link.id} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noreferrer' : undefined} whileHover={reduceMotion ? undefined : { y: -4, color: '#fff' }}>
          <span><small>{link.label}</small><strong>{link.value}</strong></span><ArrowUpRight size={15} />
        </motion.a>)}
      </motion.div>
      <motion.p className="sub-label" style={{ textAlign: 'center', marginTop: 34 }} {...revealMotion(reduceMotion, .12, .1)}>{content.home.techStackTitle}</motion.p>
      <div className="stack">{content.home.techStack.map((name, i) => <motion.span key={`${name}-${i}`} {...revealMotion(reduceMotion, (i % 5) * .06, .08)} whileHover={reduceMotion ? undefined : { y: -5, scale: 1.04 }}>{i % 4 === 0 ? <Code2 /> : i % 4 === 1 ? <Globe2 /> : i % 4 === 2 ? <Cpu /> : <Terminal />}{name}</motion.span>)}</div>
    </motion.section>}
    {content.home.workVisible && <motion.section className="section page" id="work" {...revealMotion(reduceMotion, 0, .06)}>
      <SectionTitle>{content.home.workTitle}</SectionTitle>
      <div className="project-grid">{featuredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
      <motion.p className="center-link" {...revealMotion(reduceMotion, .18, .1)}>
        <Link className="text-link" href="/projects">{content.home.exploreProjectsLabel}</Link>
        <span aria-hidden="true">　·　</span>
        {githubLink && <a className="text-link" href={githubLink.href} target="_blank" rel="noreferrer">{content.home.githubLabel}</a>}
      </motion.p>
    </motion.section>}
    {content.home.presenceVisible && <motion.section className="section page" id="presence" {...revealMotion(reduceMotion, 0, .08)}>
      <SectionTitle>{content.home.presenceTitle}</SectionTitle>
      <motion.div className="presence" {...revealMotion(reduceMotion, .1, .1)} whileHover={reduceMotion ? undefined : { scale: 1.01, borderColor: 'rgba(142,221,236,.34)' }}>
        <div className="presence-avatar">{content.media.profileImageUrl ? <img src={content.media.profileImageUrl} alt="" loading="lazy" /> : content.brand.name.slice(0, 1)}</div><div><div className="presence-name">{content.brand.name}</div><div className="presence-status">{content.home.presenceStatus} · {content.home.presenceHandle}</div></div><div className="presence-activity">{content.home.presenceActivity}</div>
      </motion.div>
    </motion.section>}
    <motion.div {...revealMotion(reduceMotion, .08, .08)}><PortfolioFooter content={content} home /></motion.div>
  </main>;
}

function ProjectsPage() {
  const [filter, setFilter] = useState('');
  const reduceMotion = useReducedMotion();
  const { content } = usePortfolioContent();
  if (!content) return null;
  const filtered = content.projects.filter((project) => `${project.name} ${project.description} ${project.language}`.toLowerCase().includes(filter.toLowerCase()));
  return <main className="inner-page page"><Topline />
    <motion.div className="eyebrow" style={{ marginTop: 45 }} {...revealMotion(reduceMotion, .08)}>{content.projectsPage.eyebrow}</motion.div>
    <motion.h1 className="page-title" {...revealMotion(reduceMotion, .14)}>{content.projectsPage.title}</motion.h1>
    <motion.p className="page-intro" {...revealMotion(reduceMotion, .2)}>{content.projectsPage.intro}</motion.p>
    <label className="sr-only" htmlFor="project-filter">{content.projectsPage.searchPlaceholder}</label>
    <motion.input
      id="project-filter"
      value={filter}
      onChange={e => setFilter(e.target.value)}
      placeholder={content.projectsPage.searchPlaceholder}
      aria-label={content.projectsPage.searchPlaceholder}
      {...revealMotion(reduceMotion, .22)}
      whileFocus={reduceMotion ? undefined : { scale: 1.01, borderColor: 'rgba(142,221,236,.48)' }}
      style={{ width:'100%', maxWidth:370, marginBottom:20, padding:'12px 15px', color:'inherit', border:'1px solid rgba(230,245,255,.14)', borderRadius:9, background:'rgba(9,17,30,.48)', outline:'none', font:'11px var(--app-font-mono)' }}
    />
    {filtered.length
      ? <div className="project-grid archive-grid">{filtered.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
      : <motion.div className="project-card" role="status" {...revealMotion(reduceMotion)}><h3>{content.projectsPage.emptyTitle}</h3><p>{content.projectsPage.emptyDescription}</p></motion.div>}
    <PortfolioFooter content={content} />
  </main>;
}

function CertificatesPage() {
  const reduceMotion = useReducedMotion();
  const { content } = usePortfolioContent();
  const [activeCertificate, setActiveCertificate] = useState<CertificateItem | null>(null);
  useEffect(() => {
    if (!activeCertificate) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveCertificate(null);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [activeCertificate]);
  if (!content) return null;
  return <main className="inner-page page"><Topline />
    <motion.div className="eyebrow" style={{ marginTop: 45 }} {...revealMotion(reduceMotion, .08)}>{content.certificatesPage.eyebrow}</motion.div>
    <motion.h1 className="page-title" {...revealMotion(reduceMotion, .14)}>{content.certificatesPage.title}</motion.h1>
    <motion.p className="page-intro" {...revealMotion(reduceMotion, .2)}>{content.certificatesPage.intro}</motion.p>
    <div className="gallery-grid">{content.certificates.map((certificate: CertificateItem, i) => (
      <motion.article
        className="moment-card"
        key={certificate.id}
        {...revealMotion(reduceMotion, (i % 2) * .12, .08)}
        whileHover={reduceMotion ? undefined : { y: -7, scale: 1.012 }}
      >
        {certificate.imageUrl
          ? <button
              type="button"
              className="certificate-preview-trigger"
              onClick={() => setActiveCertificate(certificate)}
              aria-label={`View full certificate: ${certificate.title}`}
            >
              <div className="moment-art">
                <PortfolioMedia src={certificate.imageUrl} alt={certificate.imageAlt || certificate.title} />
                <span className="certificate-preview-hint">View full certificate</span>
              </div>
            </button>
          : <div className="moment-art"><div className="moment-placeholder" aria-hidden="true"><Award /></div></div>}
        <div className="moment-details">
          <div className="moment-mark" aria-hidden="true"><Award size={19} strokeWidth={1.7} /></div>
          <div className="certificate-copy">
            <h3>{certificate.title}</h3><p>{certificate.issuer} · {certificate.milestone}</p><p>{certificate.description}</p>
            {certificate.imageUrl && <div className="certificate-actions">
              <button type="button" className="certificate-view-button" onClick={() => setActiveCertificate(certificate)}>View full certificate</button>
              <a className="certificate-download" href={certificate.imageUrl} download aria-label={`Download ${certificate.title} certificate`}>
                <Download size={15} aria-hidden="true" /><span>Download</span>
              </a>
            </div>}
          </div>
        </div>
      </motion.article>
    ))}</div>
    <PortfolioFooter content={content} />
    <AnimatePresence>
      {activeCertificate && <motion.div
        className="certificate-lightbox-backdrop"
        role="presentation"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setActiveCertificate(null);
        }}
      >
        <motion.section
          className="certificate-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-lightbox-title"
          initial={{ opacity: 0, y: 18, scale: .985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: .99 }}
          onClick={(event) => event.stopPropagation()}
        >
          <header className="certificate-lightbox-header">
            <div><p className="eyebrow">Certificate / Full view</p><h2 id="certificate-lightbox-title">{activeCertificate.title}</h2><p>{activeCertificate.issuer} · {activeCertificate.milestone}</p></div>
            <button type="button" className="certificate-lightbox-close" onClick={() => setActiveCertificate(null)} aria-label="Close certificate full view"><X size={18} /></button>
          </header>
          <div className="certificate-lightbox-stage">
            <PortfolioMedia className="certificate-lightbox-media" src={activeCertificate.imageUrl} alt={activeCertificate.imageAlt || activeCertificate.title} />
          </div>
          <footer className="certificate-lightbox-footer">
            <span>Press Esc or click outside to close</span>
            <a href={activeCertificate.imageUrl} target="_blank" rel="noreferrer">Open original <ArrowUpRight size={14} aria-hidden="true" /></a>
          </footer>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </main>;
}

function ContactPage() {
  const reduceMotion = useReducedMotion();
  const { content } = usePortfolioContent();
  if (!content) return null;
  return <main className="inner-page page"><Topline />
    <motion.section
      className="contact-wrap"
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .8, delay: .08, ease: revealEase }}
    >
      <motion.p className="eyebrow" {...revealMotion(reduceMotion, .08)}>{content.contact.eyebrow}</motion.p>
      <motion.h1 className="page-title" {...revealMotion(reduceMotion, .15)}>{content.contact.title}</motion.h1>
      <motion.p className="page-intro" {...revealMotion(reduceMotion, .22)}>{content.contact.intro}</motion.p>
      <div className="contact-items">
        {content.contact.items.map((item, index) => <motion.a key={item.id} className="contact-item" href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel={item.href.startsWith('http') ? 'noreferrer' : undefined} {...revealMotion(reduceMotion, .12 + index * .1, .1)} whileHover={reduceMotion ? undefined : { y: -5, scale: 1.015 }}>
          <small>{item.label}</small><strong>{item.value}</strong>
        </motion.a>)}
      </div>
    </motion.section>
    <PortfolioFooter content={content} />
  </main>;
}

function RoutedContent() {
  const [location, setLocation] = useLocation();
  const { content, isLoading, error, retry } = usePortfolioContent();
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'closing' | 'opening'>('idle');
  const [entryGateVisible, setEntryGateVisible] = useState(() => window.location.pathname !== '/manage' && !hasDismissedEntryGate());
  const transitionAudio = useRef<AudioContext | null>(null);
  const entryGateHandled = useRef(!entryGateVisible);
  const transitionPhaseRef = useRef(transitionPhase);
  const pendingRoute = useRef<{ path: string; hash: string | null } | null>(null);
  const mergeSoundPlayed = useRef(false);
  const reduceMotion = useReducedMotion();
  const changeTransitionPhase = (phase: 'idle' | 'closing' | 'opening') => {
    transitionPhaseRef.current = phase;
    setTransitionPhase(phase);
  };
  const continueIntoSite = () => {
    if (entryGateHandled.current) return;
    entryGateHandled.current = true;
    try {
      window.sessionStorage.setItem(entryGateStorageKey, 'true');
    } catch (error) {
      console.error('Could not save the entry-gate session state.', error);
    }

    const AudioContextConstructor = window.AudioContext;
    if (AudioContextConstructor) {
      try {
        transitionAudio.current ??= new AudioContextConstructor();
        const audio = transitionAudio.current;
        if (audio.state === 'suspended') {
          void audio.resume().then(() => {
            if (audio.state === 'running') playEntryChime(audio);
          }).catch(() => undefined);
        } else {
          playEntryChime(audio);
        }
      } catch (error) {
        console.error('Could not play the entry chime.', error);
      }
    }

    setEntryGateVisible(false);
  };
  const playMergeSound = () => {
    if (transitionPhaseRef.current !== 'closing' || mergeSoundPlayed.current) return;
    const audio = transitionAudio.current;
    if (!audio) return;
    mergeSoundPlayed.current = true;
    if (audio.state === 'suspended') {
      void audio.resume().then(() => {
        if (audio.state === 'running') playTransitionClick(audio);
      }).catch(() => undefined);
      return;
    }
    playTransitionClick(audio);
  };
  useEffect(() => {
    const handleInternalNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target === '_blank') return;
      try {
        const destination = new URL(link.href, window.location.href);
        if (destination.origin !== window.location.origin || link.hasAttribute('download')) return;
        const targetPath = `${destination.pathname}${destination.search}`;
        const currentPath = location.split('#')[0];
        if (targetPath === currentPath || location === '/manage' || destination.pathname === '/manage') return;

        const AudioContextConstructor = window.AudioContext;
        if (AudioContextConstructor) {
          transitionAudio.current ??= new AudioContextConstructor();
          if (transitionAudio.current.state === 'suspended') {
            void transitionAudio.current.resume().catch(() => undefined);
          }
        }

        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.detail > 0) link.blur();
        if (!reduceMotion && transitionPhaseRef.current !== 'idle') return;
        const hash = destination.pathname === '/' ? destination.hash.slice(1) || null : null;
        pendingHomeSection.current = hash;
        pendingRoute.current = { path: targetPath, hash };
        if (reduceMotion) {
          setLocation(targetPath);
          return;
        }

        mergeSoundPlayed.current = false;
        changeTransitionPhase('closing');
      } catch {
        // Keep navigation working when browser audio is unavailable.
      }
    };
    document.addEventListener('click', handleInternalNavigation, true);
    return () => {
      document.removeEventListener('click', handleInternalNavigation, true);
    };
  }, [location, reduceMotion, setLocation]);
  useEffect(() => () => {
    void transitionAudio.current?.close();
    transitionAudio.current = null;
  }, []);
  useEffect(() => {
    if (!entryGateVisible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [entryGateVisible]);
  useEffect(() => {
    const pending = pendingRoute.current;
    if (pending?.path === location) {
      if (!pending.hash) window.scrollTo({ top: 0, behavior: 'instant' });
      if (transitionPhaseRef.current === 'closing') {
        changeTransitionPhase('opening');
      } else if (reduceMotion) {
        pendingRoute.current = null;
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location, reduceMotion]);
  useEffect(() => {
    const isPrivateEditor = location === '/manage';
    const seoByPath: Record<string, [string, string] | undefined> = {
      '/': content ? [content.seo.homeTitle, content.seo.homeDescription] : undefined,
      '/projects': content ? [content.seo.projectsTitle, content.seo.projectsDescription] : undefined,
      '/certificates': content ? [content.seo.certificatesTitle, content.seo.certificatesDescription] : undefined,
      '/contact': content ? [content.seo.contactTitle, content.seo.contactDescription] : undefined,
    };
    const meta = isPrivateEditor
      ? ['Portfolio editor', '']
      : seoByPath[location] ?? (content ? [content.brand.name, content.home.heroSubtitle] : ['Portfolio', '']);
    document.title = meta[0];
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = value;
    };
    setMeta('meta[name="description"]', 'name', 'description', meta[1]);
    setMeta('meta[name="robots"]', 'name', 'robots', isPrivateEditor ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta[0]);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta[1]);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta[0]);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta[1]);
  }, [content, location]);

  if (location === '/manage') return <ManageDashboard />;
  if (!content) return <main className="portfolio-load-state" role={isLoading ? 'status' : 'alert'}>
    {!isLoading && <>
      <p>{error ? 'The portfolio could not be loaded.' : 'Portfolio content is unavailable.'}</p>
      <button type="button" onClick={retry}>Try again</button>
    </>}
  </main>;

  const backgroundImage = content.media.backgroundImageUrl
    ? `url(${JSON.stringify(content.media.backgroundImageUrl)})`
    : 'none';
  return <>
    <div className="site-backdrop" aria-hidden="true" style={{ '--site-background-image': backgroundImage } as CSSProperties} />
    <div className="noise" aria-hidden="true" />
    <div className="site-content" inert={entryGateVisible}>
      <Navigation />
      <AnimatePresence mode="sync">
        <motion.div
          key={location}
          initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -12, filter: 'blur(6px)' }}
          transition={{ duration: .62, ease: revealEase }}
        >
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/projects" component={ProjectsPage} />
            <Route path="/certificates" component={CertificatesPage} />
            <Route path="/contact" component={ContactPage} />
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {transitionPhase !== 'idle' && <>
          <motion.div
            className="transition-top"
            aria-hidden="true"
            initial={{ y: '-100%' }}
            animate={{ y: transitionPhase === 'closing' ? 0 : '-100%' }}
            transition={{ duration: transitionPanelDuration, ease: [.76, 0, .24, 1] }}
            onAnimationComplete={() => {
              if (transitionPhaseRef.current === 'closing') {
                playMergeSound();
                const pending = pendingRoute.current;
                if (pending) setLocation(pending.path);
              } else if (transitionPhaseRef.current === 'opening') {
                pendingRoute.current = null;
                changeTransitionPhase('idle');
              }
            }}
          />
          <motion.div
            className="transition-bottom"
            aria-hidden="true"
            initial={{ y: '100%' }}
            animate={{ y: transitionPhase === 'closing' ? 0 : '100%' }}
            transition={{ duration: transitionPanelDuration, ease: [.76, 0, .24, 1] }}
          />
          {transitionPhase === 'closing' && <motion.div
            className="transition-seam"
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1, transition: { delay: transitionPanelDuration - .08, duration: .08, ease: 'easeOut' } }}
            exit={{ opacity: 0, scaleX: 0, transition: { duration: .08, ease: 'easeIn' } }}
          />}
        </>}
      </AnimatePresence>
    </div>
    <AnimatePresence initial={false}>
      {entryGateVisible && <motion.button
        key="entry-gate"
        type="button"
        className="entry-gate"
        aria-label={`Click to continue to the ${content.brand.name} portfolio`}
        onClick={continueIntoSite}
        initial={false}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : .55, ease: revealEase } }}
      >
        <span className="entry-gate-content">
          <span className="entry-gate-logo" aria-hidden="true">{content.brand.name}</span>
          <span className="entry-gate-prompt">{content.entry.prompt}</span>
        </span>
      </motion.button>}
    </AnimatePresence>
  </>;
}

function App() {
  useEffect(() => {
    const blockContextMenu = (event: MouseEvent) => event.preventDefault();
    window.addEventListener('contextmenu', blockContextMenu);
    return () => window.removeEventListener('contextmenu', blockContextMenu);
  }, []);

  return <QueryClientProvider client={queryClient}><PortfolioProvider><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><ErrorBoundary><RoutedContent /></ErrorBoundary></WouterRouter><Toaster /></TooltipProvider></PortfolioProvider></QueryClientProvider>;
}

export default App;
