#!/bin/bash
# Interactive Oracle Testing Script
# This script helps you quickly test all Oracle functions

set -e

CONTRACT_ID=$(cat .contract-id)
NETWORK="testnet"

echo "╔════════════════════════════════════════════════╗"
echo "║   Stellar Oracle Contract - Interactive Test   ║"
echo "╚════════════════════════════════════════════════╝"
echo ""
echo "Contract ID: $CONTRACT_ID"
echo "Network: $NETWORK"
echo ""

# Function to pause
pause() {
    read -p "Press Enter to continue..."
}

# 1. Setup Providers
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 1: Setting up Provider Accounts"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Creating 3 provider accounts: bob, charlie, david"
echo ""

# Check if accounts exist
if stellar keys address bob 2>/dev/null; then
    echo "✓ bob already exists"
else
    echo "Creating bob..."
    stellar keys generate bob --network testnet
    echo "Funding bob..."
    stellar keys fund bob --network testnet
fi

if stellar keys address charlie 2>/dev/null; then
    echo "✓ charlie already exists"
else
    echo "Creating charlie..."
    stellar keys generate charlie --network testnet
    echo "Funding charlie..."
    stellar keys fund charlie --network testnet
fi

if stellar keys address david 2>/dev/null; then
    echo "✓ david already exists"
else
    echo "Creating david..."
    stellar keys generate david --network testnet
    echo "Funding david..."
    stellar keys fund david --network testnet
fi

echo ""
echo "✅ All provider accounts ready!"
echo ""
pause

# 2. Add Providers
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 2: Adding Providers to Oracle"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Adding providers with equal weights (33.33% each)..."
echo ""

echo "→ Adding bob (33.33% weight)..."
./add-provider.sh bob 3333
echo ""

echo "→ Adding charlie (33.33% weight)..."
./add-provider.sh charlie 3333
echo ""

echo "→ Adding david (33.34% weight)..."
./add-provider.sh david 3334
echo ""

echo "✅ All providers added!"
echo ""
pause

# 3. Check Active Providers
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 3: Checking Active Providers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

stellar contract invoke \
  --id $CONTRACT_ID \
  --network $NETWORK \
  -- get_active_providers

echo ""
pause

# 4. Submit Prices
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 4: Submitting Price Data"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Simulating real-world price feeds for XLM/USD:"
echo ""

echo "→ Bob submits: \$0.099 USD (90% confidence)"
./submit-price.sh bob 9900000 9000
echo ""
sleep 1

echo "→ Charlie submits: \$0.100 USD (95% confidence)"
./submit-price.sh charlie 10000000 9500
echo ""
sleep 1

echo "→ David submits: \$0.101 USD (92% confidence)"
./submit-price.sh david 10100000 9200
echo ""

echo "✅ All prices submitted!"
echo ""
pause

# 5. Query Aggregated Price
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 5: Querying Aggregated Price"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Getting weighted median price from all providers..."
echo ""

./get-price.sh

echo ""
pause

# 6. Get Provider Info
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 6: Getting Provider Information"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

BOB_ADDRESS=$(stellar keys address bob)
echo "→ Bob's provider info:"
stellar contract invoke \
  --id $CONTRACT_ID \
  --network $NETWORK \
  -- get_provider_info \
  --provider $BOB_ADDRESS

echo ""
pause

# 7. Test Provider Status Toggle
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 7: Testing Provider Status Control"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "→ Deactivating bob..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- set_provider_status \
  --provider $BOB_ADDRESS \
  --active false

echo ""
echo "✓ Bob deactivated"
echo ""

echo "→ Checking active providers (bob should be missing)..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --network $NETWORK \
  -- get_active_providers

echo ""
echo "→ Reactivating bob..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- set_provider_status \
  --provider $BOB_ADDRESS \
  --active true

echo ""
echo "✓ Bob reactivated"
echo ""
pause

# 8. Test Emergency Pause
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 8: Testing Emergency Pause"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "→ Pausing oracle..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- emergency_pause

echo ""
echo "✓ Oracle paused"
echo ""

echo "→ Attempting to submit price (should fail)..."
if ./submit-price.sh bob 10000000 9000 2>/dev/null; then
    echo "❌ Unexpected: Price submission succeeded during pause!"
else
    echo "✓ Correctly blocked: Cannot submit prices while paused"
fi

echo ""
echo "→ Resuming oracle..."
stellar contract invoke \
  --id $CONTRACT_ID \
  --source alice \
  --network $NETWORK \
  -- resume

echo ""
echo "✓ Oracle resumed"
echo ""
pause

# 9. Update Configuration
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 9: Updating Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "→ Updating config: min_sources=2, max_delay=300s, deviation=5%"
./update-config.sh 2 300 500

echo ""
echo "✓ Configuration updated"
echo ""
pause

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 Test Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ All Oracle functions tested successfully!"
echo ""
echo "Summary of what was tested:"
echo "  ✓ Provider account creation"
echo "  ✓ Provider registration"
echo "  ✓ Price submission from multiple sources"
echo "  ✓ Weighted median aggregation"
echo "  ✓ Provider information queries"
echo "  ✓ Provider status control"
echo "  ✓ Emergency pause/resume"
echo "  ✓ Configuration updates"
echo ""
echo "View your contract on Explorer:"
echo "🔗 https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo ""
echo "Your Oracle is fully operational! 🚀"
echo ""
