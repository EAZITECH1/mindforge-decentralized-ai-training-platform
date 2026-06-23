import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Home, Database, Upload, Wallet, TrendingUp, ChevronRight,
  ArrowUpRight, Check, AlertCircle, Clock, FileText, BarChart3, Users,
  Filter, Search, ExternalLink, Copy, CheckCircle, Loader2, Moon, Sun,
  X, Download, Zap, Shield, Globe, Award, PieChart, Lock, Activity
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Campaign {
  id: string;
  name: string;
  domain: string;
  domainIcon: string;
  description: string;
  contributors: number;
  progress: number;
  targetFiles: number;
  currentFiles: number;
  gptImprovement: number;
  status: 'active' | 'deployed' | 'completed';
  yourStake?: number;
  totalQueries?: number;
  revenue?: number;
  storageRootHash?: string;
  modelAddress?: string;
}

interface Contribution {
  campaignId: string;
  campaignName: string;
  filesUploaded: number;
  qualityScore: number;
  ownership: number;
  earnings: number;
  nftId: string;
  nftTxHash: string;
  storageHash: string;
  teeVerified: boolean;
}

interface DetectedWallet {
  id: string;
  name: string;
  provider: any;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const campaigns: Campaign[] = [
  {
    id: 'meddiag', name: 'MedDiag AI', domain: 'Medical', domainIcon: '🏥',
    description: 'Medical diagnosis from clinical notes and radiology reports',
    contributors: 2847, progress: 89, targetFiles: 500000, currentFiles: 445000,
    gptImprovement: 34, status: 'active', totalQueries: 1284567, revenue: 892340,
    storageRootHash: '0xa3f7c2e8d1b4...9f6a', modelAddress: '0x4E8Fc72bD93f...A18e'
  },
  {
    id: 'lexai', name: 'LexAI', domain: 'Legal', domainIcon: '⚖️',
    description: 'Legal contract analysis and risk scoring for M&A due diligence',
    contributors: 1203, progress: 67, targetFiles: 200000, currentFiles: 134000,
    gptImprovement: 28, status: 'active', totalQueries: 456789, revenue: 234567,
    storageRootHash: '0xb8d2e5f1a7c3...4e2b', modelAddress: '0x9c2dA18eF29c...7a3b'
  },
  {
    id: 'finsight', name: 'FinSight AI', domain: 'Finance', domainIcon: '📊',
    description: 'Financial report analysis and earnings prediction from SEC filings',
    contributors: 4102, progress: 100, targetFiles: 750000, currentFiles: 750000,
    gptImprovement: 41, status: 'deployed', totalQueries: 3456789, revenue: 1234567,
    storageRootHash: '0xc1f9a4d6e2b8...7c5d', modelAddress: '0x1d5aE93fC72b...8b2c'
  },
  {
    id: 'chempath', name: 'ChemPath AI', domain: 'Chemistry', domainIcon: '🧪',
    description: 'Chemical synthesis pathway prediction for drug discovery',
    contributors: 678, progress: 23, targetFiles: 300000, currentFiles: 69000,
    gptImprovement: 19, status: 'active',
    storageRootHash: '0xd4e7b1c9f3a5...2d8e', modelAddress: '0x8b2cD47eF29c...1d5a'
  },
];

const mockContributions: Contribution[] = [
  {
    campaignId: 'meddiag', campaignName: 'MedDiag AI', filesUploaded: 12,
    qualityScore: 87, ownership: 0.0031, earnings: 523.47,
    nftId: '0x7a3b...f29c', nftTxHash: '0xabc123...def456',
    storageHash: '0xa3f7c2...9f6a', teeVerified: true
  },
  {
    campaignId: 'lexai', campaignName: 'LexAI', filesUploaded: 8,
    qualityScore: 72, ownership: 0.0089, earnings: 323.88,
    nftId: '0x9c2d...a18e', nftTxHash: '0x789ghi...jkl012',
    storageHash: '0xb8d2e5...4e2b', teeVerified: true
  },
];

const leaderboard = [
  { rank: 1, address: '0x7a3b...f29c', contributions: 1247, ownership: 0.42, earnings: 12453 },
  { rank: 2, address: '0x9c2d...a18e', contributions: 892, ownership: 0.31, earnings: 8934 },
  { rank: 3, address: '0x4e8f...c72b', contributions: 654, ownership: 0.23, earnings: 6721 },
  { rank: 4, address: '0x1d5a...e93f', contributions: 523, ownership: 0.18, earnings: 5234 },
  { rank: 5, address: '0x8b2c...d47e', contributions: 412, ownership: 0.14, earnings: 4123 },
];

// ─── Utilities ───────────────────────────────────────────────────────────────

const formatNumber = (n: number) => n.toLocaleString();
const formatPercent = (n: number) => `${n >= 0.01 ? n.toFixed(2) : n.toFixed(4)}%`;
const formatTokens = (n: number) => `${n.toFixed(2)} 0G`;
const truncateAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
const ZERO_G_CHAIN_ID = 16602;
const ZERO_G_CHAIN_HEX = '0x40DA';
const ZERO_G_RPC = 'https://evmrpc-testnet.0g.ai';
const ZERO_G_EXPLORER = 'https://chainscan-testnet.0g.ai';

// ─── Wallet Detection ────────────────────────────────────────────────────────

function detectWallets(): DetectedWallet[] {
  if (typeof window === 'undefined') return [];
  const win = window as any;
  const wallets: DetectedWallet[] = [];
  const providers = win.ethereum?.providers || [win.ethereum].filter(Boolean);

  const walletConfigs = [
    { id: 'rabby', name: 'Rabby', check: (p: any) => p.isRabby },
    { id: 'metamask', name: 'MetaMask', check: (p: any) => p.isMetaMask && !p.isRabby },
    { id: 'coinbase', name: 'Coinbase Wallet', check: (p: any) => p.isCoinbaseWallet },
    { id: 'brave', name: 'Brave Wallet', check: (p: any) => p.isBraveWallet },
    { id: 'trust', name: 'Trust Wallet', check: (p: any) => p.isTrust },
    { id: 'tokenary', name: 'Tokenary', check: (p: any) => p.isTokenary },
    { id: 'status', name: 'Status', check: (p: any) => p.isStatus },
    { id: 'frame', name: 'Frame', check: (p: any) => p.isFrame },
    { id: 'tally', name: 'Tally Ho', check: (p: any) => p.isTally },
    { id: 'okx', name: 'OKX Wallet', check: (p: any) => p.isOkxWallet },
    { id: 'phantom', name: 'Phantom', check: (p: any) => p.isPhantom },
    { id: 'bitkeep', name: 'BitKeep', check: (p: any) => p.isBitKeep },
  ];

  const detectedIds = new Set<string>();

  for (const provider of providers) {
    if (!provider) continue;
    let matched = false;
    for (const config of walletConfigs) {
      if (config.check(provider) && !detectedIds.has(config.id)) {
        wallets.push({ id: config.id, name: config.name, provider });
        detectedIds.add(config.id);
        matched = true;
        break;
      }
    }
    if (!matched && provider.request && !detectedIds.has('injected')) {
      wallets.push({ id: 'injected', name: 'Browser Wallet', provider });
      detectedIds.add('injected');
    }
  }

  if (wallets.length === 0 && win.ethereum) {
    wallets.push({ id: 'injected', name: 'Browser Wallet', provider: win.ethereum });
  }

  return wallets;
}

// ─── Wallet Hook ─────────────────────────────────────────────────────────────

function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [provider, setProvider] = useState<any>(null);
  const [detectedWallets, setDetectedWallets] = useState<DetectedWallet[]>([]);
  const [connectedWalletName, setConnectedWalletName] = useState<string | null>(null);

  const isCorrectChain = chainId === ZERO_G_CHAIN_ID;
  const hasWallet = detectedWallets.length > 0;

  const fetchBalance = useCallback(async (addr: string, prov: any) => {
    if (!prov) return;
    try {
      const bal = await prov.request({ method: 'eth_getBalance', params: [addr, 'latest'] });
      setBalance((parseInt(bal, 16) / 1e18).toFixed(4));
    } catch { /* ignore */ }
  }, []);

  // Detect wallets on mount — NO auto-reconnect
  useEffect(() => {
    const wallets = detectWallets();
    setDetectedWallets(wallets);
    if (wallets.length > 0) setProvider(wallets[0].provider);
  }, []);

  // Setup event listeners only after manual connection
  useEffect(() => {
    if (!provider || !address) return;

    const onAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        fetchBalance(accounts[0], provider);
      } else {
        setAddress(null);
        setChainId(null);
        setBalance('0');
        setConnectedWalletName(null);
      }
    };

    const onChainChanged = (chain: string) => {
      const newChainId = parseInt(chain, 16);
      setChainId(newChainId);
      if (address) fetchBalance(address, provider);
    };

    const onDisconnect = () => {
      setAddress(null);
      setChainId(null);
      setBalance('0');
      setConnectedWalletName(null);
    };

    provider.on?.('accountsChanged', onAccountsChanged);
    provider.on?.('chainChanged', onChainChanged);
    provider.on?.('disconnect', onDisconnect);

    return () => {
      provider.removeListener?.('accountsChanged', onAccountsChanged);
      provider.removeListener?.('chainChanged', onChainChanged);
      provider.removeListener?.('disconnect', onDisconnect);
    };
  }, [provider, address, fetchBalance]);

  const connect = async (walletId?: string) => {
    setError(null);
    setIsConnecting(true);

    let selectedProvider = provider;
    if (walletId) {
      const wallet = detectedWallets.find(w => w.id === walletId);
      if (wallet) {
        selectedProvider = wallet.provider;
        setProvider(wallet.provider);
      }
    }

    if (!selectedProvider) {
      setError('No wallet detected. Please install a Web3 wallet.');
      setIsConnecting(false);
      return false;
    }

    try {
      // This triggers the wallet popup
      const accounts = await selectedProvider.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        const chain = await selectedProvider.request({ method: 'eth_chainId' });
        setChainId(parseInt(chain, 16));
        fetchBalance(accounts[0], selectedProvider);
        const wallet = detectedWallets.find(w => w.provider === selectedProvider);
        setConnectedWalletName(wallet?.name || 'Wallet');
        setIsConnecting(false);
        return true;
      }
    } catch (err: any) {
      if (err.code === 4001) {
        setError('Connection rejected. Please approve the request.');
      } else {
        setError('Failed to connect wallet. Please try again.');
      }
    }
    setIsConnecting(false);
    return false;
  };

  const switchTo0GChain = async () => {
    if (!provider) {
      setError('No wallet connected.');
      return false;
    }

    setError(null);
    setIsSwitching(true);

    try {
      // Try switching first
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ZERO_G_CHAIN_HEX }],
      });
      setChainId(ZERO_G_CHAIN_ID);
      setIsSwitching(false);
      return true;
    } catch (switchError: any) {
      // Chain not added — add it
      if (switchError.code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: ZERO_G_CHAIN_HEX,
              chainName: '0G Chain Testnet',
              nativeCurrency: { name: '0G Token', symbol: '0G', decimals: 18 },
              rpcUrls: [ZERO_G_RPC],
              blockExplorerUrls: [ZERO_G_EXPLORER],
            }],
          });
          setChainId(ZERO_G_CHAIN_ID);
          setIsSwitching(false);
          return true;
        } catch (addError: any) {
          if (addError.code === 4001) {
            setError('Network switch rejected. Please approve the request in your wallet.');
          } else {
            setError('Failed to add 0G Chain to wallet.');
          }
          setIsSwitching(false);
          return false;
        }
      }
      // User rejected the switch
      if (switchError.code === 4001) {
        setError('Network switch rejected. Please approve the request in your wallet.');
      } else {
        setError('Failed to switch network. Please try switching manually in your wallet.');
      }
      setIsSwitching(false);
      return false;
    }
  };

  const disconnect = () => {
    setAddress(null);
    setChainId(null);
    setError(null);
    setBalance('0');
    setConnectedWalletName(null);
  };

  const signMessage = async (message: string): Promise<string | null> => {
    if (!address || !provider) return null;
    try {
      return await provider.request({ method: 'personal_sign', params: [message, address] });
    } catch {
      return null;
    }
  };

  return {
    address, isConnecting, isSwitching, error, chainId, isCorrectChain, balance,
    connect, disconnect, switchTo0GChain, signMessage,
    hasWallet, detectedWallets, connectedWalletName, provider,
  };
}

// ─── 0G Infrastructure Simulation ───────────────────────────────────────────

async function uploadTo0GStorage(files: File[], onProgress: (p: number) => void): Promise<{ rootHash: string; segmentCount: number }> {
  for (let i = 0; i <= 100; i += 4) {
    await new Promise(r => setTimeout(r, 80));
    onProgress(i);
  }
  const rootHash = '0x' + Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('') + '...' + Array.from({ length: 4 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return { rootHash, segmentCount: files.length * 3 };
}

async function scoreWith0GCompute(sampleData: string): Promise<{ score: number; teeAttestation: string; inferenceId: string }> {
  await new Promise(r => setTimeout(r, 2200));
  const score = 72 + Math.floor(Math.random() * 22);
  const teeAttestation = '0xtee_' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const inferenceId = 'inf_' + Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  return { score, teeAttestation, inferenceId };
}

async function mintOwnershipNFT(wallet: ReturnType<typeof useWallet>, campaignId: string, ownership: number): Promise<{ nftId: string; txHash: string } | null> {
  if (!wallet.address || !wallet.isCorrectChain) return null;
  const signature = await wallet.signMessage(`MindForge: Mint ownership NFT for campaign ${campaignId} with ${ownership.toFixed(6)}% stake`);
  if (!signature) return null;
  await new Promise(r => setTimeout(r, 2500));
  const nftId = '0x' + Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('') + '...' + Array.from({ length: 4 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const txHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return { nftId, txHash };
}

async function claimEarningsViaContract(wallet: ReturnType<typeof useWallet>, amount: number): Promise<{ txHash: string } | null> {
  if (!wallet.address || !wallet.isCorrectChain) return null;
  const signature = await wallet.signMessage(`MindForge: Claim ${amount.toFixed(2)} 0G earnings from revenue distribution contract`);
  if (!signature) return null;
  await new Promise(r => setTimeout(r, 2000));
  const txHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return { txHash };
}

// ─── Small Components ────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, trend, delay = 0 }: {
  label: string; value: string; icon: React.ElementType; trend?: number; delay?: number;
}) {
  return (
    <div className="glass rounded-2xl p-5 animate-fade-in-up hover:scale-[1.02] transition-all duration-300" style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-start justify-between">
        <div className="p-2 rounded-xl bg-[var(--accent)]/10">
          <Icon className="w-5 h-5 text-[var(--accent)]" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium flex items-center gap-1 ${trend >= 0 ? 'text-[var(--earnings)]' : 'text-[var(--danger)]'}`}>
            {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold mt-3">{value}</p>
      <p className="text-sm text-[var(--muted)] mt-1">{label}</p>
    </div>
  );
}

function CampaignCard({ campaign, onContribute, delay = 0 }: {
  campaign: Campaign; onContribute: (id: string) => void; delay?: number;
}) {
  const statusColors = {
    active: 'bg-[var(--earnings)]/20 text-[var(--earnings)]',
    deployed: 'bg-[var(--accent)]/20 text-[var(--accent)]',
    completed: 'bg-[var(--muted)]/20 text-[var(--muted)]',
  };
  return (
    <div className="glass rounded-2xl p-6 animate-fade-in-up hover:scale-[1.01] transition-all duration-300" style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{campaign.domainIcon}</span>
          <div>
            <h3 className="font-semibold text-lg">{campaign.name}</h3>
            <p className="text-sm text-[var(--muted)]">{campaign.domain}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[campaign.status]}`}>
          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
        </span>
      </div>
      <p className="text-sm text-[var(--muted)] mb-4 line-clamp-2">{campaign.description}</p>
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-[var(--muted)]">Data Progress</span>
            <span className="font-medium">{campaign.progress}%</span>
          </div>
          <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--earnings)] rounded-full transition-all duration-500" style={{ width: `${campaign.progress}%` }} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[var(--muted)]">Contributors</p>
            <p className="font-semibold">{formatNumber(campaign.contributors)}</p>
          </div>
          <div>
            <p className="text-[var(--muted)]">vs GPT-4</p>
            <p className="font-semibold text-[var(--earnings)]">+{campaign.gptImprovement}%</p>
          </div>
        </div>
        {campaign.yourStake !== undefined && (
          <div className="pt-3 border-t border-[var(--border)]">
            <p className="text-sm text-[var(--muted)]">Your Stake</p>
            <p className="font-semibold text-[var(--accent)]">{formatPercent(campaign.yourStake)}</p>
          </div>
        )}
      </div>
      <button onClick={() => onContribute(campaign.id)} className="w-full mt-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98]">
        {campaign.status === 'deployed' ? 'View Model' : 'Contribute Data'}
      </button>
    </div>
  );
}

function NFTCard({ contribution }: { contribution: Contribution }) {
  const scoreColor = contribution.qualityScore >= 70 ? 'var(--earnings)' : contribution.qualityScore >= 40 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div className="glass rounded-2xl p-5 animate-fade-in-up hover:scale-[1.02] transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-[var(--muted)]">{contribution.nftId}</span>
        <div className="flex items-center gap-1.5">
          {contribution.teeVerified && (
            <div className="p-1 rounded bg-[var(--earnings)]/10" title="TEE-verified">
              <Lock className="w-3 h-3 text-[var(--earnings)]" />
            </div>
          )}
          <div className="p-1.5 rounded-lg bg-[var(--accent)]/10">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
          </div>
        </div>
      </div>
      <h4 className="font-semibold mb-2">{contribution.campaignName}</h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-[var(--muted)]">Ownership</span>
          <span className="font-medium text-[var(--accent)]">{formatPercent(contribution.ownership)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--muted)]">Quality Score</span>
          <span className="font-medium" style={{ color: scoreColor }}>{contribution.qualityScore}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--muted)]">Files</span>
          <span className="font-medium">{contribution.filesUploaded}</span>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--muted)]">Earned</p>
        <p className="text-lg font-bold text-[var(--earnings)]">{formatTokens(contribution.earnings)}</p>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
        <Globe className="w-3 h-3" />
        <span className="font-mono truncate">{contribution.storageHash}</span>
      </div>
    </div>
  );
}

// ─── Wallet Modal ────────────────────────────────────────────────────────────

function WalletModal({ isOpen, onClose, wallet }: {
  isOpen: boolean; onClose: () => void; wallet: ReturnType<typeof useWallet>;
}) {
  const [connecting, setConnecting] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnect = async (walletId?: string) => {
    setConnecting(true);
    setSelectedWalletId(walletId || null);
    const ok = await wallet.connect(walletId);
    setConnecting(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-2xl p-8 max-w-md w-full animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors">
          <X className="w-5 h-5" />
        </button>
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold">Connect Wallet</h2>
          <p className="text-[var(--muted)] mt-2">Connect to interact with 0G Chain</p>
        </div>

        {wallet.error && (
          <div className="mb-4 p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/20 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-[var(--danger)] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[var(--danger)]">{wallet.error}</p>
          </div>
        )}

        {wallet.detectedWallets.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm text-[var(--muted)] mb-3">Select a wallet to connect:</p>
            {wallet.detectedWallets.map((w) => (
              <button
                key={w.id}
                onClick={() => handleConnect(w.id)}
                disabled={connecting}
                className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-[var(--border)] hover:border-[var(--accent)] transition-all disabled:opacity-50 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-[var(--accent)]" />
                </div>
                <span className="font-medium flex-1 text-left">{w.name}</span>
                {connecting && selectedWalletId === w.id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--muted)]" />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[var(--muted)] text-center">No wallet detected. Install one:</p>
            <div className="grid grid-cols-2 gap-3">
              <a href="https://rabby.io" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-[var(--border)] transition-all">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">R</div>
                <span className="text-sm font-medium">Rabby</span>
              </a>
              <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-[var(--border)] transition-all">
                <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold text-sm">M</div>
                <span className="text-sm font-medium">MetaMask</span>
              </a>
            </div>
            <a href="https://ethereum.org/en/wallets/find-wallet/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] font-medium hover:bg-[var(--accent)]/20 transition-all">
              <ExternalLink className="w-4 h-4" /> Browse More Wallets
            </a>
          </div>
        )}

        <div className="mt-4 p-3 rounded-xl bg-white/5 text-xs text-[var(--muted)] text-center space-y-1">
          <p>0G Chain Testnet — Chain ID 16602</p>
          <p className="font-mono">{ZERO_G_RPC}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Network Banner ──────────────────────────────────────────────────────────

function NetworkBanner({ wallet, onSwitch }: { wallet: ReturnType<typeof useWallet>; onSwitch: () => void }) {
  if (!wallet.address || wallet.isCorrectChain) return null;
  return (
    <div className="bg-[var(--warning)]/10 border-b border-[var(--warning)]/20 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 text-[var(--warning)] flex-shrink-0" />
          <span>Wrong network — MindForge requires 0G Chain (ID 16602)</span>
        </div>
        <button onClick={onSwitch} disabled={wallet.isSwitching} className="px-4 py-1.5 rounded-lg bg-[var(--warning)]/20 text-[var(--warning)] text-sm font-medium hover:bg-[var(--warning)]/30 transition-colors disabled:opacity-50 flex items-center gap-2">
          {wallet.isSwitching ? <><Loader2 className="w-3 h-3 animate-spin" /> Switching...</> : 'Switch to 0G Chain'}
        </button>
      </div>
    </div>
  );
}

// ─── Landing Page ────────────────────────────────────────────────────────────

function LandingPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--accent)]/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[var(--accent)]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-[var(--earnings)]/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="text-center max-w-4xl mx-auto animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 mb-6">
              <Zap className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-sm font-medium">Powered by 0G Decentralized Infrastructure</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              You trained the AI.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-[var(--earnings)]">Now own it.</span>
            </h1>
            <p className="text-xl text-[var(--muted)] mb-8 max-w-2xl mx-auto">
              Upload your expertise. Get ownership. Earn every time your AI gets used.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={() => onNavigate('campaigns')} className="px-8 py-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all hover:scale-105 active:scale-95 animate-pulse-glow">
                Browse Campaigns
              </button>
              <button onClick={() => onNavigate('campaigns')} className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-[var(--border)] font-semibold transition-all hover:scale-105 active:scale-95">
                Start Contributing
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Contributors" value="12,847" icon={Users} trend={23} delay={0} />
          <StatCard label="Earnings Distributed" value="$2.4M" icon={TrendingUp} trend={45} delay={0.1} />
          <StatCard label="Active Campaigns" value="24" icon={Database} delay={0.2} />
          <StatCard label="Models Deployed" value="8" icon={Zap} delay={0.3} />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 animate-fade-in-up">How it Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: 1, title: 'Upload Data', desc: 'Contribute your domain expertise. Files are stored permanently on 0G Storage with an immutable on-chain hash.', icon: Upload, infra: '0G Storage' },
            { step: 2, title: 'Get Ownership', desc: '0G Compute scores your data quality inside a TEE. You receive an on-chain NFT on 0G Chain proving your verifiable stake.', icon: Shield, infra: '0G Compute + 0G Chain' },
            { step: 3, title: 'Earn Passively', desc: 'Every model query generates revenue. Smart contracts on 0G Chain distribute earnings to contributors — provably, permanently.', icon: TrendingUp, infra: '0G Chain Smart Contracts' },
          ].map((item, i) => (
            <div key={item.step} className="glass rounded-2xl p-8 animate-fade-in-up hover:scale-[1.02] transition-all duration-300" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center text-white font-bold text-xl mb-4">
                {item.step}
              </div>
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <p className="text-[var(--muted)] mb-3">{item.desc}</p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-xs font-medium">
                <Zap className="w-3 h-3" /> {item.infra}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold animate-fade-in-up">Featured Campaigns</h2>
          <button onClick={() => onNavigate('campaigns')} className="flex items-center gap-2 text-[var(--accent)] hover:underline">
            View all <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {campaigns.slice(0, 3).map((c, i) => (
            <CampaignCard key={c.id} campaign={c} onContribute={() => onNavigate('contribute')} delay={i * 0.1} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass rounded-2xl p-8 animate-fade-in-up">
          <h2 className="text-2xl font-bold mb-6 text-center">Built on 0G Decentralized Infrastructure</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-3">
                <Database className="w-6 h-6 text-[var(--accent)]" />
              </div>
              <h4 className="font-semibold mb-1">0G Storage</h4>
              <p className="text-sm text-[var(--muted)]">Permanent, decentralized file storage. Every data contribution has an immutable on-chain root hash.</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--earnings)]/10 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6 text-[var(--earnings)]" />
              </div>
              <h4 className="font-semibold mb-1">0G Compute</h4>
              <p className="text-sm text-[var(--muted)]">TEE-verified inference for AI quality scoring. No one can tamper with your score — it is cryptographically proven.</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-[var(--text)]" />
              </div>
              <h4 className="font-semibold mb-1">0G Chain</h4>
              <p className="text-sm text-[var(--muted)]">EVM-compatible L1. Ownership NFTs, revenue distribution, and governance — all on-chain, all verifiable.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold">MindForge</span>
            </div>
            <p className="text-sm text-[var(--muted)]">Powered by 0G Decentralized Infrastructure</p>
            <p className="text-sm text-[var(--muted)]">Your data. Your model. Your earnings.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Campaigns Page ──────────────────────────────────────────────────────────

function CampaignsPage({ onContribute }: { onContribute: (id: string) => void }) {
  const [domainFilter, setDomainFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const domains = ['all', ...new Set(campaigns.map(c => c.domain))];
  const statuses = ['all', 'active', 'deployed', 'completed'];

  const filteredCampaigns = campaigns.filter(c => {
    const matchesDomain = domainFilter === 'all' || c.domain === domainFilter;
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDomain && matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Active Campaigns</h1>
          <p className="text-[var(--muted)] mt-1">Contribute data to train domain-specific AI models</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
          <input type="text" placeholder="Search campaigns..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none w-64" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--muted)]" />
          <select value={domainFilter} onChange={e => setDomainFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-sm">
            {domains.map(d => <option key={d} value={d}>{d === 'all' ? 'All Domains' : d}</option>)}
          </select>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-sm">
          {statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCampaigns.map((c, i) => (
          <CampaignCard key={c.id} campaign={c} onContribute={onContribute} delay={i * 0.05} />
        ))}
      </div>

      {filteredCampaigns.length === 0 && (
        <div className="text-center py-16">
          <Database className="w-12 h-12 text-[var(--muted)] mx-auto mb-4" />
          <p className="text-[var(--muted)]">No campaigns match your filters</p>
        </div>
      )}
    </div>
  );
}

// ─── Contribute Page ─────────────────────────────────────────────────────────

function ContributePage({ onBack, wallet, onOpenWalletModal }: {
  onBack: () => void; wallet: ReturnType<typeof useWallet>; onOpenWalletModal: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [teeAttestation, setTeeAttestation] = useState<string | null>(null);
  const [storageHash, setStorageHash] = useState<string | null>(null);
  const [estimatedOwnership, setEstimatedOwnership] = useState<number | null>(null);
  const [minting, setMinting] = useState(false);
  const [complete, setComplete] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [sampleText, setSampleText] = useState('');
  const [previewScore, setPreviewScore] = useState<number | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [mintResult, setMintResult] = useState<{ nftId: string; txHash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const campaign = campaigns[0];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) setFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    setError(null);
    setUploading(true);
    try {
      const result = await uploadTo0GStorage(files, setUploadProgress);
      setStorageHash(result.rootHash);
      setUploading(false);
      setScoring(true);
      const scoreResult = await scoreWith0GCompute('uploaded data');
      let animatedScore = 0;
      const targetScore = scoreResult.score;
      const interval = setInterval(() => {
        animatedScore += Math.ceil((targetScore - animatedScore) / 4);
        setQualityScore(animatedScore);
        if (animatedScore >= targetScore) {
          clearInterval(interval);
          setScoring(false);
          setTeeAttestation(scoreResult.teeAttestation);
          setEstimatedOwnership(0.0023 + Math.random() * 0.001);
        }
      }, 80);
    } catch {
      setError('Upload failed. Please try again.');
      setUploading(false);
      setScoring(false);
    }
  };

  const handleMint = async () => {
    if (!wallet.address) { onOpenWalletModal(); return; }
    if (!wallet.isCorrectChain) {
      const switched = await wallet.switchTo0GChain();
      if (!switched) return;
    }
    setError(null);
    setMinting(true);
    try {
      const result = await mintOwnershipNFT(wallet, campaign.id, estimatedOwnership || 0.0028);
      if (result) { setMintResult(result); setMinting(false); setComplete(true); }
      else { setError('Minting failed — transaction was rejected or invalid.'); setMinting(false); }
    } catch { setError('Minting failed. Please try again.'); setMinting(false); }
  };

  const handlePreviewScore = async () => {
    if (sampleText.length < 50) return;
    setPreviewLoading(true);
    const result = await scoreWith0GCompute(sampleText);
    setPreviewScore(result.score);
    setPreviewLoading(false);
  };

  const getScoreColor = (s: number) => s >= 70 ? 'text-[var(--earnings)]' : s >= 40 ? 'text-[var(--warning)]' : 'text-[var(--danger)]';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] mb-6 transition-colors">
        <ChevronRight className="w-4 h-4 rotate-180" /> Back to Campaigns
      </button>

      <div className="glass rounded-2xl p-8 mb-8 animate-fade-in-up">
        <div className="flex items-start gap-4 mb-6">
          <span className="text-4xl">{campaign.domainIcon}</span>
          <div>
            <h1 className="text-2xl font-bold">{campaign.name}</h1>
            <p className="text-[var(--muted)]">{campaign.domain} — {formatNumber(campaign.contributors)} contributors</p>
          </div>
        </div>
        <p className="text-[var(--muted)] mb-4">{campaign.description}</p>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-xl bg-[var(--accent)]/10">
            <p className="text-2xl font-bold text-[var(--accent)]">{campaign.progress}%</p>
            <p className="text-xs text-[var(--muted)]">Progress</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--earnings)]/10">
            <p className="text-2xl font-bold text-[var(--earnings)]">+{campaign.gptImprovement}%</p>
            <p className="text-xs text-[var(--muted)]">vs GPT-4</p>
          </div>
          <div className="p-3 rounded-xl bg-white/5">
            <p className="text-2xl font-bold">{formatNumber(campaign.contributors)}</p>
            <p className="text-xs text-[var(--muted)]">Contributors</p>
          </div>
        </div>
      </div>

      {!complete ? (
        <>
          {!wallet.address && (
            <div className="glass rounded-2xl p-6 mb-6 border border-[var(--warning)]/30 bg-[var(--warning)]/5 animate-fade-in-up">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[var(--warning)] flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-[var(--warning)]">Wallet Not Connected</p>
                  <p className="text-sm text-[var(--muted)] mt-1">Connect your wallet to submit contributions and receive ownership NFTs on 0G Chain.</p>
                </div>
                <button onClick={onOpenWalletModal} className="px-4 py-2 rounded-lg bg-[var(--warning)]/20 text-[var(--warning)] text-sm font-medium hover:bg-[var(--warning)]/30 transition-colors">Connect</button>
              </div>
            </div>
          )}

          {wallet.address && !wallet.isCorrectChain && (
            <div className="glass rounded-2xl p-6 mb-6 border border-[var(--warning)]/30 bg-[var(--warning)]/5 animate-fade-in-up">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[var(--warning)] flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-[var(--warning)]">Wrong Network</p>
                  <p className="text-sm text-[var(--muted)] mt-1">Switch to 0G Chain (ID 16602) to mint ownership NFTs.</p>
                </div>
                <button onClick={wallet.switchTo0GChain} disabled={wallet.isSwitching} className="px-4 py-2 rounded-lg bg-[var(--warning)]/20 text-[var(--warning)] text-sm font-medium hover:bg-[var(--warning)]/30 transition-colors disabled:opacity-50 flex items-center gap-2">
                  {wallet.isSwitching ? <><Loader2 className="w-3 h-3 animate-spin" /> Switching...</> : 'Switch'}
                </button>
              </div>
            </div>
          )}

          <div className="glass rounded-2xl p-8 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Upload Your Data</h2>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-xs font-medium">
                <Database className="w-3 h-3" /> 0G Storage
              </span>
            </div>
            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-[var(--border)]'}`} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
              <Upload className="w-10 h-10 text-[var(--muted)] mx-auto mb-4" />
              <p className="text-[var(--muted)] mb-2">Drag and drop files here, or click to browse</p>
              <p className="text-xs text-[var(--muted)]">Supports PDF, CSV, JSONL, TXT (max 50MB per file)</p>
              <input type="file" multiple accept=".pdf,.csv,.jsonl,.txt" onChange={handleFileChange} className="hidden" id="file-upload" />
              <label htmlFor="file-upload" className="inline-block mt-4 px-4 py-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] cursor-pointer hover:bg-[var(--accent)]/20 transition-colors">Browse Files</label>
            </div>
            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[var(--muted)]" />
                      <span className="text-sm">{f.name}</span>
                      <span className="text-xs text-[var(--muted)]">({(f.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4 text-[var(--muted)]" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass rounded-2xl p-8 mb-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Live Quality Preview</h2>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--earnings)]/10 text-[var(--earnings)] text-xs font-medium">
                <Lock className="w-3 h-3" /> 0G Compute (TEE)
              </span>
            </div>
            <p className="text-sm text-[var(--muted)] mb-3">Paste a sample — 0G Compute will score it inside a Trusted Execution Environment</p>
            <textarea value={sampleText} onChange={e => { setSampleText(e.target.value); setPreviewScore(null); }} placeholder="Paste sample data here..." className="w-full h-32 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none resize-none font-mono text-sm" />
            <div className="flex items-center justify-between mt-4">
              <button onClick={handlePreviewScore} disabled={sampleText.length < 50 || previewLoading} className="px-4 py-2 rounded-lg bg-[var(--earnings)]/10 text-[var(--earnings)] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--earnings)]/20 transition-colors flex items-center gap-2">
                {previewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                {previewLoading ? 'Scoring via TEE...' : 'Analyze Sample'}
              </button>
              {previewScore !== null && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--earnings)]"><Lock className="w-3 h-3" /> TEE-verified</div>
                  <span className="text-sm text-[var(--muted)]">Score:</span>
                  <span className={`text-xl font-bold ${getScoreColor(previewScore)}`}>{previewScore}</span>
                </div>
              )}
            </div>
          </div>

          {(uploading || scoring || qualityScore !== null) && (
            <div className="glass rounded-2xl p-8 mb-6 animate-fade-in-up">
              <h2 className="text-lg font-semibold mb-4">Processing Pipeline</h2>
              <div className="flex items-center gap-2 mb-6">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${storageHash ? 'bg-[var(--earnings)]/20 text-[var(--earnings)]' : uploading ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-white/5 text-[var(--muted)]'}`}>
                  {storageHash ? <Check className="w-3 h-3" /> : uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
                  0G Storage
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--muted)]" />
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${teeAttestation ? 'bg-[var(--earnings)]/20 text-[var(--earnings)]' : scoring ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-white/5 text-[var(--muted)]'}`}>
                  {teeAttestation ? <Check className="w-3 h-3" /> : scoring ? <Loader2 className="w-3 h-3 animate-spin" /> : <Lock className="w-3 h-3" />}
                  0G Compute
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--muted)]" />
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${complete ? 'bg-[var(--earnings)]/20 text-[var(--earnings)]' : minting ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-white/5 text-[var(--muted)]'}`}>
                  {complete ? <Check className="w-3 h-3" /> : minting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                  0G Chain NFT
                </div>
              </div>

              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading to 0G Storage (decentralized, permanent)...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--accent)] rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {scoring && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--earnings)]/5">
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--earnings)]" />
                  <div>
                    <span className="font-medium">0G Compute: Scoring data quality in TEE...</span>
                    <p className="text-xs text-[var(--muted)] mt-0.5">Trusted Execution Environment ensures tamper-proof scoring</p>
                  </div>
                </div>
              )}

              {qualityScore !== null && !scoring && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--muted)]">Quality Score (TEE-verified)</span>
                    <span className={`text-3xl font-bold ${getScoreColor(qualityScore)}`}>{qualityScore}</span>
                  </div>
                  {teeAttestation && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--earnings)]/5 text-xs">
                      <Lock className="w-4 h-4 text-[var(--earnings)]" />
                      <span className="text-[var(--muted)]">TEE Attestation:</span>
                      <span className="font-mono text-[var(--earnings)] truncate">{teeAttestation}</span>
                    </div>
                  )}
                  {storageHash && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--accent)]/5 text-xs">
                      <Database className="w-4 h-4 text-[var(--accent)]" />
                      <span className="text-[var(--muted)]">Storage Root Hash:</span>
                      <span className="font-mono text-[var(--accent)] truncate">{storageHash}</span>
                    </div>
                  )}
                  {estimatedOwnership !== null && (
                    <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--earnings)]/10">
                      <div>
                        <p className="text-sm text-[var(--muted)]">Estimated Ownership (on-chain)</p>
                        <p className="text-2xl font-bold text-[var(--earnings)]">{formatPercent(estimatedOwnership)}</p>
                      </div>
                      <Shield className="w-8 h-8 text-[var(--earnings)]" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="glass rounded-2xl p-4 mb-6 border border-[var(--danger)]/30 bg-[var(--danger)]/5">
              <div className="flex items-center gap-2 text-[var(--danger)]"><AlertCircle className="w-5 h-5" /><span>{error}</span></div>
            </div>
          )}

          <button
            onClick={files.length > 0 && qualityScore === null ? handleUpload : qualityScore !== null ? handleMint : undefined}
            disabled={files.length === 0 || minting || uploading || scoring}
            className="w-full py-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {minting ? <><Loader2 className="w-5 h-5 animate-spin" /> Minting NFT on 0G Chain...</>
            : qualityScore !== null ? <><Shield className="w-5 h-5" /> Claim Ownership NFT on 0G Chain</>
            : uploading ? <><Database className="w-5 h-5 animate-pulse" /> Uploading to 0G Storage...</>
            : 'Submit Contribution'}
          </button>
        </>
      ) : (
        <div className="glass rounded-2xl p-12 text-center animate-fade-in-up">
          <div className="w-20 h-20 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-[var(--earnings)]" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Contribution Complete!</h2>
          <p className="text-[var(--muted)] mb-6">Your ownership NFT has been minted on 0G Chain</p>
          <div className="space-y-3 max-w-sm mx-auto">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--accent)]/10 text-sm">
              <span className="text-[var(--muted)]">NFT ID</span>
              <span className="font-mono">{mintResult?.nftId || '0x7a3b...f29c'}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--earnings)]/10 text-sm">
              <span className="text-[var(--muted)]">TX Hash</span>
              <a href={`${ZERO_G_EXPLORER}/tx/${mintResult?.txHash || '0xabc'}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[var(--earnings)] hover:underline flex items-center gap-1">
                {mintResult?.txHash ? `${mintResult.txHash.slice(0, 10)}...` : '0xabc123...'} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 text-sm">
              <span className="text-[var(--muted)]">Storage Hash</span>
              <span className="font-mono text-[var(--accent)] truncate">{storageHash}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--earnings)]/5 text-sm">
              <span className="text-[var(--muted)]">TEE Verified</span>
              <span className="flex items-center gap-1 text-[var(--earnings)]"><Lock className="w-4 h-4" /> Attested</span>
            </div>
          </div>
          <div className="mt-8 p-4 rounded-xl bg-[var(--earnings)]/10 inline-block">
            <p className="text-sm text-[var(--muted)]">Your Ownership Stake</p>
            <p className="text-3xl font-bold text-[var(--earnings)]">{formatPercent(estimatedOwnership || 0.0028)}</p>
          </div>
          <button onClick={onBack} className="block mx-auto mt-8 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all">View Your Dashboard</button>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard Page ──────────────────────────────────────────────────────────

function DashboardPage({ wallet, onOpenWalletModal }: {
  wallet: ReturnType<typeof useWallet>; onOpenWalletModal: () => void;
}) {
  const [earnings, setEarnings] = useState(847.23);
  const [pendingClaim, setPendingClaim] = useState(124.56);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [claimTxHash, setClaimTxHash] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setEarnings(prev => prev + Math.random() * 0.05);
      setPendingClaim(prev => prev + Math.random() * 0.02);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleClaim = async () => {
    if (!wallet.address) { onOpenWalletModal(); return; }
    if (!wallet.isCorrectChain) { await wallet.switchTo0GChain(); return; }
    setClaiming(true);
    const result = await claimEarningsViaContract(wallet, pendingClaim);
    if (result) { setClaimTxHash(result.txHash); setClaiming(false); setClaimed(true); setPendingClaim(0); }
    else { setClaiming(false); }
  };

  if (!wallet.address) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="glass rounded-2xl p-12 max-w-md mx-auto animate-fade-in-up">
          <Wallet className="w-16 h-16 text-[var(--accent)] mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-[var(--muted)] mb-6">View your contributions, ownership stakes, and earnings on 0G Chain</p>
          <button onClick={onOpenWalletModal} className="px-8 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all hover:scale-105">Connect Wallet</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Your Dashboard</h1>
          <div className="flex items-center gap-3 mt-1">
            <p className="font-mono text-sm text-[var(--muted)]">{truncateAddress(wallet.address)}</p>
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs ${wallet.isCorrectChain ? 'bg-[var(--earnings)]/10 text-[var(--earnings)]' : 'bg-[var(--warning)]/10 text-[var(--warning)]'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${wallet.isCorrectChain ? 'bg-[var(--earnings)]' : 'bg-[var(--warning)]'}`} />
              {wallet.isCorrectChain ? '0G Chain' : 'Wrong Network'}
            </div>
            {wallet.connectedWalletName && <span className="text-xs text-[var(--muted)]">via {wallet.connectedWalletName}</span>}
            <span className="text-xs text-[var(--muted)]">{wallet.balance} 0G</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!wallet.isCorrectChain && (
            <button onClick={wallet.switchTo0GChain} disabled={wallet.isSwitching} className="px-4 py-2 rounded-xl bg-[var(--warning)]/10 text-[var(--warning)] text-sm font-medium hover:bg-[var(--warning)]/20 transition-colors disabled:opacity-50 flex items-center gap-2">
              {wallet.isSwitching ? <><Loader2 className="w-3 h-3 animate-spin" /> Switching...</> : 'Switch to 0G Chain'}
            </button>
          )}
          <button onClick={wallet.disconnect} className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-[var(--border)] text-sm transition-colors">Disconnect</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Earned" value={formatTokens(earnings)} icon={TrendingUp} trend={12} delay={0} />
        <StatCard label="Pending Claim" value={formatTokens(pendingClaim)} icon={Wallet} delay={0.1} />
        <StatCard label="Total Ownership" value="0.012%" icon={PieChart} delay={0.2} />
        <StatCard label="Contributions" value="3" icon={Database} delay={0.3} />
      </div>

      <div className="glass rounded-2xl p-6 mb-8 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold mb-1 flex items-center gap-2">
              Claimable Earnings
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-xs font-medium">
                <Shield className="w-3 h-3" /> Smart Contract
              </span>
            </h3>
            <p className="text-3xl font-bold text-[var(--earnings)]">{formatTokens(pendingClaim)}</p>
            <p className="text-sm text-[var(--muted)]">≈ ${(pendingClaim * 0.05).toFixed(2)} USD</p>
          </div>
          {claimed ? (
            <div className="text-right">
              <div className="flex items-center gap-2 text-[var(--earnings)]"><CheckCircle className="w-5 h-5" /><span>Claimed Successfully!</span></div>
              {claimTxHash && (
                <a href={`${ZERO_G_EXPLORER}/tx/${claimTxHash}`} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-[var(--accent)] hover:underline mt-1 inline-flex items-center gap-1">
                  View on Explorer <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ) : (
            <button onClick={handleClaim} disabled={claiming || pendingClaim < 1 || !wallet.isCorrectChain} className="px-6 py-3 rounded-xl bg-[var(--earnings)] hover:bg-[var(--earnings)]/80 text-white font-semibold transition-all disabled:opacity-50 flex items-center gap-2">
              {claiming ? <><Loader2 className="w-5 h-5 animate-spin" /> Signing on 0G Chain...</> : <><Download className="w-5 h-5" /> Claim All</>}
            </button>
          )}
        </div>
      </div>

      <div className="glass rounded-2xl p-6 mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <h3 className="font-semibold mb-4">My Contributions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="text-left py-3 px-2 text-[var(--muted)] font-medium">Campaign</th>
                <th className="text-left py-3 px-2 text-[var(--muted)] font-medium">Files</th>
                <th className="text-left py-3 px-2 text-[var(--muted)] font-medium">Quality</th>
                <th className="text-left py-3 px-2 text-[var(--muted)] font-medium">Ownership</th>
                <th className="text-left py-3 px-2 text-[var(--muted)] font-medium">TEE</th>
                <th className="text-right py-3 px-2 text-[var(--muted)] font-medium">Earnings</th>
              </tr>
            </thead>
            <tbody>
              {mockContributions.map((c, i) => (
                <tr key={i} className="border-b border-[var(--border)] hover:bg-white/5 transition-colors">
                  <td className="py-4 px-2 font-medium">{c.campaignName}</td>
                  <td className="py-4 px-2">{c.filesUploaded}</td>
                  <td className="py-4 px-2"><span className={c.qualityScore >= 70 ? 'text-[var(--earnings)]' : c.qualityScore >= 40 ? 'text-[var(--warning)]' : 'text-[var(--danger)]'}>{c.qualityScore}</span></td>
                  <td className="py-4 px-2 text-[var(--accent)]">{formatPercent(c.ownership)}</td>
                  <td className="py-4 px-2">{c.teeVerified ? <span className="flex items-center gap-1 text-[var(--earnings)]"><Lock className="w-3 h-3" /> Verified</span> : <span className="text-[var(--muted)]">—</span>}</td>
                  <td className="py-4 px-2 text-right text-[var(--earnings)]">{formatTokens(c.earnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <h3 className="font-semibold mb-4">My Ownership NFTs</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockContributions.map((c, i) => <NFTCard key={i} contribution={c} />)}
        </div>
      </div>
    </div>
  );
}

// ─── Model Page ──────────────────────────────────────────────────────────────

function ModelPage({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const campaign = campaigns[2];

  const handleQuery = async () => {
    if (!query.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setResponse('Based on analysis of the financial report, the key findings are:\n\n1. Revenue increased by 23% YoY, primarily driven by expansion in the APAC region.\n2. Operating margins improved from 18.2% to 21.4% due to cost optimization initiatives.\n3. Free cash flow of $2.3B indicates strong liquidity position.\n4. Risk factors include increased regulatory scrutiny in EU markets and supply chain dependencies.\n\nRecommendation: The financial health appears strong with sustainable growth trajectory.');
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] mb-6 transition-colors">
        <ChevronRight className="w-4 h-4 rotate-180" /> Back to Campaigns
      </button>

      <div className="glass rounded-2xl p-8 mb-8 animate-fade-in-up">
        <div className="flex items-start gap-4 mb-6">
          <span className="text-4xl">{campaign.domainIcon}</span>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold">{campaign.name}</h1>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--accent)]/20 text-[var(--accent)]">Deployed</span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--earnings)]/10 text-[var(--earnings)] text-xs"><Lock className="w-3 h-3" /> TEE-verified</span>
            </div>
            <p className="text-[var(--muted)]">{campaign.description}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[var(--earnings)]/10 text-center">
            <p className="text-2xl font-bold text-[var(--earnings)]">+{campaign.gptImprovement}%</p>
            <p className="text-xs text-[var(--muted)]">vs GPT-4 Baseline</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-2xl font-bold">{formatNumber(campaign.totalQueries || 0)}</p>
            <p className="text-xs text-[var(--muted)]">Total Queries</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-2xl font-bold">{formatNumber(campaign.contributors)}</p>
            <p className="text-xs text-[var(--muted)]">Contributors</p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--accent)]/10 text-center">
            <p className="text-2xl font-bold text-[var(--accent)]">${formatNumber(campaign.revenue || 0)}</p>
            <p className="text-xs text-[var(--muted)]">Revenue Distributed</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1"><Database className="w-3 h-3" /> Storage: <span className="font-mono text-[var(--accent)]">{campaign.storageRootHash}</span></span>
          <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Model: <span className="font-mono text-[var(--accent)]">{campaign.modelAddress}</span></span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-[var(--accent)]" />
            Live Query Interface
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--earnings)]/10 text-[var(--earnings)] text-xs font-medium ml-auto"><Lock className="w-3 h-3" /> 0G Compute</span>
          </h3>
          <textarea value={query} onChange={e => setQuery(e.target.value)} placeholder="Ask a question about financial reports..." className="w-full h-32 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none resize-none" />
          <button onClick={handleQuery} disabled={loading || !query.trim()} className="w-full mt-4 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Running on 0G Compute...</> : <><Zap className="w-5 h-5" /> Query Model</>}
          </button>
          {response && (
            <div className="mt-4 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
              <p className="text-sm whitespace-pre-line">{response}</p>
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--earnings)]" />
            Contributor Leaderboard
          </h3>
          <div className="space-y-3">
            {leaderboard.map((entry, i) => (
              <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${i === 0 ? 'bg-[var(--earnings)]/10' : 'bg-white/5'}`}>
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-[var(--earnings)] text-white' : 'bg-[var(--border)]'}`}>{entry.rank}</span>
                  <span className="font-mono text-sm">{entry.address}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[var(--earnings)]">{formatTokens(entry.earnings)}</p>
                  <p className="text-xs text-[var(--muted)]">{formatPercent(entry.ownership)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 mt-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <h3 className="font-semibold mb-4">Benchmark: MindForge vs GPT-4</h3>
        <div className="space-y-4">
          {[
            { task: 'SEC Filing Analysis', mindforge: 94, gpt4: 67 },
            { task: 'Earnings Prediction', mindforge: 87, gpt4: 71 },
            { task: 'Risk Assessment', mindforge: 91, gpt4: 68 },
            { task: 'Sentiment Analysis', mindforge: 82, gpt4: 79 },
          ].map((item, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm mb-1">
                <span>{item.task}</span>
                <span className="text-[var(--earnings)]">+{item.mindforge - item.gpt4}%</span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 h-3 bg-[var(--border)] rounded-full overflow-hidden">
                  <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: `${item.mindforge}%` }} />
                </div>
                <div className="flex-1 h-3 bg-[var(--border)] rounded-full overflow-hidden">
                  <div className="h-full bg-[var(--muted)]/50 rounded-full" style={{ width: `${item.gpt4}%` }} />
                </div>
              </div>
              <div className="flex justify-between text-xs text-[var(--muted)] mt-1">
                <span>MindForge: {item.mindforge}%</span>
                <span>GPT-4: {item.gpt4}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState('landing');
  const [isDark, setIsDark] = useState(true);
  const [showWalletModal, setShowWalletModal] = useState(false);

  const wallet = useWallet();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  };

  const navigateTo = (p: string) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  const handleContribute = (id: string) => {
    navigateTo('contribute');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--bg)]/80 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button onClick={() => navigateTo('landing')} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">MindForge</span>
            </button>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'landing', label: 'Home' },
                { id: 'campaigns', label: 'Campaigns' },
                { id: 'dashboard', label: 'Dashboard' },
              ].map(item => (
                <button key={item.id} onClick={() => navigateTo(item.id)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${page === item.id ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/5'}`}>
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-white/5 transition-colors">
                {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
              {wallet.address ? (
                <button onClick={() => navigateTo('dashboard')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] font-mono text-sm">
                  <div className={`w-2 h-2 rounded-full ${wallet.isCorrectChain ? 'bg-[var(--earnings)]' : 'bg-[var(--warning)]'}`} />
                  {truncateAddress(wallet.address)}
                </button>
              ) : (
                <button onClick={() => setShowWalletModal(true)} className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white text-sm font-medium transition-all">
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <NetworkBanner wallet={wallet} onSwitch={wallet.switchTo0GChain} />

      <WalletModal isOpen={showWalletModal} onClose={() => setShowWalletModal(false)} wallet={wallet} />

      {page === 'landing' && <LandingPage onNavigate={navigateTo} />}
      {page === 'campaigns' && <CampaignsPage onContribute={handleContribute} />}
      {page === 'contribute' && <ContributePage onBack={() => navigateTo('campaigns')} wallet={wallet} onOpenWalletModal={() => setShowWalletModal(true)} />}
      {page === 'dashboard' && <DashboardPage wallet={wallet} onOpenWalletModal={() => setShowWalletModal(true)} />}
      {page === 'model' && <ModelPage onBack={() => navigateTo('campaigns')} />}
    </div>
  );
}
