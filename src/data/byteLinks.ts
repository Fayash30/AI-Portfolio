import { contactMailto, resumeUrl } from "./contact";
import { profileFacts, projectFacts } from "./portfolioFacts";
import type { ByteLink } from "./byteChat";

const astrix = projectFacts.find((project) => project.id === "astrix")!;
const agentgate = projectFacts.find((project) => project.id === "agentgate")!;
const resumeMatch = projectFacts.find((project) => project.id === "resumematch")!;

// Model output can select an ID; only these locally defined destinations are clickable.
export const byteLinkTargets: Record<ByteLink, { label: string; href: string; external?: boolean }> = {
  about: { label: "About Fayash", href: "#about" },
  projects: { label: "Explore projects", href: "#projects" },
  experience: { label: "Experience", href: "#experience" },
  skills: { label: "Technical skills", href: "#skills" },
  contact: { label: "Contact Fayash", href: "#contact" },
  resume: { label: "View resume", href: resumeUrl, external: true },
  github: { label: "GitHub", href: profileFacts.links.github, external: true },
  linkedin: { label: "LinkedIn", href: profileFacts.links.linkedin, external: true },
  email: { label: "Email Fayash", href: contactMailto },
  "astrix-source": { label: "Astrix source", href: astrix.repository!, external: true },
  "astrix-demo": { label: "Astrix demo", href: astrix.demo!, external: true },
  "agentgate-source": { label: "AgentGate source", href: agentgate.repository!, external: true },
  "resumematch-source": { label: "ResumeMatch source", href: resumeMatch.repository!, external: true },
  "resumematch-demo": { label: "ResumeMatch demo", href: resumeMatch.demo!, external: true },
};
