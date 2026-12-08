"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

interface PlanetConfig {
  name: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  tilt: number;
  initialAngle: number;
  type:
    | "mercury"
    | "venus"
    | "earth"
    | "mars"
    | "jupiter"
    | "saturn"
    | "uranus"
    | "neptune";
  hasMoon?: boolean;
  ring?: {
    inner: number;
    outer: number;
    colorInner: string;
    colorOuter: string;
    opacity: number;
  };
}

const PLANETS: PlanetConfig[] = [
  {
    name: "Mercury",
    radius: 0.16,
    orbitRadius: 2.35,
    orbitSpeed: 0.52,
    rotationSpeed: 0.35,
    tilt: 0.03,
    initialAngle: 0.8,
    type: "mercury",
  },
  {
    name: "Venus",
    radius: 0.25,
    orbitRadius: 3.25,
    orbitSpeed: 0.38,
    rotationSpeed: -0.18,
    tilt: 0.05,
    initialAngle: 2.6,
    type: "venus",
  },
  {
    name: "Earth",
    radius: 0.28,
    orbitRadius: 4.35,
    orbitSpeed: 0.29,
    rotationSpeed: 0.85,
    tilt: 0.41,
    initialAngle: 4.2,
    type: "earth",
    hasMoon: true,
  },
  {
    name: "Mars",
    radius: 0.21,
    orbitRadius: 5.45,
    orbitSpeed: 0.23,
    rotationSpeed: 0.78,
    tilt: 0.44,
    initialAngle: 1.4,
    type: "mars",
  },
  {
    name: "Jupiter",
    radius: 0.68,
    orbitRadius: 7.5,
    orbitSpeed: 0.13,
    rotationSpeed: 1.4,
    tilt: 0.05,
    initialAngle: 5.4,
    type: "jupiter",
  },
  {
    name: "Saturn",
    radius: 0.56,
    orbitRadius: 9.8,
    orbitSpeed: 0.095,
    rotationSpeed: 1.25,
    tilt: 0.47,
    initialAngle: 2.1,
    type: "saturn",
    ring: {
      inner: 0.76,
      outer: 1.42,
      colorInner: "#e6d2a8",
      colorOuter: "#9c8563",
      opacity: 0.85,
    },
  },
  {
    name: "Uranus",
    radius: 0.38,
    orbitRadius: 11.9,
    orbitSpeed: 0.068,
    rotationSpeed: -0.9,
    tilt: 1.42,
    initialAngle: 3.7,
    type: "uranus",
    ring: {
      inner: 0.52,
      outer: 0.7,
      colorInner: "#bae6fd",
      colorOuter: "#38bdf8",
      opacity: 0.3,
    },
  },
  {
    name: "Neptune",
    radius: 0.36,
    orbitRadius: 13.7,
    orbitSpeed: 0.052,
    rotationSpeed: 0.95,
    tilt: 0.49,
    initialAngle: 0.3,
    type: "neptune",
  },
];

// Deterministic PRNG for procedural planet textures and starfields
function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.28, midColor);
    grad.addColorStop(0.65, outerColor);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rand = createSeededRandom(101);

  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, "#ff9a1f");
    base.addColorStop(0.5, "#ffb732");
    base.addColorStop(1, "#ff8c1a");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Solar granulation & hot plasma patches
    for (let i = 0; i < 650; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 3 + rand() * 18;
      const hot = rand() > 0.35;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (hot) {
        grad.addColorStop(0, "rgba(255, 248, 210, 0.55)");
        grad.addColorStop(1, "rgba(255, 165, 30, 0)");
      } else {
        grad.addColorStop(0, "rgba(210, 62, 10, 0.45)");
        grad.addColorStop(1, "rgba(255, 110, 15, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlanetTexture(type: PlanetConfig["type"]): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rand = createSeededRandom(type.charCodeAt(0) * 97 + type.length * 31);

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  if (type === "mercury") {
    ctx.fillStyle = "#8c867f";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 2 + rand() * 14;
      ctx.fillStyle =
        rand() > 0.5 ? "rgba(62, 58, 54, 0.45)" : "rgba(175, 168, 160, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === "venus") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#d8b982");
    grad.addColorStop(0.3, "#e8cb96");
    grad.addColorStop(0.55, "#cfa466");
    grad.addColorStop(0.8, "#e3c58e");
    grad.addColorStop(1, "#c89b5d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = rand() * h;
      const bandH = 4 + rand() * 14;
      ctx.fillStyle = `rgba(255, 240, 200, ${0.08 + rand() * 0.14})`;
      ctx.fillRect(0, y, w, bandH);
    }
  } else if (type === "earth") {
    // Deep ocean base
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, "#1d4e89");
    ocean.addColorStop(0.5, "#0f3c78");
    ocean.addColorStop(1, "#1a4b84");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Continents
    for (let i = 0; i < 48; i++) {
      const cx = rand() * w;
      const cy = 28 + rand() * (h - 56);
      const rx = 14 + rand() * 44;
      const ry = 8 + rand() * 26;
      ctx.fillStyle = rand() > 0.3 ? "#2f7d46" : "#8a7c4d";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Polar ice caps
    ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 16, w, 16);

    // Swirling clouds
    for (let i = 0; i < 120; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.14 + rand() * 0.28})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12 + rand() * 34, 3 + rand() * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === "mars") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#d4754a");
    grad.addColorStop(0.5, "#b84a27");
    grad.addColorStop(1, "#c45c34");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dark basaltic regions & craters
    for (let i = 0; i < 160; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 4 + rand() * 24;
      ctx.fillStyle =
        rand() > 0.45 ? "rgba(92, 32, 16, 0.35)" : "rgba(232, 138, 92, 0.28)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar frost
    ctx.fillStyle = "rgba(245, 238, 232, 0.78)";
    ctx.fillRect(0, 0, w, 11);
    ctx.fillRect(0, h - 9, w, 9);
  } else if (type === "jupiter") {
    const bands = [
      "#c9b297",
      "#9f6b47",
      "#e2d0b6",
      "#b97a52",
      "#e6d8c3",
      "#8c5638",
      "#d5bc9e",
      "#a86c48",
      "#dfcfb7",
      "#b07752",
    ];
    const bandHeight = h / bands.length;
    bands.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, idx * bandHeight, w, bandHeight + 2);
    });
    // Atmospheric turbulence streaks
    for (let i = 0; i < 130; i++) {
      const y = rand() * h;
      ctx.fillStyle = `rgba(255, 245, 230, ${0.06 + rand() * 0.14})`;
      ctx.fillRect(rand() * w, y, 30 + rand() * 90, 2 + rand() * 5);
    }
    // Great Red Spot
    ctx.fillStyle = "rgba(186, 68, 42, 0.85)";
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.63, 30, 16, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(240, 212, 184, 0.65)";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (type === "saturn") {
    const bands = [
      "#d9c79e",
      "#c5ad7e",
      "#e6d8b3",
      "#b89d6d",
      "#dfd0a6",
      "#ccb586",
      "#e8dcb9",
      "#bfa374",
    ];
    const bandHeight = h / bands.length;
    bands.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, idx * bandHeight, w, bandHeight + 2);
    });
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(255, 250, 232, ${0.06 + rand() * 0.12})`;
      ctx.fillRect(0, rand() * h, w, 2 + rand() * 6);
    }
  } else if (type === "uranus") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#9ee6f0");
    grad.addColorStop(0.5, "#6dd3e4");
    grad.addColorStop(1, "#8ce0ec");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(224, 248, 255, ${0.06 + rand() * 0.1})`;
      ctx.fillRect(0, rand() * h, w, 3 + rand() * 6);
    }
  } else if (type === "neptune") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1e40af");
    grad.addColorStop(0.45, "#2563eb");
    grad.addColorStop(0.75, "#1d4ed8");
    grad.addColorStop(1, "#172554");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = `rgba(147, 197, 253, ${0.12 + rand() * 0.22})`;
      ctx.fillRect(rand() * w, rand() * h, 24 + rand() * 70, 2 + rand() * 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRingTexture(
  colorInner: string,
  colorOuter: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.08, colorInner);
    grad.addColorStop(0.42, colorInner);
    // Cassini Division gap
    grad.addColorStop(0.47, "rgba(0,0,0,0.08)");
    grad.addColorStop(0.53, "rgba(0,0,0,0.08)");
    grad.addColorStop(0.58, colorOuter);
    grad.addColorStop(0.9, colorOuter);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Glowing Sun with animated surface & layered solar corona
function Sun() {
  const meshRef = useRef<THREE.Mesh>(null);

  const { sunTex, innerGlow, outerGlow } = useMemo(() => {
    return {
      sunTex: createSunTexture(),
      innerGlow: createGlowTexture(
        "rgba(255, 252, 232, 0.95)",
        "rgba(255, 190, 66, 0.55)",
        "rgba(249, 115, 22, 0.14)"
      ),
      outerGlow: createGlowTexture(
        "rgba(255, 200, 90, 0.4)",
        "rgba(234, 88, 12, 0.16)",
        "rgba(124, 45, 18, 0.04)"
      ),
    };
  }, []);

  useEffect(() => {
    return () => {
      sunTex.dispose();
      innerGlow.dispose();
      outerGlow.dispose();
    };
  }, [sunTex, innerGlow, outerGlow]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.32, 48, 48]} />
        <meshBasicMaterial map={sunTex} />
      </mesh>

      {/* Inner intense corona */}
      <sprite scale={[4.4, 4.4, 1]}>
        <spriteMaterial
          map={innerGlow}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Wide atmospheric solar halo */}
      <sprite scale={[8.8, 8.8, 1]}>
        <spriteMaterial
          map={outerGlow}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Sunlight illuminating all planets */}
      <pointLight
        position={[0, 0, 0]}
        intensity={48}
        distance={60}
        decay={1.4}
        color="#fff4db"
      />
    </group>
  );
}

// Individual orbiting planet with axial tilt, optional Moon, and optional Rings
function Planet({ config }: { config: PlanetConfig }) {
  const orbitRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const angleRef = useRef(config.initialAngle);

  const texture = useMemo(() => createPlanetTexture(config.type), [config.type]);

  const ringTexture = useMemo(() => {
    if (!config.ring) return null;
    return createRingTexture(config.ring.colorInner, config.ring.colorOuter);
  }, [config.ring]);

  const ringGeometry = useMemo(() => {
    if (!config.ring) return null;
    const geo = new THREE.RingGeometry(config.ring.inner, config.ring.outer, 96);
    // Remap UV radially so ring bands wrap around the planet
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const r = v3.length();
      const u =
        (r - config.ring.inner) / (config.ring.outer - config.ring.inner);
      uv.setXY(i, u, 0.5);
    }
    return geo;
  }, [config.ring]);

  useEffect(() => {
    return () => {
      texture.dispose();
      ringTexture?.dispose();
      ringGeometry?.dispose();
    };
  }, [texture, ringTexture, ringGeometry]);

  useFrame((_, delta) => {
    angleRef.current += delta * config.orbitSpeed;
    if (orbitRef.current) {
      orbitRef.current.position.x =
        Math.cos(angleRef.current) * config.orbitRadius;
      orbitRef.current.position.z =
        Math.sin(angleRef.current) * config.orbitRadius;
    }
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * config.rotationSpeed;
    }
    if (moonOrbitRef.current) {
      moonOrbitRef.current.rotation.y += delta * 1.6;
    }
  });

  return (
    <group>
      {/* Subtle orbital path ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry
          args={[config.orbitRadius - 0.012, config.orbitRadius + 0.012, 128]}
        />
        <meshBasicMaterial
          color="#94a3b8"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Planet body */}
      <group ref={orbitRef}>
        <group rotation={[0, 0, config.tilt]}>
          <mesh ref={planetRef}>
            <sphereGeometry args={[config.radius, 36, 36]} />
            <meshStandardMaterial
              map={texture}
              roughness={config.type === "earth" ? 0.65 : 0.85}
              metalness={0.05}
            />
          </mesh>

          {/* Subtle blue atmosphere rim for Earth */}
          {config.type === "earth" && (
            <mesh>
              <sphereGeometry args={[config.radius * 1.06, 32, 32]} />
              <meshBasicMaterial
                color="#60a5fa"
                transparent
                opacity={0.18}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Planetary rings (Saturn & Uranus) */}
          {config.ring && ringGeometry && ringTexture && (
            <mesh geometry={ringGeometry} rotation={[-Math.PI / 2, 0, 0]}>
              <meshStandardMaterial
                map={ringTexture}
                transparent
                opacity={config.ring.opacity}
                side={THREE.DoubleSide}
                roughness={0.9}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* Orbiting Moon for Earth */}
        {config.hasMoon && (
          <group ref={moonOrbitRef} rotation={[0.15, 0, 0]}>
            <mesh position={[config.radius * 2.25, 0, 0]}>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.95} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

// Asteroid belt between Mars and Jupiter
function AsteroidBelt() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    const rand = createSeededRandom(777);
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 6.05 + rand() * 0.78;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = (rand() - 0.5) * 0.28;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.035;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#a8a29e"
        size={0.045}
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  );
}

// Realistic multi-color deep space starfield
function DeepSpaceStars() {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 1800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rand = createSeededRandom(2026);
    const palette = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#dbeafe"),
      new THREE.Color("#bfdbfe"),
      new THREE.Color("#fef3c7"),
      new THREE.Color("#fed7aa"),
    ];

    for (let i = 0; i < count; i++) {
      const r = 28 + rand() * 55;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(rand() * palette.length)];
      const brightness = 0.55 + rand() * 0.45;
      col[i * 3] = c.r * brightness;
      col[i * 3 + 1] = c.g * brightness;
      col[i * 3 + 2] = c.b * brightness;
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.004;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function SolarSystemScene({
  mouseRef,
}: {
  mouseRef: React.RefObject<{ x: number; y: number }>;
}) {
  const systemRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!systemRef.current || !mouseRef.current) return;
    const targetRotX = 0.24 + mouseRef.current.y * 0.08;
    const targetRotZ = -0.07 + mouseRef.current.x * 0.06;
    systemRef.current.rotation.x +=
      (targetRotX - systemRef.current.rotation.x) * Math.min(delta * 2.5, 1);
    systemRef.current.rotation.z +=
      (targetRotZ - systemRef.current.rotation.z) * Math.min(delta * 2.5, 1);
  });

  return (
    <>
      <ambientLight intensity={0.22} color="#b8c9e8" />
      <DeepSpaceStars />

      <group ref={systemRef} rotation={[0.24, 0, -0.07]} position={[0, -0.3, 0]}>
        <Sun />
        <AsteroidBelt />
        {PLANETS.map((planet) => (
          <Planet key={planet.name} config={planet} />
        ))}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.45}
        dampingFactor={0.06}
        enableDamping
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.65}
      />
    </>
  );
}

export default function HeroCanvas3D() {
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -(((e.clientY - rect.top) / rect.height) * 2 - 1),
    };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className="absolute inset-0 pointer-events-auto z-0 overflow-hidden cursor-grab active:cursor-grabbing select-none"
    >
      <Canvas
        camera={{ position: [0, 7.2, 16.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <SolarSystemScene mouseRef={mouseRef} />
      </Canvas>

      {/* Subtle interactive hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900/60 border border-neutral-800 text-[10px] font-mono text-neutral-400 backdrop-blur-md">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
        <span>Drag to Orbit 3D Solar System</span>
      </div>
    </div>
  );
}
