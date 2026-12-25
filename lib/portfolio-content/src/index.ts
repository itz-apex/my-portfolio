import { z } from "zod/v4";

const text = z.string().max(8000);
const shortText = z.string().max(500);
const id = z.string().min(1).max(100);
const href = z.string().max(2000);

export const portfolioLinkSchema = z.object({
  id,
  label: shortText,
  value: shortText,
  href,
});

export const navigationItemSchema = z.object({
  id,
  label: shortText,
  href,
  icon: z.enum(["home", "about", "work", "presence", "certificates", "photos", "contact"]),
  visible: z.boolean(),
});

export const projectSchema = z.object({
  id,
  name: shortText,
  description: text,
  language: shortText,
  stars: shortText,
  url: href,
  imageUrl: href,
  featured: z.boolean(),
});

export const certificateSchema = z.object({
  id,
  title: shortText,
  issuer: shortText,
  description: text,
  milestone: shortText,
  imageUrl: href,
  imageAlt: shortText,
});

export const photoSchema = z.object({
  id,
  title: shortText,
  description: text,
  imageUrl: href,
  imageAlt: shortText,
});

export const portfolioContentSchema = z.object({
  brand: z.object({
    name: z.string().trim().min(1).max(80),
    tagline: shortText,
    location: shortText,
    faviconUrl: href.optional(),
  }),
  media: z.object({
    backgroundImageUrl: href,
    profileImageUrl: href,
  }),
  entry: z.object({
    prompt: shortText,
  }),
  navigation: z.array(navigationItemSchema).max(20),
  home: z.object({
    heroSubtitle: shortText,
    scrollCueLabel: shortText,
    quickLinks: z.array(portfolioLinkSchema).max(20),
    aboutVisible: z.boolean(),
    aboutTitle: shortText,
    aboutHeading: shortText,
    aboutDescription: text,
    findMeTitle: shortText,
    findMeLinks: z.array(portfolioLinkSchema).max(30),
    techStackTitle: shortText,
    techStack: z.array(shortText).max(60),
    workVisible: z.boolean(),
    workTitle: shortText,
    exploreProjectsLabel: shortText,
    githubLabel: shortText,
    presenceVisible: z.boolean(),
    presenceTitle: shortText,
    presenceStatus: shortText,
    presenceHandle: shortText,
    presenceActivity: shortText,
    footerText: shortText,
    footerLinks: z.array(portfolioLinkSchema).max(20),
  }),
  projectsPage: z.object({
    eyebrow: shortText,
    title: shortText,
    intro: text,
    searchPlaceholder: shortText,
    emptyTitle: shortText,
    emptyDescription: text,
  }),
  projects: z.array(projectSchema).max(200),
  certificatesPage: z.object({
    eyebrow: shortText,
    title: shortText,
    intro: text,
  }),
  certificates: z.array(certificateSchema).max(200),
  photosPage: z.object({
    eyebrow: shortText,
    title: shortText,
    intro: text,
  }),
  photos: z.array(photoSchema).max(300),
  contact: z.object({
    eyebrow: shortText,
    title: shortText,
    intro: text,
    items: z.array(portfolioLinkSchema).max(30),
  }),
  seo: z.object({
    homeTitle: shortText,
    homeDescription: text,
    projectsTitle: shortText,
    projectsDescription: text,
    certificatesTitle: shortText,
    certificatesDescription: text,
    photosTitle: shortText,
    photosDescription: text,
    contactTitle: shortText,
    contactDescription: text,
  }),
});

export type PortfolioContent = z.infer<typeof portfolioContentSchema>;
export type PortfolioLink = z.infer<typeof portfolioLinkSchema>;
export type ProjectItem = z.infer<typeof projectSchema>;
export type CertificateItem = z.infer<typeof certificateSchema>;
export type PhotoItem = z.infer<typeof photoSchema>;

export const defaultPortfolioContent: PortfolioContent = {
  brand: {
    name: "Aegis Studio",
    tagline: "Independent developer · India",
    location: "India",
    faviconUrl: "",
  },
  media: {
    backgroundImageUrl: "/space-bg.jpg",
    profileImageUrl: "",
  },
  entry: {
    prompt: "Click to continue",
  },
  navigation: [
    { id: "home", label: "Home", href: "/", icon: "home", visible: true },
    { id: "about", label: "About", href: "/#about", icon: "about", visible: true },
    { id: "work", label: "My work", href: "/#work", icon: "work", visible: true },
    { id: "presence", label: "Live presence", href: "/#presence", icon: "presence", visible: true },
    { id: "certificates", label: "Certificates", href: "/certificates", icon: "certificates", visible: true },
    { id: "contact", label: "Contact", href: "/contact", icon: "contact", visible: true },
  ],
  home: {
    heroSubtitle: "Developer · Creative · Builder",
    scrollCueLabel: "Scroll to explore ↓",
    quickLinks: [
      { id: "about", label: "About me", value: "01", href: "/#about" },
      { id: "work", label: "My work", value: "02", href: "/#work" },
      { id: "presence", label: "Live presence", value: "03", href: "/#presence" },
      { id: "projects", label: "Projects", value: "04", href: "/projects" },
      { id: "certificates", label: "Certificates", value: "05", href: "/certificates" },
      { id: "contact", label: "Contact", value: "06", href: "/contact" },
    ],
    aboutVisible: true,
    aboutTitle: "About me",
    aboutHeading: "Hey, I’m Aegis Studio.",
    aboutDescription: "A developer based in India who specializes in building Discord bots, web apps, and random things that shouldn’t exist. I like turning little ideas into useful, thoughtfully made tools.",
    findMeTitle: "Find me",
    findMeLinks: [
      { id: "github", label: "GITHUB", value: "@itsfizys", href: "https://github.com/itsfizys" },
      { id: "discord", label: "DISCORD", value: "AeroX community", href: "https://discord.gg/aerox" },
      { id: "email", label: "EMAIL", value: "Say hello", href: "mailto:itsfizys@gmail.com" },
    ],
    techStackTitle: "Tech stack",
    techStack: ["Discord.js", "React", "Next.js", "JavaScript", "Git", "TypeScript", "Node.js", "Python", "HTML", "CSS", "Tailwind CSS", "PostgreSQL"],
    workVisible: true,
    workTitle: "My work",
    exploreProjectsLabel: "Explore all projects",
    githubLabel: "GitHub",
    presenceVisible: true,
    presenceTitle: "Live presence",
    presenceStatus: "DO NOT DISTURB",
    presenceHandle: "@itsfizys",
    presenceActivity: "no activity right now.",
    footerText: "© 2025 Aegis Studio · made in India",
    footerLinks: [
      { id: "projects", label: "Projects", value: "", href: "/projects" },
      { id: "certificates", label: "Certificates", value: "", href: "/certificates" },
      { id: "contact", label: "Contact", value: "", href: "/contact" },
      { id: "top", label: "Back to top ↑", value: "", href: "#home" },
    ],
  },
  projectsPage: {
    eyebrow: "Open source · Built in public",
    title: "portfolio",
    intro: "Every repository from github.com/itsfizys",
    searchPlaceholder: "Search the archive…",
    emptyTitle: "No projects found",
    emptyDescription: "Try another search term.",
  },
  projects: [
    { id: "aerox-cv2-music-bot", name: "AeroX-CV2-Music-Bot", description: "A modern Discord music bot built with Components V2 — developed by AeroX Development.", language: "JavaScript", stars: "20", url: "https://github.com/itsfizys/AeroX-CV2-Music-Bot", imageUrl: "", featured: true },
    { id: "cypher-all-in-one-discord-bot", name: "Cypher-All-In-One-Discord-Bot", description: "Cypher — a full-featured all-in-one Discord bot.", language: "Python", stars: "14", url: "https://github.com/itsfizys/Cypher-All-In-One-Discord-Bot", imageUrl: "", featured: true },
    { id: "groove-music", name: "Groove-Music", description: "Groove Discord Music Bot.", language: "JavaScript", stars: "11", url: "https://github.com/itsfizys/Groove-Music", imageUrl: "", featured: true },
    { id: "aerox-aio-v3", name: "AeroX-AIO-V3", description: "AeroX All In One Discord Bot V3.", language: "JavaScript", stars: "13", url: "https://github.com/itsfizys/AeroX-AIO-V3", imageUrl: "", featured: true },
    { id: "yuna-cv2-aio", name: "Yuna-CV2-AIO", description: "Yuna — Components V2 All-In-One Discord bot.", language: "Python", stars: "8", url: "https://github.com/itsfizys/Yuna-CV2-AIO", imageUrl: "", featured: true },
    { id: "aerox-nothing-music", name: "AeroX-Nothing-Music", description: "A chill, all-in-one Discord bot coded by anishkulhy.", language: "JavaScript", stars: "11", url: "https://github.com/itsfizys/AeroX-Nothing-Music", imageUrl: "", featured: true },
    { id: "bot-namestyles", name: "Bot-NameStyles", description: "A complete guide to Discord bot name styles — fonts, effects, colors, and implementation.", language: "Unknown", stars: "10", url: "https://github.com/itsfizys/Bot-NameStyles", imageUrl: "", featured: false },
    { id: "aerox-security-bot", name: "AeroX-Security-Bot", description: "A focused set of safety tools for growing Discord communities.", language: "JavaScript", stars: "7", url: "https://github.com/itsfizys/AeroX-Security-Bot", imageUrl: "", featured: false },
    { id: "falcron", name: "Falcron", description: "A feature-rich, modular Discord bot built with Discord.js — featuring music, tracking, giveaways, teams, great messages, and more.", language: "JavaScript", stars: "6", url: "https://github.com/itsfizys/Falcron", imageUrl: "", featured: false },
    { id: "discordjs-components-v2-guide", name: "discordjs-components-v2-guide", description: "A beginner-friendly components v2 guide for discord.js.", language: "Unknown", stars: "8", url: "https://github.com/itsfizys/discordjs-components-v2-guide", imageUrl: "", featured: false },
    { id: "strelizia-all-in-one-bot", name: "Strelizia-All-In-One-Bot", description: "All-in-One Discord Bot.", language: "Python", stars: "6", url: "https://github.com/itsfizys/Strelizia-All-In-One-Bot", imageUrl: "", featured: false },
    { id: "guildtag-bot", name: "GuildTag-Bot", description: "A modern Discord bot written in Python that automatically manages roles and sends notifications when users adopt their server’s guild tag.", language: "Python", stars: "7", url: "https://github.com/itsfizys/GuildTag-Bot", imageUrl: "", featured: false },
    { id: "moddall-bot", name: "Moddall-Bot", description: "A lightweight moderation toolkit for growing servers.", language: "JavaScript", stars: "6", url: "https://github.com/itsfizys/Moddall-Bot", imageUrl: "", featured: false },
    { id: "lavalink-setup", name: "Lavalink-Setup", description: "Lavalink server setup with configured plugins and sources.", language: "Unknown", stars: "8", url: "https://github.com/itsfizys/Lavalink-Setup", imageUrl: "", featured: false },
    { id: "aerox-aio-v2", name: "AeroX-AIO-V2", description: "AeroX All-In-One Bot V2.", language: "JavaScript", stars: "11", url: "https://github.com/itsfizys/AeroX-AIO-V2", imageUrl: "", featured: false },
    { id: "discord-intent-verification", name: "Discord-Intent-Verification", description: "A practical guide to Discord privileged Gateway intent verification.", language: "Unknown", stars: "5", url: "https://github.com/itsfizys/Discord-Intent-Verification", imageUrl: "", featured: false },
    { id: "mc-apix-bot", name: "MC-APIX-BOT", description: "Discord-controlled Minecraft AFK bot by Aegis development.", language: "JavaScript", stars: "6", url: "https://github.com/itsfizys/MC-APIX-BOT", imageUrl: "", featured: false },
    { id: "discordpy-components-v2-guide", name: "discord.py-components-v2-guide", description: "A complete guide to using Components V2 buttons, selects, modals in discord.py.", language: "Unknown", stars: "3", url: "https://github.com/itsfizys/discord.py-components-v2-guide", imageUrl: "", featured: false },
    { id: "logging-bot-with-dashboard", name: "Logging-Bot-With-Dashboard", description: "A Discord logging bot with a web-based dashboard.", language: "HTML", stars: "5", url: "https://github.com/itsfizys/Logging-Bot-With-Dashboard", imageUrl: "", featured: false },
    { id: "minecraft-dev-guide", name: "minecraft-dev-guide", description: "A comprehensive Minecraft development reference covering Paper plugins, Forge & Fabric mods, Folia, and the full plugin ecosystem.", language: "Unknown", stars: "4", url: "https://github.com/itsfizys/minecraft-dev-guide", imageUrl: "", featured: false },
    { id: "gifcdn", name: "gifcdn", description: "A curated collection of anime roleplay GIFs, organized by action category for bots, apps, and more.", language: "Unknown", stars: "4", url: "https://github.com/itsfizys/gifcdn", imageUrl: "", featured: false },
    { id: "container-builder", name: "Container-Builder", description: "Interactive Components V2 container builder for Discord — discord.py.", language: "Python", stars: "4", url: "https://github.com/itsfizys/Container-Builder", imageUrl: "", featured: false },
    { id: "topgg-bot-approval-guide", name: "TopGG-Bot-Approval-Guide", description: "A guide to the Top.gg bot approval process — what gets a bot approved or declined.", language: "Unknown", stars: "4", url: "https://github.com/itsfizys/TopGG-Bot-Approval-Guide", imageUrl: "", featured: false },
  ],
  certificatesPage: {
    eyebrow: "Certificates & milestones",
    title: "certificates",
    intro: "AeroX community milestones",
  },
  certificates: [
    { id: "aerox-1k", title: "AeroX", issuer: "AeroX-Devs", description: "1k subscribers · 9 videos", milestone: "01 / First milestones", imageUrl: "", imageAlt: "AeroX 1k subscriber milestone" },
    { id: "aerox-2k", title: "AeroX", issuer: "AeroX-Devs", description: "2k subscribers · 13 videos", milestone: "02 / Growing together", imageUrl: "", imageAlt: "AeroX 2k subscriber milestone" },
    { id: "aerox-3k", title: "AeroX", issuer: "AeroX-Devs", description: "3k subscribers · 18 videos", milestone: "03 / Building momentum", imageUrl: "", imageAlt: "AeroX 3k subscriber milestone" },
    { id: "aerox-4k", title: "AeroX", issuer: "AeroX-Devs", description: "4k subscribers · 24 videos", milestone: "04 / The next chapter", imageUrl: "", imageAlt: "AeroX 4k subscriber milestone" },
  ],
  photosPage: {
    eyebrow: "Selected moments",
    title: "photos",
    intro: "A small collection of moments and work.",
  },
  photos: [],
  contact: {
    eyebrow: "A good project starts with a hello",
    title: "contact",
    intro: "Reach out — I usually reply fast",
    items: [
      { id: "email", label: "Email", value: "itsfizys@gmail.com", href: "mailto:itsfizys@gmail.com" },
      { id: "discord-user", label: "Discord · username", value: "itsfizys", href: "https://discord.com/users/itsfizys" },
      { id: "discord-server", label: "Discord · server", value: "discord.gg/aerox", href: "https://discord.gg/aerox" },
    ],
  },
  seo: {
    homeTitle: "Aegis Studio — Developer, Creative, Builder",
    homeDescription: "Aegis Studio is an India-based Discord bot and web app developer. Explore projects, tech, and ways to get in touch.",
    projectsTitle: "Projects — Aegis Studio",
    projectsDescription: "Open source Discord bots, web apps, and developer tools by Aegis Studio.",
    certificatesTitle: "Certificates — Aegis Studio",
    certificatesDescription: "Certificates and milestones from the AeroX community and Aegis Studio development journey.",
    photosTitle: "Photos — Aegis Studio",
    photosDescription: "Selected photos and moments from the Aegis Studio portfolio.",
    contactTitle: "Contact — Aegis Studio",
    contactDescription: "Get in touch with Aegis Studio by email, Discord, or the AeroX community server.",
  },
};
