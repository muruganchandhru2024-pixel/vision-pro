"use client";

import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

// Individual Animated Vehicle in the 3D scene
function AnimatedVehicle({
  initialPos,
  direction,
  speed,
  color,
  length = 1.4,
  label = "CAR"
}: {
  initialPos: [number, number, number];
  direction: "ns" | "sn" | "ew" | "we";
  speed: number;
  color: string;
  length?: number;
  label?: string;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const posRef = useRef([...initialPos]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const step = speed * delta * 4;

    if (direction === "ns") {
      posRef.current[2] += step;
      if (posRef.current[2] > 18) posRef.current[2] = -18;
    } else if (direction === "sn") {
      posRef.current[2] -= step;
      if (posRef.current[2] < -18) posRef.current[2] = 18;
    } else if (direction === "ew") {
      posRef.current[0] += step;
      if (posRef.current[0] > 18) posRef.current[0] = -18;
    } else if (direction === "we") {
      posRef.current[0] -= step;
      if (posRef.current[0] < -18) posRef.current[0] = 18;
    }

    meshRef.current.position.set(posRef.current[0], posRef.current[1], posRef.current[2]);
  });

  const isHorizontal = direction === "ew" || direction === "we";

  return (
    <group ref={meshRef} position={initialPos}>
      {/* Vehicle Chassis */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={isHorizontal ? [length, 0.45, 0.7] : [0.7, 0.45, length]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Cabin Roof */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={isHorizontal ? [length * 0.55, 0.35, 0.55] : [0.55, 0.35, length * 0.55]} />
        <meshStandardMaterial color="#0B111B" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Headlights (Cyan / Amber) */}
      <mesh position={isHorizontal ? [direction === "ew" ? length / 2 : -length / 2, 0.35, 0] : [0, 0.35, direction === "ns" ? length / 2 : -length / 2]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color="#00E5FF" />
      </mesh>

      {/* Floating Cyber Bounding Box Reticle */}
      <lineSegments position={[0, 0.45, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(isHorizontal ? length + 0.2 : 0.9, 0.8, isHorizontal ? 0.9 : length + 0.2)]} />
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.65} />
      </lineSegments>

      {/* Scanner Beam / Target Ring */}
      <mesh position={[0, 1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.38, 16]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// 4-Way Futuristic Intersection Road Grid
function RoadNetwork() {
  return (
    <group>
      {/* Ground plane with technical dark concrete */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#05070B" roughness={0.8} />
      </mesh>

      {/* North-South Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[4.4, 40]} />
        <meshStandardMaterial color="#0B111B" roughness={0.5} />
      </mesh>

      {/* East-West Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[40, 4.4]} />
        <meshStandardMaterial color="#0B111B" roughness={0.5} />
      </mesh>

      {/* Neon Road Boundary Lines (Cyan / Indigo Glow) */}
      {/* North-South road curbs */}
      <lineSegments position={[-2.2, 0.05, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            args={[new Float32Array([0, 0, -20, 0, 0, 20]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.7} />
      </lineSegments>

      <lineSegments position={[2.2, 0.05, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            args={[new Float32Array([0, 0, -20, 0, 0, 20]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.7} />
      </lineSegments>

      {/* East-West road curbs */}
      <lineSegments position={[0, 0.05, -2.2]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            args={[new Float32Array([-20, 0, 0, 20, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.7} />
      </lineSegments>

      <lineSegments position={[0, 0.05, 2.2]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            args={[new Float32Array([-20, 0, 0, 20, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00E5FF" transparent opacity={0.7} />
      </lineSegments>

      {/* Intersection Central Virtual Scanning Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial color="#6366F1" transparent opacity={0.12} />
      </mesh>

      {/* Central Scanning Grid Lines */}
      <gridHelper args={[4.4, 6, "#00E5FF", "#6366F1"]} position={[0, 0.03, 0]} />

      {/* Crosswalk markings */}
      {[-2.8, 2.8].map((z, idx) => (
        <group key={`cw-z-${idx}`} position={[0, 0.04, z]}>
          {[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.4, 0.7]} />
              <meshBasicMaterial color="#F8FAFC" transparent opacity={0.5} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Traffic Signals at 4 corners of intersection
function TrafficSignals() {
  const signalPoles: [number, number, number][] = [
    [2.8, 0, 2.8],
    [-2.8, 0, 2.8],
    [2.8, 0, -2.8],
    [-2.8, 0, -2.8]
  ];

  return (
    <group>
      {signalPoles.map((pos, idx) => (
        <group key={idx} position={pos}>
          {/* Mast Arm Pole */}
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 3.2, 8]} />
            <meshStandardMaterial color="#101925" metalness={0.8} />
          </mesh>
          {/* Signal Housing */}
          <mesh position={[0, 2.8, 0]}>
            <boxGeometry args={[0.22, 0.65, 0.22]} />
            <meshStandardMaterial color="#05070B" />
          </mesh>
          {/* Signal Light: Green or Red */}
          <mesh position={[0, idx % 2 === 0 ? 2.9 : 2.7, 0.12]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#22C55E" : "#EF4444"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Scene Root
function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 20, 15]} intensity={1.2} color="#00E5FF" />
      <pointLight position={[0, 4, 0]} intensity={1.8} color="#6366F1" distance={15} />

      <RoadNetwork />
      <TrafficSignals />

      {/* Fleet of active simulated vehicles */}
      <AnimatedVehicle initialPos={[-1.1, 0, -14]} direction="ns" speed={2.4} color="#00E5FF" length={1.5} label="CAR" />
      <AnimatedVehicle initialPos={[-1.1, 0, 2]} direction="ns" speed={2.8} color="#A855F7" length={1.3} label="CAR" />
      <AnimatedVehicle initialPos={[1.1, 0, 12]} direction="sn" speed={2.5} color="#22C55E" length={1.4} label="CAR" />
      <AnimatedVehicle initialPos={[1.1, 0, -6]} direction="sn" speed={2.1} color="#F59E0B" length={2.5} label="BUS" />
      
      <AnimatedVehicle initialPos={[-12, 0, 1.1]} direction="ew" speed={2.6} color="#6366F1" length={1.5} label="CAR" />
      <AnimatedVehicle initialPos={[3, 0, 1.1]} direction="ew" speed={2.2} color="#EF4444" length={2.8} label="TRUCK" />
      <AnimatedVehicle initialPos={[14, 0, -1.1]} direction="we" speed={2.9} color="#00E5FF" length={1.3} label="CAR" />
      <AnimatedVehicle initialPos={[-4, 0, -1.1]} direction="we" speed={2.4} color="#A855F7" length={1.4} label="CAR" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2.3}
        minPolarAngle={Math.PI / 4}
        autoRotate
        autoRotateSpeed={0.8}
      />
    </>
  );
}

export default function TrafficIntersection3D() {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL) {
    // Static Fallback for unsupported devices/browsers
    return (
      <div className="relative w-full h-[450px] md:h-[580px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#05070B] via-[#0B111B] to-[#101925] border border-cyan-500/20 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center mb-4">
          <div className="w-8 h-8 border-2 border-cyan-400 border-dashed rounded-full animate-spin" />
        </div>
        <h3 className="text-xl font-bold font-['Space_Grotesk'] text-white">Smart City Intersection Simulation</h3>
        <p className="text-sm text-slate-400 max-w-md mt-2">
          3D interactive WebGL rendering disabled. Real-time computer vision inference remains fully functional in the Detection Lab.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[450px] md:h-[600px] rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#05070B] shadow-[0_0_40px_rgba(0,229,255,0.08)]">
      {/* Simulation Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#101925]/90 border border-cyan-500/30 backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />
        <span className="text-[11px] font-mono tracking-wider text-cyan-300 uppercase font-semibold">
          Interactive 3D Simulation • Drag to Rotate
        </span>
      </div>

      {/* Corner Telemetry HUD */}
      <div className="absolute bottom-4 right-4 z-10 px-3 py-2 rounded-xl bg-[#101925]/90 border border-cyan-500/20 backdrop-blur-md text-right font-mono text-[11px] text-slate-400 space-y-0.5">
        <div>COORDINATES: <span className="text-white">11.0168° N, 76.9558° E</span></div>
        <div>ALGORITHM: <span className="text-[#00E5FF]">YOLOv8 + ByteTrack</span></div>
        <div className="text-[10px] text-cyan-400/80">ILLUSTRATIVE HERO VISUALIZATION</div>
      </div>

      <Canvas
        camera={{ position: [14, 15, 16], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
