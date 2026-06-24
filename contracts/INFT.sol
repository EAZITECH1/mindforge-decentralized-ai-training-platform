// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title Intelligent NFT (iNFT)
 * @notice NFT with on-chain verifiable data hash and quality score
 * @dev Each iNFT represents a contribution to AI training with immutable metadata
 */
contract IntelligentNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIdCounter;
    
    // Mapping from tokenId to data hash (Keccak256 of uploaded data)
    mapping(uint256 => bytes32) private _dataHashes;
    
    // Mapping from tokenId to quality score (0-100)
    mapping(uint256 => uint256) private _qualityScores;
    
    // Mapping from tokenId to campaign ID
    mapping(uint256 => string) private _campaignIds;
    
    // Mapping from tokenId to contributor address
    mapping(uint256 => address) private _contributors;
    
    // Mapping from data hash to tokenId (prevents duplicate uploads)
    mapping(bytes32 => uint256) private _hashToTokenId;
    
    // Mapping from address to total contributions
    mapping(address => uint256) private _contributorCount;
    
    // Events
    event iNFTMinted(
        uint256 indexed tokenId,
        address indexed contributor,
        string campaignId,
        bytes32 dataHash,
        uint256 qualityScore,
        string uri
    );
    
    event DataVerified(uint256 indexed tokenId, bytes32 dataHash, bool isValid);
    
    constructor() ERC721("MindForge Intelligent NFT", "MiNFT") Ownable(msg.sender) {}
    
    /**
     * @notice Mint a new iNFT with verifiable on-chain data
     * @param to Address to receive the NFT
     * @param tokenId Unique token ID
     * @param uri Metadata URI pointing to 0G Storage
     * @param dataHash Keccak256 hash of the uploaded data
     * @param qualityScore Quality score from 0G Compute (0-100)
     */
    function mint(
        address to,
        uint256 tokenId,
        string memory uri,
        bytes32 dataHash,
        uint256 qualityScore
    ) public {
        require(to != address(0), "Invalid recipient address");
        require(_hashToTokenId[dataHash] == 0, "Data already uploaded");
        require(qualityScore <= 100, "Quality score must be 0-100");
        require(!_exists(tokenId), "Token ID already exists");
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        _dataHashes[tokenId] = dataHash;
        _qualityScores[tokenId] = qualityScore;
        _contributors[tokenId] = msg.sender;
        _hashToTokenId[dataHash] = tokenId;
        _contributorCount[msg.sender]++;
        
        emit iNFTMinted(tokenId, msg.sender, "", dataHash, qualityScore, uri);
    }
    
    /**
     * @notice Mint iNFT with campaign association
     * @param to Address to receive the NFT
     * @param tokenId Unique token ID
     * @param uri Metadata URI pointing to 0G Storage
     * @param dataHash Keccak256 hash of the uploaded data
     * @param qualityScore Quality score from 0G Compute (0-100)
     * @param campaignId Campaign identifier
     */
    function mintWithCampaign(
        address to,
        uint256 tokenId,
        string memory uri,
        bytes32 dataHash,
        uint256 qualityScore,
        string memory campaignId
    ) public {
        require(to != address(0), "Invalid recipient address");
        require(_hashToTokenId[dataHash] == 0, "Data already uploaded");
        require(qualityScore <= 100, "Quality score must be 0-100");
        require(!_exists(tokenId), "Token ID already exists");
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        _dataHashes[tokenId] = dataHash;
        _qualityScores[tokenId] = qualityScore;
        _contributors[tokenId] = msg.sender;
        _campaignIds[tokenId] = campaignId;
        _hashToTokenId[dataHash] = tokenId;
        _contributorCount[msg.sender]++;
        
        emit iNFTMinted(tokenId, msg.sender, campaignId, dataHash, qualityScore, uri);
    }
    
    /**
     * @notice Verify that data matches the stored hash
     * @param tokenId Token ID to verify
     * @param dataHash Hash to compare against stored hash
     * @return True if data hash matches
     */
    function verifyData(uint256 tokenId, bytes32 dataHash) public view returns (bool) {
        require(_exists(tokenId), "Token does not exist");
        return _dataHashes[tokenId] == dataHash;
    }
    
    /**
     * @notice Get the data hash for a token
     * @param tokenId Token ID
     * @return Data hash stored on-chain
     */
    function getDataHash(uint256 tokenId) public view returns (bytes32) {
        require(_exists(tokenId), "Token does not exist");
        return _dataHashes[tokenId];
    }
    
    /**
     * @notice Get the quality score for a token
     * @param tokenId Token ID
     * @return Quality score (0-100)
     */
    function getQualityScore(uint256 tokenId) public view returns (uint256) {
        require(_exists(tokenId), "Token does not exist");
        return _qualityScores[tokenId];
    }
    
    /**
     * @notice Get the contributor address for a token
     * @param tokenId Token ID
     * @return Contributor address
     */
    function getContributor(uint256 tokenId) public view returns (address) {
        require(_exists(tokenId), "Token does not exist");
        return _contributors[tokenId];
    }
    
    /**
     * @notice Get the campaign ID for a token
     * @param tokenId Token ID
     * @return Campaign ID string
     */
    function getCampaignId(uint256 tokenId) public view returns (string memory) {
        require(_exists(tokenId), "Token does not exist");
        return _campaignIds[tokenId];
    }
    
    /**
     * @notice Get total contributions by an address
     * @param contributor Contributor address
     * @return Number of contributions
     */
    function getContributorCount(address contributor) public view returns (uint256) {
        return _contributorCount[contributor];
    }
    
    /**
     * @notice Check if data hash has been used
     * @param dataHash Hash to check
     * @return True if hash exists
     */
    function isDataHashUsed(bytes32 dataHash) public view returns (bool) {
        return _hashToTokenId[dataHash] != 0;
    }
    
    /**
     * @notice Get token ID by data hash
     * @param dataHash Hash to look up
     * @return Token ID (0 if not found)
     */
    function getTokenByDataHash(bytes32 dataHash) public view returns (uint256) {
        return _hashToTokenId[dataHash];
    }
    
    /**
     * @notice Get comprehensive token info
     * @param tokenId Token ID
     * @return dataHash, qualityScore, contributor, campaignId, uri
     */
    function getTokenInfo(uint256 tokenId) public view returns (
        bytes32 dataHash,
        uint256 qualityScore,
        address contributor,
        string memory campaignId,
        string memory uri
    ) {
        require(_exists(tokenId), "Token does not exist");
        return (
            _dataHashes[tokenId],
            _qualityScores[tokenId],
            _contributors[tokenId],
            _campaignIds[tokenId],
            tokenURI(tokenId)
        );
    }
    
    // Override required by Solidity
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
