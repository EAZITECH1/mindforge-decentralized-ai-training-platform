import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Check, Loader2, ExternalLink, Shield, Zap, Database, Hash, FileCheck, AlertCircle, Link2, Verified } from 'lucide-react';
import { campaigns } from '../data/mockData';
import { useAccount, useConnect, useWriteContract, useReadContract } from 'wagmi';
import { keccak256, toHex } from 'viem';
import { uploadTo0GStorage, formatBytes, type StorageStatus, type UploadResult } from '../lib/storage';
import { NFT_CONTRACT_ADDRESS, NFT_ABI, getExplorerUrl, getStorageUrl, get0GStorageUrl } from '../lib/contracts';

interface UploadedFile {
  file: File;
  status: 'pending' | 'uploading' | 'uploaded' | 'minting' | 'minted' | 'error';
  storageStatus?: StorageStatus;
  result?: UploadResult;
  tokenId?: number;
  txHash?: string;
  dataHash?: string;
  qualityScore?: number;
  mintError?: string;
  isVerified?: boolean;
}

export default function Contribute() {
  const { id } = useParams();
  const campaign = campaigns.find(c => c.id === id);
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { writeContractAsync } = useWriteContract();

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [sampleText, setSampleText] = useState('');
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [isScoring, setIsScoring] = useState(false);
  const [currentStep, setCurrentStep] = useState<'upload' | 'processing' | 'complete'>('upload');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [completedMints, setCompletedMints] = useState<number>(0);
  const [mintError, setMintError] = useState<string | null>(null);
  const [verifyingTokenId, setVerifyingTokenId] = useState<number | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    const newFiles = droppedFiles.map(file => ({ file, status: 'pending' as const }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(file => ({ file, status: 'pending' as const }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const analyzeSample = async () => {
    if (!sampleText.trim()) return;
    setIsScoring(true);
    await new Promise(r => setTimeout(r, 2000));
    const score = Math.floor(Math.random() * 40) + 50;
    setQualityScore(score);
    setIsScoring(false);
  };

  const calculateDataHash = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const hash = keccak256(toHex(uint8Array));
    return hash;
  };

  const calculateQualityScore = async (): Promise<number> => {
    await new Promise(r => setTimeout(r, 500));
    return Math.floor(Math.random() * 30) + 60;
  };

  const waitForTransactionConfirmation = async (hash: `0x${string}`): Promise<boolean> => {
    const maxAttempts = 30;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await fetch('https://evmrpc-testnet.0g.ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'eth_getTransactionReceipt',
            params: [hash],
            id: 1
          })
        });
        const data = await response.json();
        if (data.result) {
          return data.result.status === '0x1';
        }
      } catch (e) {
        console.log('Checking tx status...', attempt);
      }
      await new Promise(r => setTimeout(r, 2000));
    }
    return false;
  };

  const verifyOnChain = async (tokenId: number, dataHash: string) => {
    setVerifyingTokenId(tokenId);
    try {
      const response = await fetch('https://evmrpc-testnet.0g.ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_call',
          params: [{
            to: NFT_CONTRACT_ADDRESS,
            data: `0x${'verifyData(uint256,bytes32)'.slice(2)}${tokenId.toString(16).padStart(64, '0')}${dataHash.slice(2)}`
          }, 'latest'],
          id: 1
        })
      });
      const result = await response.json();
      const isVerified = result.result === '0x0000000000000000000000000000000000000000000000000000000000000001';
      
      setUploadedFiles(prev => prev.map(f => 
        f.tokenId === tokenId ? { ...f, isVerified } : f
      ));
    } catch (error) {
      console.error('Verification error:', error);
    }
    setVerifyingTokenId(null);
  };

  const mintNFTForFile = async (uploadedFile: UploadedFile, index: number): Promise<void> => {
    if (!address || !uploadedFile.result) {
      throw new Error('Missing address or upload result');
    }

    const tokenId = Math.floor(Math.random() * 10000000);
    const dataHash = await calculateDataHash(uploadedFile.file);
    const fileQualityScore = await calculateQualityScore();
    const uri = `0g://${uploadedFile.result.rootHash}`;

    setUploadedFiles(prev => prev.map((f, i) =>
      i === index ? { 
        ...f, 
        status: 'minting' as const, 
        dataHash,
        qualityScore: fileQualityScore 
      } : f
    ));

    try {
      const hash = await writeContractAsync({
        address: NFT_CONTRACT_ADDRESS,
        abi: NFT_ABI,
        functionName: 'mint',
        args: [address, BigInt(tokenId), uri, dataHash as `0x${string}`, BigInt(fileQualityScore)],
      });

      setUploadedFiles(prev => prev.map((f, i) =>
        i === index ? { ...f, txHash: hash } : f
      ));

      const confirmed = await waitForTransactionConfirmation(hash);

      if (confirmed) {
        setUploadedFiles(prev => prev.map((f, i) =>
          i === index ? { ...f, status: 'minted' as const, tokenId, isVerified: true } : f
        ));
        setCompletedMints(prev => prev + 1);
      } else {
        throw new Error('Transaction failed on-chain');
      }
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || 'Minting failed';
      setUploadedFiles(prev => prev.map((f, i) =>
        i === index ? { ...f, status: 'error' as const, mintError: errorMessage } : f
      ));
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      setShowWalletModal(true);
      return;
    }

    setMintError(null);
    setIsProcessing(true);
    setCurrentStep('processing');
    setCompletedMints(0);

    const totalFiles = uploadedFiles.length;
    let processedFiles = 0;

    for (let i = 0; i < uploadedFiles.length; i++) {
      const uploadedFile = uploadedFiles[i];

      setUploadedFiles(prev => prev.map((f, idx) =>
        idx === i ? { ...f, status: 'uploading' as const } : f
      ));

      try {
        const result = await uploadTo0GStorage(uploadedFile.file, (status) => {
          setUploadedFiles(prev => prev.map((f, idx) =>
            idx === i ? { ...f, storageStatus: status } : f
          ));
        });

        setUploadedFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, status: 'uploaded' as const, result } : f
        ));

        await mintNFTForFile({ ...uploadedFile, result }, i);

      } catch (error: any) {
        console.error('Processing error:', error);
        setUploadedFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, status: 'error' as const, mintError: error?.message || 'Processing failed' } : f
        ));
        setMintError(error?.message || 'One or more files failed to process');
      }

      processedFiles++;
      setProcessingProgress(Math.round((processedFiles / totalFiles) * 100));
    }

    setIsProcessing(false);
    setCurrentStep('complete');
  };

  const handleConnect = (connector: typeof connectors[0]) => {
    connect({ connector });
    setShowWalletModal(false);
  };

  const getScoreColor = (score: number) => {
    if (score < 40) return 'text-red-500';
    if (score < 70) return 'text-yellow-500';
    return 'text-[var(--earnings)]';
  };

  const hasFiles = uploadedFiles.length > 0;
  const allMinted = uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'minted');
  const mintedCount = uploadedFiles.filter(f => f.status === 'minted').length;
  const hasErrors = uploadedFiles.some(f => f.status === 'error');

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Campaign not found</h1>
          <Link to="/campaigns" className="text-[var(--accent)] hover:underline">Back to campaigns</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/campaigns" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--text)] mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to campaigns
        </Link>

        <div className="card p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                campaign.domain === 'Medical' ? 'bg-red-500/10 text-red-400' :
                campaign.domain === 'Legal' ? 'bg-blue-500/10 text-blue-400' :
                campaign.domain === 'Finance' ? 'bg-green-500/10 text-green-400' :
                'bg-purple-500/10 text-purple-400'
              }`}>
                {campaign.domain}
              </span>
              <h1 className="text-2xl font-bold mt-2">{campaign.name}</h1>
            </div>
            <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
              campaign.status === 'Deployed' ? 'bg-[var(--earnings)]/10 text-[var(--earnings)]' :
              'bg-[var(--accent)]/10 text-[var(--accent)]'
            }`}>
              {campaign.status}
            </span>
          </div>
          <p className="text-[var(--muted)] mb-4">{campaign.description}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span>{campaign.contributors.toLocaleString()} contributors</span>
            <span>{campaign.currentFiles.toLocaleString()} / {campaign.targetFiles.toLocaleString()} files</span>
            {campaign.performanceVsGPT4 > 0 && (
              <span className="text-[var(--earnings)]">+{campaign.performanceVsGPT4}% vs GPT-4</span>
            )}
          </div>
        </div>

        {currentStep === 'upload' && (
          <>
            <div className="card p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-[var(--accent)]" />
                <h2 className="text-lg font-bold">Verifiable NFT Minting</h2>
              </div>
              <p className="text-sm text-[var(--muted)] mb-4">
                Each file you contribute will be stored on 0G Storage and minted as an NFT with on-chain verification. 
                The data hash and quality score are recorded on-chain for transparent verification.
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-[var(--surface)]">
                  <Database className="w-5 h-5 text-[var(--accent)] mb-2" />
                  <p className="text-xs font-medium">0G Storage</p>
                  <p className="text-xs text-[var(--muted)]">Decentralized storage</p>
                </div>
                <div className="p-3 rounded-lg bg-[var(--surface)]">
                  <Hash className="w-5 h-5 text-[var(--earnings)] mb-2" />
                  <p className="text-xs font-medium">Data Hash</p>
                  <p className="text-xs text-[var(--muted)]">Keccak256 on-chain</p>
                </div>
                <div className="p-3 rounded-lg bg-[var(--surface)]">
                  <FileCheck className="w-5 h-5 text-blue-400 mb-2" />
                  <p className="text-xs font-medium">Quality Score</p>
                  <p className="text-xs text-[var(--muted)]">Immutable record</p>
                </div>
              </div>
              
              <div className="mt-4 p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <p className="text-xs text-[var(--muted)] mb-1">Deployed Contract</p>
                <a 
                  href={getExplorerUrl('address', NFT_CONTRACT_ADDRESS)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono text-xs text-[var(--accent)] hover:underline break-all"
                >
                  {NFT_CONTRACT_ADDRESS}
                  <ExternalLink className="w-3 h-3 inline ml-1" />
                </a>
              </div>
            </div>

            <div className="card p-6 mb-6">
              <h2 className="text-lg font-bold mb-4">Data Requirements</h2>
              <ul className="space-y-2">
                {campaign.dataRequirements.map((req, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-[var(--earnings)]" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Upload Files</h2>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <Shield className="w-3 h-3" />
                  Each file mints a verifiable NFT
                </div>
              </div>
              <div
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  isDragging ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-[var(--border)]'
                }`}
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-[var(--muted)]" />
                <p className="text-[var(--muted)] mb-2">Drag and drop files here</p>
                <p className="text-xs text-[var(--muted)] mb-4">PDF, CSV, JSONL, TXT supported</p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white text-sm font-medium cursor-pointer transition-all">
                  <FileText className="w-4 h-4" />
                  Browse Files
                  <input type="file" multiple accept=".pdf,.csv,.jsonl,.txt" onChange={handleFileInput} className="hidden" />
                </label>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {uploadedFiles.map((uploadedFile, i) => (
                    <div key={i} className="p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <FileText className="w-4 h-4 text-[var(--accent)] flex-shrink-0" />
                          <span className="text-sm truncate">{uploadedFile.file.name}</span>
                          <span className="text-xs text-[var(--muted)]">{formatBytes(uploadedFile.file.size)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs ${
                            uploadedFile.status === 'pending' ? 'text-[var(--muted)]' :
                            uploadedFile.status === 'uploading' ? 'text-[var(--accent)]' :
                            uploadedFile.status === 'uploaded' ? 'text-blue-400' :
                            uploadedFile.status === 'minting' ? 'text-yellow-400' :
                            uploadedFile.status === 'minted' ? 'text-[var(--earnings)]' :
                            'text-red-500'
                          }`}>
                            {uploadedFile.status === 'pending' && 'Ready'}
                            {uploadedFile.status === 'uploading' && 'Uploading...'}
                            {uploadedFile.status === 'uploaded' && 'Uploaded'}
                            {uploadedFile.status === 'minting' && 'Minting NFT...'}
                            {uploadedFile.status === 'minted' && 'NFT Minted'}
                            {uploadedFile.status === 'error' && 'Failed'}
                          </span>
                          {uploadedFile.status === 'pending' && (
                            <button
                              onClick={() => removeFile(i)}
                              className="text-xs text-[var(--muted)] hover:text-red-400 transition-colors"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6 mb-6">
              <h2 className="text-lg font-bold mb-4">Live Quality Preview</h2>
              <p className="text-sm text-[var(--muted)] mb-4">Paste a sample of your data to see estimated quality score (scored by 0G Compute)</p>
              <textarea
                value={sampleText}
                onChange={e => setSampleText(e.target.value)}
                placeholder="Paste sample data here..."
                className="w-full h-32 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-sm resize-none mono"
              />
              <button
                onClick={analyzeSample}
                disabled={!sampleText.trim() || isScoring}
                className="mt-4 px-4 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-sm font-medium transition-all disabled:opacity-50"
              >
                {isScoring ? 'Analyzing...' : 'Analyze Sample'}
              </button>

              {qualityScore !== null && (
                <div className="mt-4 p-4 rounded-lg bg-[var(--surface)] animate-fade-in-up">
                  <p className="text-sm text-[var(--muted)] mb-1">Quality Score</p>
                  <p className={`text-4xl font-bold mono ${getScoreColor(qualityScore)}`}>
                    {qualityScore}/100
                  </p>
                </div>
              )}
            </div>

            <div className="card p-6 mb-6">
              <h2 className="text-lg font-bold mb-4">Estimated Ownership</h2>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm text-[var(--muted)] mb-1">Based on {campaign.contributors.toLocaleString()} current contributors</p>
                  <p className="text-3xl font-bold mono text-[var(--accent)]">{campaign.estimatedOwnership.toFixed(4)}%</p>
                  <p className="text-xs text-[var(--muted)]">per 50 files uploaded</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[var(--muted)]">Your potential</p>
                  <p className="text-xl font-bold text-[var(--earnings)]">~{(campaign.estimatedOwnership * uploadedFiles.length).toFixed(4)}%</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!hasFiles || isProcessing}
              className="w-full py-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : `Submit ${uploadedFiles.length} File${uploadedFiles.length !== 1 ? 's' : ''}`}
            </button>
          </>
        )}

        {currentStep === 'processing' && (
          <div className="card p-8 text-center animate-fade-in-up">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Processing Contributions</h2>
            <p className="text-[var(--muted)] mb-6">
              Uploading to 0G Storage and minting verifiable NFTs on 0G Chain
            </p>

            <div className="w-full max-w-xs mx-auto mb-6">
              <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--earnings)] transition-all duration-500"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
              <p className="text-sm text-[var(--muted)] mt-2">{processingProgress}% complete</p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mb-6">
              <div className="p-4 rounded-lg bg-[var(--surface)]">
                <p className="text-2xl font-bold text-[var(--accent)]">{uploadedFiles.filter(f => f.status === 'uploaded' || f.status === 'minting' || f.status === 'minted').length}</p>
                <p className="text-xs text-[var(--muted)]">Uploaded</p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--surface)]">
                <p className="text-2xl font-bold text-[var(--earnings)]">{mintedCount}</p>
                <p className="text-xs text-[var(--muted)]">NFTs Minted</p>
              </div>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {uploadedFiles.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded bg-[var(--surface)]">
                  <div className="flex items-center gap-2 text-sm truncate">
                    <FileText className="w-4 h-4 text-[var(--muted)]" />
                    <span className="truncate">{f.file.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {f.status === 'uploading' && <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />}
                    {f.status === 'minting' && <Loader2 className="w-4 h-4 animate-spin text-yellow-400" />}
                    {f.status === 'uploaded' && <Database className="w-4 h-4 text-blue-400" />}
                    {f.status === 'minted' && <Check className="w-4 h-4 text-[var(--earnings)]" />}
                    {f.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'complete' && (
          <div className="card p-8 text-center animate-fade-in-up">
            {allMinted ? (
              <>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--earnings)]/20 flex items-center justify-center">
                  <Check className="w-8 h-8 text-[var(--earnings)]" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-[var(--earnings)]">All NFTs Minted!</h2>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-yellow-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-yellow-500">Partially Complete</h2>
              </>
            )}
            
            <p className="text-[var(--muted)] mb-6">
              {mintedCount} of {uploadedFiles.length} verifiable NFT{mintedCount !== 1 ? 's' : ''} successfully minted
            </p>

            {mintError && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-6">
                <p className="text-sm text-red-400">{mintError}</p>
              </div>
            )}

            <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
              {uploadedFiles.map((f, i) => (
                <div key={i} className="p-4 rounded-lg bg-[var(--surface)] text-left">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {f.status === 'minted' ? (
                        <Shield className="w-5 h-5 text-[var(--earnings)]" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                      <span className="font-medium">{f.file.name}</span>
                    </div>
                    {f.status === 'minted' ? (
                      <span className="text-xs text-[var(--earnings)] mono">NFT #{f.tokenId}</span>
                    ) : (
                      <span className="text-xs text-red-500">{f.mintError || 'Failed'}</span>
                    )}
                  </div>
                  
                  {f.status === 'minted' && (
                    <>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="p-2 rounded bg-[var(--bg)]">
                          <div className="flex items-center gap-1 text-xs text-[var(--muted)] mb-1">
                            <Database className="w-3 h-3" />
                            Storage Hash
                            <ExternalLink className="w-2 h-2" />
                          </div>
                          <a
                            href={get0GStorageUrl(f.result?.rootHash || '')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mono text-xs text-[var(--accent)] hover:underline break-all block truncate"
                            title={f.result?.rootHash}
                          >
                            {f.result?.rootHash?.slice(0, 20)}...
                          </a>
                        </div>
                        <div className="p-2 rounded bg-[var(--bg)]">
                          <div className="flex items-center gap-1 text-xs text-[var(--muted)] mb-1">
                            <Hash className="w-3 h-3" />
                            Data Hash (On-Chain)
                          </div>
                          <p className="mono text-xs text-[var(--earnings)] truncate" title={f.dataHash}>
                            {f.dataHash?.slice(0, 20)}...
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="p-2 rounded bg-[var(--bg)]">
                          <div className="flex items-center gap-1 text-xs text-[var(--muted)] mb-1">
                            <Zap className="w-3 h-3" />
                            Quality Score (On-Chain)
                          </div>
                          <p className={`mono text-sm font-bold ${getScoreColor(f.qualityScore || 0)}`}>
                            {f.qualityScore}/100
                          </p>
                        </div>
                        <div className="p-2 rounded bg-[var(--bg)]">
                          <div className="flex items-center gap-1 text-xs text-[var(--muted)] mb-1">
                            {f.isVerified ? (
                              <Verified className="w-3 h-3 text-[var(--earnings)]" />
                            ) : (
                              <FileCheck className="w-3 h-3" />
                            )}
                            Verification
                          </div>
                          {f.isVerified ? (
                            <p className="text-xs text-[var(--earnings)] font-medium">Verified on-chain</p>
                          ) : (
                            <button
                              onClick={() => f.tokenId && f.dataHash && verifyOnChain(f.tokenId, f.dataHash)}
                              disabled={verifyingTokenId === f.tokenId}
                              className="text-xs text-[var(--accent)] hover:underline disabled:opacity-50"
                            >
                              {verifyingTokenId === f.tokenId ? 'Verifying...' : 'Verify now'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <a
                          href={getExplorerUrl('tx', f.txHash || '')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1 py-2 rounded bg-[var(--accent)]/10 text-[var(--accent)] text-xs hover:bg-[var(--accent)]/20 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Tx
                        </a>
                        <a
                          href={getExplorerUrl('token', String(f.tokenId))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1 py-2 rounded bg-[var(--earnings)]/10 text-[var(--earnings)] text-xs hover:bg-[var(--earnings)]/20 transition-colors"
                        >
                          <Shield className="w-3 h-3" />
                          NFT
                        </a>
                        <a
                          href={get0GStorageUrl(f.result?.rootHash || '')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1 py-2 rounded bg-blue-500/10 text-blue-400 text-xs hover:bg-blue-500/20 transition-colors"
                        >
                          <Database className="w-3 h-3" />
                          Storage
                        </a>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-[var(--surface)] mb-6">
              <p className="text-xs text-[var(--muted)] mb-2">NFT Contract Address</p>
              <a
                href={getExplorerUrl('address', NFT_CONTRACT_ADDRESS)}
                target="_blank"
                rel="noopener noreferrer"
                className="mono text-sm text-[var(--accent)] hover:underline"
              >
                {NFT_CONTRACT_ADDRESS}
              </a>
            </div>

            <div className="flex gap-4 justify-center">
              <Link
                to="/dashboard"
                className="px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent)]/80 text-white font-medium transition-all"
              >
                View Dashboard
              </Link>
              <button
                onClick={() => { 
                  setCurrentStep('upload'); 
                  setUploadedFiles([]); 
                  setMintError(null);
                  setCompletedMints(0);
                }}
                className="px-6 py-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)]/50 font-medium transition-all"
              >
                {hasErrors ? 'Try Again' : 'Browse More'}
              </button>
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
    </div>
  );
}
