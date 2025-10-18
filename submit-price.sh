#!/bin/bash
set -e

# Load contract ID
if [ ! -f .contract-id ]; then
    echo "Error: Contract not deployed. Run deploy.sh first."
    exit 1
fi

CONTRACT_ID=$(cat .contract-id)
NETWORK="testnet"

echo "Submitting price to Oracle Contract..."
echo "Contract ID: $CONTRACT_ID"
echo ""

# Check arguments
if [ $# -lt 3 ]; then
    echo "Usage: $0 <provider_account> <price> <confidence>"
    echo "Example: $0 bob 10000000 9000"
    echo ""
    echo "Price format (8 decimals):"
    echo "  1.00 USD = 100000000"
    echo "  0.10 USD = 10000000"
    echo "  0.01 USD = 1000000"
    echo ""
    echo "Confidence format (basis points):"
    echo "  10000 = 100%"
    echo "  9000 = 90%"
    echo "  5000 = 50%"
    exit 1
fi

PROVIDER_ACCOUNT=$1
PRICE=$2
CONFIDENCE=$3

# Get provider address
PROVIDER_ADDRESS=$(stellar keys address $PROVIDER_ACCOUNT)

# Calculate display price (without bc)
DISPLAY_PRICE=$(awk "BEGIN {printf \"%.8f\", $PRICE/100000000}")
DISPLAY_CONF=$(awk "BEGIN {printf \"%.2f\", $CONFIDENCE/100}")

echo "Provider: $PROVIDER_ACCOUNT ($PROVIDER_ADDRESS)"
echo "Price: $PRICE (\$$DISPLAY_PRICE USD)"
echo "Confidence: $CONFIDENCE ($DISPLAY_CONF%)"
echo ""

# Submit price
stellar contract invoke \
  --id $CONTRACT_ID \
  --source $PROVIDER_ACCOUNT \
  --network $NETWORK \
  -- submit_price \
  --provider $PROVIDER_ADDRESS \
  --price $PRICE \
  --confidence $CONFIDENCE

echo ""
echo "✅ Price submitted successfully!"
