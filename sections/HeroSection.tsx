import { useState, useRef, useEffect } from 'react';
import { Search, Shield, AlertTriangle, FileCode, Activity, Loader2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { detectInputType } from '@/services/antigravity';
import type { InputType } from '@/types';
import { DonationModal } from '@/components/custom/PaymentModal';

interface HeroSectionProps {
  onAnalyze: (input: string, type: InputType) => void;
  isLoading: boolean;
}

const inputPlaceholders = [
  'Paste wallet address, contract address, or transaction hash',
  '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  '0x7a250d5630b4cf539739df2c5dacb4c659f2488d',
  '0x3d6f...',
];

export function HeroSection({ onAnalyze, isLoading }: HeroSectionProps) {
  const [input, setInput] = useState('');
  const [detectedType, setDetectedType] = useState<InputType>('unknown');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Rotate placeholders
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % inputPlaceholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Detect input type on change
  useEffect(() => {
    setDetectedType(detectInputType(input));
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onAnalyze(input.trim(), detectedType);
    }
  };

  const getTypeIcon = () => {
    switch (detectedType) {
      case 'wallet':
        return <Shield className="w-4 h-4 text-emerald-400" />;
      case 'transaction':
        return <Activity className="w-4 h-4 text-blue-400" />;
      case 'contract':
        return <FileCode className="w-4 h-4 text-amber-400" />;
      default:
        return <Search className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTypeLabel = () => {
    switch (detectedType) {
      case 'wallet':
        return 'Wallet Address';
      case 'transaction':
        return 'Transaction Hash';
      case 'contract':
        return 'Contract Address';
      default:
        return 'Detecting...';
    }
  };

  return (
    <section className="relative min-h-[80vh] flex flex-col items-center justify-center px-4 overflow-hidden pt-20">
      <DonationModal isOpen={isDonationOpen} onClose={() => setIsDonationOpen(false)} />

      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-background to-background" />

      <div className="relative z-10 w-full max-w-4xl mx-auto text-center">

        {/* Donation Button (Top Right Absolute or In Flow) */}
        <div className="absolute top-0 right-0 hidden md:block">
          <Button
            variant="outline"
            className="gap-2 border-pink-500/20 hover:bg-pink-500/10 hover:text-pink-400"
            onClick={() => setIsDonationOpen(true)}
          >
            <Heart className="w-4 h-4 text-pink-500" />
            Donate
          </Button>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8 mt-12 md:mt-0">
          <Shield className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-medium text-blue-400">
            Free Crypto Security Scanner
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
          Analyze Any <br />
          <span className="text-gradient">Crypto Asset</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
          Instant risk analysis for wallets, tokens, and smart contracts.
          Detect threats before you sign.
        </p>

        {/* Universal Input */}
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-8 delay-300 duration-1000 fill-mode-forwards">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50 group-hover:opacity-100" />
            <div className="relative flex flex-col sm:flex-row gap-3 p-2 bg-card/60 backdrop-blur-xl rounded-2xl border border-white/5 input-glow transition-all duration-300 hover:border-white/10">
              <div className="relative flex-1">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  {getTypeIcon()}
                </div>
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={inputPlaceholders[placeholderIndex]}
                  className="h-12 pl-11 pr-4 bg-transparent border-0 text-base placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                  disabled={isLoading}
                />
                {detectedType !== 'unknown' && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 font-mono-numbers">
                    <span className="text-xs font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full border border-white/5">
                      {getTypeLabel()}
                    </span>
                  </div>
                )}
              </div>
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="h-12 px-6 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-white font-medium rounded-xl border-0 btn-soft shadow-lg shadow-blue-500/20"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Scan
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* Security Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mb-12">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Wallet Health</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Risk Detection</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileCode className="w-4 h-4 text-blue-400" />
            <span>Contract Audit</span>
          </div>
        </div>

        {/* Mobile Donation Button */}
        <div className="md:hidden">
          <Button
            variant="outline"
            className="gap-2 border-pink-500/20 hover:bg-pink-500/10 hover:text-pink-400"
            onClick={() => setIsDonationOpen(true)}
          >
            <Heart className="w-4 h-4 text-pink-500" />
            Donate to Support
          </Button>
        </div>
      </div>
    </section>
  );
}
