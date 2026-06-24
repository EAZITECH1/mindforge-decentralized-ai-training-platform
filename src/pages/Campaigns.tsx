import { useState, useMemo } from 'react';
import { Search, Filter, Grid, List } from 'lucide-react';
import { campaigns } from '../data/mockData';
import CampaignCard from '../components/CampaignCard';

export default function Campaigns() {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const domains = ['all', ...new Set(campaigns.map(c => c.domain))];
  const statuses = ['all', 'Active', 'Deployed', 'Completed'];

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.domain.toLowerCase().includes(search.toLowerCase());
      const matchesDomain = domainFilter === 'all' || c.domain === domainFilter;
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesDomain && matchesStatus;
    });
  }, [search, domainFilter, statusFilter]);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Campaign Browser</h1>
          <p className="text-[var(--muted)]">Find AI training campaigns to contribute to</p>
        </div>

        <div className="card p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[var(--muted)]" />
                <select
                  value={domainFilter}
                  onChange={e => setDomainFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                >
                  {domains.map(d => (
                    <option key={d} value={d}>{d === 'all' ? 'All Domains' : d}</option>
                  ))}
                </select>
              </div>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                {statuses.map(s => (
                  <option key={s} value={s}>{s === 'all' ? 'All Status' : s}</option>
                ))}
              </select>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 text-sm text-[var(--muted)]">
          {filteredCampaigns.length} campaign{filteredCampaigns.length !== 1 ? 's' : ''} found
        </div>

        {viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign, i) => (
              <div key={campaign.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <CampaignCard campaign={campaign} />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCampaigns.map((campaign, i) => (
              <div
                key={campaign.id}
                className="card p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in-up hover:border-[var(--accent)]/30 transition-all"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      campaign.domain === 'Medical' ? 'bg-red-500/10 text-red-400' :
                      campaign.domain === 'Legal' ? 'bg-blue-500/10 text-blue-400' :
                      campaign.domain === 'Finance' ? 'bg-green-500/10 text-green-400' :
                      'bg-purple-500/10 text-purple-400'
                    }`}>
                      {campaign.domain}
                    </span>
                    <h3 className="font-bold">{campaign.name}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
                    <span>{campaign.contributors.toLocaleString()} contributors</span>
                    <span>{((campaign.currentFiles / campaign.targetFiles) * 100).toFixed(0)}% complete</span>
                    {campaign.performanceVsGPT4 > 0 && (
                      <span className="text-[var(--earnings)]">+{campaign.performanceVsGPT4}% vs GPT-4</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-[var(--muted)]">Est. ownership</p>
                    <p className="mono font-bold text-[var(--accent)]">{campaign.estimatedOwnership.toFixed(4)}%</p>
                  </div>
                  <a
                    href={`/campaigns/${campaign.id}/contribute`}
                    className="px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white text-sm font-medium transition-all"
                  >
                    Contribute
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
