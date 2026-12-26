// Share the section order and visibility rule between the navigation and Sir Byte.
export const PORTFOLIO_SECTIONS = [
  "home",
  "about",
  "projects",
  "experience",
  "skills",
  "contact",
] as const;

export type PortfolioSectionId = (typeof PORTFOLIO_SECTIONS)[number];

export function getActivePortfolioSection(): PortfolioSectionId {
  const threshold = window.innerHeight * 0.4;
  let current: PortfolioSectionId = "home";

  for (const id of PORTFOLIO_SECTIONS) {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= threshold) {
      current = id;
    }
  }

  const pageHeight = document.documentElement.scrollHeight;
  if (pageHeight > window.innerHeight && window.scrollY + window.innerHeight >= pageHeight - 4) {
    current = "contact";
  }

  return current;
}
