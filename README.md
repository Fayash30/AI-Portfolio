# Mohamed Fayash — Portfolio

A cinematic, responsive personal portfolio with an obsidian-and-gold visual identity. The Neural Forge connects each section through a scroll-reactive orbital core, illuminated section reveals and a floating navigation dock.

## Run locally

```bash
npm ci
npm run dev
```

```bash
npm run build
npm run lint
```

## Frontend

- React, TypeScript and Vite
- GSAP and ScrollTrigger for scoped animations
- Responsive section navigation and reduced-motion support
- About, three project case studies, dated experience, an interactive orbital skill map and contact
- Local, optimized screenshots of Astrix, AgentGate and ResumeMatch AI
- Resume view/download and a prefilled email contact link
- Sir Byte, an animated sprite companion (AI backend integration is a separate stage)

Project content is maintained in `src/data/portfolio.ts`, with the portfolio sections in `src/components/PortfolioSections.tsx`. The approved Arrival and Sir Byte components remain independent, so the companion can be connected to an AI service later.

The downloadable resume is an unchanged PDF in `public/`; contact and resume URLs are maintained in `src/data/contact.ts`. The Arsenal animations pause outside the viewport and respect reduced-motion preferences.

Sir Byte's autonomous mischief lives in `src/components/useSirByteMischief.ts`: after a quiet period, he jogs along the desktop navigation roof using a four-frame directional running atlas, scans left and right for bugs, returns to his corner, or salutes, then takes a randomized break. Narrow screens use stationary salutes. The resting perch is aligned with the dock roof to avoid artificial hopping. Navigation, focus, visibility and reduced-motion settings take priority. `SirByteDock` accepts an `activity` pose (which overrides the idle behavior), an `onActivate` callback, and `playful={false}` for use when a future chat panel is open.
