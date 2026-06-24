export interface Campaign {
  id: string;
  name: string;
  domain: string;
  contributors: number;
  targetFiles: number;
  currentFiles: number;
  performanceVsGPT4: number;
  status: 'Active' | 'Deployed' | 'Completed';
  description: string;
  dataRequirements: string[];
  estimatedOwnership: number;
  totalQueries?: number;
  revenueDistributed?: number;
}

export interface Contribution {
  campaignId: string;
  campaignName: string;
  filesUploaded: number;
  qualityScore: number;
  ownership: number;
  earnings: number;
  nftId?: string;
}

export const campaigns: Campaign[] = [
  {
    id: 'meddiag-ai',
    name: 'MedDiag AI',
    domain: 'Medical',
    contributors: 2847,
    targetFiles: 50000,
    currentFiles: 44500,
    performanceVsGPT4: 34,
    status: 'Active',
    description: 'Training specialized AI for radiology image analysis and medical diagnosis assistance. Focus on chest X-rays, CT scans, and MRI interpretation.',
    dataRequirements: ['Anonymized medical images (DICOM, PNG)', 'Clinical notes (PDF, TXT)', 'Diagnosis labels (JSONL)'],
    estimatedOwnership: 0.0031,
    totalQueries: 1284567,
    revenueDistributed: 89234
  },
  {
    id: 'lexai',
    name: 'LexAI',
    domain: 'Legal',
    contributors: 1203,
    targetFiles: 30000,
    currentFiles: 20100,
    performanceVsGPT4: 28,
    status: 'Active',
    description: 'Legal contract review and analysis AI. Specialized in M&A agreements, NDAs, employment contracts, and IP licensing.',
    dataRequirements: ['Redacted contracts (PDF)', 'Legal summaries (JSONL)', 'Clause classifications (JSON)'],
    estimatedOwnership: 0.0089,
    totalQueries: 456789,
    revenueDistributed: 34567
  },
  {
    id: 'finsight-ai',
    name: 'FinSight AI',
    domain: 'Finance',
    contributors: 4102,
    targetFiles: 80000,
    currentFiles: 80000,
    performanceVsGPT4: 41,
    status: 'Deployed',
    description: 'Financial analysis AI for SEC filings, earnings reports, and market research. Deployed and actively earning.',
    dataRequirements: ['SEC filings (PDF)', 'Earnings transcripts (TXT)', 'Financial metrics (CSV)'],
    estimatedOwnership: 0.0012,
    totalQueries: 5678901,
    revenueDistributed: 234567
  },
  {
    id: 'chempath-ai',
    name: 'ChemPath AI',
    domain: 'Chemistry',
    contributors: 678,
    targetFiles: 25000,
    currentFiles: 5750,
    performanceVsGPT4: 15,
    status: 'Active',
    description: 'Molecular pathway analysis and drug interaction prediction. Early stage with high growth potential.',
    dataRequirements: ['Molecular structures (JSON)', 'Pathway data (CSV)', 'Research papers (PDF)'],
    estimatedOwnership: 0.0147
  }
];

export const mockContributions: Contribution[] = [
  { campaignId: 'meddiag-ai', campaignName: 'MedDiag AI', filesUploaded: 47, qualityScore: 78, ownership: 0.0031, earnings: 523.45, nftId: '2847' },
  { campaignId: 'lexai', campaignName: 'LexAI', filesUploaded: 23, qualityScore: 82, ownership: 0.0089, earnings: 323.89, nftId: '1203' }
];

export const mockEarningsHistory = [
  { date: '2024-01', earnings: 45.23 },
  { date: '2024-02', earnings: 67.89 },
  { date: '2024-03', earnings: 89.12 },
  { date: '2024-04', earnings: 123.45 },
  { date: '2024-05', earnings: 156.78 },
  { date: '2024-06', earnings: 201.34 },
  { date: '2024-07', earnings: 234.56 },
  { date: '2024-08', earnings: 289.01 },
  { date: '2024-09', earnings: 312.45 },
  { date: '2024-10', earnings: 378.92 },
  { date: '2024-11', earnings: 423.67 },
  { date: '2024-12', earnings: 847.35 }
];

export const leaderboardData = [
  { rank: 1, address: '0x8a2f...3e4d', files: 892, ownership: 0.0312, earnings: 8923.45 },
  { rank: 2, address: '0x5b7c...9f1a', files: 756, ownership: 0.0267, earnings: 7634.12 },
  { rank: 3, address: '0x3d9e...2b8c', files: 634, ownership: 0.0223, earnings: 6378.89 },
  { rank: 4, address: '0x1f4a...7d5e', files: 512, ownership: 0.0181, earnings: 5167.34 },
  { rank: 5, address: '0x9c2b...4a6f', files: 489, ownership: 0.0172, earnings: 4923.78 }
];

export const stats = {
  totalContributors: 8830,
  totalEarnings: 456789,
  activeCampaigns: 12,
  modelsDeployed: 4
};
