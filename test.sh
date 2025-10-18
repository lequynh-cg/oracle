#!/bin/bash

# Quick test deployment script for local testing
set -e

echo "Running Oracle Contract Tests..."
echo ""

cd contracts/oracle

echo "Step 1: Running unit tests..."
cargo test

echo ""
echo "Step 2: Building contract..."
cargo build --target wasm32-unknown-unknown --release

echo ""
echo "✅ All tests passed!"
echo "✅ Contract built successfully!"
echo ""
echo "Ready for deployment. Run ./deploy.sh to deploy to testnet."

cd ../..
