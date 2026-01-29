// ChainGuard - Crypto Security Scanner Types
// All data structures based on Antigravity API specifications

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type InputType = 'wallet' | 'transaction' | 'contract' | 'unknown';
export type TabType = 'wallet' | 'transaction' | 'contract' | 'score';

// Base API Response
export interface AntigravityResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  timestamp: number;
}

// Wallet Analysis Types
export interface TokenApproval {
  id: string;
  contractAddress: string;
  contractName: string;
  tokenSymbol: string;
  tokenName: string;
  tokenAddress: string;
  allowance: string;
  isUnlimited: boolean;
  spenderRisk: RiskLevel;
  spenderRiskReasons: string[];
  revokeRecommended: boolean;
  firstApprovedAt: number;
  lastUsedAt: number | null;
  transactionCount: number;
}

export interface WalletSecurityData {
  address: string;
  chainId: number;
  chainName: string;
  approvals: TokenApproval[];
  totalApprovals: number;
  unlimitedApprovals: number;
  highRiskApprovals: number;
  mediumRiskApprovals: number;
  lowRiskApprovals: number;
  flaggedContracts: string[];
  lastUpdated: number;
}

// Wallet Health Score Types
export interface HealthScoreFactor {
  name: string;
  weight: number;
  score: number;
  description: string;
}

export interface WalletHealthScore {
  address: string;
  overallScore: number;
  riskLevel: RiskLevel;
  factors: HealthScoreFactor[];
  recommendations: string[];
  summary: string;
}

// Transaction Analysis Types
export interface TransactionRiskLabel {
  label: string;
  severity: RiskLevel;
  description: string;
}

export interface TransactionClassification {
  type: string;
  confidence: number;
  description: string;
}

export interface TransactionAnalysis {
  hash: string;
  chainId: number;
  from: string;
  to: string;
  value: string;
  classification: TransactionClassification;
  riskLabels: TransactionRiskLabel[];
  aiExplanation: string;
  gasUsed: string;
  timestamp: number;
  status: 'success' | 'failed' | 'pending';
}

// Contract Analysis Types
export interface ContractFunction {
  name: string;
  signature: string;
  isOwnerOnly: boolean;
  isSuspicious: boolean;
  riskNotes: string[];
}

export interface ContractVulnerability {
  type: string;
  severity: RiskLevel;
  description: string;
  evidence: string[];
}

export interface ContractAnalysis {
  address: string;
  chainId: number;
  isVerified: boolean;
  contractName: string;
  compilerVersion: string;
  isProxy: boolean;
  implementationAddress: string | null;
  hasBackdoor: boolean;
  hasMintFunction: boolean;
  hasSelfDestruct: boolean;
  canPause: boolean;
  canBlacklist: boolean;
  honeypotIndicators: string[];
  ownerAddress: string | null;
  ownerPrivileges: string[];
  suspiciousFunctions: ContractFunction[];
  vulnerabilities: ContractVulnerability[];
  overallRisk: RiskLevel;
  riskSummary: string;
}

// Pricing Types
export interface PricingTier {
  id: string;
  name: string;
  price: number;
  priceUnit: string;
  description: string;
  features: PricingFeature[];
  isPopular: boolean;
  cta: string;
}

export interface PricingFeature {
  name: string;
  included: boolean;
  isPremium: boolean;
}

// User Session Types
export interface ScanSession {
  id: string;
  type: InputType;
  input: string;
  timestamp: number;
  result: WalletSecurityData | TransactionAnalysis | ContractAnalysis | WalletHealthScore;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  defaultChain: number;
  notificationsEnabled: boolean;
}

// API Request Types
export interface WalletAnalysisRequest {
  address: string;
  chainId?: number;
}

export interface TransactionAnalysisRequest {
  hash: string;
  chainId?: number;
}

export interface ContractAnalysisRequest {
  address: string;
  chainId?: number;
}

// Utility Types
export interface ChainInfo {
  id: number;
  name: string;
  nativeCurrency: string;
  rpcUrl: string;
  explorerUrl: string;
  isSupported: boolean;
}

export interface RiskIndicator {
  icon: string;
  label: string;
  color: string;
}

// Mock Data Configuration
export interface MockConfig {
  enabled: boolean;
  delay: number;
  errorRate: number;
}
