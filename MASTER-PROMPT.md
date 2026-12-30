# Build Harsha Vardhan’s cinematic developer portfolio

Implement and test the working site in this folder. Keep the existing public directory intact. Use React, Vite and TypeScript with Three.js and GSAP for the intro. Use npm, include a lockfile and document local development and deployment. Work locally. No paid services, secrets, analytics, account setup or publishing. Build the actual site through to a local preview, not just a plan.

## Creative direction

Make the transition from an illustrated developer at night to the real person the central idea. Use near-black #0D0C0C, dark oxblood #401D21, warm ivory #F8F1E6, amber #FFB454 and brushed silver. Bold condensed uppercase display type, readable sans body, compact monospaced scene numbers. Use local or bundled open fonts. Use crisp type, large images and breathing room. Avoid endless floating effects, progress percentages for skills, fake metrics and generic dashboard widgets.

## Asset contract

Paths below are relative to public. Use a base-aware URL helper. Read projects.json for the exact names, project order, images, email URI and social links. Hide any null link. Project visuals are illustrative concepts. Label them “Concept artwork” in detail views, never claim they are actual screenshots or measured results. Use the three photographic covers as supplied. Use Harsha-Resume.pdf for Download résumé. Keep the phone number private. Use comic/portrait.webp for About and walk/pose.png as the transparent full-frame fallback. All media is local. No need for more uploads.

## One opening sequence

First render semantic portfolio content. Overlay a skippable intro only on first visit per session with no hash, no reduced motion and no recruiter query. Show Skip intro and Recruiter view immediately. Allow Escape to finish and a Replay control or R outside inputs. Skip must cancel every tween, RAF, sound, timer and media operation, restore scrolling, show the final pose and focus the main heading. Never block navigation on asset loading. Session storage errors must be harmless.

- 0–5.4 s. In comic/ play 01-workstation.webp, 02-typing.webp, 03-coffee.webp, 04-spark.webp, 05-click.webp and 06-eyes.webp in numerical order. Hold the first and last a little longer. Use restrained push-ins and gold light dissolves with highlight-first reveals. Add original kinetic CLACK!, THUD!, ZAP! and CLICK! in HTML at the matching beats. Avoid repeated bright flashes. Sound off by default. Optional user-enabled original short synthesized key taps, impacts and clicks only. No music.
- 5.4–8 s. Resolve into comic/07-monitor.webp. Ease the camera up toward the monitor interior, centered at about 52% width and 39.5% height in the full source. Compensate for aspect ratio and cover cropping. Match amber to the corridor’s vanishing point. No loading pause.
- 8–11 s. Use an actual perspective camera in a dark 3D corridor. Texture alternating recessed wall panels with all five project images. Keep their 16:9 proportions and titles readable. At the far end tilt up and pull back to reveal the corridor walls as extruded brushed-metal capitals spelling HARSHA VARDHAN over deep red. Build letter shapes with bundled font geometry, bevels and lit side faces. Align the opening camera path in a gap between letters, with panels on the inward faces. Fit the title to viewport width. When WebGL is absent or slow use a CSS perspective gallery and real HTML title.
- 11–17 s. Play walk/Harsha-Walk.webm on desktop OR walk/Harsha-Mobile.webm on mobile, muted, playsInline, once. Both are transparent VP9, 6 seconds at 24 fps. Preserve the full 16:9 stage with object-fit contain. The subject moves left to right, turns around 3 seconds and holds on the right. Move the title into the header as he crosses and reveal the role on the left behind him. Sync to video currentTime and ended. On unsupported alpha, failed playback or timeout show walk/pose.png immediately. Avoid black rectangles. For portrait phones place the stage above the copy and preserve head and shoes. Never crop the walk with object-fit cover. Keep the final frame aligned to the hero.

## Portfolio after the intro

Build a compact HV header with Work, Experience, Skills, About, Contact, Recruiter view and Replay. Hero heading HARSHA VARDHAN. Role “AI & ML undergraduate · AI intern · Full-stack developer”. Opening line “I build tools for exploring documents, managing warehouses and racing with friends.” Buttons View projects and Download résumé. Leave the right side for the final pose.

Make the five projects keyboard-accessible with full-width artwork, short summaries and expandable case studies covering purpose, implementation, stack and real links. Feature Warehouse Pro first. Use these facts only.

1. Warehouse Pro (SmartFulfill X) combines a 3D digital twin, inventory, allocation and fulfillment with a Gemini copilot for operational exceptions. Next.js, TypeScript, React Three Fiber, Three.js, Prisma and SQLite.
2. CHATBOT+ supports document questions in a multi-user RAG workspace with OCR, embeddings and semantic search. React, TypeScript, Node.js, FastAPI, PostgreSQL, pgvector, Groq and JWT.
3. SpinClean offers mobile-first customer and admin dashboards, garment-based pricing and ten-stage laundry order tracking. Next.js, Express, MongoDB and Tailwind. Payment and map integrations were documented. Do not claim live payments.
4. NEON RUSH ARENA pairs smartphones by QR code for local multiplayer racing with touch and gyroscope controls, procedural circuits and exhibition mode. JavaScript, Three.js, Socket.IO, Express and Vite.
5. Student Academic Management System was a team contribution. Show CTPO interfaces, branch-wise student management, marks, timetables and risk analysis. React, Tailwind and shadcn/ui. No real student records.

Use Aripaka Harsha Vardhan for the full name. Based in Chodavaram, Visakhapatnam, Andhra Pradesh. Write concise first-person copy grounded in the above work. Present the following overlapping dates as supplied, without inventing achievements.
- AI Intern, CognitBotz Solutions, December 2026–Present. Centre of Excellence for AI & Deep Tech, KIET Campus, Kakinada. Selected for six months of AI and deep-tech training.
- Junior Developer, C4GT-HUB, August 2026–Present. Team 08 under RCTS Lab, IIIT Hyderabad. CTPO module, reusable frontend interfaces and debugging.
- B.Tech AI & ML, Kakinada Institute of Technology & Science, 2024–2028. Intermediate, Sri Chaitanya Junior College, Anakapalle, 2022–2024.

Group skills by domain. Link each featured tool to relevant projects where evidenced. Include Python, JavaScript, basic Java, SQL, Git, GitHub, Docker and the documented stack. Use email, GitHub and LinkedIn contact actions. No fake forms, placeholder certificates or invented testimonials. Recruiter view at ?view=recruiter must bypass the intro, show a concise printable experience and project summary, direct links and résumé access.

## Finish and verify

Lazy-load 3D and media separately from the semantic homepage. Limit device pixel ratio, pause on hidden tabs, dispose GPU resources and never load both walk videos. Provide visible focus, accessible navigation, alt text, readable contrast, useful metadata and reduced-motion handling. Test at 375, 768 and 1440 px. Check skip at each phase, replay twice, refresh, hash links, recruiter mode, failed video, no WebGL and narrow screens. Verify all local paths and test public links without logging in. Report any inaccessible links separately. Run type checking and production build. Fix errors. Provide the running local URL, tests actually run, unresolved issues and README instructions for a free static deployment from dist. Do not deploy automatically.
