# Local learner exercises — Frontend Engineering

All examples use synthetic records and run in the browser, not against PrepSpaces APIs. No paid service, auth, cloud database, analytics or online editor is required. Do not use real user data, production URLs or secrets. Do not deploy the labs as an application.

## Start the already-built demos

Extract the learner ZIP. At its root (the directory containing demos/ and lab/), start a loopback static server:
```bash
python -m http.server 8085 --bind 127.0.0.1
```
Open http://127.0.0.1:8085/demos/index.html. Every module has an executable exercise. Direct file:// access is not supported because JavaScript modules and Fetch need a normal HTTP origin. Stop the server with Ctrl+C. The already-built demos need no installation or network other than the initial download.

## Rebuild the React projects

Use Node.js 22+ (the author used Node 24) and npm. First npm ci needs network access to the standard npm registry. The package lock pins React 19.2.0, ReactDOM 19.2.0, TanStack Query 5.90.12 and esbuild 0.25.12. Source includes five playgrounds: state, keyed lists/effect/reducer, Query, prerender/hydration, capstone.
```bash
cd lab/react-playgrounds
npm ci
npm run build
```
This generates demos/react-playgrounds.js and updates the prerendered markup in demos/11-hydration.html. It bundles actual React, not a substitute simulation. The browser lazy-independent link pages load only their own scripts. Read src/components.jsx to modify experiments. Do not add React or Query again to the global PrepSpaces bundle.

## TypeScript source and tests

From the learner root:
```bash
cd lab/typescript
npm ci
npm run check
npm run test
npm run check-invalid
```
Seven runtime checks run via Node. check-invalid is a negative test; its wrapper passes only when the actual compiler rejects the fixture with TS2322. The normal check excludes the intentionally invalid source. The demo executes compiled JS; no arbitrary code runner or runtime TypeScript compiler is embedded.

## Debugging and browser QA

Use DevTools Elements, Computed and Network on the local pages. M6 retrieves courses.json over HTTP; M12 has a deliberately broken and corrected function, set a breakpoint in demos/lab.js near the results calculation. See course manuscripts for exercises and answer keys. Use real DevTools only on synthetic local data; never paste untrusted code into Console.

For the supplied QA scripts, install Python Playwright and a supported Chromium locally if needed. The optional axe-core file is from an existing local install or npm package. This is a developer verification task, not a site dependency.
```bash
python qa/browser_verify.py --chromium /absolute/path/to/chromium --axe /absolute/path/to/axe.min.js
python qa/cdp_evidence.py --chromium /absolute/path/to/chromium
```
These launch their own loopback servers on temporary ports, use restrictive CSP, interact with all 14 demos, record errors/overflow/axe results and screenshots. The supplied CDP evidence script verifies computed geometry, Fetch status, actual debugger activation and hydration. If running against a standard Chromium with restricted single-process support, adjust only the launch flags with a documented reason. Results written to qa/. The source package includes no installed dependencies or browser binaries.
