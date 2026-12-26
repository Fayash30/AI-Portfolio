import astrixPreview from "../assets/astrix-preview.webp";
import agentGatePreview from "../assets/agentgate-preview.webp";
import resumeMatchPreview from "../assets/resumematch-preview.webp";
import { projectFacts } from "./portfolioFacts";
import type { ProjectFacts } from "./portfolioFacts";

export type Project = ProjectFacts & { image: string };
export { focusAreas, skillGroups } from "./portfolioFacts";

const previews: Record<string, string> = {
  astrix: astrixPreview,
  agentgate: agentGatePreview,
  resumematch: resumeMatchPreview,
};

export const projects: Project[] = projectFacts.map((project) => ({
  ...project,
  image: previews[project.id],
}));
