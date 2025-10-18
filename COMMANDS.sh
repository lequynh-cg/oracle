#!/bin/bash
# Oracle Contract - Command Cheat Sheet
# Copy and paste these commands to interact with your Oracle

CONTRACT_ID="CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ"

cat << 'EOF'
╔═══════════════════════════════════════════════════════╗
║     Stellar Oracle Contract - Command Cheat Sheet     ║
╚═══════════════════════════════════════════════════════╝

Contract ID: CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ
Network: testnet
Explorer: https://stellar.expert/explorer/testnet/contract/CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 QUICK START (Run these in order)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# 1. Create provider accounts (already done!)
stellar keys address bob
stellar keys address charlie  
stellar keys address david

# 2. Add providers using helper scripts
./add-provider.sh bob 3333
./add-provider.sh charlie 3333
./add-provider.sh david 3334

# 3. Submit test prices
./submit-price.sh bob 9900000 9000      # $0.099 @ 90%
./submit-price.sh charlie 10000000 9500  # $0.100 @ 95%
./submit-price.sh david 10100000 9200    # $0.101 @ 92%

# 4. Query aggregated price
./get-price.sh

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 QUERY COMMANDS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Get current price (with freshness check)
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_price

# Get latest price (no freshness check)
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_latest_price

# List all active providers
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_active_providers

# Get specific provider info
stellar contract invoke --id $(cat .contract-id) --network testnet -- \
  get_provider_info --provider $(stellar keys address bob)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 PROVIDER MANAGEMENT (Admin: alice)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Add provider
./add-provider.sh <account> <weight>
# Example: ./add-provider.sh bob 5000

# Remove provider
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  remove_provider --provider $(stellar keys address bob)

# Update provider weight
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  update_provider_weight --provider $(stellar keys address bob) --weight 4000

# Deactivate provider
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  set_provider_status --provider $(stellar keys address bob) --active false

# Reactivate provider
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  set_provider_status --provider $(stellar keys address bob) --active true

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 PRICE SUBMISSION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Submit using helper script
./submit-price.sh <provider> <price> <confidence>

# Examples:
./submit-price.sh bob 10000000 9000      # $0.10 @ 90%
./submit-price.sh charlie 5000000 9500   # $0.05 @ 95%
./submit-price.sh david 15000000 9200    # $0.15 @ 92%

# Manual submission
stellar contract invoke --id $(cat .contract-id) --source bob --network testnet -- \
  submit_price \
  --provider $(stellar keys address bob) \
  --price 10000000 \
  --confidence 9000

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚙️  CONFIGURATION (Admin: alice)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Update config using helper
./update-config.sh <min_sources> <max_delay> <deviation_threshold>
# Example: ./update-config.sh 2 300 500

# Manual update
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  update_config \
  --min_sources 2 \
  --max_delay 300 \
  --deviation_threshold 500

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚨 EMERGENCY CONTROLS (Admin: alice)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Pause oracle
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  emergency_pause

# Resume oracle
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  resume

# Transfer admin (CAREFUL!)
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  transfer_admin --new_admin $(stellar keys address new_admin)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💡 HELPFUL TIPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# View all available accounts
stellar keys ls

# Get account address
stellar keys address <account_name>

# Check testnet balance
stellar contract invoke --id $(cat .contract-id) --network testnet -- \
  get_latest_price --output json

# Simulate transaction (no submit)
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet \
  --simulate-only -- add_provider --provider $(stellar keys address test) --weight 1000

# View transaction in explorer
# Every command output includes a tx hash link!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 COMMON WORKFLOWS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Workflow 1: Add New Provider & Submit Price
./add-provider.sh newprovider 2000
stellar keys fund newprovider --network testnet
./submit-price.sh newprovider 10000000 9000
./get-price.sh

## Workflow 2: Update Existing Price
./submit-price.sh bob 10500000 9500    # Wait 10+ seconds between submissions
./get-price.sh

## Workflow 3: Remove Bad Provider
stellar contract invoke --id $(cat .contract-id) --source alice --network testnet -- \
  set_provider_status --provider $(stellar keys address bad_provider) --active false

## Workflow 4: Check Oracle Health
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_active_providers
./get-price.sh
stellar contract invoke --id $(cat .contract-id) --network testnet -- \
  get_provider_info --provider $(stellar keys address bob)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PRICE FORMAT REFERENCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

8 Decimals (divide by 100,000,000):
  100000000 = $1.00
   50000000 = $0.50
   10000000 = $0.10
    1000000 = $0.01
     100000 = $0.001

Confidence (basis points):
  10000 = 100%
   9500 = 95%
   9000 = 90%
   5000 = 50%

Weight (basis points, must sum to 10000):
  5000 = 50%
  3333 = 33.33%
  2500 = 25%
  1000 = 10%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 INTERACTIVE MODES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Full automated test (recommended for first time)
./test-interactive.sh

# Quick interactive menu
./quick-interact.sh

# Individual helper scripts
./add-provider.sh <account> <weight>
./submit-price.sh <account> <price> <confidence>
./get-price.sh
./update-config.sh <min> <delay> <deviation>

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 DOCUMENTATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

README.md                  - Technical overview
GUIDE.md                   - Complete user guide
INTERACTION_GUIDE.md       - This guide (expanded)
QUICKSTART.md              - 5-minute quickstart
ARCHITECTURE.md            - System design
STELLAR_CLI_REFERENCE.md   - CLI commands
BUILD_SUCCESS.md           - Build summary

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 Your Oracle is deployed and ready to use!

Need help? Check INTERACTION_GUIDE.md for detailed examples.

EOF
