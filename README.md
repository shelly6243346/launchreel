# LaunchReel

LaunchReel is a browser studio for SaaS founders and product marketers who need a cinematic product launch film without hiring a motion agency or learning a specialist timeline tool. Paste a product brief, generate a six-scene storyboard, preview genuine motion graphics on a live HTML5 canvas, then export a WebM film, a timestamped shot list, and a portable project file.

**Live demo:** [https://shelly6243346.github.io/launchreel/](https://shelly6243346.github.io/launchreel/)

LaunchReel is a static site: HTML, CSS, vanilla JavaScript, SVG, and Canvas. There is no backend, no API key, and no build step.

## Screenshot

![LaunchReel Preview](assets/screenshot.png)

## Pain point

Solo founders and small SaaS teams can ship the product and still stall on the launch video. A motion agency commonly quotes $5k–$15k+ and a multi-week schedule. After Effects can produce a beautiful film, but the learning curve is steep for a founder who already owns positioning, onboarding, and the Product Hunt page. Code-based motion frameworks are powerful, yet they assume an engineer is available to direct scenes, timing, and renders.

The result is a familiar launch-week compromise: a static screenshot carousel, a hastily recorded Loom, or a delayed announcement. LaunchReel keeps the film in the browser so the person who wrote the brief can also shape the storyboard, pacing, brand kit, and export.

## Target users

- Solo SaaS founders preparing a first public launch
- Indie hackers shipping in public on X, LinkedIn, and Product Hunt
- Product Hunt makers who need a gallery film and a vertical cut for social
- Seed-stage product marketers who own launch narrative but not a motion team
- Developer-tool teams that want a polished reveal without standing up a render pipeline

## Why it's fundable now

Programmatic launch video is moving from a specialist craft toward a product category, while most non-technical founders still lack a visual studio.

- GitHub Trending #2 Daily (Dec 18, 2026): [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) ("Cinematic launch films and motion design from code, directed by your coding agent", 3,913 stars, +768 stars on Dec 18, 2026; [Cinetic v3](https://github.com/Leonxlnx/cinetic/releases) shipped Dec 16, 2026) proves surging developer demand for programmatic launch videos, while leaving non-technical founders without a visual studio.
- [Product Hunt December 2026 Leaderboard](https://www.producthunt.com/leaderboard/monthly/2026/12) shows strong ongoing demand for AI marketing/launch and video tools (e.g., hiCreator and PixVerse V7).
- Interactive product demo category validation: [Arcade raised a $14M Series A led by Kleiner Perkins](https://www.arcade.software/post/series-a) ([Fortune](https://fortune.com/2024/11/21/exclusive-arcade-visual-storytelling-platform-raises-14-million-series-a-led-by-kleiner-perkins/)), bringing total funding to $21.5M; [Supademo reached ~$4M ARR with 3,000+ customers](https://getlatka.com/companies/supademo.com/interviews/supademo-joseph-lee-2026) on ~$1M raised.
- AI marketing video category validation: [Creatify crossed $9M ARR in 18 months and raised a $15.5M Series A](https://www.businesswire.com/news/home/20250528506486/en/Creatify-Crosses-%249M-ARR-Raises-%2415.5M-Series-A-to-Launch-the-First-End-to-End-AI-Ad-Agent-for-Video) ([Creatify Blog](https://creatify.ai/blog/announcing-our-15-5m-series-a-a-new-chapter-for-creatify)).

LaunchReel sits in that gap: a commercial-feeling studio for the founder who can write the brief, not a code framework for the engineer who can render it.

## How to run

Open `index.html` in any modern browser, or visit [https://shelly6243346.github.io/launchreel/](https://shelly6243346.github.io/launchreel/).

From the landing page, choose **Open Studio** or **Launch the Studio** to reach `app.html`. Sample projects for PulseLedger, RelayDesk, and MetricForge are included and marked **Sample Project**. New films, scene edits, brand kits, and waitlist entries stay in `localStorage`.

Optional local server:

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/`.

## Next steps

- AI voiceover and music sync against the shot-list timestamps
- Direct screen-recording import for real product UI footage
- Team brand libraries with shared colors, type, and monograms
- Server-side 4K MP4 rendering for teams that need a delivery master
- Product Hunt and X one-click format presets with safe-title margins
