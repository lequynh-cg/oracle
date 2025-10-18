#!/bin/bash
# Quick interaction commands for Oracle Contract

CONTRACT_ID=$(cat .contract-id)
NETWORK="testnet"

echo "════════════════════════════════════════════════════"
echo "   Stellar Oracle - Quick Commands"
echo "════════════════════════════════════════════════════"
echo ""
echo "Contract: $CONTRACT_ID"
echo ""
echo "Choose an action:"
echo ""
echo "  1) View active providers"
echo "  2) Submit a price"
echo "  3) Get current price"
echo "  4) Get provider info"
echo "  5) Add new provider (admin)"
echo "  6) Update configuration (admin)"
echo "  7) Emergency pause (admin)"
echo "  8) Resume (admin)"
echo "  9) Run full interactive test"
echo "  0) Exit"
echo ""
read -p "Enter choice [0-9]: " choice

case $choice in
    1)
        echo ""
        echo "→ Active Providers:"
        stellar contract invoke --id $CONTRACT_ID --network $NETWORK -- get_active_providers
        ;;
    2)
        echo ""
        read -p "Provider account name: " provider
        read -p "Price (e.g., 10000000 for \$0.10): " price
        read -p "Confidence (e.g., 9000 for 90%): " confidence
        ./submit-price.sh $provider $price $confidence
        ;;
    3)
        echo ""
        ./get-price.sh
        ;;
    4)
        echo ""
        read -p "Provider account name: " provider
        ADDR=$(stellar keys address $provider)
        stellar contract invoke --id $CONTRACT_ID --network $NETWORK -- get_provider_info --provider $ADDR
        ;;
    5)
        echo ""
        read -p "Provider account name: " provider
        read -p "Weight (e.g., 5000 for 50%): " weight
        ./add-provider.sh $provider $weight
        ;;
    6)
        echo ""
        read -p "Min sources: " min_sources
        read -p "Max delay (seconds): " max_delay
        read -p "Deviation threshold (basis points): " deviation
        ./update-config.sh $min_sources $max_delay $deviation
        ;;
    7)
        echo ""
        echo "→ Pausing oracle..."
        stellar contract invoke --id $CONTRACT_ID --source alice --network $NETWORK -- emergency_pause
        ;;
    8)
        echo ""
        echo "→ Resuming oracle..."
        stellar contract invoke --id $CONTRACT_ID --source alice --network $NETWORK -- resume
        ;;
    9)
        echo ""
        ./test-interactive.sh
        ;;
    0)
        echo "Goodbye!"
        exit 0
        ;;
    *)
        echo "Invalid choice!"
        exit 1
        ;;
esac

echo ""
echo "✅ Done!"
