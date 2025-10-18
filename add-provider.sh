#!/bin/bash
set -e

# Load contract ID
if [ ! -f .contract-id ]; then
    echo "Error: Contract not deployed. Run deploy.sh first."
    exit 1
fi

CONTRACT_ID=$(cat .contract-id)
NETWORK="testnet"
SOURCE_ACCOUNT="alice"

echo "Adding provider to Oracle Contract..."
echo "Contract ID: $CONTRACT_ID"
echo ""

# Check arguments
if [ $# -lt 2 ]; then
    echo "Usage: $0 <provider_account> <weight>"
    echo "Example: $0 bob 5000"
    echo ""
    echo "Weight is in basis points (10000 = 100%)"
    echo "Examples:"
    echo "  5000 = 50%"
    echo "  3333 = 33.33%"
    exit 1
fi

PROVIDER_ACCOUNT=$1
WEIGHT=$2

# Get provider address
PROVIDER_ADDRESS=$(stellar keys address $PROVIDER_ACCOUNT)

DISPLAY_WEIGHT=$(awk "BEGIN {printf \"%.2f\", $WEIGHT/100}")

echo "Adding provider: $PROVIDER_ACCOUNT"
echo "Provider address: $PROVIDER_ADDRESS"
echo "Weight: $WEIGHT ($DISPLAY_WEIGHT%)"
echo ""

# Add provider
stellar contract invoke \
  --id $CONTRACT_ID \
  --source $SOURCE_ACCOUNT \
  --network $NETWORK \
  -- add_provider \
  --provider $PROVIDER_ADDRESS \
  --weight $WEIGHT

echo ""
echo "✅ Provider added successfully!"
echo ""
echo "Provider can now submit prices using:"
echo "./submit-price.sh $PROVIDER_ACCOUNT <price> <confidence>"
