# Soch (सोच) — Learn to Think Like a Computer

**Live:** https://aditya2375.github.io/soch

Soch is a free, offline-first web app that teaches **computational thinking** to first-generation learners — the students who have a phone but no laptop, patchy data but real curiosity, and no reason to believe computer science is for them.

Every lesson is a story from daily Indian life: a chai stall facing a 500-cup wedding order, a rangoli that hides a rule, an auto-rickshaw driver reading a noisy map, a tiffin run that needs exact steps. Under each story sits an interactive challenge, and behind the challenges sits a small adaptive practice engine that quietly tracks mastery and picks the next question at the learner's level.

## The four skills

1. **Decomposition** — break one huge job into small jobs you can finish.
2. **Pattern recognition** — notice what repeats, predict what comes next.
3. **Abstraction** — keep the details that matter, let the noise go.
4. **Algorithms** — write steps so clear a machine can follow them, then debug them.

## Why it works for its audience

- **Offline-first.** A service worker caches the whole app (under 150 KB — less than one photo) on first load. After that it runs with no connection at all.
- **No sign-up, no tracking.** Progress lives in the learner's own device storage. Nothing is uploaded anywhere. Safe for young students, no permission slips.
- **English + हिन्दी.** Full bilingual UI, one tap to switch.
- **Any phone.** Designed at 320px up, big tap targets, high contrast, reduced-motion support, no frameworks, no build step.
- **Adaptive practice.** A Bayesian Knowledge Tracing engine (the classic Corbett–Anderson model used in real tutoring systems) estimates mastery per skill and serves questions where the learner is weakest.
- **Proof of learning.** Finishing all four lessons and reaching mastery unlocks a shareable Pathfinder Card, generated on-device as an image.
- **Classroom-ready.** One phone can run a whole class; every lesson resets with a tap.

## Tech

Plain HTML, CSS and JavaScript. No dependencies, no bundler, no backend. PWA via `manifest.webmanifest` + `sw.js`. All state in `localStorage`. Content Security Policy allows only same-origin resources; the app makes zero network requests after load.

## Run it

Open `index.html` or serve the folder with any static server:

```sh
python3 -m http.server 8000
```

## License

Dual-licensed under **MIT OR Apache-2.0** — see `LICENSE-MIT` and `LICENSE-APACHE`.
