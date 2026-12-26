import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";

function Heart({ position, scale, speed }) {
  const heartRef = useRef();

  const shape = useMemo(() => {
    const s = new THREE.Shape();

    s.moveTo(0, 0.4);
    s.bezierCurveTo(0, 0.4, -0.5, 0, -1, 0.5);
    s.bezierCurveTo(-1.8, 1.4, -0.5, 2, 0, 1.3);
    s.bezierCurveTo(0.5, 2, 1.8, 1.4, 1, 0.5);
    s.bezierCurveTo(0.5, 0, 0, 0.4, 0, 0.4);

    return s;
  }, []);

  useFrame(({ clock }) => {
    if (!heartRef.current) return;

    const t = clock.getElapsedTime();

    heartRef.current.rotation.y =
      Math.sin(t * speed) * 0.5;

    heartRef.current.position.y =
      position[1] + Math.sin(t * speed) * 0.25;
  });

  return (
    <group
      ref={heartRef}
      position={position}
      scale={scale}
      rotation={[0, 0, Math.PI]}
    >
      <mesh>
        <extrudeGeometry
          args={[
            shape,
            {
              depth: 0.25,
              bevelEnabled: true,
              bevelThickness: 0.15,
              bevelSize: 0.12,
              bevelSegments: 8,
            },
          ]}
        />

        <meshStandardMaterial
          color="#be123c"
          metalness={0.55}
          roughness={0.22}
        />
      </mesh>
    </group>
  );
}

/* Steam coming from coffee */
function CoffeeSteam({ position }) {
  const steamRef = useRef();

  useFrame(({ clock }) => {
    if (!steamRef.current) return;

    steamRef.current.position.y =
      position[1] +
      Math.sin(clock.getElapsedTime() * 2) * 0.04;
  });

  return (
    <group ref={steamRef} position={position}>
      {[0, 1, 2].map((item) => (
        <mesh
          key={item}
          position={[
            Math.sin(item * 2) * 0.05,
            item * 0.09,
            0,
          ]}
          rotation={[0, 0, item % 2 ? 0.3 : -0.3]}
        >
          <sphereGeometry args={[0.035, 12, 12]} />

          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.25}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* Coffee cup */
function CoffeeCup({ position }) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.13, 0.1, 0.16, 32]} />

        <meshStandardMaterial color="#f5e6d3" />
      </mesh>

      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.115, 0.115, 0.01, 32]} />

        <meshStandardMaterial color="#4b2516" />
      </mesh>

      <mesh
        position={[0.15, 0.02, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.07, 0.018, 12, 24]} />

        <meshStandardMaterial color="#f5e6d3" />
      </mesh>

      <CoffeeSteam position={[0, 0.15, 0]} />
    </group>
  );
}

/* Seated human character */
function Person({
  position,
  shirtColor,
  hairColor,
  skinColor = "#c98f72",
  female = false,
}) {
  return (
    <group position={position}>
      {/* Chair seat */}
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[0.65, 0.12, 0.65]} />
        <meshStandardMaterial color="#58172c" />
      </mesh>

      {/* Chair back */}
      <mesh position={[0, 0.35, -0.32]}>
        <boxGeometry args={[0.65, 0.9, 0.1]} />
        <meshStandardMaterial color="#58172c" />
      </mesh>

      {/* Chair legs */}
      {[-0.26, 0.26].map((x) =>
        [-0.26, 0.26].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -0.55, z]}>
            <boxGeometry args={[0.05, 0.9, 0.05]} />
            <meshStandardMaterial color="#b68b55" />
          </mesh>
        ))
      )}

      {/* Body */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.48, 0.65, 0.3]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.22, 32, 32]} />
        <meshStandardMaterial color={skinColor} />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 0.99, -0.03]}>
        <sphereGeometry
          args={[0.23, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]}
        />

        <meshStandardMaterial color={hairColor} />
      </mesh>

      {female && (
        <mesh position={[0, 0.68, -0.15]}>
          <boxGeometry args={[0.42, 0.65, 0.12]} />
          <meshStandardMaterial color={hairColor} />
        </mesh>
      )}

      {/* Arms */}
      <mesh
        position={[0.28, 0.2, 0.15]}
        rotation={[0.6, 0, -0.3]}
      >
        <capsuleGeometry args={[0.08, 0.45, 8, 16]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>

      <mesh
        position={[-0.28, 0.2, 0.15]}
        rotation={[0.6, 0, 0.3]}
      >
        <capsuleGeometry args={[0.08, 0.45, 8, 16]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>

      {/* Legs */}
      {[-0.15, 0.15].map((x) => (
        <group key={x}>
          <mesh position={[x, -0.25, 0.28]}>
            <boxGeometry args={[0.18, 0.18, 0.55]} />
            <meshStandardMaterial color="#24212c" />
          </mesh>

          <mesh position={[x, -0.65, 0.5]}>
            <boxGeometry args={[0.18, 0.65, 0.18]} />
            <meshStandardMaterial color="#24212c" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* Complete couple sitting at a coffee table */
function CoupleTable({ position, rotation = 0, scale = 1 }) {
  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    >
      {/* Café table */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.1, 64]} />

        <meshStandardMaterial
          color="#6b3426"
          roughness={0.4}
        />
      </mesh>

      {/* Golden table edge */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.87, 0.87, 0.04, 64]} />

        <meshStandardMaterial
          color="#d4a55c"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Table stand */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1, 24]} />

        <meshStandardMaterial
          color="#b68b55"
          metalness={0.6}
        />
      </mesh>

      {/* Table base */}
      <mesh position={[0, -0.72, 0]}>
        <cylinderGeometry args={[0.4, 0.45, 0.08, 32]} />

        <meshStandardMaterial color="#b68b55" />
      </mesh>

      {/* Man */}
      <group
        position={[-1.15, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <Person
          position={[0, 0, 0]}
          shirtColor="#f5e6d3"
          hairColor="#21130e"
        />
      </group>

      {/* Woman */}
      <group
        position={[1.15, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <Person
          position={[0, 0, 0]}
          shirtColor="#b83255"
          hairColor="#321912"
          skinColor="#e1a78c"
          female
        />
      </group>

      {/* Two coffee cups */}
      <CoffeeCup position={[-0.35, 0.4, 0.1]} />
      <CoffeeCup position={[0.35, 0.4, -0.1]} />

      {/* Romantic candle */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 24]} />
        <meshStandardMaterial color="#fff0d4" />
      </mesh>

      <mesh position={[0, 0.57, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />

        <meshBasicMaterial color="#ffb347" />
      </mesh>

      <pointLight
        position={[0, 0.8, 0]}
        color="#ffb347"
        intensity={3}
        distance={3}
      />
    </group>
  );
}

export default function RomanticScene() {
  return (
    <div className="scene">
      <Canvas camera={{ position: [0, 0, 12], fov: 45 }}>
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={2}
          color="#ffe4c4"
        />

        <pointLight
          position={[4, 3, 5]}
          color="#ff477e"
          intensity={35}
        />

        <pointLight
          position={[-5, 3, 4]}
          color="#ffd700"
          intensity={25}
        />

        <Stars
          radius={60}
          depth={40}
          count={1200}
          factor={3}
          fade
        />

        {/* Floating hearts */}
        <Float speed={2}>
          <Heart
            position={[-6, 2, -3]}
            scale={0.65}
            speed={1}
          />
        </Float>

        <Heart
          position={[6, 2, -3]}
          scale={0.65}
          speed={0.8}
        />

        <Heart
          position={[0, 4, -5]}
          scale={0.35}
          speed={0.9}
        />

        {/* First couple — left side */}
        <Float
          speed={0.7}
          floatIntensity={0.15}
          rotationIntensity={0.08}
        >
          <CoupleTable
            position={[-5.2, -2, -1]}
            rotation={0.25}
            scale={0.85}
          />
        </Float>

        {/* Second couple — right side */}
        <Float
          speed={0.8}
          floatIntensity={0.15}
          rotationIntensity={0.08}
        >
          <CoupleTable
            position={[5.2, -2, -1]}
            rotation={-0.25}
            scale={0.85}
          />
        </Float>
      </Canvas>
    </div>
  );
}