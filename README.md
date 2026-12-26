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
- Sir Byte, a Groq-powered animated portfolio companion

Project content is maintained in `src/data/portfolio.ts`, with the portfolio sections in `src/components/PortfolioSections.tsx`. The approved Arrival and Sir Byte components remain independent, with the chat integrated through an activity override.

The downloadable resume is an unchanged PDF in `public/`; contact and resume URLs are maintained in `src/data/contact.ts`. The Arsenal animations pause outside the viewport and respect reduced-motion preferences.

Sir Byte's autonomous mischief lives in `src/components/useSirByteMischief.ts`: after a quiet period, he jogs along the desktop navigation roof using a four-frame directional running atlas, scans left and right for bugs, returns to his corner, or salutes, then takes a randomized break. Narrow screens use stationary salutes. The resting perch is aligned with the dock roof to avoid artificial hopping. Navigation, focus, visibility and reduced-motion settings take priority. `SirByteDock` accepts an `activity` pose (which overrides the idle behavior), an `onActivate` callback, and `playful={false}` for use when the chat panel is open.

The companion is also section-aware: it uses the same viewport section resolver as the navigation. Brief scroll bursts keep him quietly awake; after a visitor settles, each section has its own pose and optional medieval quip. Speech is rate-limited globally and per section, and changing sections during a patrol queues the latest reaction while he runs home. Ordinary scrolling in the same section does not interrupt an ongoing patrol. An away-return greeting, hidden-tab/modal suspension, and the existing external AI activity override complete the ambient behavior.


## Sir Byte — AI chat

Click the knight to open his conversation panel. He answers about the public portfolio, remembers the recent turns of the open page, animates his thinking/reply states, and offers safe links to sections, projects, resume, and contact details. Closing the panel preserves the conversation until the page is refreshed or the visitor starts a new conversation.

### Configure Groq locally

1. Use Node.js 22 or newer. Install the dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` (do not overwrite an existing file with your key).
3. Set these **server-only** environment variables:

   ```dotenv
   GROQ_API_KEY=your_groq_key_here
   GROQ_MODEL=openai/gpt-oss-20b
   ```

4. Run `npm run dev` and click Sir Byte. The Vite development server handles `/api/sir-byte`; no second terminal, Python server, or extra package is needed. Restart Vite after changing the environment file. The same local endpoint works with `npm run build && npm run preview`.

If you pulled an update after configuring your own .env.local, update its GROQ_MODEL value manually. Groq retired Llama 3.3 70B for free/developer accounts on August 16, 2026. If the chat returns 502, check the Vite terminal for the sanitized provider HTTP status and troubleshooting hint. Groq generates ordinary plain-text replies with an optional link-ID footer; the server safely constructs the frontend JSON response, eliminating provider-side JSON validation requirements. The model is configurable; use an available Groq chat model if the default is not enabled on your account. **Never use a `VITE_GROQ_API_KEY` variable**, embed a key in client code, or commit an actual environment file. No credential is included in this repository. Check `git check-ignore .env.local` before committing.

### Architecture

```text
Sir Byte chat UI → same-origin /api/sir-byte → validated server handler → Groq
                         ↑                         ↑
                    bounded history       public portfolio facts + personality
```

- `src/components/SirByteAssistant.tsx` presents the chat and switches the sprite's state.
- `src/components/useSirByteChat.ts` manages conversation, cancellation, retry and local reply reveal.
- `src/data/portfolioFacts.ts` contains the public portfolio knowledge; project and skill content is shared with the site. Update the profile facts if the public About/Experience sections change.
- `server/byteKnowledge.ts` defines the personality, scope and response contract. `server/byteChat.ts` validates the request, calls Groq, and filters action IDs. The personality prompt is not a security boundary and can be imperfect; the provider never receives the key as conversation content, and it has no tools or private data.
- `server/byteVite.ts`, `api/sir-byte.ts` and `netlify/functions/sir-byte.ts` adapt the same handler to the local server, Vercel, and Netlify.

### Deployment

Use either the Vercel Vite preset (the root `api/sir-byte.ts` is the function) or Netlify (the included `netlify.toml` builds `dist` and the function has the same custom path). Configure `GROQ_API_KEY` and optionally `GROQ_MODEL` as secure server/function environment variables in the hosting dashboard, then deploy. A static-only host that does not execute these functions cannot answer chat requests.

Messages are sent to Groq to generate replies; avoid entering confidential information. This app does not persist chat history or log message contents. There are request size/history/output limits, same-origin checks, a request timeout, and in-memory 6 requests/minute per client plus 30/minute per running instance limits to reduce abuse. On serverless hosts those limits are not distributed; configure provider quotas/budget controls and a shared rate limiter/WAF if the public site receives significant traffic. AI replies can be inaccurate and the portfolio remains the authoritative source.

### Mascot size

Adjust `<SirByteAssistant size={115} />` in `src/App.tsx` to your preferred desktop size (for example 145). For a bigger phone companion too, update the responsive `max-width` values in `src/components/SirByteDock.css` (currently 90px on smaller screens and 72px on phones); keep the nav clear.

### Checks

```bash
npm run build
npm run lint
npm test
```

The backend tests use an injected mock provider; they do not consume a Groq API key or quota.
