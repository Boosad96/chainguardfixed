import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Copy, Heart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface DonationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function DonationModal({ isOpen, onClose }: DonationModalProps) {
    const [isCopied, setIsCopied] = useState(false);

    // User provided donation address
    const WALLET_ADDRESS = "0x73cf2b2eb72a243602e9dcda9efec6473e5c1741";

    const handleCopy = () => {
        navigator.clipboard.writeText(WALLET_ADDRESS);
        setIsCopied(true);
        toast.success("Wallet address copied to clipboard");
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-[#0a0a0a] border-white/10 text-white">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                        Support the <span className="text-gradient">Project</span>
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                        This tool is free for everyone. If you find it useful, consider donating to keep it running!
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">

                    <div className="flex flex-col items-center justify-center py-4">
                        <div className="w-16 h-16 bg-pink-500/10 rounded-full flex items-center justify-center mb-4 animate-pulse">
                            <Heart className="w-8 h-8 text-pink-500" fill="currentColor" />
                        </div>
                        <p className="text-center text-sm text-gray-300">
                            Your donations help us improve detection algorithms and maintain potential threats database.
                        </p>
                    </div>

                    {/* Wallet Address Section */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">Donate via ETH/USDT/USDC:</span>
                            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                                ERC-20 / BEP-20
                            </Badge>
                        </div>

                        <div className="flex items-center gap-2 bg-black/50 p-3 rounded-lg border border-white/5 group relative">
                            <code className="flex-1 text-sm font-mono text-gray-300 truncate">
                                {WALLET_ADDRESS}
                            </code>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                                onClick={handleCopy}
                            >
                                {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <Button
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold h-12"
                        onClick={onClose}
                    >
                        I've Donated!
                    </Button>
                    <Button
                        variant="ghost"
                        className="w-full text-gray-500 hover:text-gray-300"
                        onClick={onClose}
                    >
                        Maybe Later
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
