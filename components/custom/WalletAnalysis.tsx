import { useState } from 'react';
import {
  Shield, AlertTriangle, AlertOctagon, CheckCircle2,
  Infinity, ExternalLink, ChevronDown, ChevronUp,
  Clock, Activity, Wallet, Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatAddress, formatRelativeTime } from '@/services/antigravity';
import { cn } from '@/lib/utils';
import type { WalletSecurityData, TokenApproval, RiskLevel } from '@/types';

interface WalletAnalysisProps {
  data: WalletSecurityData | null;
  isLoading: boolean;
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const configs = {
    low: { icon: CheckCircle2, className: 'risk-badge-low animate-pulse-green', label: 'Safety Check' },
    medium: { icon: AlertTriangle, className: 'risk-badge-medium animate-pulse-yellow', label: 'Medium Risk' },
    high: { icon: AlertOctagon, className: 'risk-badge-high animate-pulse-red', label: 'High Risk' },
    critical: { icon: AlertOctagon, className: 'risk-badge-critical animate-pulse-red', label: 'Critical' },
  };

  const config = configs[level];
  const Icon = config.icon;

  return (
    <span className={config.className}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}

function ApprovalCard({ approval }: { approval: TokenApproval }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={cn(
        "rounded-xl border transition-all duration-200 overflow-hidden",
        approval.spenderRisk === 'high' || approval.spenderRisk === 'critical'
          ? "bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40"
          : approval.spenderRisk === 'medium'
            ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40"
            : "bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40"
      )}
    >
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
              approval.spenderRisk === 'high' || approval.spenderRisk === 'critical'
                ? "bg-rose-500/10"
                : approval.spenderRisk === 'medium'
                  ? "bg-amber-500/10"
                  : "bg-emerald-500/10"
            )}>
              {approval.isUnlimited ? (
                <Infinity className={cn(
                  "w-5 h-5",
                  approval.spenderRisk === 'high' || approval.spenderRisk === 'critical'
                    ? "text-rose-400"
                    : approval.spenderRisk === 'medium'
                      ? "text-amber-400"
                      : "text-emerald-400"
                )} />
              ) : (
                <Shield className={cn(
                  "w-5 h-5",
                  approval.spenderRisk === 'high' || approval.spenderRisk === 'critical'
                    ? "text-rose-400"
                    : approval.spenderRisk === 'medium'
                      ? "text-amber-400"
                      : "text-emerald-400"
                )} />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{approval.tokenSymbol}</span>
                <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal text-muted-foreground">
                  {approval.tokenName}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                <span>Spender: {approval.contractName || formatAddress(approval.contractAddress)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <RiskBadge level={approval.spenderRisk} />
            {approval.revokeRecommended && (
              <Badge variant="destructive" className="text-xs hidden sm:inline-flex">
                Revoke Recommended
              </Badge>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8">
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border/50 pt-4 bg-background/50">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div>
              <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Allowance</div>
              <div className="font-mono text-sm font-medium">
                {approval.isUnlimited ? (
                  <span className="text-rose-400 flex items-center gap-1">
                    <Infinity className="w-3 h-3" /> Unlimited
                  </span>
                ) : (
                  parseFloat(approval.allowance).toLocaleString()
                )}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Contract Name</div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-sm truncate cursor-help border-b border-dotted border-muted-foreground/50 inline-block max-w-full">
                      {approval.contractName || 'Unknown Contract'}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Address: {approval.contractAddress}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Approved Date</div>
              <div className="text-sm flex items-center gap-1 text-muted-foreground">
                <Clock className="w-3 h-3" />
                {formatRelativeTime(approval.firstApprovedAt)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Last Activity</div>
              <div className="text-sm flex items-center gap-1 text-muted-foreground">
                <Activity className="w-3 h-3" />
                {approval.lastUsedAt ? formatRelativeTime(approval.lastUsedAt) : 'Never'}
              </div>
            </div>
          </div>

          <div className="mb-4 bg-secondary/30 rounded-lg p-3">
            <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-3 h-3" />
              Risk Factors
            </div>
            <div className="flex flex-wrap gap-2">
              {approval.spenderRiskReasons.map((reason, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2.5 py-1 rounded-md bg-background border text-muted-foreground font-medium"
                >
                  {reason}
                </span>
              ))}
              {approval.spenderRiskReasons.length === 0 && (
                <span className="text-xs text-muted-foreground italic">No specific risk factors detected.</span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 bg-background hover:bg-secondary"
              onClick={(e) => {
                e.stopPropagation();
                window.open(`https://etherscan.io/address/${approval.contractAddress}`, '_blank');
              }}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View on Explorer
            </Button>
            {/* Revoke button simulated */}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  variant = 'default'
}: {
  icon: any;
  label: string;
  value: string | number;
  subtext?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const variants = {
    default: 'bg-card border-border',
    success: 'bg-emerald-500/5 border-emerald-500/20',
    warning: 'bg-amber-500/5 border-amber-500/20',
    danger: 'bg-rose-500/5 border-rose-500/20',
  };

  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    danger: 'text-rose-400',
  };

  return (
    <Card className={cn("border", variants[variant])}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
          </div>
          <div className={cn("p-2 rounded-lg bg-secondary", iconColors[variant])}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function WalletAnalysis({ data, isLoading }: WalletAnalysisProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Analyzing wallet approvals...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Wallet className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center max-w-md">
            Enter a wallet address above to analyze token approvals and detect potential risks.
          </p>
        </CardContent>
      </Card>
    );
  }

  const highRiskPercentage = data.totalApprovals > 0
    ? (data.highRiskApprovals / data.totalApprovals) * 100
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Shield}
          label="Total Approvals"
          value={data.totalApprovals}
          subtext="Active token approvals"
        />
        <StatCard
          icon={Infinity}
          label="Unlimited"
          value={data.unlimitedApprovals}
          subtext="Unlimited allowances"
          variant={data.unlimitedApprovals > 0 ? 'warning' : 'success'}
        />
        <StatCard
          icon={AlertOctagon}
          label="High Risk"
          value={data.highRiskApprovals}
          subtext="Flagged contracts"
          variant={data.highRiskApprovals > 0 ? 'danger' : 'success'}
        />
        <StatCard
          icon={Activity}
          label="Risk Score"
          value={`${Math.round(100 - highRiskPercentage)}%`}
          subtext="Based on approval risks"
          variant={highRiskPercentage > 50 ? 'danger' : highRiskPercentage > 20 ? 'warning' : 'success'}
        />
      </div>

      {/* Risk Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Risk Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">High Risk</span>
                <span className="text-rose-400 font-medium">{data.highRiskApprovals}</span>
              </div>
              <Progress
                value={(data.highRiskApprovals / data.totalApprovals) * 100}
                className="h-2 bg-secondary"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Medium Risk</span>
                <span className="text-amber-400 font-medium">{data.mediumRiskApprovals}</span>
              </div>
              <Progress
                value={(data.mediumRiskApprovals / data.totalApprovals) * 100}
                className="h-2 bg-secondary"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Low Risk</span>
                <span className="text-emerald-400 font-medium">{data.lowRiskApprovals}</span>
              </div>
              <Progress
                value={(data.lowRiskApprovals / data.totalApprovals) * 100}
                className="h-2 bg-secondary"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Approval List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Token Approvals</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <select className="text-sm bg-secondary rounded-lg px-3 py-1.5 border-0">
              <option>Risk Level</option>
              <option>Date</option>
              <option>Value</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {data.approvals.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-4" />
                <p className="text-muted-foreground">No token approvals found</p>
              </CardContent>
            </Card>
          ) : (
            data.approvals.map((approval) => (
              <ApprovalCard key={approval.id} approval={approval} />
            ))
          )}
        </div>
      </div>

      {/* Flagged Contracts */}
      {data.flaggedContracts.length > 0 && (
        <Card className="border-rose-500/20 bg-rose-500/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-rose-400">
              <AlertOctagon className="w-5 h-5" />
              Flagged Contracts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              The following contracts have been flagged for suspicious activity. Consider revoking approvals immediately.
            </p>
            <div className="flex flex-wrap gap-2">
              {data.flaggedContracts.map((contract, idx) => (
                <a
                  key={idx}
                  href={`https://etherscan.io/address/${contract}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 text-sm hover:bg-rose-500/20 transition-colors"
                >
                  {formatAddress(contract)}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
