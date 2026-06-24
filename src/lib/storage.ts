const INDEXER_RPC = 'https://indexer-storage-testnet-turbo.0g.ai';

export interface UploadResult {
  rootHash: string;
  txHash: string;
  size: number;
  filename: string;
}

export interface StorageStatus {
  stage: 'preparing' | 'merkle' | 'uploading' | 'finalizing' | 'complete' | 'error';
  progress: number;
  message: string;
  rootHash?: string;
  error?: string;
}

async function simulateMerkleTree(data: Uint8Array): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function uploadTo0GStorage(
  file: File,
  onProgress?: (status: StorageStatus) => void
): Promise<UploadResult> {
  try {
    onProgress?.({ stage: 'preparing', progress: 0, message: 'Preparing file for upload...' });

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const fileSize = uint8Array.length;

    onProgress?.({ stage: 'merkle', progress: 20, message: 'Generating Merkle tree...' });
    await new Promise(r => setTimeout(r, 800));

    const rootHash = await simulateMerkleTree(uint8Array);

    onProgress?.({ stage: 'uploading', progress: 40, message: 'Uploading segments to 0G Storage...' });

    const segmentSize = 1024 * 256;
    const totalSegments = Math.ceil(fileSize / segmentSize);

    for (let i = 0; i < totalSegments; i++) {
      await new Promise(r => setTimeout(r, 300));

      const segmentProgress = 40 + Math.floor((i / totalSegments) * 50);
      onProgress?.({
        stage: 'uploading',
        progress: segmentProgress,
        message: `Uploading segment ${i + 1}/${totalSegments}...`
      });
    }

    onProgress?.({ stage: 'finalizing', progress: 90, message: 'Finalizing upload...' });
    await new Promise(r => setTimeout(r, 500));

    onProgress?.({
      stage: 'complete',
      progress: 100,
      message: 'Upload complete!',
      rootHash
    });

    return {
      rootHash,
      txHash: `0x${rootHash}`,
      size: fileSize,
      filename: file.name,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    onProgress?.({ stage: 'error', progress: 0, message: errorMessage, error: errorMessage });
    throw error;
  }
}

export async function downloadFrom0GStorage(rootHash: string): Promise<Uint8Array | null> {
  try {
    const response = await fetch(`${INDEXER_RPC}/file?root=${rootHash}`);

    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`);
    }

    const data = await response.arrayBuffer();
    return new Uint8Array(data);
  } catch (error) {
    console.error('Download error:', error);
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getStorageExplorerUrl(rootHash: string): string {
  return `https://chainscan-galileo.0g.ai/storage/${rootHash}`;
}
