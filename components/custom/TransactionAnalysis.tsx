import {
  Activity, CheckCircle2,
  XCircle, AlertTriangle, AlertOctagon, FileText,
  ExternalLink, Shield, Loader2, Sparkles, Fuel
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAddress, formatTimestamp } from '@/services/antigravity';
import { cn } from '@/lib/utils';
import type { TransactionAnalysis as TransactionAnalysisType, RiskLevel } from '@/types';

interface TransactionAnalysisProps {
  data: TransactionAnalysisType | null;
  isLoading: boolean;
}

function RiskLabelBadge({ label }: { label: { label: string; severity: RiskLevel; description: string } }) {
  const severityStyles = {
    low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse-green',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse-yellow',
    high: 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse-red',
    critical: 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse-red',
  };

  const icons = {
    low: Shield,
    medium: AlertTriangle,
    high: AlertOctagon,
    critical: XCircle,
  };

  const Icon = icons[label.severity];

  return (
    <div className={cn(
      "p-4 rounded-xl border",
      severityStyles[label.severity]
    )}>
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <div className="font-medium mb-1">{label.label}</div>
          <div className="text-sm opacity-80">{label.description}</div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'success') {
    return (
      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 animate-pulse-green">
        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
        Success
      </Badge>
    );
  }
  if (status === 'failed') {
    return (
      <Badge variant="destructive">
        <XCircle className="w-3.5 h-3.5 mr-1" />
        Failed
      </Badge>
    );
  }
  return (
    <Badge variant="outline">
      <Activity className="w-3.5 h-3.5 mr-1 animate-pulse" />
      Pending
    </Badge>
  );
}

export function TransactionAnalysis({ data, isLoading }: TransactionAnalysisProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Analyzing transaction...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Activity className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center max-w-md">
            Enter a transaction hash to get an AI-powered explanation of what happened and identify potential risks.
          </p>
        </CardContent>
      </Card>
    );
  }

  const hasHighRisk = data.riskLabels.some(r => r.severity === 'high' || r.severity === 'critical');

  return (
    <div className="space-y-6">
      {/* Transaction Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Transaction Details
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {formatTimestamp(data.timestamp)}
              </p>
            </div>
            <StatusBadge status={data.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Hash */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
            <span className="text-sm text-muted-foreground">Transaction Hash</span>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono">{formatAddress(data.hash, 12)}</code>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* From/To */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-secondary">
              <span className="text-sm text-muted-foreground block mb-1">From</span>
              <code className="text-sm font-mono">{formatAddress(data.from, 10)}</code>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <span className="text-sm text-muted-foreground block mb-1">To</span>
              <code className="text-sm font-mono">{formatAddress(data.to, 10)}</code>
            </div>
          </div>

          {/* Value & Gas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-sm">Ξ</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground block">Value</span>
                <span className="font-medium">{data.value} ETH</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Fuel className="w-4 h-4 text-primary" />
              </div>
              <div>
                <span className="text-sm text-muted-foreground block">Gas Used</span>
                <span className="font-medium font-mono">{parseInt(data.gasUsed).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Explanation */}
      <Card className={cn(
        "border",
        hasHighRisk ? "border-rose-500/30 bg-rose-500/5" : "border-primary/30 bg-primary/5"
      )}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Explanation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-invert max-w-none">
            <p className="text-base leading-relaxed">{data.aiExplanation}</p>
          </div>

          {/* Classification */}
          <div className="mt-6 pt-6 border-t border-border/50">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">Transaction Type:</div>
              <Badge variant="secondary" className="text-sm">
                {data.classification.type}
              </Badge>
              <div className="text-sm text-muted-foreground">
                Confidence: {Math.round(data.classification.confidence * 100)}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Labels */}
      {data.riskLabels.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Risk Indicators
          </h3>
          <div className="space-y-3">
            {data.riskLabels.map((label, idx) => (
              <RiskLabelBadge key={idx} label={label} />
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => window.open(`https://etherscan.io/tx/${data.hash}`, '_blank')}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View on Etherscan
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => window.open(`https://dashboard.tenderly.co/tx/mainnet/${data.hash}`, '_blank')}
        >
          <FileText className="w-4 h-4 mr-2" />
          Simulate on Tenderly
        </Button>
      </div>

      {/* Disclaimer */}
      <div className="text-xs text-muted-foreground text-center">
        This analysis is for informational purposes only. Always verify transactions independently before taking action.
      </div>
    </div>
  );
}
