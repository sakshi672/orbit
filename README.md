# ORBIT — Beyond the visible

An independent, standalone creative technology website for the fictional O-01 Earth observation spacecraft. The existing `orbit` workspace is the project root; no other design projects were modified.

## Run locally

Requires Node 22.14+ and npm.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite, normally http://127.0.0.1:5173.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

On Windows PowerShell with script restrictions, use `npm.cmd` instead of `npm`.

## Architecture

- `src/App.tsx`: editorial sections, interactive controls and shared mission state. Hash navigation makes each section directly addressable.
- `src/Scene.tsx`: lazy-loaded React Three Fiber renderer, Earth, atmosphere, original O-01 assembly and camera controls.
- `src/science.ts`: pure circular-orbit, Earth rotation, station visibility, NDVI, power and energy functions.
- `src/style.css`: responsive design system and reduced-motion alternative.
- `public/brand`: editable original wordmark, orbital symbol and mission mark SVGs.
- `public/textures`: locally served Earth texture from the Three.js examples distribution; provenance is in ASSET_LICENSES.md.
- `tests/science.test.ts`: numerical and boundary checks using Node’s test runner.

The spacecraft has independent structure, power, payload, communications, attitude, thermal, computing and propulsion groups. Modify `Satellite` in Scene.tsx to add geometry; keep each group’s assembled origin separate from its explosion offset. Arrays rotate about their deployment group. Internal view removes the outer bus surface to expose representative electronics.

Earth uses a sphere with a local colour texture and an artistic atmospheric edge shader. Inertial simulation coordinates are mapped into Three’s Y-up frame as `(x,z,-y)`. The 3D spacecraft is deliberately oversized in orbit views for visibility. Scenes stop rendering when offscreen and cap device pixel ratio at 1.5.

Scenarios in `changeScenario` modify the same mission state used by Orbital Lab, spacecraft deployment and power panels. To add a scenario, specify initial altitude, inclination, phase, station, illumination and deployment; add an event-log entry. The simulation starts paused. Battery energy integrates power minus load against simulation seconds, and clamps to a fictional 1200 Wh capacity.

All remote-sensing landscape pixels, thermal patterns and spectral curves are synthetic. No external API, backend, map service, account or paid dependency is required. The font stylesheet is the only optional remote runtime request; system font fallbacks are supplied.

## Deploy

`npm run build` outputs `dist/`. Serve that directory with any static host over HTTPS. No secrets or environment variables are needed. This deliverable is local and has not been published to a hosting service.

## Limits

This is educational visualization, not a validated spacecraft, RF, flight-dynamics or attitude simulator. See TECHNICAL_REFERENCES.md and IMPLEMENTATION_REPORT.md for exact assumptions and omissions. WebGL needs a compatible browser/GPU; text and controls remain accessible in the fallback. No constellation, campaign export suite or operational mission claims are included.
