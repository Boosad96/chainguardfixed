import {
  Shield, Eye, Lock, FileSearch, AlertTriangle,
  Server, Fingerprint, Code2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const securityFeatures = [
  {
    icon: Eye,
    title: 'Read-Only Analysis',
    description: 'We never request wallet connections, private keys, or signatures. All analysis is performed using publicly available on-chain data.',
  },
  {
    icon: Server,
    title: 'Antigravity API',
    description: 'Powered by industry-leading security intelligence from Antigravity, detecting threats across millions of contracts and transactions.',
  },
  {
    icon: Fingerprint,
    title: 'No Data Storage',
    description: 'Your scan queries are not stored or tracked. We respect your privacy and maintain no database of user activity.',
  },
  {
    icon: Code2,
    title: 'Bytecode Analysis',
    description: 'Deep inspection of smart contract bytecode to detect hidden functions, backdoors, and malicious patterns.',
  },
  {
    icon: FileSearch,
    title: 'Approval Monitoring',
    description: 'Comprehensive tracking of token approvals to identify unlimited allowances and risky spenders.',
  },
  {
    icon: Lock,
    title: 'Secure by Design',
    description: 'Built with security-first principles. No external JavaScript, no tracking pixels, no data sharing.',
  },
];



export function SecuritySection() {
  return (
    <section id="security" className="py-20 px-4 bg-secondary/30">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">
              Security First
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Your Security is Our{' '}
            <span className="text-gradient">Top Priority</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            ChainGuard is built with a security-first mindset. We analyze without accessing,
            scan without storing, and protect without compromising.
          </p>
        </div>



        {/* Security Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {securityFeatures.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} className="border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Warning Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-400 mb-2">
                Important Disclaimer
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                ChainGuard provides security analysis for informational purposes only.
                While we strive for accuracy using Antigravity&apos;s threat intelligence,
                no security tool can guarantee 100% detection of all risks. Always conduct
                your own research and consider professional audits for significant investments.
                This is not financial advice.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
