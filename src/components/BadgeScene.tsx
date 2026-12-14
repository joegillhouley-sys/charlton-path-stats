import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import crestAsset from "@/assets/crest.png.asset.json";
import { createBadgeRelief } from "@/lib/badge-geometry";
import { stepBadge, type BadgeMotion } from "@/lib/badge-motion";

function Badge({ motion, surface }: { motion: RefObject<BadgeMotion>; surface: string }) {
  const group = useRef<THREE.Group>(null);
  const source = useTexture(crestAsset.url);
  const { texture, geometry } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 2048;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The crest artwork could not be prepared.");
    if (!(source.image instanceof HTMLImageElement)) throw new Error("The crest image could not be loaded.");
    // Remove only the transparent margin, keeping every part of the original crest.
    context.drawImage(source.image, 69, 39, 1113, 1144, 0, 0, 2048, 2048);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    return {
      texture,
      geometry: createBadgeRelief(context.getImageData(0, 0, 2048, 2048).data, 2048),
    };
  }, [source]);
  useEffect(() => () => { texture.dispose(); geometry.dispose(); }, [texture, geometry]);

  useFrame((_, rawDelta) => {
    const badge = group.current;
    if (!badge) return;
    const state = motion.current;
    const now = performance.now() / 1000;
    stepBadge(state, Math.min(rawDelta, 0.05), now);
    badge.rotation.set(state.pitch, state.yaw, 0, "YXZ");
    const wrapper = badge.parent?.userData.wrapper as HTMLElement | undefined;
    if (wrapper) {
      wrapper.dataset.sceneReady = "1";
      wrapper.dataset.superSpin = String(now < state.effectUntil && !state.reducedMotion && state.visible);
    }
  });

  return (
    <group ref={group}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[1.75, 1.75, 0.22, 192]} />
        <meshStandardMaterial color={surface} metalness={0.85} roughness={0.28} />
      </mesh>
      {[0, Math.PI].map((rotation) => (
        <group key={rotation} rotation-y={rotation}>
          <mesh geometry={geometry}>
            <meshStandardMaterial map={texture} metalness={0.12} roughness={0.48} />
          </mesh>
          <mesh position-z={0.1}>
            <torusGeometry args={[1.748, 0.022, 8, 192]} />
            <meshStandardMaterial color={surface} metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function BadgeScene({ motion, surface }: { motion: RefObject<BadgeMotion>; surface: string }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 6.6], fov: 36 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      onCreated={({ scene, gl }) => { scene.userData.wrapper = gl.domElement.closest(".crest-display"); }}>
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 4, 6]} intensity={2.3} />
      <directionalLight position={[-4, -1, 3]} intensity={0.6} />
      <Suspense fallback={null}>
        <Environment resolution={128}>
          <Lightformer intensity={2} position={[0, 4, 4]} scale={[5, 3, 1]} />
          <Lightformer intensity={1} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        </Environment>
        <Badge motion={motion} surface={surface} />
      </Suspense>
    </Canvas>
  );
}