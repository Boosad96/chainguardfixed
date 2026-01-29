import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Stars } from '@react-three/drei';
import { SecurityGlobe } from './SecurityGlobe';
import { DataCard3D } from './DataCard3D';
import type { WalletSecurityData, WalletHealthScore } from '@/types';

interface Dashboard3DProps {
    walletData?: WalletSecurityData | null;
    healthScore?: WalletHealthScore | null;
}

function Scene({ walletData, healthScore }: Dashboard3DProps) {
    const riskStatus = useMemo<'safe' | 'warning' | 'risk' | 'unknown'>(() => {
        if (!healthScore) return 'unknown';
        if (healthScore.overallScore >= 80) return 'safe';
        if (healthScore.overallScore >= 50) return 'warning';
        return 'risk';
    }, [healthScore]);

    // Map internal risk concept to DataCard's visual risk prop
    const cardRisk = (r: 'safe' | 'warning' | 'risk' | 'unknown'): 'safe' | 'medium' | 'high' | 'low' => {
        switch (r) {
            case 'risk': return 'high';
            case 'warning': return 'medium';
            case 'safe': return 'low';
            default: return 'safe';
        }
    };

    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 0, 8]} />
            <OrbitControls
                enablePan={false}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI / 1.5}
                minDistance={5}
                maxDistance={12}
                autoRotate
                autoRotateSpeed={0.5}
            />

            <Environment preset="city" />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            <SecurityGlobe status={riskStatus} />

            <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={10} blur={2.5} far={4} color="#000000" />

            {/* Floating Data Cards */}
            {healthScore && (
                <>
                    <DataCard3D
                        title="Health Score"
                        value={healthScore.overallScore}
                        label="OUT OF 100"
                        position={[-3.5, 1.5, 0]}
                        risk={cardRisk(riskStatus)}
                        delay={0.2}
                    />
                    <DataCard3D
                        title="Risk Level"
                        value={healthScore.riskLevel.toUpperCase()}
                        label="SECURITY RATING"
                        position={[3.5, 1.5, 0]}
                        risk={cardRisk(riskStatus)}
                        delay={0.4}
                    />
                </>
            )}

            {walletData && (
                <>
                    <DataCard3D
                        title="Approvals"
                        value={walletData.totalApprovals}
                        label="TOTAL CONTRACTS"
                        position={[-3.5, -1.5, 0]}
                        risk="safe"
                        delay={0.6}
                    />
                    <DataCard3D
                        title="Critical Risks"
                        value={walletData.highRiskApprovals}
                        label="REQUIRES ATTENTION"
                        position={[3.5, -1.5, 0]}
                        risk={walletData.highRiskApprovals > 0 ? 'high' : 'safe'}
                        delay={0.8}
                    />
                </>
            )}
        </>
    );
}

export function Dashboard3D(props: Dashboard3DProps) {
    return (
        <div className="w-full h-[600px] w-full bg-gradient-to-b from-gray-900 via-[#0a0a0a] to-black rounded-lg overflow-hidden border border-white/10 shadow-2xl relative">
            <div className="absolute top-4 left-4 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-mono text-white/70">LIVE SIMULATION</span>
                </div>
            </div>

            <Suspense fallback={<div className="flex items-center justify-center h-full text-white">Loading 3D Environment...</div>}>
                <Canvas>
                    <Scene {...props} />
                </Canvas>
            </Suspense>
        </div>
    );
}
