#!/bin/bash
set -e

echo "Building Stellar Oracle Contract..."

# Navigate to contract directory
cd contracts/oracle

# Build the contract using cargo with wasm target
cargo build --target wasm32-unknown-unknown --release

# Optimize the wasm file
stellar contract optimize --wasm ../../target/wasm32-unknown-unknown/release/oracle.wasm

echo "✅ Build successful!"
echo ""
echo "Optimized WASM file location:"
echo "../../target/wasm32-unknown-unknown/release/oracle.optimized.wasm"
echo ""
echo "File sizes:"
echo "Original:"
ls -lh ../../target/wasm32-unknown-unknown/release/oracle.wasm 2>/dev/null | awk '{print $5}' || echo "N/A"
echo "Optimized:"
ls -lh ../../target/wasm32-unknown-unknown/release/oracle.optimized.wasm 2>/dev/null | awk '{print $5}' || echo "N/A"

cd ../..
