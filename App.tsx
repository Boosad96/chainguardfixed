import { useState, useRef, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import { Navigation } from '@/components/custom/Navigation';
import { HeroSection } from '@/sections/HeroSection';
import { ScannerSection } from '@/sections/ScannerSection';

import { SecuritySection } from '@/sections/SecuritySection';
import { Footer } from '@/sections/Footer';
import {
  analyzeWallet,
  analyzeTransaction,
  analyzeContract,
  getWalletHealthScore,
  detectInputType
} from '@/services/antigravity';
import type {
  InputType,
  WalletSecurityData,
  TransactionAnalysis,
  ContractAnalysis,
  WalletHealthScore
} from '@/types';

function App() {
  const [currentInput, setCurrentInput] = useState('');
  const [currentInputType, setCurrentInputType] = useState<InputType>('unknown');
  const [isLoading, setIsLoading] = useState(false);

  // Data states
  const [walletData, setWalletData] = useState<WalletSecurityData | null>(null);
  const [transactionData, setTransactionData] = useState<TransactionAnalysis | null>(null);
  const [contractData, setContractData] = useState<ContractAnalysis | null>(null);
  const [healthScore, setHealthScore] = useState<WalletHealthScore | null>(null);

  const scannerRef = useRef<HTMLDivElement>(null);

  const scrollToScanner = () => {
    scannerRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAnalyze = useCallback(async (input: string, type: InputType) => {
    setCurrentInput(input);
    setCurrentInputType(type);
    setIsLoading(true);

    // Reset previous data
    setWalletData(null);
    setTransactionData(null);
    setContractData(null);
    setHealthScore(null);

    try {
      // Auto-detect type if unknown
      const detectedType = type === 'unknown' ? detectInputType(input) : type;

      if (detectedType === 'unknown') {
        toast.error('Invalid input', {
          description: 'Please enter a valid wallet address, contract address, or transaction hash.',
        });
        setIsLoading(false);
        return;
      }

      // Show loading toast
      const loadingToast = toast.loading('Analyzing...');

      // Fetch data based on type
      if (detectedType === 'transaction') {
        const response = await analyzeTransaction(input);
        if (response.success && response.data) {
          setTransactionData(response.data);
          toast.success('Transaction analyzed successfully', { id: loadingToast });
        } else {
          toast.error('Failed to analyze transaction', { id: loadingToast });
        }
      } else {
        // For wallet/contract addresses, fetch all relevant data
        const [walletResponse, contractResponse, scoreResponse] = await Promise.all([
          analyzeWallet(input),
          analyzeContract(input),
          getWalletHealthScore(input),
        ]);

        if (walletResponse.success && walletResponse.data) {
          setWalletData(walletResponse.data);
        }

        if (contractResponse.success && contractResponse.data) {
          setContractData(contractResponse.data);
        }

        if (scoreResponse.success && scoreResponse.data) {
          setHealthScore(scoreResponse.data);
        }

        if (walletResponse.success || contractResponse.success) {
          toast.success('Analysis complete', { id: loadingToast });
        } else {
          toast.error('Failed to analyze', { id: loadingToast });
        }
      }

      // Scroll to results
      setTimeout(scrollToScanner, 100);
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('An error occurred during analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleNavigate = useCallback((section: string) => {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen text-foreground overflow-hidden">
      {/* Zen Background */}
      <div className="zen-bg">
        <div className="zen-blob w-[500px] h-[500px] bg-blue-500/20 top-[-100px] left-[-100px]" />
        <div className="zen-blob w-[400px] h-[400px] bg-purple-500/20 bottom-[-50px] right-[-50px] delay-2000" />
        <div className="zen-blob w-[300px] h-[300px] bg-cyan-500/20 top-[40%] left-[30%] delay-4000" />
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out fill-mode-forwards">
        <Toaster
          position="top-center"
          richColors
          theme="dark"
          toastOptions={{
            style: {
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
            },
          }}
        />

        <Navigation onNavigate={handleNavigate} />

        <main>
          <HeroSection onAnalyze={handleAnalyze} isLoading={isLoading} />

          <div ref={scannerRef}>
            <ScannerSection
              input={currentInput}
              inputType={currentInputType}
              walletData={walletData}
              transactionData={transactionData}
              contractData={contractData}
              healthScore={healthScore}
              isLoading={isLoading}
            />
          </div>

          <SecuritySection />
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
