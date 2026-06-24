// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../NFT.sol";

contract DeployNFT is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        MindForgeNFT nft = new MindForgeNFT();
        
        console.log("NFT Contract deployed at:", address(nft));
        
        vm.stopBroadcast();
    }
}
