import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WalletAnalysis } from '@/components/custom/WalletAnalysis';
import { TransactionAnalysis } from '@/components/custom/TransactionAnalysis';
import { ContractAnalysis } from '@/components/custom/ContractAnalysis';
import { SecurityScore } from '@/components/custom/SecurityScore';
import type { InputType, WalletSecurityData, TransactionAnalysis as TransactionAnalysisType, ContractAnalysis as ContractAnalysisType, WalletHealthScore } from '@/types';

interface ScannerSectionProps {
  input: string;
  inputType: InputType;
  walletData: WalletSecurityData | null;
  transactionData: TransactionAnalysisType | null;
  contractData: ContractAnalysisType | null;
  healthScore: WalletHealthScore | null;
  isLoading: boolean;
}

export function ScannerSection({
  input,
  inputType,
  walletData,
  transactionData,
  contractData,
  healthScore,
  isLoading,
}: ScannerSectionProps) {
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (inputType === 'transaction') return 'transaction';
    if (inputType === 'wallet' || inputType === 'contract') return 'wallet';
    return 'wallet';
  });

  // Determine available tabs based on input type
  const getAvailableTabs = () => {
    if (inputType === 'transaction') {
      return ['transaction'];
    }
    if (inputType === 'wallet' || inputType === 'contract' || inputType === 'unknown') {
      return ['wallet', 'contract', 'score'];
    }
    return ['wallet', 'transaction', 'contract', 'score'];
  };

  const availableTabs = getAvailableTabs();

  return (
    <section id="scanner" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">
            Security <span className="text-gradient">Analysis Results</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprehensive security scan powered by Antigravity. Review the detailed analysis below.
          </p>
          {input && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm">
              <span className="text-muted-foreground">Scanning:</span>
              <span className="font-mono">{input.slice(0, 20)}...{input.slice(-8)}</span>
            </div>
          )}
        </div>

        {/* Analysis Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full max-w-2xl mx-auto grid grid-cols-4 mb-8">
            <TabsTrigger
              value="wallet"
              disabled={!availableTabs.includes('wallet')}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Wallet
            </TabsTrigger>
            <TabsTrigger
              value="transaction"
              disabled={!availableTabs.includes('transaction')}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Transaction
            </TabsTrigger>
            <TabsTrigger
              value="contract"
              disabled={!availableTabs.includes('contract')}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Contract
            </TabsTrigger>
            <TabsTrigger
              value="score"
              disabled={!availableTabs.includes('score')}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Score
            </TabsTrigger>
          </TabsList>

          <TabsContent value="wallet" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 fill-mode-forwards">
            <WalletAnalysis data={walletData} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="transaction" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 fill-mode-forwards">
            <TransactionAnalysis data={transactionData} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="contract" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 fill-mode-forwards">
            <ContractAnalysis data={contractData} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="score" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 fill-mode-forwards">
            <SecurityScore data={healthScore} isLoading={isLoading} />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
