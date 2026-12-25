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
- About, three project case studies, experience, technical skills and contact
- Local, optimized screenshots of Astrix, AgentGate and ResumeMatch AI
- Sir Byte, an animated sprite companion (AI backend integration is a separate stage)

Project content is maintained in `src/data/portfolio.ts`, with the portfolio sections in `src/components/PortfolioSections.tsx`. The approved Arrival and Sir Byte components remain independent, so the companion can be connected to an AI service later.
