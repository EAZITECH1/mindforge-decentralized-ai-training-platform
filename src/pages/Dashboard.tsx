import { useState, useEffect } from 'react';
import { Wallet, ExternalLink, Check, Loader2, TrendingUp, X } from 'lucide-react';
import { mockContributions, mockEarningsHistory } from '../data/mockData';
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseAbi } from 'viem';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const REWARDS_CONTRACT_ADDRESS = '0xabcdef1234567890abcdef1234567890abcdef12' as `0x${string}`;
const REWARDS_ABI = parseAbi(['function claimRewards() public']);

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { writeContract, data: txHash, isPending: isWriting, error: writeError, reset: resetWrite } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash: txHash });

  const [showClaimModal, setShowClaimModal] = useState(false);
  const [liveEarnings, setLiveEarnings] = useState(847.35);
  const [pendingClaim, setPendingClaim] = useState(124);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [claimState, setClaimState] = useState<'idle' | 'confirming' | 'claiming' | 'success'>('idle');

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveEarnings(prev => prev + Math.random() * 0.05);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (txHash && !isConfirmed) {
      setClaimState('claiming');
    }
  }, [txHash, isConfirmed]);

  useEffect(() => {
    if (isConfirmed && txHash) {
      setClaimState('success');
      setPendingClaim(0);
    }
  }, [isConfirmed, txHash]);

  useEffect(() => {
    if (writeError) {
      setClaimState('idle');
    }
  }, [writeError]);

  const handleClaim = async () => {
    if (!address) return;
    
    setClaimState('confirming');
    writeContract({
      address: REWARDS_CONTRACT_ADDRESS,
      abi: REWARDS_ABI,
      functionName: 'claimRewards',
    });
  };

  const handleCloseModal = () => {
    if (claimState === 'idle' || claimState === 'success') {
      setShowClaimModal(false);
      setClaimState('idle');
      resetWrite?.();
    }
  };

  const truncateAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const usdEquivalent = (liveEarnings * 0.05).toFixed(2);

  const handleConnect = (connector: typeof connectors[0]) => {
    connect({ connector });
    setShowWalletModal(false);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!isConnected || !address ? (
          <div className="card p-12 text-center animate-fade-in-up">
            <Wallet className="w-16 h-16 mx-auto mb-4 text-[var(--muted)]" />
            <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
            <p className="text-[var(--muted)] mb-6">View your contributions, earnings, and NFT ownership</p>
            <button
              onClick={() => setShowWalletModal(true)}
              className="px-8 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all hover:scale-105"
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
                <p className="text-[var(--muted)] mono text-sm">{truncateAddress(address)}</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--earnings)]/10 border border-[var(--earnings)]/20">
                <span className="w-2 h-2 rounded-full bg-[var(--earnings)] animate-pulse" />
                <span className="text-sm text-[var(--earnings)]">Connected to 0G Chain</span>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">Total Earnings</h2>
                  <span className="text-xs text-[var(--muted)] flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Live ticker
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold mono text-[var(--earnings)]">{liveEarnings.toFixed(2)}</span>
                  <span className="text-xl text-[var(--earnings)]">0G</span>
                </div>
                <p className="text-sm text-[var(--muted)] mb-6">≈ ${usdEquivalent} USD</p>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockEarningsHistory}>
                      <defs>
                        <linearGradient id="earningsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }}
                        labelStyle={{ color: '#e2e8f0' }}
                        formatter={(value: number) => [`${value.toFixed(2)} 0G`, 'Earnings']}
                      />
                      <Area type="monotone" dataKey="earnings" stroke="#10b981" fill="url(#earningsGradient)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-6">
                <h2 className="text-lg font-bold mb-4">Pending Claim</h2>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl font-bold mono">{pendingClaim}</span>
                  <span className="text-lg text-[var(--muted)]">0G</span>
                </div>
                <p className="text-sm text-[var(--muted)] mb-4">≈ ${(pendingClaim * 0.05).toFixed(2)} USD</p>
                <button
                  onClick={() => setShowClaimModal(true)}
                  disabled={pendingClaim === 0}
                  className="w-full py-3 rounded-xl bg-[var(--earnings)] hover:bg-[var(--earnings)]/80 text-white font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Claim All
                </button>
              </div>
            </div>

            <div className="card p-6 mb-8 overflow-hidden">
              <h2 className="text-lg font-bold mb-4">My Contributions</h2>
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">Campaign</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">Files</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">Quality</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">Ownership</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">Earnings</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[var(--muted)]">NFT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockContributions.map((contrib, i) => (
                      <tr key={i} className="border-b border-[var(--border)] hover:bg-white/5 transition-colors">
                        <td className="py-4 px-4">
                          <span className="font-medium">{contrib.campaignName}</span>
                        </td>
                        <td className="py-4 px-4 mono">{contrib.filesUploaded}</td>
                        <td className="py-4 px-4">
                          <span className={`mono font-medium ${
                            contrib.qualityScore >= 70 ? 'text-[var(--earnings)]' :
                            contrib.qualityScore >= 40 ? 'text-yellow-500' : 'text-red-500'
                          }`}>
                            {contrib.qualityScore}/100
                          </span>
                        </td>
                        <td className="py-4 px-4 mono text-[var(--accent)]">{contrib.ownership.toFixed(4)}%</td>
                        <td className="py-4 px-4 mono text-[var(--earnings)]">{contrib.earnings.toFixed(2)} 0G</td>
                        <td className="py-4 px-4">
                          {contrib.nftId && (
                            <a
                              href={`https://chainscan-galileo.0g.ai/token/0x1234567890abcdef1234567890abcdef12345678/instance/${contrib.nftId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
                            >
                              #{contrib.nftId}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4">NFT Gallery</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockContributions.filter(c => c.nftId).map((contrib, i) => (
                  <div 
                    key={i} 
                    className="aspect-square rounded-xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--earnings)]/20 p-4 flex flex-col justify-between relative overflow-hidden group animate-fade-in-up hover:scale-105 transition-transform"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative">
                      <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-2">
                        <span className="text-lg font-bold">{contrib.nftId}</span>
                      </div>
                      <p className="text-xs text-[var(--muted)]">Ownership NFT</p>
                    </div>
                    <div className="relative">
                      <p className="font-bold text-sm">{contrib.campaignName}</p>
                      <p className="text-xs text-[var(--muted)]">{contrib.ownership.toFixed(4)}% ownership</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {showClaimModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
            <div className="card p-8 max-w-md w-full text-center">
              {claimState === 'idle' && !writeError && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-[var(--earnings)]" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Claim Rewards</h2>
                  <p className="text-[var(--muted)] mb-6">
                    Claim {pendingClaim} 0G tokens to your wallet
                  </p>
                  <div className="p-4 rounded-lg bg-[var(--surface)] mb-6">
                    <p className="text-xs text-[var(--muted)] mb-1">You will receive</p>
                    <p className="text-2xl font-bold mono text-[var(--earnings)]">{pendingClaim} 0G</p>
                    <p className="text-xs text-[var(--muted)]">≈ ${(pendingClaim * 0.05).toFixed(2)} USD</p>
                  </div>
                  <button
                    onClick={handleClaim}
                    className="w-full py-3 rounded-xl bg-[var(--earnings)] hover:bg-[var(--earnings)]/80 text-white font-semibold transition-all"
                  >
                    Confirm Claim
                  </button>
                  <button
                    onClick={handleCloseModal}
                    className="mt-4 text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                  >
                    Cancel
                  </button>
                </>
              )}

              {writeError && claimState === 'idle' && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                    <X className="w-8 h-8 text-red-500" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2 text-red-400">Transaction Failed</h2>
                  <p className="text-[var(--muted)] mb-6">
                    The transaction was rejected or failed. Please try again.
                  </p>
                  <button
                    onClick={() => { resetWrite?.(); setClaimState('idle'); }}
                    className="w-full py-3 rounded-xl bg-[var(--earnings)] hover:bg-[var(--earnings)]/80 text-white font-semibold transition-all"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={handleCloseModal}
                    className="mt-4 text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                  >
                    Cancel
                  </button>
                </>
              )}

              {claimState === 'confirming' && !txHash && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Confirm in wallet...</h2>
                  <p className="text-[var(--muted)] mb-6">
                    Please confirm the transaction in your wallet to claim your rewards
                  </p>
                  <div className="p-4 rounded-lg bg-[var(--surface)] max-w-sm mx-auto">
                    <p className="text-xs text-[var(--muted)] mb-1">Claiming from</p>
                    <p className="mono text-sm text-[var(--accent)]">{REWARDS_CONTRACT_ADDRESS}</p>
                  </div>
                </>
              )}

              {claimState === 'claiming' && txHash && !isConfirmed && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-[var(--earnings)] animate-spin" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Claiming...</h2>
                  <p className="text-[var(--muted)] mb-6">
                    Transaction submitted, awaiting confirmation on 0G Chain
                  </p>
                  <div className="p-4 rounded-lg bg-[var(--surface)] max-w-sm mx-auto mb-4">
                    <p className="text-xs text-[var(--muted)] mb-1">Transaction Hash</p>
                    <p className="mono text-sm text-[var(--accent)] break-all">{txHash}</p>
                  </div>
                  <div className="w-full max-w-xs mx-auto">
                    <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div className="h-full progress-bar animate-pulse" style={{ width: '60%' }} />
                    </div>
                    <p className="text-sm text-[var(--muted)] mt-2">Confirming...</p>
                  </div>
                </>
              )}

              {claimState === 'success' && txHash && (
                <>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center">
                    <Check className="w-8 h-8 text-[var(--earnings)]" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2 text-[var(--earnings)]">Claimed!</h2>
                  <p className="text-[var(--muted)] mb-4">Your rewards have been transferred to your wallet</p>
                  <div className="p-4 rounded-lg bg-[var(--surface)] mb-2">
                    <p className="text-xs text-[var(--muted)] mb-1">Transaction Hash</p>
                    <a
                      href={`https://chainscan-galileo.0g.ai/tx/${txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono text-sm text-[var(--accent)] hover:underline break-all"
                    >
                      {txHash.slice(0, 10)}...{txHash.slice(-8)}
                      <ExternalLink className="w-3 h-3 inline ml-1" />
                    </a>
                  </div>
                  <div className="p-4 rounded-lg bg-[var(--surface)] mb-6">
                    <p className="text-xs text-[var(--muted)] mb-1">Amount Claimed</p>
                    <p className="text-xl font-bold mono text-[var(--earnings)]">124 0G</p>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="w-full py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {showWalletModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
            <div className="card p-6 max-w-sm w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Connect Wallet</h2>
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="p-1 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                {connectors.map((connector) => (
                  <button
                    key={connector.uid}
                    onClick={() => handleConnect(connector)}
                    disabled={isConnecting}
                    className="flex items-center gap-3 w-full p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]/50 transition-all disabled:opacity-50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-[var(--accent)]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium">{connector.name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {connector.type === 'injected' ? 'Browser Extension' : 'Mobile Wallet'}
                      </p>
                    </div>
                    {isConnecting && <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--muted)] text-center mt-4">
                Connect to 0G Chain (Chain ID: 16602)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
