#!/bin/bash
set -e

# Load contract ID
if [ ! -f .contract-id ]; then
    echo "Error: Contract not deployed. Run deploy.sh first."
    exit 1
fi

CONTRACT_ID=$(cat .contract-id)
NETWORK="testnet"

echo "Querying Oracle Contract..."
echo "Contract ID: $CONTRACT_ID"
echo ""

# Get price with freshness check
echo "========================================="
echo "CURRENT PRICE (with freshness check)"
echo "========================================="
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- get_price

echo ""

# Get latest price without freshness check
echo "========================================="
echo "LATEST PRICE (no freshness check)"
echo "========================================="
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- get_latest_price

echo ""
echo "Price format: 8 decimals"
echo "Example: 10000000 = 0.10 USD"
