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

echo "Updating Oracle Configuration..."
echo "Contract ID: $CONTRACT_ID"
echo ""

# Check arguments
if [ $# -lt 3 ]; then
    echo "Usage: $0 <min_sources> <max_delay> <deviation_threshold>"
    echo "Example: $0 3 300 500"
    echo ""
    echo "Parameters:"
    echo "  min_sources: Minimum number of data sources required (e.g., 3)"
    echo "  max_delay: Maximum acceptable data age in seconds (e.g., 300 = 5 min)"
    echo "  deviation_threshold: Max deviation in basis points (e.g., 500 = 5%)"
    exit 1
fi

MIN_SOURCES=$1
MAX_DELAY=$2
DEVIATION=$3

echo "New configuration:"
echo "  Minimum sources: $MIN_SOURCES"
echo "  Maximum delay: $MAX_DELAY seconds ($(echo "scale=2; $MAX_DELAY/60" | bc) minutes)"
echo "  Deviation threshold: $DEVIATION basis points ($(echo "scale=2; $DEVIATION/100" | bc)%)"
echo ""

# Update config
stellar contract invoke \
  --id $CONTRACT_ID \
  --source $SOURCE_ACCOUNT \
  --network $NETWORK \
  -- update_config \
  --min_sources $MIN_SOURCES \
  --max_delay $MAX_DELAY \
  --deviation_threshold $DEVIATION

echo ""
echo "✅ Configuration updated successfully!"
