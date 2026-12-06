"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { resolveResponsiveValue } from "../../src/hooks/useResponsive";
import particleFragmentShader from "../../src/shaders/particleMorph.frag.glsl";
import { loadModelPositions, sampleShapeParticles } from "../../src/utils/shapeToParticles";
import { shuffleParticleIndices } from "../../src/utils/shuffleParticleIndices";
import { particleLimits } from "../particle-density";
import particleVertexShader from "./scan-particles.vert.glsl";
import sliceFragmentShader from "./scan-slice.frag.glsl";
import { getPhase, models, phases, scanDuration, scanLeadIn } from "./sequence";

type SceneProps = {
  paused: boolean;
  replay: number;
  onStatus: (status: number | "error") => void;
};

const modelSize = 4.25;
const maxParticleCount = Math.max(...Object.values(particleLimits));
const initialYaw = -0.32;
const rotationSpeed = 0.22; // Radians per second.
const cameraOptions = { position: [0, 2.8, 12] as [number, number, number], near: 0.1, far: 30 };

function orderByHeightAndAngle(positions: Float32Array) {
  const count = positions.length / 3;
  const order = Array.from({ length: count }, (_, index) => index);
  const keys = new Float32Array(count);
  let bottom = Infinity;
  let top = -Infinity;

  for (let index = 0; index < count; index++) {
    const offset = index * 3;
    const x = positions[offset];
    const y = positions[offset + 1];
    const z = positions[offset + 2];
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
    // Pair points in nearby horizontal bands to keep the spiral coherent.
    keys[index] = Math.floor(y * 4) + (Math.atan2(z, x) + Math.PI) / (2 * Math.PI);
  }

  order.sort((first, second) => keys[first] - keys[second]);
  const sorted = new Float32Array(positions.length);
  order.forEach((index, output) => {
    const offset = index * 3;
    const target = output * 3;
    sorted[target] = positions[offset];
    sorted[target + 1] = positions[offset + 1];
    sorted[target + 2] = positions[offset + 2];
  });

  return { positions: sorted, bottom, top };
}

async function loadBusts() {
  const surfaces = await Promise.all(models.map(({ path }) => loadModelPositions(path, modelSize)));
  const data = surfaces.map((surface) => sampleShapeParticles(surface, maxParticleCount, 0.55, 1.3));
  const busts = data.map(({ positions }) => orderByHeightAndAngle(positions));
  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute("position", new THREE.BufferAttribute(busts[0].positions, 3));
  geometry.setAttribute("position1", new THREE.BufferAttribute(busts[1].positions, 3));
  geometry.setAttribute("position2", new THREE.BufferAttribute(busts[2].positions, 3));
  geometry.setAttribute("animationSeed", new THREE.BufferAttribute(data[0].animationSeeds, 3));
  geometry.setAttribute("particleScale", new THREE.BufferAttribute(data[0].particleScales, 1));
  geometry.setIndex(shuffleParticleIndices(maxParticleCount));

  const scanSurfaces = surfaces.map((surface) =>
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(surface, 3))
  );

  return {
    geometry,
    scanSurfaces,
    bounds: busts.map(({ bottom, top }) => ({ bottom, top })),
    dispose() {
      geometry.dispose();
      scanSurfaces.forEach((surface) => surface.dispose());
    },
  };
}

type LoadedBusts = Awaited<ReturnType<typeof loadBusts>>;

function BustAnimation({ paused, replay, onStatus }: SceneProps) {
  const [scene, setScene] = useState<LoadedBusts>();
  const bust = useRef<THREE.Group>(null);
  const slice = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);
  const lastPhase = useRef(-1);
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  const visibleParticleCount = resolveResponsiveValue(particleLimits, width);
  const uniforms = useMemo(
    () => ({
      uGold: { value: new THREE.Color("#FAD991") },
      uTime: { value: 0 },
      uPair: { value: 0 },
      uMorph: { value: 0 },
      uScanY: { value: 0 },
      uScanStrength: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointSize: { value: 4.4 },
      uProgress: { value: 0 },
      uGlowIntensity: { value: 1.2 },
      uGlowFrequency: { value: 1.5 },
      uGlowCoverage: { value: 0.28 },
    }),
    []
  );

  useEffect(() => {
    let cancelled = false;
    let loadedBusts: LoadedBusts | undefined;

    loadBusts().then(
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
        } else {
          loadedBusts = loaded;
          setScene(loaded);
        }
      },
      () => {
        if (!cancelled) onStatus("error");
      }
    );

    return () => {
      cancelled = true;
      loadedBusts?.dispose();
    };
  }, [onStatus]);

  useLayoutEffect(() => {
    scene?.geometry.setDrawRange(0, visibleParticleCount);
  }, [scene, visibleParticleCount]);

  useLayoutEffect(() => {
    const verticalFrame = Math.max(100, height - (height < 480 ? 170 : 150));
    camera.zoom = Math.min(width / 6.15, verticalFrame / 5.4);
    camera.updateProjectionMatrix();
    uniforms.uPointSize.value = THREE.MathUtils.clamp(camera.zoom / 25 + 0.85, 3.2, 4.6);
  }, [camera, height, uniforms, width]);

  useLayoutEffect(() => {
    elapsed.current = 0;
    lastPhase.current = -1;
  }, [replay]);

  useFrame(({ gl }, delta) => {
    if (!scene || !bust.current || !slice.current) return;

    const time = elapsed.current;
    if (!paused) elapsed.current += Math.min(delta, 0.1);

    const { index, progress, elapsedInPhase } = getPhase(time);
    const phase = phases[index];
    if (index !== lastPhase.current) {
      lastPhase.current = index;
      onStatus(index);
    }

    const scanProgress = THREE.MathUtils.clamp(
      (elapsedInPhase - scanLeadIn) / (scanDuration - scanLeadIn),
      0,
      1
    );
    const scanStrength = phase.kind === "scan"
      ? THREE.MathUtils.smoothstep(scanProgress, 0, 0.08) *
        (1 - THREE.MathUtils.smoothstep(scanProgress, 0.94, 1))
      : 0;
    const { bottom, top } = scene.bounds[phase.model];
    const scanY = THREE.MathUtils.lerp(top + 0.13, bottom - 0.13, scanProgress);

    let rotationTime = elapsedInPhase;
    if (phase.kind === "morph") {
      // Return to the common starting angle during the spiral, with no jump at either end.
      const reset = THREE.MathUtils.smootherstep(progress, 0, 1);
      rotationTime += scanDuration - (scanDuration + phase.duration) * reset;
    } else if (phase.kind === "hold") {
      rotationTime += scanDuration;
    }
    bust.current.rotation.y = initialYaw + rotationTime * rotationSpeed;
    uniforms.uTime.value = time;
    uniforms.uPair.value = phase.pair;
    uniforms.uMorph.value = phase.kind === "morph" ? progress : phase.model - phase.pair;
    uniforms.uScanY.value = scanY;
    uniforms.uScanStrength.value = scanStrength;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
    slice.current.visible = scanStrength > 0;
    if (slice.current.visible) slice.current.geometry = scene.scanSurfaces[phase.model];
  });

  if (!scene) return null;

  return (
    <group ref={bust}>
      <points geometry={scene.geometry} frustumCulled={false} renderOrder={1}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
        />
      </points>
      <mesh
        ref={slice}
        geometry={scene.scanSurfaces[0]}
        frustumCulled={false}
        visible={false}
        renderOrder={2}
      >
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
            varying float vSurfaceHeight;
            void main() {
              vSurfaceHeight = position.y;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={sliceFragmentShader}
          blending={THREE.AdditiveBlending}
          depthTest={false}
          depthWrite={false}
          side={THREE.DoubleSide}
          extensions-derivatives={true}
          transparent
        />
      </mesh>
    </group>
  );
}

export default function ScanScene(props: SceneProps) {
  return (
    <Canvas
      orthographic
      camera={cameraOptions}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: false }}
      frameloop={props.paused ? "demand" : "always"}
    >
      <BustAnimation {...props} />
    </Canvas>
  );
}
