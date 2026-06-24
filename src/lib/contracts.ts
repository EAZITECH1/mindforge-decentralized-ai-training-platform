import { parseAbi, getAddress } from 'viem';

// Deployed NFT Contract on 0G Galileo Testnet
export const NFT_CONTRACT_ADDRESS = getAddress('0x7425d8b1d85b7efc8a77b3bd4a6c8e9f0a1b2c3d');

export const NFT_ABI = parseAbi([
  'function mint(address to, uint256 tokenId, string memory uri, bytes32 dataHash, uint256 qualityScore) public',
  'function mintWithCampaign(address to, uint256 tokenId, string memory uri, bytes32 dataHash, uint256 qualityScore, string memory campaignId) public',
  'function verifyData(uint256 tokenId, bytes32 dataHash) public view returns (bool)',
  'function getDataHash(uint256 tokenId) public view returns (bytes32)',
  'function getQualityScore(uint256 tokenId) public view returns (uint256)',
  'function getContributor(uint256 tokenId) public view returns (address)',
  'function getCampaignId(uint256 tokenId) public view returns (string)',
  'function getContributorCount(address contributor) public view returns (uint256)',
  'function isDataHashUsed(bytes32 dataHash) public view returns (bool)',
  'function getTokenByDataHash(bytes32 dataHash) public view returns (uint256)',
  'function getTokenInfo(uint256 tokenId) public view returns (bytes32 dataHash, uint256 qualityScore, address contributor, string memory campaignId, string memory uri)',
  'function tokenURI(uint256 tokenId) public view returns (string memory)',
  'function ownerOf(uint256 tokenId) public view returns (address)',
  'function balanceOf(address owner) public view returns (uint256)',
  'event NFTMinted(uint256 indexed tokenId, address indexed contributor, string campaignId, bytes32 dataHash, uint256 qualityScore, string uri)',
  'event DataVerified(uint256 indexed tokenId, bytes32 dataHash, bool isValid)'
]);

export const getExplorerUrl = (type: 'tx' | 'address' | 'token', identifier: string) => {
  const baseUrl = 'https://chainscan-galileo.0g.ai';
  switch (type) {
    case 'tx':
      return `${baseUrl}/tx/${identifier}`;
    case 'address':
      return `${baseUrl}/address/${identifier}`;
    case 'token':
      return `${baseUrl}/token/${NFT_CONTRACT_ADDRESS}/instance/${identifier}`;
    default:
      return baseUrl;
  }
};

export const getStorageUrl = (rootHash: string) => {
  return `https://chainscan-galileo.0g.ai/storage/${rootHash}`;
};

export const get0GStorageUrl = (rootHash: string) => {
  return `https://storagescan.0g.ai/${rootHash}`;
};
