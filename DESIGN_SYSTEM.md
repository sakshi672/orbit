# ORBIT design system

## Identity

Original geometric SVG lettering uses custom path strokes rather than font-rendered branding. The O is crossed by an orbital trajectory; the standalone symbol combines a circular body and inclined ellipse. O-01 mission identity uses the same elliptical geometry. Editable assets are in `public/brand`.

## Colour and type

Deep Space #080D19; Midnight Navy #101B30; Orbital Blue #4978FF; Signal Cyan #65DFFF; Lunar White #F3F5F8; Titanium #A9B4C4; Solar Gold #CDA45E. Blue selects interactions on light surfaces. Cyan marks geometry and simulated signals in dark scenes. Gold is reserved for spacecraft material and spectral markers.

DM Sans is the editorial/display face, with Arial fallback. IBM Plex Mono supplies technical labels, with monospace fallback. Oversized headings use tight tracking; technical labels use wide tracking. Microtype is supplementary; controls and explanatory prose carry the essential meaning. Small technical metadata is not the only source of any scientific fact.

## Layout and components

Desktop uses a restrained architectural grid, broad margins and large scene regions. Light sections explain engineering; dark sections contain orbital context and mission operations. Borders are thin and low contrast. Controls use square geometry, visible focus outlines and explicit labels. No dashboard values imply operational telemetry.

Mobile navigation becomes a menu, assembly controls move below the canvas, dashboard panels stack, and mode tabs scroll horizontally. Interactive controls have labelled native inputs and text alternatives. A skip link leads to the spacecraft.

## Motion

The hero drifts slowly. Array deployment interpolates to an exact target. Scroll chooses the journey chapter without intercepting scrolling; manual chapter controls override it. Reduced-motion disables drift and smooth scrolling and makes the journey non-sticky. Camera dragging and zoom remain user-driven. Orbital playback is explicitly started by the visitor.

## Visualization conventions

Cyan paths are illustrative unless explicitly called a calculated ground track. All synthetic sensing examples are labelled. The educational orbit uses true radius ratios; satellite size is exaggerated. Component colours represent materials rather than validated material properties. The atmosphere is artistic, not a scattering simulation.
