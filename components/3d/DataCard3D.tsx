import { Html } from '@react-three/drei';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface DataCard3DProps {
    title: string;
    value: string | number;
    label?: string;
    position: [number, number, number];
    risk?: 'high' | 'medium' | 'low' | 'safe';
    delay?: number;
}

export function DataCard3D({ title, value, label, position, risk = 'safe', delay = 0 }: DataCard3DProps) {
    const getRiskColor = (r: string) => {
        switch (r) {
            case 'high': return 'text-red-500 border-red-500/50';
            case 'medium': return 'text-yellow-500 border-yellow-500/50';
            case 'low': return 'text-emerald-500 border-emerald-500/50';
            default: return 'text-blue-500 border-blue-500/50';
        }
    };

    return (
        <Html position={position} transform occlude distanceFactor={1.5} style={{ opacity: 0, animation: `fadeIn 0.5s ease-out ${delay}s forwards` }}>
            <div className="w-64 select-none pointer-events-none">
                <Card className={cn("bg-black/80 backdrop-blur-md border border-white/10 shadow-xl", getRiskColor(risk))}>
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground flex justify-between items-center">
                            {title}
                            {risk === 'high' && <Badge variant="destructive" className="h-5 text-[10px]">RISK</Badge>}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-bold font-mono tracking-tight text-white">{value}</div>
                        {label && <div className="text-xs text-zinc-400 mt-1">{label}</div>}
                    </CardContent>
                </Card>
            </div>
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </Html>
    );
}
