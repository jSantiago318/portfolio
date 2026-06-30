// Shared content types. Edit the DATA in content.ts, not here.

export type IconName =
  | "github"
  | "linkedin"
  | "email"
  | "orcid"
  | "stackoverflow"
  | "external"
  | "location"
  | "phone"
  | "sun"
  | "moon"
  | "arrowUp"
  | "doc";

export interface Link {
  label: string;
  href: string;
  icon?: IconName;
  primary?: boolean; // surfaced in the hero
  todo?: boolean; // href is a placeholder to fill in
}

export interface Identity {
  name: string;
  title: string;
  location: string;
  availability: string;
  statement: string;
  email: string;
  links: Link[];
}

export interface CurrentRole {
  role: string;
  org: string;
  meta: string;
  period: string;
  blurb: string;
  tags: string[];
  todo?: string;
}

export interface ExperienceItem {
  org: string;
  role: string;
  period: string;
  location?: string;
  bullets: string[];
  tech: string[];
}

export interface Project {
  name: string;
  blurb: string;
  tech: string[];
  links: Link[];
  todo?: string;
}

export interface Skill {
  name: string;
  level?: number; // 1–5 self-rated proficiency; omit to render as a plain chip
}

export interface SkillGroup {
  label: string;
  items: Skill[];
  note?: string;
  display?: "gauge" | "chips" | "list";
}

export interface EducationItem {
  school: string;
  location: string;
  credential: string;
  period: string;
  coursework?: string[];
}

export interface Award {
  title: string;
  org?: string;
  year?: string;
}

export interface Publication {
  title: string;
  venue: string;
  year: string;
  doi: string;
}

export interface Stat {
  label: string;
  value: string;
}

export interface NavItem {
  id: string;
  label: string;
}

export interface SiteContent {
  nav: NavItem[];
  identity: Identity;
  about: string[];
  experience: ExperienceItem[];
  projects: Project[];
  skills: SkillGroup[];
  education: EducationItem[];
  awards: Award[];
  publications: Publication[];
}
