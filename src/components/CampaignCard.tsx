import { Link } from 'react-router-dom';
import { ArrowUpRight, Users, Database, TrendingUp } from 'lucide-react';
import type { Campaign } from '../data/mockData';

interface Props {
  campaign: Campaign;
  showOwnership?: boolean;
}

export default function CampaignCard({ campaign, showOwnership = true }: Props) {
  const progress = (campaign.currentFiles / campaign.targetFiles) * 100;
  const domainColors: Record<string, string> = {
    Medical: 'bg-red-500/10 text-red-400 border-red-500/20',
    Legal: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    Finance: 'bg-green-500/10 text-green-400 border-green-500/20',
    Chemistry: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  };

  return (
    <div className="card p-5 hover:border-[var(--accent)]/30 transition-all duration-300 hover:scale-[1.02] group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${domainColors[campaign.domain] || 'bg-gray-500/10 text-gray-400'}`}>
            {campaign.domain}
          </span>
          <h3 className="text-lg font-bold mt-2">{campaign.name}</h3>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          campaign.status === 'Deployed' ? 'bg-[var(--earnings)]/10 text-[var(--earnings)]' :
          campaign.status === 'Completed' ? 'bg-blue-500/10 text-blue-400' :
          'bg-[var(--accent)]/10 text-[var(--accent)]'
        }`}>
          {campaign.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--muted)]">Progress</span>
          <span className="mono">{campaign.currentFiles.toLocaleString()} / {campaign.targetFiles.toLocaleString()}</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: progress >= 100 ? 'var(--earnings)' : 'linear-gradient(90deg, var(--accent), var(--earnings))'
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-[var(--muted)]" />
          <span>{campaign.contributors.toLocaleString()} contributors</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Database className="w-4 h-4 text-[var(--muted)]" />
          <span>{campaign.currentFiles.toLocaleString()} files</span>
        </div>
      </div>

      {campaign.performanceVsGPT4 > 0 && (
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-[var(--earnings)]/5 border border-[var(--earnings)]/10">
          <TrendingUp className="w-4 h-4 text-[var(--earnings)]" />
          <span className="text-sm text-[var(--earnings)] font-medium">+{campaign.performanceVsGPT4}% vs GPT-4</span>
        </div>
      )}

      {showOwnership && (
        <div className="mb-4 p-3 rounded-lg bg-[var(--surface)]">
          <p className="text-xs text-[var(--muted)] mb-1">Est. ownership per 50 files</p>
          <p className="mono text-lg font-bold text-[var(--accent)]">{campaign.estimatedOwnership.toFixed(4)}%</p>
        </div>
      )}

      <Link
        to={`/campaigns/${campaign.id}/contribute`}
        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white text-sm font-medium transition-all group-hover:scale-105"
      >
        Contribute
        <ArrowUpRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
