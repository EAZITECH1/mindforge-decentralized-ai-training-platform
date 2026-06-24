import { http, createConfig } from 'wagmi';
import { injected, walletConnect } from 'wagmi/connectors';
import { defineChain } from 'viem';

const projectId = 'mindforge-0g-wallet';

export const zeroGalileo = defineChain({
  id: 16602,
  name: '0G Galileo Testnet',
  nativeCurrency: { name: '0G', symbol: '0G', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://evmrpc-testnet.0g.ai'] },
  },
  blockExplorers: {
    default: { name: '0G ChainScan', url: 'https://chainscan-galileo.0g.ai' },
  },
  testnet: true,
});

export const config = createConfig({
  chains: [zeroGalileo],
  connectors: [
    injected({ target: 'metaMask' }),
    walletConnect({ projectId }),
  ],
  transports: {
    [zeroGalileo.id]: http('https://evmrpc-testnet.0g.ai'),
  },
});

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
