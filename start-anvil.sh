#!/bin/bash

echo "🔨 Starting Anvil with Base mainnet fork..."
echo "Using RPC: https://base-mainnet.g.alchemy.com/v2/"
echo ""
echo "Default accounts and private keys:"
echo "Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
echo "Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
echo ""

anvil --fork-url https://base-mainnet.g.alchemy.com/v2/ --chain-id 8453

