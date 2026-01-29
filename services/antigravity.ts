// ChainGuard - Antigravity Simulation Engine
// This service handles all interactions with the Antigravity security system
// utilizing a sophisticated local simulation engine for demonstration purposes.

import type {
  AntigravityResponse,
  WalletSecurityData,
  WalletHealthScore,
  TransactionAnalysis,
  ContractAnalysis,
  TokenApproval,
  RiskLevel,
  HealthScoreFactor,
  ContractVulnerability,
  ContractFunction,
  TransactionRiskLabel,
  TransactionClassification,
} from '@/types';

// Simulation Configuration
const SIMULATION_DELAY = 1500; // slightly longer to feel like a "deep scan"

// Supported chains
export const SUPPORTED_CHAINS = [
  { id: 1, name: 'Ethereum', nativeCurrency: 'ETH' },
  { id: 56, name: 'BSC', nativeCurrency: 'BNB' },
  { id: 137, name: 'Polygon', nativeCurrency: 'MATIC' },
  { id: 42161, name: 'Arbitrum', nativeCurrency: 'ETH' },
  { id: 10, name: 'Optimism', nativeCurrency: 'ETH' },
  { id: 8453, name: 'Base', nativeCurrency: 'ETH' },
  { id: 43114, name: 'Avalanche', nativeCurrency: 'AVAX' },
];

// Helper to simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Deterministic random number generator based on seed string
function seededRandom(seed: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  }
}

// Generate mock token approvals with realistic data
function generateMockApprovals(address: string): TokenApproval[] {
  const rng = seededRandom(address + 'approvals');

  const knownProtocols = [
    { name: 'Uniswap V3 Router', address: '0xE592427A0AEce92De3Edee1F18E0157C05861564', risk: 'low' },
    { name: 'SushiSwap Router', address: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F', risk: 'low' },
    { name: 'OpenSea Seaport', address: '0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC', risk: 'low' },
    { name: 'Metamask Swap Router', address: '0x881D40237659C251811CEC9c364ef91dC08D300C', risk: 'low' },
    { name: 'Blur Exchange', address: '0x000000000000Ad05Ccc4F10045630fb830B95127', risk: 'low' },
    { name: 'Unknown DEX Router', address: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', risk: 'medium' },
    { name: 'Unverified Airdrop Claim', address: '0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45', risk: 'high' },
    { name: 'Phishing Contract', address: '0xdef1c0ded9bec7f1a1670819833240f027b25eff', risk: 'critical' },
  ];

  const popularTokens = [
    { symbol: 'USDC', name: 'USD Coin', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' },
    { symbol: 'USDT', name: 'Tether USD', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x6B175474E89094C44Da98b954EedeAC495271d0F' },
    { symbol: 'WETH', name: 'Wrapped Ether', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
    { symbol: 'UNI', name: 'Uniswap', address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984' },
    { symbol: 'APE', name: 'ApeCoin', address: '0x4d224452801ACEd8B2F0aebE155379bb5D594381' },
    { symbol: 'PEPE', name: 'Pepe', address: '0x6982508145454ce325ddbe47a25d4ec3d2311933' },
    { symbol: 'SHIB', name: 'Shiba Inu', address: '0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce' },
  ];

  const approvals: TokenApproval[] = [];
  const approvalCount = Math.floor(rng() * 6) + 2; // 2 to 7 approvals

  for (let i = 0; i < approvalCount; i++) {
    const token = popularTokens[Math.floor(rng() * popularTokens.length)];
    // Weighted risk selection: 60% low, 25% medium, 10% high, 5% critical
    const riskRoll = rng();
    const protocolIndex = riskRoll > 0.4
      ? Math.floor(rng() * 5) // Safer protocols
      : Math.floor(rng() * knownProtocols.length);

    const protocol = knownProtocols[protocolIndex];
    const isUnlimited = rng() > 0.4;

    // Determine risk level based on protocol + unlimited status
    let spenderRisk: RiskLevel = protocol.risk as RiskLevel;
    if (spenderRisk === 'low' && isUnlimited && ['USDC', 'USDT'].includes(token.symbol)) {
      spenderRisk = 'medium'; // Unlimited stablecoin approval is slightly risky
    }

    approvals.push({
      id: `approval-${i}`,
      contractAddress: protocol.address,
      contractName: protocol.name,
      tokenSymbol: token.symbol,
      tokenName: token.name,
      tokenAddress: token.address,
      allowance: isUnlimited ? 'Unlimited' : (rng() * 50000).toFixed(2),
      isUnlimited,
      spenderRisk,
      spenderRiskReasons: spenderRisk === 'critical'
        ? ['Known phishing contract', 'Reports of drained wallets']
        : spenderRisk === 'high'
          ? ['Unverified contract code', 'Recently created contract']
          : spenderRisk === 'medium'
            ? ['Unlimited allowance to EOA', 'Spender can transfer all funds']
            : ['Verified protocol', 'Standard approval'],
      revokeRecommended: ['high', 'critical'].includes(spenderRisk) || (spenderRisk === 'medium' && isUnlimited),
      firstApprovedAt: Date.now() - Math.floor(rng() * 180 * 24 * 60 * 60 * 1000),
      lastUsedAt: rng() > 0.3 ? Date.now() - Math.floor(rng() * 60 * 24 * 60 * 60 * 1000) : null,
      transactionCount: Math.floor(rng() * 200) + 5,
    });
  }

  // Remove duplicates by token+spender
  const uniqueApprovals = approvals.filter((approval, index, self) =>
    index === self.findIndex((t) => (
      t.tokenSymbol === approval.tokenSymbol && t.contractAddress === approval.contractAddress
    ))
  );

  return uniqueApprovals.sort((a, b) => {
    const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return riskOrder[a.spenderRisk] - riskOrder[b.spenderRisk];
  });
}

// Generate mock wallet health score
function generateMockHealthScore(address: string, approvals: TokenApproval[]): WalletHealthScore {
  const rng = seededRandom(address + 'health');
  const highRiskCount = approvals.filter(a => a.spenderRisk === 'high').length;
  const unlimitedCount = approvals.filter(a => a.isUnlimited).length;
  const revokeRecommendedCount = approvals.filter(a => a.revokeRecommended).length;

  let overallScore = 100;
  const factors: HealthScoreFactor[] = [];

  // Approval risk factor
  const approvalScore = Math.max(0, 100 - highRiskCount * 25 - unlimitedCount * 10);
  factors.push({
    name: 'Token Approvals',
    weight: 0.4,
    score: approvalScore,
    description: `${highRiskCount} high-risk approvals, ${unlimitedCount} unlimited allowances`,
  });
  overallScore -= (100 - approvalScore) * 0.4;

  // Contract interaction factor
  const contractScore = Math.max(0, 100 - highRiskCount * 30);
  factors.push({
    name: 'Contract Interactions',
    weight: 0.3,
    score: contractScore,
    description: `Interacted with ${highRiskCount} flagged contracts`,
  });
  overallScore -= (100 - contractScore) * 0.3;

  // Transaction pattern factor
  const patternScore = Math.floor(rng() * 30) + 70;
  factors.push({
    name: 'Transaction Patterns',
    weight: 0.2,
    score: patternScore,
    description: 'Normal transaction frequency and values',
  });
  overallScore -= (100 - patternScore) * 0.2;

  // Account age factor
  const ageScore = Math.floor(rng() * 20) + 80;
  factors.push({
    name: 'Account History',
    weight: 0.1,
    score: ageScore,
    description: 'Established wallet with transaction history',
  });
  overallScore -= (100 - ageScore) * 0.1;

  overallScore = Math.max(0, Math.min(100, Math.round(overallScore)));

  const riskLevel: RiskLevel = overallScore >= 80 ? 'low' : overallScore >= 50 ? 'medium' : 'high';

  const recommendations: string[] = [];
  if (revokeRecommendedCount > 0) {
    recommendations.push(`Revoke ${revokeRecommendedCount} risky token approvals`);
  }
  if (unlimitedCount > 0) {
    recommendations.push(`Review ${unlimitedCount} unlimited token allowances`);
  }
  if (highRiskCount > 0) {
    recommendations.push('Avoid further interactions with flagged contracts');
  }
  if (recommendations.length === 0) {
    recommendations.push('Your wallet security posture looks good');
    recommendations.push('Continue monitoring for new approvals');
  }

  return {
    address,
    overallScore,
    riskLevel,
    factors,
    recommendations,
    summary: overallScore >= 80
      ? 'Your wallet demonstrates strong security practices with minimal exposure to risky contracts.'
      : overallScore >= 50
        ? 'Your wallet has moderate security risks that should be addressed to improve safety.'
        : 'Your wallet has significant security risks requiring immediate attention.',
  };
}

// Generate mock transaction analysis
function generateMockTransactionAnalysis(hash: string): TransactionAnalysis {
  const rng = seededRandom(hash + 'tx');

  const riskTypes: TransactionRiskLabel[] = [
    { label: 'Unlimited Approval', severity: 'high', description: 'Granted unlimited token spending permission' },
    { label: 'Suspicious Contract', severity: 'high', description: 'Interacted with flagged contract address' },
    { label: 'Large Value Transfer', severity: 'medium', description: 'Transferred significant token value' },
    { label: 'First Interaction', severity: 'low', description: 'First time interacting with this contract' },
    { label: 'Proxy Contract', severity: 'medium', description: 'Called function through proxy contract' },
  ];

  const classifications: TransactionClassification[] = [
    { type: 'Token Approval', confidence: 0.95, description: 'Approved token spending for a smart contract' },
    { type: 'Swap', confidence: 0.88, description: 'Exchanged tokens through a DEX' },
    { type: 'Transfer', confidence: 0.92, description: 'Direct token or ETH transfer' },
    { type: 'Contract Interaction', confidence: 0.75, description: 'Called a function on a smart contract' },
    { type: 'Liquidity Add', confidence: 0.82, description: 'Added liquidity to a pool' },
  ];

  const classification = classifications[Math.floor(rng() * classifications.length)];
  const selectedRisks: TransactionRiskLabel[] = [];

  const riskCount = Math.floor(rng() * 3) + 1;
  for (let i = 0; i < riskCount; i++) {
    const risk = riskTypes[Math.floor(rng() * riskTypes.length)];
    if (!selectedRisks.find(r => r.label === risk.label)) {
      selectedRisks.push(risk);
    }
  }

  const hasHighRisk = selectedRisks.some(r => r.severity === 'high');
  const hasUnlimitedApproval = selectedRisks.some(r => r.label === 'Unlimited Approval');
  const hasSuspiciousContract = selectedRisks.some(r => r.label === 'Suspicious Contract');

  let aiExplanation = `This transaction ${classification.description.toLowerCase()}. `;

  if (hasUnlimitedApproval && hasSuspiciousContract) {
    aiExplanation += 'It granted unlimited token access to a contract previously associated with wallet drains. This is a high-risk pattern that could allow the contract to transfer all your tokens without further approval. Consider revoking this approval immediately if you did not intend to grant unlimited access.';
  } else if (hasUnlimitedApproval) {
    aiExplanation += 'It granted unlimited token spending permission to a smart contract. While common for DEX interactions, this allows the contract to access your entire token balance. Consider setting specific approval limits when possible.';
  } else if (hasSuspiciousContract) {
    aiExplanation += 'The transaction interacted with a contract flagged in our database. This contract has been linked to suspicious activity patterns. Exercise caution with any future interactions.';
  } else if (hasHighRisk) {
    aiExplanation += 'The transaction contains elements that warrant additional scrutiny. Review the risk indicators below for specific concerns.';
  } else {
    aiExplanation += 'No significant risk factors were detected in this transaction.';
  }

  return {
    hash,
    chainId: 1,
    from: `0x${Math.floor(rng() * 1000000000).toString(16).padEnd(40, '0')}`,
    to: `0x${Math.floor(rng() * 1000000000).toString(16).padEnd(40, '0')}`,
    value: (rng() * 10).toFixed(4),
    classification,
    riskLabels: selectedRisks,
    aiExplanation,
    gasUsed: Math.floor(rng() * 200000 + 21000).toString(),
    timestamp: Date.now() - Math.floor(rng() * 30 * 24 * 60 * 60 * 1000),
    status: rng() > 0.1 ? 'success' : 'failed',
  };
}

// Generate mock contract analysis
function generateMockContractAnalysis(address: string): ContractAnalysis {
  const rng = seededRandom(address + 'contract');
  const hasBackdoor = rng() > 0.8;
  const hasMintFunction = rng() > 0.5;
  const hasSelfDestruct = rng() > 0.9;
  const canPause = rng() > 0.6;
  const canBlacklist = rng() > 0.7;
  const isProxy = rng() > 0.7;
  const isVerified = rng() > 0.3;

  const suspiciousFunctions: ContractFunction[] = [];
  const vulnerabilities: ContractVulnerability[] = [];

  if (hasBackdoor) {
    suspiciousFunctions.push({
      name: 'transferOwnership',
      signature: 'transferOwnership(address)',
      isOwnerOnly: true,
      isSuspicious: true,
      riskNotes: ['Can change ownership to any address', 'Centralized control risk'],
    });
    vulnerabilities.push({
      type: 'Centralization Risk',
      severity: 'high',
      description: 'Contract owner has significant control over user funds',
      evidence: ['Owner can arbitrarily transfer tokens', 'No timelock on critical functions'],
    });
  }

  if (hasMintFunction) {
    suspiciousFunctions.push({
      name: 'mint',
      signature: 'mint(address,uint256)',
      isOwnerOnly: rng() > 0.5,
      isSuspicious: true,
      riskNotes: ['Can create unlimited tokens', 'Inflation risk'],
    });
    vulnerabilities.push({
      type: 'Mint Abuse',
      severity: 'high',
      description: 'Contract contains functions to mint new tokens',
      evidence: ['Unlimited minting capability detected', 'No supply cap implemented'],
    });
  }

  if (canPause) {
    suspiciousFunctions.push({
      name: 'pause',
      signature: 'pause()',
      isOwnerOnly: true,
      isSuspicious: false,
      riskNotes: ['Can halt all contract operations'],
    });
    vulnerabilities.push({
      type: 'Pausable Contract',
      severity: 'medium',
      description: 'Contract can be paused by owner, freezing all transfers',
      evidence: ['Pausable modifier detected on transfer functions'],
    });
  }

  if (canBlacklist) {
    suspiciousFunctions.push({
      name: 'blacklist',
      signature: 'blacklist(address)',
      isOwnerOnly: true,
      isSuspicious: true,
      riskNotes: ['Can block specific addresses from transacting'],
    });
    vulnerabilities.push({
      type: 'Blacklist Function',
      severity: 'medium',
      description: 'Owner can blacklist addresses, preventing them from trading',
      evidence: ['Blacklist mapping detected in contract storage'],
    });
  }

  if (isProxy) {
    vulnerabilities.push({
      type: 'Proxy Contract',
      severity: 'medium',
      description: 'Contract uses proxy pattern - implementation can be changed',
      evidence: ['Delegatecall pattern detected', 'Implementation address storage slot found'],
    });
  }

  if (hasSelfDestruct) {
    vulnerabilities.push({
      type: 'Self Destruct',
      severity: 'critical',
      description: 'Contract can be destroyed, potentially locking funds',
      evidence: ['SELFDESTRUCT opcode present in bytecode'],
    });
  }

  // Honeypot indicators
  const honeypotIndicators: string[] = [];
  if (rng() > 0.85) {
    honeypotIndicators.push('High sell tax detected');
    honeypotIndicators.push('Transfer restrictions for non-whitelisted addresses');
    vulnerabilities.push({
      type: 'Honeypot Indicators',
      severity: 'high',
      description: 'Contract shows patterns consistent with honeypot behavior',
      evidence: ['Asymmetric buy/sell taxes', 'Transfer restrictions'],
    });
  }

  const overallRisk: RiskLevel = vulnerabilities.some(v => v.severity === 'critical')
    ? 'critical'
    : vulnerabilities.some(v => v.severity === 'high')
      ? 'high'
      : vulnerabilities.length > 0
        ? 'medium'
        : 'low';

  let riskSummary = '';
  if (overallRisk === 'critical') {
    riskSummary = 'This contract contains critical vulnerabilities that could result in complete loss of funds. Avoid interaction.';
  } else if (overallRisk === 'high') {
    riskSummary = 'This contract has significant security concerns including centralized control and potential for abuse. Exercise extreme caution.';
  } else if (overallRisk === 'medium') {
    riskSummary = 'This contract has some security considerations including owner privileges and upgradeability. Review carefully before interacting.';
  } else {
    riskSummary = 'No major security issues detected. Standard smart contract risks apply.';
  }

  return {
    address,
    chainId: 1,
    isVerified,
    contractName: isVerified ? 'TokenContract' : 'Unverified Contract',
    compilerVersion: '0.8.19',
    isProxy,
    implementationAddress: isProxy ? `0x${Math.floor(rng() * 1000000000).toString(16).padEnd(40, '0')}` : null,
    hasBackdoor,
    hasMintFunction,
    hasSelfDestruct,
    canPause,
    canBlacklist,
    honeypotIndicators,
    ownerAddress: `0x${Math.floor(rng() * 1000000000).toString(16).padEnd(40, '0')}`,
    ownerPrivileges: suspiciousFunctions.filter(f => f.isOwnerOnly).map(f => f.name),
    suspiciousFunctions,
    vulnerabilities,
    overallRisk,
    riskSummary,
  };
}

// API Functions
export async function analyzeWallet(address: string, _chainId: number = 1): Promise<AntigravityResponse<WalletSecurityData>> {
  await delay(SIMULATION_DELAY);

  const approvals = generateMockApprovals(address);
  const chain = SUPPORTED_CHAINS.find(c => c.id === _chainId) || SUPPORTED_CHAINS[0];

  return {
    success: true,
    data: {
      address,
      chainId: _chainId,
      chainName: chain.name,
      approvals,
      totalApprovals: approvals.length,
      unlimitedApprovals: approvals.filter(a => a.isUnlimited).length,
      highRiskApprovals: approvals.filter(a => a.spenderRisk === 'high').length,
      mediumRiskApprovals: approvals.filter(a => a.spenderRisk === 'medium').length,
      lowRiskApprovals: approvals.filter(a => a.spenderRisk === 'low').length,
      flaggedContracts: approvals.filter(a => a.spenderRisk === 'high').map(a => a.contractAddress),
      lastUpdated: Date.now(),
    },
    timestamp: Date.now(),
  };
}

export async function getWalletHealthScore(address: string, _chainId: number = 1): Promise<AntigravityResponse<WalletHealthScore>> {
  await delay(SIMULATION_DELAY * 0.8); // Slightly faster

  const approvals = generateMockApprovals(address);
  const score = generateMockHealthScore(address, approvals);

  return {
    success: true,
    data: score,
    timestamp: Date.now(),
  };
}

export async function analyzeTransaction(hash: string, _chainId: number = 1): Promise<AntigravityResponse<TransactionAnalysis>> {
  await delay(SIMULATION_DELAY);

  return {
    success: true,
    data: generateMockTransactionAnalysis(hash),
    timestamp: Date.now(),
  };
}

export async function analyzeContract(address: string, _chainId: number = 1): Promise<AntigravityResponse<ContractAnalysis>> {
  await delay(SIMULATION_DELAY);

  return {
    success: true,
    data: generateMockContractAnalysis(address),
    timestamp: Date.now(),
  };
}

// Export cn for backward compatibility
export { cn } from '@/lib/utils';

// Utility function to detect input type
export function detectInputType(input: string): 'wallet' | 'transaction' | 'contract' | 'unknown' {
  const trimmed = input.trim().toLowerCase();

  // Check if it's an Ethereum address (42 chars, starts with 0x)
  if (/^0x[a-f0-9]{40}$/i.test(trimmed)) {
    // Could be wallet or contract - we'll default to wallet for analysis
    // The API will determine if it's a contract
    return 'wallet';
  }

  // Check if it's a transaction hash (66 chars, starts with 0x)
  if (/^0x[a-f0-9]{64}$/i.test(trimmed)) {
    return 'transaction';
  }

  return 'unknown';
}

// Format address for display
export function formatAddress(address: string, chars: number = 6): string {
  if (address.length <= chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// Format timestamp
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Format relative time
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}
