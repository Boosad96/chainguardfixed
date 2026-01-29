import { useState } from 'react';
import {
  FileCode, Shield, AlertTriangle, AlertOctagon, CheckCircle2,
  ExternalLink, Lock, Unlock, Pause, UserX, Flame,
  ChevronDown, ChevronUp, Code2, Bug, Eye, Loader2,
  Copy, Check
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAddress } from '@/services/antigravity';
import { cn } from '@/lib/utils';
import type { ContractAnalysis as ContractAnalysisType, RiskLevel, ContractVulnerability } from '@/types';

interface ContractAnalysisProps {
  data: ContractAnalysisType | null;
  isLoading: boolean;
}

function RiskMeter({ level }: { level: RiskLevel }) {
  const configs = {
    low: {
      color: 'text-emerald-400',
      bg: 'bg-emerald-400',
      label: 'Low Risk',
      description: 'No major security issues detected'
    },
    medium: {
      color: 'text-amber-400',
      bg: 'bg-amber-400',
      label: 'Medium Risk',
      description: 'Some security considerations present'
    },
    high: {
      color: 'text-rose-400',
      bg: 'bg-rose-400',
      label: 'High Risk',
      description: 'Significant security concerns identified'
    },
    critical: {
      color: 'text-red-500',
      bg: 'bg-red-500',
      label: 'Critical Risk',
      description: 'Severe vulnerabilities detected'
    },
  };

  const config = configs[level];
  const percentage = level === 'critical' ? 100 : level === 'high' ? 75 : level === 'medium' ? 50 : 25;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Risk Level</span>
        <span className={cn("font-semibold", config.color)}>{config.label}</span>
      </div>
      <div className="relative h-3 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn("absolute inset-y-0 left-0 rounded-full transition-all duration-500", config.bg)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-sm text-muted-foreground">{config.description}</p>
    </div>
  );
}

function VulnerabilityCard({ vulnerability }: { vulnerability: ContractVulnerability }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const severityIcons = {
    low: Shield,
    medium: AlertTriangle,
    high: AlertOctagon,
    critical: Flame,
  };

  const severityColors = {
    low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    high: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    critical: 'text-red-500 bg-red-500/10 border-red-500/20',
  };

  const Icon = severityIcons[vulnerability.severity];

  return (
    <div className={cn(
      "rounded-xl border overflow-hidden transition-all duration-200",
      severityColors[vulnerability.severity]
    )}>
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <div className="font-medium mb-1">{vulnerability.type}</div>
              <div className="text-sm opacity-80 line-clamp-2">{vulnerability.description}</div>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-current/20 pt-4">
          <div className="text-sm font-medium mb-2">Evidence:</div>
          <ul className="space-y-2">
            {vulnerability.evidence.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm opacity-90">
                <Bug className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function FeatureBadge({
  icon: Icon,
  label,
  present,
  warning = false
}: {
  icon: any;
  label: string;
  present: boolean;
  warning?: boolean;
}) {
  return (
    <div className={cn(
      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm",
      present
        ? warning
          ? "bg-amber-500/10 text-amber-400 animate-pulse-yellow"
          : "bg-emerald-500/10 text-emerald-400 animate-pulse-green"
        : "bg-secondary text-muted-foreground"
    )}>
      <Icon className="w-4 h-4" />
      <span>{label}</span>
      {present ? (
        warning ? <AlertTriangle className="w-3.5 h-3.5 ml-1" /> : <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
      ) : (
        <span className="text-xs opacity-60">No</span>
      )}
    </div>
  );
}

export function ContractAnalysis({ data, isLoading }: ContractAnalysisProps) {
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Analyzing contract bytecode...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <FileCode className="w-12 h-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center max-w-md">
            Enter a contract address to scan for malicious code, backdoors, and security vulnerabilities.
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(data.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Contract Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileCode className="w-5 h-5 text-primary" />
                {data.contractName}
              </CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <code className="text-sm font-mono text-muted-foreground">
                  {formatAddress(data.address, 12)}
                </code>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopy}>
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {data.isVerified ? (
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline" className="text-amber-400 border-amber-400/30">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                  Unverified
                </Badge>
              )}
              {data.isProxy && (
                <Badge variant="outline" className="text-blue-400 border-blue-400/30">
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  Proxy
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <RiskMeter level={data.overallRisk} />

          {data.riskSummary && (
            <div className={cn(
              "mt-6 p-4 rounded-lg border",
              data.overallRisk === 'high' || data.overallRisk === 'critical'
                ? "bg-rose-500/5 border-rose-500/20 text-rose-400"
                : data.overallRisk === 'medium'
                  ? "bg-amber-500/5 border-amber-500/20 text-amber-400"
                  : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
            )}>
              <p className="text-sm">{data.riskSummary}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contract Features */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            Contract Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <FeatureBadge
              icon={Lock}
              label="Backdoor"
              present={data.hasBackdoor}
              warning={data.hasBackdoor}
            />
            <FeatureBadge
              icon={Unlock}
              label="Mint Function"
              present={data.hasMintFunction}
              warning={data.hasMintFunction}
            />
            <FeatureBadge
              icon={Flame}
              label="Self Destruct"
              present={data.hasSelfDestruct}
              warning={data.hasSelfDestruct}
            />
            <FeatureBadge
              icon={Pause}
              label="Pausable"
              present={data.canPause}
              warning={data.canPause}
            />
            <FeatureBadge
              icon={UserX}
              label="Blacklist"
              present={data.canBlacklist}
              warning={data.canBlacklist}
            />
            <FeatureBadge
              icon={Eye}
              label="Proxy"
              present={data.isProxy}
              warning={data.isProxy}
            />
          </div>

          {/* Owner Info */}
          {data.ownerAddress && (
            <div className="mt-6 pt-6 border-t border-border/50">
              <div className="text-sm text-muted-foreground mb-2">Contract Owner</div>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono">{formatAddress(data.ownerAddress, 10)}</code>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
              {data.ownerPrivileges.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {data.ownerPrivileges.map((priv, idx) => (
                    <span key={idx} className="text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-400">
                      {priv}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Implementation Address */}
          {data.implementationAddress && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="text-sm text-muted-foreground mb-2">Implementation Address</div>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono">{formatAddress(data.implementationAddress, 10)}</code>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Honeypot Indicators */}
      {data.honeypotIndicators.length > 0 && (
        <Card className="border-rose-500/30 bg-rose-500/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-rose-400">
              <AlertOctagon className="w-5 h-5" />
              Honeypot Indicators
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              This contract exhibits patterns commonly associated with honeypot scams. Exercise extreme caution.
            </p>
            <ul className="space-y-2">
              {data.honeypotIndicators.map((indicator, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-rose-400">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {indicator}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Vulnerabilities */}
      {data.vulnerabilities.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bug className="w-5 h-5 text-amber-400" />
            Detected Vulnerabilities
            <Badge variant="secondary" className="ml-2">
              {data.vulnerabilities.length}
            </Badge>
          </h3>
          <div className="space-y-3">
            {data.vulnerabilities.map((vuln, idx) => (
              <VulnerabilityCard key={idx} vulnerability={vuln} />
            ))}
          </div>
        </div>
      )}

      {/* Suspicious Functions */}
      {data.suspiciousFunctions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Code2 className="w-5 h-5 text-primary" />
              Suspicious Functions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.suspiciousFunctions.map((func, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary"
                >
                  <div>
                    <code className="text-sm font-mono">{func.signature}</code>
                    {func.isOwnerOnly && (
                      <Badge variant="outline" className="ml-2 text-xs">
                        Owner Only
                      </Badge>
                    )}
                  </div>
                  {func.isSuspicious && (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => window.open(`https://etherscan.io/address/${data.address}`, '_blank')}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View on Etherscan
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => window.open(`https://app.dedaub.com/contracts/ethereum/${data.address}`, '_blank')}
        >
          <Eye className="w-4 h-4 mr-2" />
          Decompile
        </Button>
      </div>

      {/* Disclaimer */}
      <div className="text-xs text-muted-foreground text-center">
        Contract analysis is based on bytecode examination and may not detect all vulnerabilities.
        This is not a substitute for a professional audit.
      </div>
    </div>
  );
}
