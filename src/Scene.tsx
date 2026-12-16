import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Line, Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { position, R, SIDEREAL, rad, stationLink } from "./science";

const systems = [
  [
    "Structure",
    "An aluminium-like framework supports the payload and provides mounting interfaces for every subsystem.",
  ],
  [
    "Power",
    "Photovoltaic arrays supply electrical energy. Batteries store energy for operations in Earth’s shadow.",
  ],
  [
    "Payload",
    "An optical telescope gathers reflected light. Its baffle limits unwanted light entering the aperture.",
  ],
  [
    "Communication",
    "An antenna carries commands toward the spacecraft and observations toward a ground station during visible passes.",
  ],
  [
    "Attitude",
    "Star trackers and Sun sensors estimate orientation. Reaction wheels exchange angular momentum with the spacecraft.",
  ],
  [
    "Thermal",
    "Insulation limits heat transfer; radiator surfaces emit heat into space. Neither represents a validated thermal design.",
  ],
  [
    "Computing",
    "Representative electronics handle commands, sensor information and payload data.",
  ],
  [
    "Propulsion",
    "An illustrative thruster assembly suggests orbital adjustment capability. Ideal orbits do not require continuous thrust.",
  ],
];
type ModelProps = {
  explode?: number;
  deployed?: boolean;
  internal?: boolean;
  selected?: number;
  onSelect?: (n: number) => void;
  roll?: number;
  pitch?: number;
  yaw?: number;
  panelAngle?: number;
};
function MovingPart({
  pos,
  children,
  onHover,
  onClick,
}: {
  pos: [number, number, number];
  children: React.ReactNode;
  onHover: (value: boolean) => void;
  onClick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current)
      ref.current.position.lerp(
        new THREE.Vector3(...pos),
        1 - Math.exp(-6 * dt),
      );
  });
  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
    </group>
  );
}
function Box({
  size,
  pos,
  color = "#a9b4c4",
  metal = 0.7,
  rough = 0.36,
}: {
  size: [number, number, number];
  pos: [number, number, number];
  color?: string;
  metal?: number;
  rough?: number;
}) {
  return (
    <mesh position={pos}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}
export function Satellite({
  explode = 0,
  deployed = true,
  internal = false,
  selected = -1,
  onSelect,
  roll = 0,
  pitch = 0,
  yaw = 0,
  panelAngle = 0,
}: ModelProps) {
  const panels = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(-1);
  useFrame((_, dt) => {
    if (panels.current) {
      panels.current.rotation.x = THREE.MathUtils.damp(
        panels.current.rotation.x,
        deployed ? 0 : Math.PI / 2,
        5,
        dt,
      );
      panels.current.rotation.z = THREE.MathUtils.damp(
        panels.current.rotation.z,
        rad(panelAngle),
        5,
        dt,
      );
    }
  });
  const part = (
    n: number,
    children: React.ReactNode,
    pos: [number, number, number] = [0, 0, 0],
  ) => (
    <MovingPart
      pos={pos}
      onHover={(v) => setHover(v ? n : -1)}
      onClick={() => onSelect?.(n)}
    >
      {children}
      {(selected === n || hover === n) && (
        <>
          <mesh>
            <sphereGeometry args={[0.78, 16, 12]} />
            <meshBasicMaterial
              color="#65dfff"
              wireframe
              transparent
              opacity={0.18}
            />
          </mesh>
          {onSelect && (
            <Html position={[0, 0.85, 0]} center>
              <span className="hotspot">{systems[n][0]}</span>
            </Html>
          )}
        </>
      )}
    </MovingPart>
  );
  return (
    <group
      rotation={[
        (pitch * Math.PI) / 180,
        (yaw * Math.PI) / 180,
        (roll * Math.PI) / 180,
      ]}
    >
      {part(
        0,
        <>
          <Box
            size={[1.2, internal ? 0.04 : 1.15, 1.15]}
            pos={[0, 0, 0]}
            color="#cda45e"
          />
          {[-1, 1].map((x) =>
            [-1, 1].map((z) => (
              <Box
                key={x + "," + z}
                size={[0.075, 1.3, 0.075]}
                pos={[x * 0.64, 0, z * 0.61]}
              />
            )),
          )}
          {[-0.6, 0.6].map((y) => (
            <Box key={y} size={[1.4, 0.065, 1.35]} pos={[0, y, 0]} />
          ))}
          {!internal && (
            <>
              <Box
                size={[1.07, 0.92, 0.03]}
                pos={[0, 0, 0.593]}
                color="#b99755"
              />
              <Html position={[0, 0.03, 0.62]} transform distanceFactor={3}>
                <div className="model-brand">
                  O-01<small>ORBIT / CONCEPT</small>
                </div>
              </Html>
            </>
          )}
        </>,
        [0, -explode * 0.45, 0],
      )}
      {part(
        1,
        <group ref={panels}>
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[side * (1.1 + explode * 0.8), 0.05, 0]}
            >
              <Box size={[0.8, 0.07, 0.07]} pos={[-side * 0.25, 0, 0]} />
              <mesh
                position={[side * 0.25, 0, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.1, 0.1, 0.18, 16]} />
                <meshStandardMaterial color="#cda45e" metalness={0.8} />
              </mesh>
              <group position={[side * 1.15, 0, 0]}>
                <Box
                  size={[2.5, 0.055, 1.65]}
                  pos={[0, 0, 0]}
                  color="#8d9bab"
                />
                {Array.from({ length: 10 }, (_, x) =>
                  Array.from({ length: 6 }, (_, z) => (
                    <Box
                      key={x * 6 + z}
                      size={[0.224, 0.018, 0.245]}
                      pos={[(x - 4.5) * 0.245, 0.039, (z - 2.5) * 0.265]}
                      color={(x + z) % 3 === 0 ? "#1f3a70" : "#122650"}
                      metal={0.65}
                      rough={0.22}
                    />
                  )),
                )}
              </group>
            </group>
          ))}
        </group>,
      )}
      {part(
        2,
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.43, 0.47, 0.9, 48]} />
            <meshStandardMaterial
              color="#303946"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, 0, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.055, 10, 48]} />
            <meshStandardMaterial
              color="#a9b4c4"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0, 0.48]}>
            <circleGeometry args={[0.31, 48]} />
            <meshPhysicalMaterial
              color="#061322"
              metalness={0.95}
              roughness={0.05}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 0, 0.49]}>
            <ringGeometry args={[0.17, 0.18, 48]} />
            <meshBasicMaterial color="#315b78" />
          </mesh>
        </>,
        [0, 0.18, 0.75 + explode],
      )}
      {part(
        3,
        <>
          <mesh rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.4, 0.07, 0.18, 40, 1, true]} />
            <meshStandardMaterial
              color="#dce1e8"
              side={THREE.DoubleSide}
              metalness={0.8}
            />
          </mesh>
          <Box size={[0.035, 0.55, 0.035]} pos={[0.12, 0.24, 0]} />
          <mesh position={[0.12, 0.5, 0]}>
            <sphereGeometry args={[0.065, 12, 8]} />
            <meshStandardMaterial color="#cda45e" />
          </mesh>
        </>,
        [0.5, 0.9 + explode, 0.1],
      )}
      {part(
        4,
        <>
          <Box size={[0.25, 0.22, 0.3]} pos={[0, 0, 0]} color="#263345" />
          <mesh position={[0, 0, 0.17]}>
            <circleGeometry args={[0.085, 20]} />
            <meshStandardMaterial color="#060f26" metalness={0.8} />
          </mesh>
          {[0, 1, 2].map((n) => (
            <mesh
              key={n}
              position={[-0.4 + n * 0.2, -0.3, 0]}
              rotation={[
                n === 0 ? Math.PI / 2 : 0,
                0,
                n === 2 ? Math.PI / 2 : 0,
              ]}
            >
              <cylinderGeometry args={[0.13, 0.13, 0.12, 20]} />
              <meshStandardMaterial color="#434e5d" />
            </mesh>
          ))}
        </>,
        [-0.8 - explode, 0.3, -0.05],
      )}
      {part(
        5,
        <>
          <Box
            size={[0.06, 1, 0.95]}
            pos={[0, 0, 0]}
            color="#e0e4e8"
            rough={0.9}
          />
          {Array.from({ length: 9 }, (_, i) => (
            <Box
              key={i}
              size={[0.015, 0.025, 0.88]}
              pos={[-0.04, -0.42 + i * 0.1, 0]}
              color="#707b89"
            />
          ))}
        </>,
        [-0.67 - explode * 0.8, 0, 0],
      )}
      {(internal || explode > 0.1) &&
        part(
          6,
          <>
            <Box size={[0.8, 0.12, 0.7]} pos={[0, 0, 0]} color="#1d5450" />
            {Array.from({ length: 5 }, (_, i) => (
              <Box
                key={i}
                size={[0.13, 0.04, 0.3]}
                pos={[-0.3 + i * 0.15, 0.09, 0]}
                color="#1b242f"
              />
            ))}
            <Box size={[0.7, 0.3, 0.35]} pos={[0, -0.25, 0]} color="#35495f" />
          </>,
          [0, 0.15 + explode * 1.2, -explode * 0.7],
        )}
      {part(
        7,
        <>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.16, 0.25, 20]} />
              <meshStandardMaterial color="#6d7680" metalness={0.9} />
            </mesh>
          ))}
        </>,
        [0, -0.8 - explode, -0.15],
      )}
    </group>
  );
}
function Earth({
  rotation = 0,
  radius = 2.5,
}: {
  rotation?: number;
  radius?: number;
}) {
  const [tex, setTex] = useState<THREE.Texture>();
  useEffect(() => {
    let alive = true;
    let loaded: THREE.Texture | undefined;
    new THREE.TextureLoader().load(
      "/textures/earth.jpg",
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        loaded = t;
        if (alive) setTex(t);
      },
      undefined,
      () => {},
    );
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, []);
  return (
    <group rotation={[0, rotation, 0]}>
      <mesh>
        <sphereGeometry args={[radius, 96, 64]} />
        <meshStandardMaterial
          key={tex?.uuid ?? "untextured"}
          map={tex ?? null}
          color={tex ? "#ffffff" : "#1b4c78"}
          roughness={0.9}
          metalness={0.08}
        />
      </mesh>
      <mesh scale={1.013}>
        <sphereGeometry args={[radius, 64, 48]} />
        <shaderMaterial
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          vertexShader={
            "varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}"
          }
          fragmentShader={
            "varying vec3 n;varying vec3 v;void main(){float a=pow(1.0-abs(dot(n,v)),3.);gl_FragColor=vec4(.15,.48,1.,a*.8);}"
          }
        />
      </mesh>
    </group>
  );
}
type SceneProps = ModelProps & {
  mode: "hero" | "craft" | "orbit" | "journey";
  time?: number;
  alt?: number;
  inc?: number;
  phase?: number;
  earthRotation?: boolean;
  path?: boolean;
  studio?: boolean;
  reset?: number;
  stage?: number;
  playing?: boolean;
  station?: [number, number];
  showLink?: boolean;
};
function World(p: SceneProps) {
  const { camera, size } = useThree();
  useEffect(() => {
    if (p.mode === "orbit") {
      const distance = Math.max(9, ((R + (p.alt ?? 550)) / R) * 2.2 * 2.8);
      camera.position.set(0, distance * 0.22, distance);
    }
    if (p.mode === "craft") camera.position.set(0, 2, 9);
  }, [p.mode, p.alt, p.reset, camera]);
  const root = useRef<THREE.Group>(null);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useFrame((state, dt) => {
    if (root.current && p.mode === "hero" && !reduced) {
      root.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.1;
      root.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.06;
    }
    if (p.mode === "journey") {
      const stage = p.stage ?? 0;
      const target = new THREE.Vector3(
        stage < 2 ? 0 : stage === 3 ? 1 : 0,
        stage < 2 ? -0.2 : 1,
        [4.6, 5.2, 8.5, 5.3, 7.2, 8, 10][stage],
      );
      camera.position.lerp(target, reduced ? 1 : 1 - Math.exp(-2 * dt));
      camera.lookAt(0, stage < 2 ? -0.4 : 0, -1);
    }
  });
  const scale = p.mode === "orbit" ? 2.2 / R : 1;
  const orbitPoints = useMemo(
    () =>
      Array.from({ length: 181 }, (_, n) => {
        const v = position(
          p.alt ?? 550,
          p.inc ?? 53,
          (n / 180) *
            (2 *
              Math.PI *
              Math.sqrt((R + (p.alt ?? 550)) ** 3 / 398600.435507)),
        );
        return new THREE.Vector3(v[0] * scale, v[2] * scale, -v[1] * scale);
      }),
    [p.alt, p.inc, scale],
  );
  const pos = position(p.alt ?? 550, p.inc ?? 53, p.time ?? 0, p.phase ?? 0);
  const theta =
      rad(p.station?.[1] ?? 0) +
      (p.earthRotation ? ((p.time ?? 0) / SIDEREAL) * 2 * Math.PI : 0),
    lat = rad(p.station?.[0] ?? 0);
  const stationPos: [number, number, number] = [
    2.205 * Math.cos(lat) * Math.cos(theta),
    2.205 * Math.sin(lat),
    -2.205 * Math.cos(lat) * Math.sin(theta),
  ];
  const visible =
    p.station &&
    stationLink(
      p.alt ?? 550,
      p.inc ?? 53,
      p.time ?? 0,
      ...p.station,
      p.phase ?? 0,
      p.earthRotation,
    ).visible;
  return (
    <>
      <ambientLight intensity={p.studio ? 1.8 : 0.38} />
      <directionalLight position={[-4, 6, 5]} intensity={3.8} color="#e3efff" />
      <directionalLight position={[4, -1, -3]} intensity={2} color="#4978ff" />
      {p.mode !== "craft" && (
        <Stars
          radius={80}
          depth={40}
          count={650}
          factor={1.1}
          saturation={0}
          fade
          speed={0}
        />
      )}
      {p.mode === "hero" && (
        <>
          <group position={[2.5, -4.1, -3]} rotation={[0.15, 0, 0.1]}>
            <Earth radius={5.3} rotation={2.8} />
          </group>
          <group
            ref={root}
            position={[2.4, 0.45, 0]}
            rotation={[0.45, -0.6, -0.4]}
            scale={0.72}
          >
            <Satellite />
          </group>
          <Line
            points={[
              [-7, -2, -2],
              [0, 1, -3],
              [7, 0.8, -5],
            ]}
            color="#65dfff"
            transparent
            opacity={0.18}
            lineWidth={0.6}
          />
        </>
      )}
      {p.mode === "craft" && (
        <group
          scale={size.width < 500 ? 0.57 : 0.72}
          rotation={[0.3, -0.5, -0.14]}
        >
          <Satellite {...p} />
        </group>
      )}
      {p.mode === "orbit" && (
        <>
          <Earth
            radius={2.2}
            rotation={
              p.earthRotation ? ((p.time ?? 0) / SIDEREAL) * 2 * Math.PI : 0
            }
          />
          {p.path !== false && (
            <Line points={orbitPoints} color="#65dfff" lineWidth={1} />
          )}
          <group
            position={[pos[0] * scale, pos[2] * scale, -pos[1] * scale]}
            scale={0.065}
          >
            <Satellite deployed={p.deployed} panelAngle={p.panelAngle} />
          </group>
          {p.station && (
            <>
              <mesh position={stationPos}>
                <sphereGeometry args={[0.035, 12, 12]} />
                <meshBasicMaterial color="#cda45e" />
              </mesh>
              {visible && p.showLink !== false && (
                <Line
                  points={[
                    stationPos,
                    [pos[0] * scale, pos[2] * scale, -pos[1] * scale],
                  ]}
                  color="#65dfff"
                  lineWidth={2}
                />
              )}
            </>
          )}
        </>
      )}
      {p.mode === "journey" && (
        <>
          <group position={[0, -2.2 + (p.stage ?? 0) * 0.22, -2]}>
            <Earth radius={3.4} rotation={1.6} />
          </group>
          <group
            position={[1.5, 1, -0.4]}
            scale={(p.stage ?? 0) > 2 ? 0.5 : 0.15}
            rotation={[0.4, -0.4, -0.3]}
          >
            <Satellite />
          </group>
          {(p.stage ?? 0) >= 4 && (
            <Line
              points={[
                [1.5, 1, 0],
                [0.4, -0.5, 1.1],
              ]}
              color="#65dfff"
              dashed
              dashSize={0.1}
              gapSize={0.08}
            />
          )}
        </>
      )}
      {p.mode !== "journey" && (
        <OrbitControls
          key={`${p.mode}-${p.reset ?? 0}`}
          makeDefault
          enablePan={false}
          enableZoom={p.mode !== "hero"}
          enableRotate={p.mode !== "hero"}
          minDistance={p.mode === "orbit" ? 3 : 4}
          maxDistance={p.mode === "orbit" ? 40 : 16}
          autoRotate={false}
        />
      )}
    </>
  );
}
export default function Scene(p: SceneProps) {
  const wrap = useRef<HTMLDivElement>(null),
    [active, setActive] = useState(true);
  const supported = useMemo(() => {
    if (new URLSearchParams(location.search).has("fallback")) return false;
    try {
      return !!document.createElement("canvas").getContext("webgl2");
    } catch {
      return false;
    }
  }, []);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setActive(e.isIntersecting), {
      rootMargin: "120px",
    });
    if (wrap.current) o.observe(wrap.current);
    return () => o.disconnect();
  }, []);
  return (
    <div
      ref={wrap}
      className={`scene scene-${p.mode}`}
      role="img"
      aria-label={
        p.mode === "craft"
          ? "Interactive conceptual O-01 spacecraft, drag to rotate and scroll to zoom"
          : "Artistic Earth and simulated satellite visualization"
      }
    >
      {supported ? (
        <Canvas
          frameloop={active ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{
            position: p.mode === "hero" ? [0, 0, 10] : [0, 2, 9],
            fov: 42,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <World {...p} />
          </Suspense>
        </Canvas>
      ) : (
        <div className="fallback">
          <img
            src="/brand/mission-mark.svg"
            alt="O-01 conceptual mission identity"
          />
          <p>
            3D is unavailable. All spacecraft descriptions and simulation
            controls remain accessible below.
          </p>
        </div>
      )}
    </div>
  );
}
