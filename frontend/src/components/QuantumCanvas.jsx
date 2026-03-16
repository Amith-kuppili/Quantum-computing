import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function Globe({ vector = { x: 0, y: 0, z: 1 } }) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#1d4ed8" wireframe />
      </mesh>
      {/* Bloch vector arrow */}
      <mesh position={[vector.x, vector.y, vector.z]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

export default function QuantumCanvas({ bloch }) {
  const vector = bloch || { x: 0, y: 0, z: 1 };
  return (
    <div style={{ height: 400, width: "100%", background: "#0b1220", borderRadius: 12 }}>
      <Canvas camera={{ position: [0, 0, 4] }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <Globe vector={vector} />
        <OrbitControls />
      </Canvas>
    </div>
  );
}
