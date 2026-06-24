import { Link } from 'react-router-dom';
import { ArrowRight, Upload, Shield, Coins, Users, TrendingUp, Box, Zap } from 'lucide-react';
import { stats, campaigns } from '../data/mockData';
import CampaignCard from '../components/CampaignCard';

export default function Landing() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--accent)]/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[var(--accent)]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-[var(--earnings)]/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 mb-8 animate-fade-in-up">
            <Zap className="w-4 h-4 text-[var(--accent)]" />
            <span className="text-sm text-[var(--accent)]">Powered by 0G Decentralized Infrastructure</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            You trained the AI.
            <br />
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--earnings)] bg-clip-text text-transparent">Now own it.</span>
          </h1>

          <p className="text-lg sm:text-xl text-[var(--muted)] max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Upload your expertise. Get ownership. Earn every time your AI gets used.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link
              to="/campaigns"
              className="flex items-center gap-2 px-8 py-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all hover:scale-105 hover:shadow-lg hover:shadow-[var(--accent)]/25"
            >
              Browse Campaigns
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/campaigns"
              className="flex items-center gap-2 px-8 py-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/5 font-semibold transition-all"
            >
              Start Contributing
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 border-y border-[var(--border)] bg-[var(--surface)]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { label: 'Total Contributors', value: stats.totalContributors.toLocaleString(), icon: Users },
              { label: 'Earnings Distributed', value: `${stats.totalEarnings.toLocaleString()} 0G`, icon: TrendingUp },
              { label: 'Active Campaigns', value: stats.activeCampaigns.toString(), icon: Zap },
              { label: 'Models Deployed', value: stats.modelsDeployed.toString(), icon: Box }
            ].map((stat, i) => (
              <div key={i} className="text-center animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <stat.icon className="w-6 h-6 mx-auto mb-2 text-[var(--accent)]" />
                <p className="text-2xl sm:text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-[var(--muted)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
          <p className="text-[var(--muted)] text-center mb-12 max-w-xl mx-auto">
            Three steps to turn your data into passive income
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Upload Data',
                desc: 'Submit your domain expertise through PDFs, CSVs, or JSONL files. Stored permanently on 0G Storage.',
                icon: Upload
              },
              {
                step: '02',
                title: 'Get Ownership',
                desc: 'AI quality scoring via 0G Compute determines your contribution value. Mint ownership NFTs on 0G Chain.',
                icon: Shield
              },
              {
                step: '03',
                title: 'Earn Passively',
                desc: 'Every time the model is queried, contributors earn. Smart contracts handle distribution automatically.',
                icon: Coins
              }
            ].map((item, i) => (
              <div
                key={i}
                className="relative card p-8 animate-fade-in-up hover:border-[var(--accent)]/30 transition-all"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <span className="absolute top-4 right-4 text-4xl font-bold text-[var(--accent)]/10">{item.step}</span>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-[var(--muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-[var(--surface)]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Campaigns</h2>
              <p className="text-[var(--muted)]">Top performing AI training opportunities</p>
            </div>
            <Link
              to="/campaigns"
              className="hidden sm:flex items-center gap-2 text-[var(--accent)] hover:underline"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.slice(0, 3).map((campaign, i) => (
              <div key={campaign.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <CampaignCard campaign={campaign} />
              </div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-2 text-[var(--accent)]"
            >
              View all campaigns <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-[var(--muted)]">Powered by 0G Decentralized Infrastructure</p>
        </div>
      </footer>
    </div>
  );
}
