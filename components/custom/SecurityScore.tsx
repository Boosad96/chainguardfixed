import {
  Shield, AlertTriangle, CheckCircle2, AlertOctagon,
  TrendingUp, TrendingDown, Minus, Lock, FileWarning,
  Loader2, Sparkles, RefreshCw
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatAddress } from '@/services/antigravity';
import { cn } from '@/lib/utils';
import type { WalletHealthScore, HealthScoreFactor } from '@/types';

interface SecurityScoreProps {
  data: WalletHealthScore | null;
  isLoading: boolean;
}

function ScoreRing({ score, size = 200 }: { score: number; size?: number }) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return '#10b981'; // emerald-500
    if (score >= 50) return '#f59e0b'; // amber-500
    return '#f43f5e'; // rose-500
  };

  const getLabel = () => {
    if (score >= 80) return 'Safe';
    if (score >= 50) return 'Warning';
    return 'High Risk';
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Background circle */}
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--secondary))"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold" style={{ color: getColor() }}>
          {score}
        </span>
        <span className="text-sm text-muted-foreground mt-1">of 100</span>
        <Badge
          className="mt-2"
          style={{
            backgroundColor: `${getColor()}20`,
            color: getColor(),
            borderColor: `${getColor()}40`
          }}
        >
          {getLabel()}
        </Badge>
      </div>
    </div>
  );
}

function FactorCard({ factor }: { factor: HealthScoreFactor }) {
  const getTrendIcon = () => {
    if (factor.score >= 80) return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    if (factor.score >= 50) return <Minus className="w-4 h-4 text-amber-400" />;
    return <TrendingDown className="w-4 h-4 text-rose-400" />;
  };

  const getScoreColor = () => {
    if (factor.score >= 80) return 'text-emerald-400';
    if (factor.score >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="p-4 rounded-xl bg-secondary">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getTrendIcon()}
          <span className="font-medium">{factor.name}</span>
        </div>
        <span className={cn("font-bold", getScoreColor())}>
          {factor.score}
        </span>
      </div>
      <Progress
        value={factor.score}
        className="h-2 mb-3"
      />
      <p className="text-sm text-muted-foreground">{factor.description}</p>
      <div className="mt-2 text-xs text-muted-foreground">
        Weight: {Math.round(factor.weight * 100)}%
      </div>
    </div>
  );
}

function RecommendationCard({ recommendation, index }: { recommendation: string; index: number }) {
  const icons = [Lock, Shield, AlertTriangle, FileWarning, CheckCircle2];
  const Icon = icons[index % icons.length];

  const isPositive = recommendation.toLowerCase().includes('good') ||
    recommendation.toLowerCase().includes('safe') ||
    recommendation.toLowerCase().includes('looks');

  return (
    <div className={cn(
      "flex items-start gap-3 p-4 rounded-xl border",
      isPositive
        ? "bg-emerald-500/5 border-emerald-500/20"
        : "bg-amber-500/5 border-amber-500/20"
    )}>
      <div className={cn(
        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
        isPositive ? "bg-emerald-500/10" : "bg-amber-500/10"
      )}>
        <Icon className={cn(
          "w-4 h-4",
          isPositive ? "text-emerald-400" : "text-amber-400"
        )} />
      </div>
      <p className={cn(
        "text-sm",
        isPositive ? "text-emerald-400" : "text-amber-400"
      )}>
        {recommendation}
      </p>
    </div>
  );
}

export function SecurityScore({ data, isLoading }: SecurityScoreProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Calculating security score...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Shield className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center max-w-md">
            Enter a wallet address to calculate a comprehensive security score based on approvals,
            contract interactions, and transaction patterns.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Score Overview */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Score Ring */}
            <div className="flex-shrink-0">
              <ScoreRing score={data.overallScore} />
            </div>

            {/* Score Details */}
            <div className="flex-1 text-center lg:text-left">
              <h3 className="text-2xl font-bold mb-2">
                Wallet Security Score
              </h3>
              <p className="text-muted-foreground mb-4">
                {data.summary}
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Badge variant="outline" className="text-sm">
                  <span className="text-muted-foreground mr-2">Address:</span>
                  <span className="font-mono">{formatAddress(data.address, 8)}</span>
                </Badge>
                <Button variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Recalculate
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Factors */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Score Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.factors.map((factor, idx) => (
            <FactorCard key={idx} factor={factor} />
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Recommendations
        </h3>
        <div className="space-y-3">
          {data.recommendations.map((rec, idx) => (
            <RecommendationCard key={idx} recommendation={rec} index={idx} />
          ))}
        </div>
      </div>

      {/* Risk Level Indicator */}
      <Card className={cn(
        "border",
        data.riskLevel === 'high'
          ? "bg-rose-500/5 border-rose-500/20"
          : data.riskLevel === 'medium'
            ? "bg-amber-500/5 border-amber-500/20"
            : "bg-emerald-500/5 border-emerald-500/20"
      )}>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center",
              data.riskLevel === 'high'
                ? "bg-rose-500/10"
                : data.riskLevel === 'medium'
                  ? "bg-amber-500/10"
                  : "bg-emerald-500/10"
            )}>
              {data.riskLevel === 'high' ? (
                <AlertOctagon className="w-6 h-6 text-rose-400" />
              ) : data.riskLevel === 'medium' ? (
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              )}
            </div>
            <div>
              <div className="font-semibold mb-1">
                {data.riskLevel === 'high'
                  ? 'High Risk Detected'
                  : data.riskLevel === 'medium'
                    ? 'Moderate Risk Level'
                    : 'Low Risk Profile'}
              </div>
              <p className="text-sm text-muted-foreground">
                {data.riskLevel === 'high'
                  ? 'Immediate action recommended to secure your assets'
                  : data.riskLevel === 'medium'
                    ? 'Review recommendations to improve your security score'
                    : 'Your wallet security posture is strong'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>



      {/* Disclaimer */}
      <div className="text-xs text-muted-foreground text-center">
        Security scores are calculated based on on-chain data and heuristic analysis.
        This is not financial advice. Always conduct your own research.
      </div>
    </div>
  );
}
