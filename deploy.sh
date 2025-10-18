#!/bin/bash
set -e

# Configuration
NETWORK="testnet"
SOURCE_ACCOUNT="alice"
ASSET_PAIR="XLM/USD"

echo "Deploying Oracle Contract to Stellar ${NETWORK}..."
echo ""

# Build first
echo "Step 1: Building contract..."
stellar contract build

# Check if optimized wasm exists, if not create it
WASM_PATH="target/wasm32v1-none/release/oracle.wasm"
OPTIMIZED_WASM_PATH="target/wasm32v1-none/release/oracle.optimized.wasm"

if [ ! -f "$OPTIMIZED_WASM_PATH" ]; then
    echo "Optimizing WASM..."
    stellar contract optimize --wasm $WASM_PATH
fi

echo "✅ Build complete"
echo ""

# Install the contract WASM
echo "Step 2: Installing contract WASM..."
WASM_HASH=$(stellar contract install \
  --wasm $OPTIMIZED_WASM_PATH \
  --source $SOURCE_ACCOUNT \
  --network $NETWORK)

echo "✅ WASM installed!"
echo "WASM Hash: $WASM_HASH"
echo ""

# Deploy the contract
echo "Step 3: Deploying contract instance..."
CONTRACT_ID=$(stellar contract deploy \
  --wasm-hash $WASM_HASH \
  --source $SOURCE_ACCOUNT \
  --network $NETWORK)

echo "✅ Contract deployed!"
echo "Contract ID: $CONTRACT_ID"
echo ""

# Get admin address
ADMIN_ADDRESS=$(stellar keys address $SOURCE_ACCOUNT)
echo "Admin address: $ADMIN_ADDRESS"
echo ""

# Initialize contract
echo "Step 4: Initializing contract..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --source $SOURCE_ACCOUNT \
  --network $NETWORK \
  -- initialize \
  --admin $ADMIN_ADDRESS \
  --asset_pair "$ASSET_PAIR"

echo "✅ Contract initialized with asset pair: $ASSET_PAIR"
echo ""
echo "========================================="
echo "DEPLOYMENT SUCCESSFUL!"
echo "========================================="
echo ""
echo "Contract ID: $CONTRACT_ID"
echo "WASM Hash: $WASM_HASH"
echo "Admin: $ADMIN_ADDRESS"
echo "Asset Pair: $ASSET_PAIR"
echo "Network: $NETWORK"
echo ""
echo "Save these values for future interactions!"
echo ""

# Save contract ID and wasm hash to files
echo $CONTRACT_ID > .contract-id
echo $WASM_HASH > .wasm-hash
echo "Contract ID saved to .contract-id"
echo "WASM Hash saved to .wasm-hash"
