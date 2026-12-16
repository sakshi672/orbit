import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  Plus,
  Minus,
  RotateCcw,
  Play,
  Pause,
  Maximize2,
  Menu,
  X,
  Crosshair,
  Sun,
  Layers,
  Radio,
  Box as BoxIcon,
} from "lucide-react";
import {
  batteryStep,
  GEO_ALT,
  ndvi,
  orbit,
  solarPower,
  stationLink,
  subpoint,
} from "./science";
const Scene = lazy(() => import("./Scene"));
const systems = [
  "Structure",
  "Power",
  "Payload",
  "Communication",
  "Attitude",
  "Thermal",
  "Computing",
  "Propulsion",
];
const details = [
  "An aluminium-like bus supports the spacecraft’s instruments, protects its electronics and connects the solar array deployment hinges.",
  "Solar arrays convert sunlight into electricity. A battery and power management unit support operations in eclipse.",
  "The telescope collects reflected light through an optical aperture. A baffle reduces unwanted light. This conceptual geometry has no validated imaging performance.",
  "Commands travel up; observations travel down. A direct radio link requires an unobstructed line of sight to a ground station.",
  "Star trackers and Sun sensors help determine orientation. Reaction wheels change spacecraft attitude through conservation of angular momentum, not its orbital trajectory.",
  "Gold-toned multilayer insulation limits heat exchange. Radiators emit heat into space. This is an illustrative thermal architecture.",
  "Onboard electronics process commands, sensor information and observations. Representative circuit boards and battery modules are visible inside.",
  "An illustrative propulsion unit represents possible orbital adjustments. Continuous thrust is not required to maintain an ideal orbit.",
];
function Label({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}
function Range({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="range">
      <span>
        {label}
        <output>
          {Number.isInteger(value) ? value : value.toFixed(2)}
          {unit}
        </output>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}
function View({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<div className="scene-wait">Preparing visualization…</div>}
    >
      {children}
    </Suspense>
  );
}
const stages = [
  "Surface",
  "Atmosphere",
  "Low Earth orbit",
  "Spacecraft",
  "Observation",
  "Downlink",
  "Intelligence",
];
const captions = [
  "What can we understand about our planet when we change our perspective?",
  "A thin atmosphere. A remarkable planet. Move beyond the familiar horizon.",
  "A satellite is continually falling around Earth, moving forward as gravity curves its path.",
  "A carefully connected system: power, payload, structure and communication.",
  "An optical payload collects electromagnetic radiation reflected by the surface. The cyan footprint is conceptual.",
  "Observations reach a ground station during a geometrically visible pass. The illustrated link is not RF analysis.",
  "Processing turns observations into useful information. Interpretation requires calibration, context and validation.",
];
export default function App() {
  const [menu, setMenu] = useState(false),
    [stage, setStage] = useState(0),
    [selected, setSelected] = useState(2),
    [explode, setExplode] = useState(0),
    [deployed, setDeployed] = useState(true),
    [internal, setInternal] = useState(false),
    [studio, setStudio] = useState(true),
    [reset, setReset] = useState(0),
    [scrollAssembly, setScrollAssembly] = useState(false),
    [showLink, setShowLink] = useState(true);
  const [alt, setAlt] = useState(550),
    [inc, setInc] = useState(53),
    [phase, setPhase] = useState(32),
    [time, setTime] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(30),
    [path, setPath] = useState(true),
    [rotation, setRotation] = useState(true),
    [track, setTrack] = useState(true),
    [preset, setPreset] = useState("Low Earth"),
    [scenario, setScenario] = useState("Routine observation"),
    [events, setEvents] = useState<string[]>([
      "Scenario initialized · simulated mission",
    ]),
    [angle, setAngle] = useState(20),
    [eclipse, setEclipse] = useState(false),
    [load, setLoad] = useState(280),
    [battery, setBattery] = useState(840),
    [station, setStation] = useState(0);
  const [mode, setMode] = useState(0),
    [compare, setCompare] = useState(50),
    [opacity, setOpacity] = useState(90),
    [material, setMaterial] = useState(0),
    [wave, setWave] = useState(750),
    [red, setRed] = useState(0.12),
    [nir, setNir] = useState(0.65),
    [zoom, setZoom] = useState(1),
    [pixel, setPixel] = useState([18, 23]),
    [cubeAngle, setCubeAngle] = useState(-25),
    [multiband, setMultiband] = useState(true),
    [app, setApp] = useState(0);
  const journey = useRef<HTMLElement>(null),
    craft = useRef<HTMLDivElement>(null),
    manualUntil = useRef(0);
  useEffect(() => {
    if (!scrollAssembly) return;
    const update = () => {
      if (!craft.current) return;
      const r = craft.current.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0)
        setExplode(
          Math.max(
            0,
            Math.min(1, (innerHeight * 0.7 - r.top) / (r.height * 0.8)),
          ),
        );
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [scrollAssembly]);
  const stats = orbit(alt),
    ground = subpoint(alt, inc, time, phase, rotation),
    stations = [
      [0, 0],
      [28.6, 77.2],
      [-33.9, 151.2],
    ],
    link = stationLink(
      alt,
      inc,
      time,
      ...(stations[station] as [number, number]),
      phase,
      rotation,
    ),
    power = solarPower(angle, deployed, eclipse);
  useEffect(() => {
    if (!playing) return;
    let prev = performance.now();
    const id = setInterval(() => {
      const now = performance.now(),
        dt = Math.min((now - prev) / 1000, 0.5) * speed;
      prev = now;
      setTime((t) => t + dt);
      setBattery((b) => batteryStep(b, power, load, dt));
    }, 50);
    return () => clearInterval(id);
  }, [playing, speed, power, load]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const scroll = () => {
      if (Date.now() < manualUntil.current || !journey.current) return;
      const rect = journey.current.getBoundingClientRect();
      if (rect.top < innerHeight * 0.6 && rect.bottom > innerHeight * 0.4)
        setStage(
          Math.min(
            6,
            Math.max(
              0,
              Math.floor(
                ((innerHeight * 0.6 - rect.top) /
                  (rect.height - innerHeight * 0.2)) *
                  7,
              ),
            ),
          ),
        );
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  function choosePreset(p: string) {
    setPreset(p);
    setTime(0);
    if (p === "Low Earth") {
      setAlt(550);
      setInc(53);
    }
    if (p === "Medium Earth") {
      setAlt(20200);
      setInc(55);
    }
    if (p === "Geostationary") {
      setAlt(GEO_ALT);
      setInc(0);
      setPhase(0);
    }
    if (p === "Polar") {
      setAlt(700);
      setInc(90);
    }
  }
  function changeScenario(s: string) {
    setScenario(s);
    setTime(0);
    setEvents([`${s} · scenario initialized`]);
    choosePreset("Low Earth");
    setEclipse(s === "Eclipse transition");
    setDeployed(s !== "Solar deployment");
    if (s === "Ground communication") {
      setInc(0);
      setPhase(0);
      setStation(0);
    } else setPhase(32);
    setPlaying(false);
  }
  function missionReset() {
    setTime(0);
    setPlaying(false);
    setBattery(840);
    setAngle(20);
    setLoad(280);
    setEclipse(false);
    setDeployed(true);
    setScenario("Routine observation");
    setEvents(["Scenario reset · simulated mission"]);
    choosePreset("Low Earth");
    setPhase(32);
    setStation(0);
  }
  const jump = (n: number) => {
    manualUntil.current = Date.now() + 60000;
    setStage(n);
  };
  const modes = [
    "Natural colour",
    "Near infrared",
    "Vegetation index",
    "Thermal infrared",
    "Hyperspectral",
  ];
  return (
    <>
      <a className="skip" href="#spacecraft">
        Skip to spacecraft
      </a>
      <header className="nav">
        <a href="#home" aria-label="ORBIT home">
          <img className="wordmark" src="/brand/wordmark.svg" alt="ORBIT" />
        </a>
        <nav className={menu ? "open" : ""} aria-label="Main navigation">
          {[
            ["O-01", "home"],
            ["Spacecraft", "spacecraft"],
            ["Orbital Lab", "orbital-lab"],
            ["Earth Intelligence", "earth-intelligence"],
            ["Mission Control", "mission-control"],
            ["Applications", "applications"],
          ].map(([text, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {text}
            </a>
          ))}
        </nav>
        <a className="nav-cta" href="#journey">
          Enter Orbit <Plus size={14} />
        </a>
        <button
          className="menu-toggle icon-btn"
          aria-label={menu ? "Close navigation" : "Open navigation"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <section className="hero" id="home">
          <View>
            <Scene mode="hero" />
          </View>
          <div className="hero-grid" />
          <div className="hero-top">
            <Label>INDEPENDENT AEROSPACE CONCEPT</Label>
            <span className="mission-tag">
              <i /> O-01 / EARTH OBSERVATION
            </span>
          </div>
          <div className="hero-copy">
            <p className="hero-kicker">
              <span /> A DIFFERENT WAY TO SEE EARTH
            </p>
            <h1>
              Beyond
              <br />
              the visible<span>.</span>
            </h1>
            <p className="hero-description">
              A new perspective on Earth, enabled by precision engineering and
              intelligence from orbit.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#journey">
                Enter Orbit <Plus size={17} />
              </a>
              <a className="text-link" href="#spacecraft">
                Explore O-01 <Plus size={14} />
              </a>
            </div>
          </div>
          <div className="sat-label">
            <span className="cross">+</span>
            <span>
              O-01<small>OUR PERSPECTIVE, REIMAGINED.</small>
            </span>
          </div>
          <div className="hero-bottom">
            <a href="#manifesto" className="scroll-cue">
              <ArrowDown size={16} /> SCROLL TO DISCOVER
            </a>
            <div className="hero-coordinate">
              51° 30′ 26.4″ N <span> / </span> 00° 07′ 39.6″ W
              <small>ILLUSTRATIVE ORBITAL VIEW</small>
            </div>
            <span className="vertical-note">EARTH IS ONLY THE BEGINNING</span>
          </div>
        </section>
        <div className="mission-strip">
          <span>
            <i /> CONCEPT MISSION / O-01
          </span>
          <span>LOW EARTH ORBIT</span>
          <span>PRECISION. PERSPECTIVE. POSSIBILITY.</span>
          <span>EST. 2026</span>
        </div>
        <section className="manifesto section" id="manifesto">
          <Label>A SHIFT IN PERSPECTIVE</Label>
          <div>
            <h2>
              From the ground, we see places.
              <br />
              <span>From above, we see patterns.</span>
              <br />
              From orbit, <em>everything connects.</em>
            </h2>
            <p>
              Distance reveals what proximity conceals. ORBIT explores how
              space-based technology can help us understand the only planet we
              call home.
            </p>
          </div>
          <span className="orbital-symbol">◎</span>
        </section>
        <section className="journey-section" id="journey" ref={journey}>
          <div className="journey-sticky">
            <View>
              <Scene mode="journey" stage={stage} />
            </View>
            <div className="journey-heading">
              <Label>EARTH TO ORBIT</Label>
              <h2>
                A change
                <br />
                of perspective.
              </h2>
              <p>Seven moments. One connected planet.</p>
            </div>
            <div className="stage-caption">
              <Label>
                {String(stage + 1).padStart(2, "0")} / {stages[stage]}
              </Label>
              <p>{captions[stage]}</p>
              <div className="stage-controls">
                <button
                  aria-label="Previous stage"
                  disabled={stage === 0}
                  onClick={() => jump(stage - 1)}
                >
                  <Minus size={16} />
                </button>
                <span>{stage + 1} / 7</span>
                <button
                  aria-label="Next stage"
                  disabled={stage === 6}
                  onClick={() => jump(stage + 1)}
                >
                  <Plus size={16} />
                </button>
                <button
                  aria-label="Explore fullscreen"
                  onClick={() => journey.current?.requestFullscreen?.()}
                >
                  <Maximize2 size={16} />
                </button>
              </div>
            </div>
            <div className="stage-nav">
              {stages.map((s, i) => (
                <button
                  key={s}
                  onClick={() => jump(i)}
                  aria-current={stage === i ? "step" : undefined}
                  className={stage === i ? "active" : ""}
                >
                  <span />
                  {s}
                </button>
              ))}
            </div>
            <small className="scene-disclosure">
              CONCEPTUAL JOURNEY · ARTISTIC SCALE · NOT A PHYSICAL FLIGHT
              SIMULATION
            </small>
          </div>
        </section>
        <section id="spacecraft" className="spacecraft section light">
          <div className="section-header">
            <div>
              <Label>MEET THE O-01</Label>
              <h2>
                Precision,
                <br />
                beyond Earth.
              </h2>
            </div>
            <p>
              One spacecraft. Many systems.
              <br />
              Explore the engineering that makes a new perspective possible.
            </p>
            <span className="big-designation">O–01</span>
          </div>
          <div className="craft-layout">
            <div className="craft-viewport" ref={craft}>
              <div className="viewport-top">
                <span>O-01 / INTERACTIVE ASSEMBLY</span>
                <span>CONCEPT DESIGN</span>
              </div>
              <View>
                <Scene
                  mode="craft"
                  explode={explode}
                  deployed={deployed}
                  internal={internal}
                  selected={selected}
                  onSelect={setSelected}
                  studio={studio}
                  reset={reset}
                  panelAngle={angle}
                />
              </View>
              <div className="viewport-tools">
                <button
                  title="Reset camera"
                  aria-label="Reset spacecraft camera"
                  onClick={() => setReset((r) => r + 1)}
                >
                  <RotateCcw size={17} />
                </button>
                <button
                  aria-label="Toggle studio lighting"
                  aria-pressed={studio}
                  onClick={() => setStudio(!studio)}
                >
                  <Sun size={17} />
                </button>
                <button
                  aria-label="Fullscreen spacecraft"
                  onClick={() => craft.current?.requestFullscreen?.()}
                >
                  <Maximize2 size={17} />
                </button>
                <span>DRAG TO ROTATE · SCROLL TO ZOOM</span>
              </div>
            </div>
            <aside className="inspector">
              <Label>SPACECRAFT ARCHITECTURE</Label>
              <div className="system-tabs">
                {systems.map((s, i) => (
                  <button
                    key={s}
                    className={selected === i ? "selected" : ""}
                    onClick={() => setSelected(i)}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {s}
                    <Plus size={14} />
                  </button>
                ))}
              </div>
              <h3>{systems[selected]}</h3>
              <p>{details[selected]}</p>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={scrollAssembly}
                  onChange={(e) => setScrollAssembly(e.target.checked)}
                />
                Animate assembly on scroll
              </label>
              <Range
                label="Assembly separation"
                value={explode}
                max={1}
                step={0.01}
                onChange={setExplode}
              />
              <div className="toggle-row">
                <button
                  className={explode > 0 ? "active" : ""}
                  onClick={() => setExplode(explode > 0 ? 0 : 1)}
                >
                  <Layers size={15} />
                  {explode > 0 ? "Assemble" : "Explode"}
                </button>
                <button
                  className={internal ? "active" : ""}
                  onClick={() => setInternal(!internal)}
                >
                  <BoxIcon size={15} />
                  {internal ? "Exterior" : "Internal view"}
                </button>
              </div>
              <button
                className="wide-control"
                onClick={() => setDeployed(!deployed)}
              >
                {deployed ? "Retract solar arrays" : "Deploy solar arrays"}{" "}
                <Plus size={15} />
              </button>
              <small>
                Original geometry. Fictional spacecraft. Subsystem proportions
                and separation are illustrative.
              </small>
            </aside>
          </div>
          <div className="spec-grid">
            {[
              ["MISSION CONCEPT", "Earth observation"],
              ["ORBIT CONCEPT", "Low Earth orbit"],
              ["PAYLOAD", "Optical imaging"],
              ["ARCHITECTURE", "Modular spacecraft bus"],
            ].map(([a, b]) => (
              <div key={a}>
                <Label>{a}</Label>
                <strong>{b}</strong>
              </div>
            ))}
          </div>
        </section>
        <section id="orbital-lab" className="lab section">
          <div className="section-header">
            <div>
              <Label>ORBITAL LAB</Label>
              <h2>
                Motion, governed
                <br />
                by gravity.
              </h2>
            </div>
            <p>
              Change an orbit. Understand the relationship.
              <br />A working circular-orbit model, one variable at a time.
            </p>
          </div>
          <div className="orbit-presets">
            {["Low Earth", "Medium Earth", "Geostationary", "Polar"].map(
              (p) => (
                <button
                  key={p}
                  onClick={() => choosePreset(p)}
                  className={preset === p ? "active" : ""}
                >
                  {p} <Plus size={14} />
                </button>
              ),
            )}
          </div>
          <div className="lab-layout">
            <div className="orbit-visual">
              <View>
                <Scene
                  mode="orbit"
                  alt={alt}
                  inc={inc}
                  phase={phase}
                  time={time}
                  path={path}
                  earthRotation={rotation}
                  deployed={deployed}
                />
              </View>
              <span className="visual-corner">
                EARTH-CENTRED / INERTIAL ORBIT
              </span>
              <div className="play-controls">
                <button
                  onClick={() => setPlaying(!playing)}
                  aria-label={playing ? "Pause simulation" : "Play simulation"}
                >
                  {playing ? <Pause size={17} /> : <Play size={17} />}
                </button>
                <button
                  onClick={() => {
                    setTime(0);
                    setPlaying(false);
                    setPhase(0);
                  }}
                  aria-label="Reset orbit"
                >
                  <RotateCcw size={17} />
                </button>
                <label>
                  Speed{" "}
                  <select
                    aria-label="Playback speed"
                    value={speed}
                    onChange={(e) => setSpeed(+e.target.value)}
                  >
                    {[1, 10, 30, 100, 300].map((s) => (
                      <option key={s} value={s}>
                        {s}×
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <aside className="orbit-controls">
              <Label>YOUR ORBIT</Label>
              <Range
                label="Altitude"
                value={alt}
                min={160}
                max={40000}
                unit=" km"
                onChange={(v) => {
                  setAlt(v);
                  setPreset("Custom");
                }}
              />
              <Range
                label="Inclination"
                value={inc}
                max={180}
                unit="°"
                onChange={(v) => {
                  setInc(v);
                  setPreset("Custom");
                }}
              />
              <Range
                label="Orbital phase"
                value={phase}
                max={360}
                unit="°"
                onChange={setPhase}
              />
              <div className="metrics">
                <div>
                  <Label>ORBITAL SPEED</Label>
                  <strong>
                    {stats.speed.toFixed(2)}
                    <small>km/s</small>
                  </strong>
                </div>
                <div>
                  <Label>ORBITAL PERIOD</Label>
                  <strong>
                    {(stats.period / 60).toFixed(1)}
                    <small>min</small>
                  </strong>
                </div>
              </div>
              <div className="check-controls">
                {[
                  ["Show orbital path", path, setPath],
                  ["Rotate Earth", rotation, setRotation],
                  ["Show ground track", track, setTrack],
                ].map(([name, val, fn]) => (
                  <label key={name as string}>
                    <input
                      type="checkbox"
                      checked={val as boolean}
                      onChange={(e) =>
                        (fn as (b: boolean) => void)(e.target.checked)
                      }
                    />
                    {name as string}
                  </label>
                ))}
              </div>
              <p className="note">
                {preset === "Polar"
                  ? "Polar describes an inclination near 90°, rather than a separate altitude category."
                  : preset === "Geostationary"
                    ? "Circular, equatorial and prograde: this preset matches Earth’s sidereal rotation."
                    : preset === "Medium Earth"
                      ? "Medium Earth orbits are used for applications including navigation."
                      : "Low Earth orbits support observation, research and communications."}
              </p>
              <small>
                Ideal circular two-body model. No drag, oblateness,
                perturbations or operational constraints. Visual spacecraft
                scale is exaggerated.
              </small>
            </aside>
          </div>
          {track && (
            <div className="ground-track">
              <div>
                <Label>CALCULATED GROUND TRACK</Label>
                <span>
                  {ground.lat.toFixed(2)}° N / {ground.lon.toFixed(2)}° E
                </span>
              </div>
              <svg
                viewBox="0 0 1000 170"
                role="img"
                aria-label="Calculated satellite subpoint over one orbit with Earth rotation"
              >
                <defs>
                  <pattern
                    id="grid"
                    width="83.33"
                    height="42.5"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M83.33 0H0V42.5"
                      fill="none"
                      stroke="#253148"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="1000" height="170" fill="url(#grid)" />
                {Array.from({ length: 240 }, (_, n) => {
                  const a = subpoint(
                      alt,
                      inc,
                      time + (n / 240) * stats.period,
                      phase,
                      rotation,
                    ),
                    b = subpoint(
                      alt,
                      inc,
                      time + ((n + 1) / 240) * stats.period,
                      phase,
                      rotation,
                    );
                  return Math.abs(a.lon - b.lon) < 180 ? (
                    <line
                      key={n}
                      x1={((a.lon + 180) / 360) * 1000}
                      y1={((90 - a.lat) / 180) * 170}
                      x2={((b.lon + 180) / 360) * 1000}
                      y2={((90 - b.lat) / 180) * 170}
                      stroke="#65dfff"
                      strokeWidth="1.5"
                    />
                  ) : null;
                })}
                <circle
                  cx={((ground.lon + 180) / 360) * 1000}
                  cy={((90 - ground.lat) / 180) * 170}
                  r="4"
                  fill="#f3f5f8"
                />
              </svg>
              <small>
                Subpoint in a rotating spherical Earth frame over the next
                orbital period. Not an imaging coverage estimate.
              </small>
            </div>
          )}
        </section>
        <section
          id="earth-intelligence"
          className="earth-intelligence section light"
        >
          <div className="section-header">
            <div>
              <Label>EARTH INTELLIGENCE</Label>
              <h2>
                See what the
                <br />
                eye cannot.
              </h2>
            </div>
            <p>
              One landscape. Different information.
              <br />
              Explore how wavelength changes what we can observe.
            </p>
          </div>
          <div className="mode-tabs">
            {modes.map((m, i) => (
              <button
                key={m}
                className={mode === i ? "active" : ""}
                onClick={() => setMode(i)}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="sensing-layout">
            <div
              className="terrain-view"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setPixel([
                  Math.floor(((e.clientX - r.left) / r.width) * 64),
                  Math.floor(((e.clientY - r.top) / r.height) * 64),
                ]);
              }}
            >
              <SyntheticTerrain mode={0} zoom={zoom} />
              <div
                className="terrain-overlay"
                style={{
                  clipPath: `inset(0 ${100 - compare}% 0 0)`,
                  opacity: opacity / 100,
                }}
              >
                <SyntheticTerrain mode={mode} zoom={zoom} />
              </div>
              <div className="compare-line" style={{ left: `${compare}%` }}>
                <span>↔</span>
              </div>
              <div className="terrain-meta">
                <span>SYNTHETIC EDUCATIONAL LANDSCAPE</span>
                <span>{modes[mode].toUpperCase()}</span>
              </div>
              <div
                className="pixel-reticle"
                style={{
                  left: `${(pixel[0] / 64) * 100}%`,
                  top: `${(pixel[1] / 64) * 100}%`,
                }}
              >
                +
              </div>
            </div>
            <aside>
              <Label>LAYER CONTROLS</Label>
              <h3>{modes[mode]}</h3>
              <p>
                {
                  [
                    "A synthetic visible-light palette distinguishes water, vegetation and bare soil. This landscape is generated, not a satellite observation.",
                    "Vegetation strongly reflects near-infrared light. This representative false-colour palette maps synthetic NIR to red.",
                    "A synthetic vegetation palette illustrates how indices may reveal spatial variation. It is not measured NDVI.",
                    "An invented temperature field illustrates thermal contrast. No surface temperature is inferred from visible imagery.",
                    "A conceptual narrow-band view. Explore a wavelength in the lab below; no hyperspectral observations are being claimed.",
                  ][mode]
                }
              </p>
              <Range
                label="Compare layers"
                value={compare}
                unit="%"
                onChange={setCompare}
              />
              <Range
                label="Layer opacity"
                value={opacity}
                unit="%"
                onChange={setOpacity}
              />
              <Range
                label="Region zoom"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                unit="×"
                onChange={setZoom}
              />
              <button
                className="wide-control"
                onClick={() => {
                  setMode(0);
                  setZoom(1);
                  setOpacity(90);
                  setCompare(50);
                }}
              >
                <RotateCcw size={15} />
                Reset natural-colour view
              </button>
              <small>
                Selected synthetic pixel: {pixel.join(", ")}. No measured
                spectral or geographic values.
              </small>
            </aside>
          </div>
          <div className="spectral-lab">
            <div>
              <Label>HYPERSPECTRAL LAB / SYNTHETIC DATA</Label>
              <h3>More than an image.</h3>
              <p>
                RGB combines three broad colour channels. Hyperspectral
                instruments sample many relatively narrow bands, adding a
                wavelength dimension to every spatial pixel.
              </p>
              <div className="material-tabs">
                {["Vegetation", "Water", "Bare soil"].map((m, i) => (
                  <button
                    key={m}
                    className={material === i ? "active" : ""}
                    onClick={() => setMaterial(i)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <svg
                className="spectral-chart"
                viewBox="0 0 500 160"
                role="img"
                aria-label="Representative illustrative spectral reflectance curve"
              >
                <path
                  d="M30 10V135H490M30 75H490"
                  fill="none"
                  stroke="#c7ced7"
                />
                <polyline
                  fill="none"
                  stroke="#4978ff"
                  strokeWidth="3"
                  points={Array.from({ length: 100 }, (_, i) => {
                    const x = 400 + i * 6,
                      y =
                        material === 0
                          ? 0.08 +
                            0.45 / (1 + Math.exp(-(x - 720) / 15)) +
                            0.04 * Math.sin(x / 45)
                          : material === 1
                            ? 0.04 * Math.exp(-(x - 400) / 200)
                            : 0.12 + (x - 400) * 0.0005;
                    return `${30 + i * 4.6},${135 - y * 170}`;
                  }).join(" ")}
                />
                <line
                  x1={30 + ((wave - 400) / 600) * 460}
                  x2={30 + ((wave - 400) / 600) * 460}
                  y1="10"
                  y2="135"
                  stroke="#cda45e"
                  strokeDasharray="4 4"
                />
                <text x="30" y="155">
                  400 nm
                </text>
                <text x="430" y="155">
                  1000 nm
                </text>
              </svg>
              <small>
                Representative curves generated for education, not measured
                material signatures.
              </small>
            </div>
            <div className="cube-panel">
              <div
                className="data-cube"
                style={{
                  transform: `rotateX(-22deg) rotateY(${cubeAngle}deg)`,
                }}
              >
                {Array.from({ length: multiband ? 12 : 1 }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      transform: `translateZ(${i * 7}px)`,
                      background: `hsla(${150 + i * 14},55%,${32 + i * 2}%,${i === Math.round(((wave - 400) / 600) * 11) ? 0.95 : 0.35})`,
                      outline:
                        i === Math.round(((wave - 400) / 600) * 11)
                          ? "2px solid #4978ff"
                          : "none",
                    }}
                  >
                    <span>X × Y</span>
                  </div>
                ))}
              </div>
              <Range
                label="Wavelength slice"
                value={wave}
                min={400}
                max={1000}
                unit=" nm"
                onChange={setWave}
              />
              <Range
                label="Rotate data cube"
                value={cubeAngle}
                min={-70}
                max={70}
                unit="°"
                onChange={setCubeAngle}
              />
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={multiband}
                  onChange={(e) => setMultiband(e.target.checked)}
                />
                Multiband representation
              </label>
              <small>
                X / Y: spatial dimensions · depth: wavelength
                <br />
                Selected spatial pixel {pixel.join(", ")} · synthetic cube
              </small>
            </div>
            <div className="ndvi-panel">
              <Label>TRY THE EQUATION</Label>
              <h3>Vegetation, in context.</h3>
              <Range
                label="Red reflectance"
                value={red}
                max={1}
                step={0.01}
                onChange={setRed}
              />
              <Range
                label="NIR reflectance"
                value={nir}
                max={1}
                step={0.01}
                onChange={setNir}
              />
              <strong className="ndvi-value">
                {ndvi(red, nir)?.toFixed(2) ?? "Undefined"}
              </strong>
              <code>NDVI = (NIR − Red) / (NIR + Red)</code>
              <small>
                {red + nir === 0
                  ? "Both values are zero: the denominator is zero."
                  : "An indicator related to vegetation characteristics, not a standalone diagnosis of plant health."}
              </small>
            </div>
          </div>
        </section>
        <section className="mission-control section" id="mission-control">
          <div className="section-header">
            <div>
              <Label>ORBIT MISSION CONTROL</Label>
              <h2>
                A mission.
                <br />
                Every connection.
              </h2>
            </div>
            <span className="sim-badge">
              <i /> EDUCATIONAL SIMULATION
            </span>
          </div>
          <div className="mission-toolbar">
            <label>
              Scenario{" "}
              <select
                value={scenario}
                onChange={(e) => changeScenario(e.target.value)}
              >
                {[
                  "Routine observation",
                  "Ground communication",
                  "Solar deployment",
                  "Eclipse transition",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <button className="button" onClick={() => setPlaying(!playing)}>
              {playing ? <Pause size={15} /> : <Play size={15} />}{" "}
              {playing ? "Pause" : "Start"} simulation
            </button>
            <button
              className="icon-btn"
              aria-label="Reset mission scenario"
              onClick={missionReset}
            >
              <RotateCcw size={18} />
            </button>
            <span>
              MET{" "}
              {Math.floor(time / 3600)
                .toString()
                .padStart(2, "0")}
              :
              {Math.floor((time % 3600) / 60)
                .toString()
                .padStart(2, "0")}
              :
              {Math.floor(time % 60)
                .toString()
                .padStart(2, "0")}
            </span>
          </div>
          <div className="dashboard">
            <div className="mission-map">
              <View>
                <Scene
                  mode="orbit"
                  alt={alt}
                  inc={inc}
                  phase={phase}
                  time={time}
                  deployed={deployed}
                  earthRotation={rotation}
                  station={stations[station] as [number, number]}
                  showLink={showLink}
                  panelAngle={angle}
                />
              </View>
              <span className="visual-corner">O-01 / SIMULATED POSITION</span>
              <div className="map-readout">
                <Crosshair size={17} />
                {ground.lat.toFixed(2)}° / {ground.lon.toFixed(2)}°
                <span>{stats.speed.toFixed(3)} km/s</span>
              </div>
            </div>
            <div className="dashboard-panel">
              <Label>GROUND SEGMENT</Label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={showLink}
                  onChange={(e) => setShowLink(e.target.checked)}
                />
                Show visible communication link
              </label>
              <h3>Connected across distance.</h3>
              <select
                aria-label="Ground station"
                value={station}
                onChange={(e) => setStation(+e.target.value)}
              >
                {[
                  "Equatorial station · 0°, 0°",
                  "Delhi concept · 28.6°, 77.2°",
                  "Sydney concept · −33.9°, 151.2°",
                ].map((s, i) => (
                  <option value={i} key={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className={`link-status ${link.visible ? "visible" : ""}`}>
                <Radio size={18} />
                {link.visible
                  ? "Geometric line of sight"
                  : "Below station horizon"}
              </div>
              <p>
                Elevation {link.elevation.toFixed(1)}° · Range{" "}
                {link.distance.toFixed(0)} km
              </p>
              <p>One-way propagation: {link.delay.toFixed(2)} ms</p>
              <Range
                label="Pass position"
                value={phase}
                max={360}
                unit="°"
                onChange={setPhase}
              />
              <button
                className="wide-control"
                disabled={!link.visible}
                onClick={() =>
                  setEvents((e) =>
                    [
                      `T+${Math.floor(time)}s · Simulated downlink completed`,
                      ...e,
                    ].slice(0, 6),
                  )
                }
              >
                Simulate downlink
              </button>
              <small>
                Spherical geometric visibility above 0° elevation. Delay = range
                / speed of light; excludes RF, terrain, processing and routing
                effects.
              </small>
            </div>
            <div className="dashboard-panel">
              <Label>POWER SYSTEM</Label>
              <h3>Powered by the Sun.</h3>
              <Range
                label="Panel incidence"
                value={angle}
                max={180}
                unit="°"
                onChange={setAngle}
              />
              <Range
                label="Spacecraft load"
                value={load}
                min={50}
                max={1000}
                unit=" W"
                onChange={setLoad}
              />
              <div className="power-reading">
                <strong>
                  {power.toFixed(0)}
                  <small>W generated</small>
                </strong>
                <span>
                  {power - load >= 0 ? "+" : ""}
                  {(power - load).toFixed(0)} W balance
                </span>
              </div>
              <div className="battery">
                <div style={{ width: `${(battery / 1200) * 100}%` }} />
              </div>
              <p>
                {((battery / 1200) * 100).toFixed(1)}% ·{" "}
                {power > load ? "Charging" : "Discharging"}
                {!playing ? " (paused)" : ""}
              </p>
              <div className="toggle-row">
                <button
                  className={eclipse ? "active" : ""}
                  onClick={() => setEclipse(!eclipse)}
                >
                  {eclipse ? "Eclipse" : "Sunlight"}
                </button>
                <button onClick={() => setDeployed(!deployed)}>
                  {deployed ? "Retract arrays" : "Deploy arrays"}
                </button>
              </div>
              <small>
                1361 W/m² · 2.4 m² · 29% efficiency. Fictional panel area and
                1200 Wh battery. Eclipse is a manually selected scenario.
              </small>
            </div>
          </div>
          <div className="mission-bottom">
            <div>
              <Label>SUBSYSTEM OVERVIEW</Label>
              <div className="subsystem-status">
                {[
                  "Power",
                  "Thermal",
                  "Communication",
                  "Payload",
                  "Attitude",
                  "Computing",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelected(systems.indexOf(s))}
                    className={systems[selected] === s ? "active" : ""}
                  >
                    {s}
                    <span>
                      {s === "Power"
                        ? eclipse
                          ? "Eclipse"
                          : "Sunlight"
                        : s === "Communication"
                          ? link.visible
                            ? "Visible"
                            : "No pass"
                          : "Illustrative"}
                    </span>
                  </button>
                ))}
              </div>
              <p className="note">{details[selected]}</p>
            </div>
            <div>
              <Label>EVENT LOG / SIMULATED</Label>
              <button
                className="observe"
                onClick={() =>
                  setEvents((e) =>
                    [
                      `T+${Math.floor(time)}s · ${modes[mode]} observation simulated`,
                      ...e,
                    ].slice(0, 6),
                  )
                }
              >
                Capture illustrative observation <Plus size={14} />
              </button>
              <select
                aria-label="Mission imaging mode"
                value={mode}
                onChange={(e) => setMode(+e.target.value)}
              >
                {modes.map((m, i) => (
                  <option key={m} value={i}>
                    {m}
                  </option>
                ))}
              </select>
              {events.map((e, i) => (
                <p className="event" key={`${e}-${i}`}>
                  {e}
                </p>
              ))}
            </div>
          </div>
        </section>
        <section id="applications" className="applications section light">
          <div className="section-header">
            <div>
              <Label>INTELLIGENCE WITH PURPOSE</Label>
              <h2>
                One planet.
                <br />
                Endless perspective.
              </h2>
            </div>
            <p>
              Seeing more is only the beginning.
              <br />
              Understanding is what makes the difference.
            </p>
          </div>
          <div className="application-layout">
            <div className="application-list">
              {[
                "Agriculture",
                "Environment",
                "Urban development",
                "Disaster response",
                "Climate & research",
              ].map((a, i) => (
                <button
                  key={a}
                  className={app === i ? "active" : ""}
                  onClick={() => setApp(i)}
                >
                  <span>{a}</span>
                  <Plus size={19} />
                </button>
              ))}
            </div>
            <div className="application-art">
              <SyntheticTerrain mode={[2, 1, 0, 3, 4][app]} zoom={1.4} />
              <div>
                <Label>SYNTHETIC APPLICATION SCENE</Label>
                <h3>
                  {
                    [
                      "Reading the living landscape.",
                      "Understanding a changing Earth.",
                      "A wider view of how we grow.",
                      "Perspective when it matters.",
                      "Observing change over time.",
                    ][app]
                  }
                </h3>
                <p>
                  {
                    [
                      "Visible and near-infrared observations can inform studies of vegetation and land conditions.",
                      "Repeated observations support studies of forests, water and land-cover change.",
                      "Earth observation can help researchers monitor urban expansion and infrastructure.",
                      "Satellite observations may support situational awareness during floods and wildfires, alongside ground information.",
                      "Consistent long-term observations contribute to research into Earth’s changing systems.",
                    ][app]
                  }
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="closing section">
          <Label>THE EXTRAORDINARY BEGINS BEYOND THE HORIZON</Label>
          <h2>
            Perspective changes
            <br />
            <span>everything.</span>
          </h2>
          <a className="button primary" href="#spacecraft">
            Discover O-01 <Plus size={16} />
          </a>
          <img src="/brand/symbol.svg" alt="" />
        </section>
      </main>
      <footer>
        <div className="footer-top">
          <img className="wordmark" src="/brand/wordmark.svg" alt="ORBIT" />
          <span>BEYOND THE VISIBLE.</span>
          <a href="/brand/mission-mark.svg" download>
            Download mission identity
          </a>
          <a href="#home">Back to Earth</a>
        </div>
        <p>
          ORBIT is an independent conceptual design and educational
          visualization project. O-01 is a fictional spacecraft. All simulated
          missions, spacecraft specifications and telemetry are illustrative
          unless explicitly identified as sourced public data.
        </p>
        <div className="footer-bottom">
          <span>© 2026 ORBIT / AN INDEPENDENT CREATIVE PROJECT</span>
          <a href="/technical-references.txt">Model notes & limitations</a>
          <span>DESIGNED FOR A DIFFERENT PERSPECTIVE</span>
        </div>
      </footer>
    </>
  );
}
function SyntheticTerrain({ mode, zoom }: { mode: number; zoom: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const w = 640,
      h = 480;
    c.width = w;
    c.height = h;
    const data = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const xx = (x - w / 2) / zoom + w / 2,
          yy = (y - h / 2) / zoom + h / 2;
        const river =
          Math.abs(
            xx - 310 - 65 * Math.sin(yy * 0.012) - 25 * Math.sin(yy * 0.034),
          ) <
          22 + 10 * Math.sin(yy * 0.015);
        const field = Math.sin(xx * 0.045) * Math.sin(yy * 0.042) > -0.2;
        const n = (Math.sin(xx * 23.1 + yy * 17.7) * 43758.5) % 1;
        const v = river ? 0 : field ? 1 : 2;
        const palettes = [
          [
            [19, 53, 65],
            [69, 94, 64],
            [137, 125, 83],
          ],
          [
            [18, 39, 52],
            [181, 67, 68],
            [153, 150, 122],
          ],
          [
            [20, 45, 61],
            [55, 132, 79],
            [188, 168, 79],
          ],
          [
            [48, 74, 132],
            [157, 112, 112],
            [211, 153, 85],
          ],
          [
            [31, 69, 98],
            [108, 89, 159],
            [190, 154, 96],
          ],
        ];
        const p = palettes[mode][v],
          idx = (y * w + x) * 4;
        for (let k = 0; k < 3; k++)
          data.data[idx + k] =
            p[k] + n * 12 + 8 * Math.sin(xx * 0.16) * Math.cos(yy * 0.18);
        data.data[idx + 3] = 255;
      }
    ctx.putImageData(data, 0, 0);
  }, [mode, zoom]);
  return (
    <canvas
      ref={ref}
      aria-label="Procedurally generated synthetic landscape, not actual observation data"
    />
  );
}
