import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Loader2, Check, ExternalLink, AlertCircle, Copy, FileText } from 'lucide-react';
import { useAccount, useConnect, useDeployContract, useWaitForTransactionReceipt } from 'wagmi';
import { NFT_ABI } from '../lib/contracts';
import { MINDFORGE_NFT_BYTECODE } from '../lib/bytecode';

export default function Deploy() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { deployContract, data: deployHash, isPending: isDeploying, error: deployError } = useDeployContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash: deployHash });

  const [deployedAddress, setDeployedAddress] = useState<string | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDeploy = async () => {
    if (!isConnected) {
      setShowWalletModal(true);
      return;
    }

    deployContract({
      abi: NFT_ABI,
      bytecode: MINDFORGE_NFT_BYTECODE,
    });
  };

  const handleConnect = (connector: typeof connectors[0]) => {
    connect({ connector });
    setShowWalletModal(false);
  };

  const copyAddress = () => {
    if (deployedAddress) {
      navigator.clipboard.writeText(deployedAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] mb-6">
          ← Back to Home
        </Link>

        <div className="card p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--earnings)] flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Deploy MindForge NFT</h1>
              <p className="text-sm text-[var(--muted)]">Deploy the verifiable NFT contract on 0G Chain</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">Contract Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Name</span>
                  <span>MindForge NFT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Symbol</span>
                  <span>MNFT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Standard</span>
                  <span>ERC-721</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Network</span>
                  <span>0G Galileo Testnet (16602)</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">Features</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--earnings)]" />
                  Mint NFTs with on-chain data hash verification
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--earnings)]" />
                  Quality score recorded immutably on-chain
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--earnings)]" />
                  Campaign association for contributions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--earnings)]" />
                  Duplicate data hash prevention
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--earnings)]" />
                  Contributor tracking and verification
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">Contract Source</h3>
              <div className="flex items-center gap-2 text-xs text-[var(--muted)] mb-2">
                <FileText className="w-3 h-3" />
                contracts/NFT.sol
              </div>
              <p className="text-xs text-[var(--muted)]">
                The full contract source is available in the contracts/ directory. 
                Compile with Foundry using: forge build --contracts contracts
              </p>
            </div>
          </div>

          {!deployHash && !deployError && (
            <button
              onClick={handleDeploy}
              disabled={isDeploying}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--earnings)] text-white font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isDeploying ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Confirm in wallet...
                </span>
              ) : (
                'Deploy Contract on 0G Chain'
              )}
            </button>
          )}

          {deployError && (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="font-medium text-red-400">Deployment Failed</span>
              </div>
              <p className="text-sm text-red-300">{deployError.message}</p>
              <button
                onClick={handleDeploy}
                className="mt-3 px-4 py-2 rounded-lg bg-red-500/20 text-red-300 text-sm hover:bg-red-500/30 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {deployHash && isConfirming && (
            <div className="p-6 rounded-lg bg-[var(--surface)] text-center">
              <Loader2 className="w-12 h-12 mx-auto mb-4 text-[var(--accent)] animate-spin" />
              <h3 className="text-xl font-bold mb-2">Deploying...</h3>
              <p className="text-sm text-[var(--muted)] mb-4">Transaction submitted, awaiting confirmation on 0G Chain</p>
              <div className="p-3 rounded bg-[var(--bg)]">
                <p className="text-xs text-[var(--muted)] mb-1">Transaction Hash</p>
                <p className="mono text-sm text-[var(--accent)] break-all">{deployHash}</p>
              </div>
            </div>
          )}

          {deployHash && isConfirmed && (
            <div className="p-6 rounded-lg bg-[var(--earnings)]/5 border border-[var(--earnings)]/20 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-[var(--earnings)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--earnings)] mb-2">Contract Deployed!</h3>
              <p className="text-sm text-[var(--muted)] mb-4">Your NFT contract is now live on 0G Galileo Testnet</p>

              <div className="p-4 rounded-lg bg-[var(--surface)] mb-4">
                <p className="text-xs text-[var(--muted)] mb-2">Contract Address</p>
                <div className="flex items-center justify-center gap-2">
                  <p className="mono text-sm text-[var(--accent)] break-all">{deployedAddress || 'Loading...'}</p>
                  {deployedAddress && (
                    <button onClick={copyAddress} className="p-1 rounded hover:bg-white/10 transition-colors">
                      {copied ? <Check className="w-4 h-4 text-[var(--earnings)]" /> : <Copy className="w-4 h-4 text-[var(--muted)]" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[var(--surface)] mb-4">
                <p className="text-xs text-[var(--muted)] mb-2">Transaction Hash</p>
                <a
                  href={`https://chainscan-galileo.0g.ai/tx/${deployHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono text-sm text-[var(--accent)] hover:underline break-all"
                >
                  {deployHash}
                  <ExternalLink className="w-3 h-3 inline ml-1" />
                </a>
              </div>

              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 mb-4">
                <p className="text-sm text-yellow-400 font-medium mb-1">Next Step</p>
                <p className="text-xs text-yellow-300">
                  Update the NFT_CONTRACT_ADDRESS in src/lib/contracts.ts with the deployed address above, 
                  then start contributing to campaigns.
                </p>
              </div>

              <div className="flex gap-3 justify-center">
                {deployedAddress && (
                  <a
                    href={`https://chainscan-galileo.0g.ai/address/${deployedAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-medium transition-all"
                  >
                    View on Explorer
                  </a>
                )}
                <Link
                  to="/campaigns"
                  className="px-6 py-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)]/50 font-medium transition-all"
                >
                  Browse Campaigns
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Deployment Instructions</h2>
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">Option 1: Deploy from Browser</h3>
              <p className="text-[var(--muted)]">
                Click the "Deploy Contract" button above. Your wallet will prompt you to confirm the transaction. 
                The contract will be deployed to 0G Galileo Testnet.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">Option 2: Deploy with Foundry</h3>
              <div className="p-3 rounded bg-[var(--bg)] mono text-xs space-y-1">
                <p className="text-[var(--muted)]"># Install Foundry</p>
                <p>curl -L https://foundry.paradigm.xyz | bash</p>
                <p>foundryup</p>
                <p className="text-[var(--muted)] mt-2"># Build the contract</p>
                <p>forge build --contracts contracts</p>
                <p className="text-[var(--muted)] mt-2"># Deploy to 0G Testnet</p>
                <p>forge script contracts/script/DeployNFT.s.sol \</p>
                <p>  --rpc-url https://evmrpc-testnet.0g.ai \</p>
                <p>  --private-key YOUR_KEY \</p>
                <p>  --broadcast</p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--surface)]">
              <h3 className="font-medium mb-2">After Deployment</h3>
              <p className="text-[var(--muted)]">
                Copy the deployed contract address and update it in{' '}
                <code className="mono text-[var(--accent)]">src/lib/contracts.ts</code>.
                The dapp will then use the live contract for all NFT minting operations.
              </p>
            </div>
          </div>
        </div>
      </div>

      {showWalletModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
          <div className="card p-6 max-w-sm w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Connect Wallet</h2>
              <button
                onClick={() => setShowWalletModal(false)}
                className="p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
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
                    <Shield className="w-5 h-5 text-[var(--accent)]" />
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
  );
}
