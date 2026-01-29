import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Icosahedron } from '@react-three/drei';
import * as THREE from 'three';

interface SecurityGlobeProps {
    status: 'safe' | 'warning' | 'risk' | 'unknown';
}

export function SecurityGlobe({ status }: SecurityGlobeProps) {
    const meshRef = useRef<THREE.Mesh>(null!);
    const glowRef = useRef<THREE.Mesh>(null!);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (meshRef.current) {
            meshRef.current.rotation.y = t * 0.2;
            meshRef.current.rotation.z = t * 0.1;
        }
        if (glowRef.current) {
            glowRef.current.rotation.y = t * 0.2;
            glowRef.current.rotation.z = t * 0.1;
            glowRef.current.scale.setScalar(1.2 + Math.sin(t * 2) * 0.05);
        }
    });

    const getColor = () => {
        switch (status) {
            case 'safe': return '#10b981'; // emerald-500
            case 'warning': return '#f59e0b'; // amber-500
            case 'risk': return '#ef4444'; // red-500
            default: return '#6366f1'; // indigo-500
        }
    };

    const color = getColor();

    return (
        <group>
            {/* Core Shape */}
            <Icosahedron ref={meshRef} args={[1, 4]} position={[0, 0, 0]}>
                <MeshDistortMaterial
                    color={color}
                    attach="material"
                    distort={0.4}
                    speed={2}
                    roughness={0.2}
                    metalness={0.8}
                    emissive={color}
                    emissiveIntensity={0.2}
                />
            </Icosahedron>

            {/* Outer Glow Shield */}
            <Sphere ref={glowRef} args={[1.5, 32, 32]}>
                <meshStandardMaterial
                    color={color}
                    transparent
                    opacity={0.1}
                    wireframe
                />
            </Sphere>

            {/* Ambient particles or satellites could go here */}
        </group>
    );
}
