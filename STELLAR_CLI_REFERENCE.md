# Stellar CLI Reference for Oracle Contract

Quick reference for Stellar CLI commands based on official documentation.

## Build & Deploy Workflow

### 1. Build Contract

```bash
# Standard build
cd contracts/oracle
cargo build --target wasm32-unknown-unknown --release

# With optimization
stellar contract optimize --wasm ../../target/wasm32-unknown-unknown/release/oracle.wasm
```

### 2. Install WASM (Upload to Network)

```bash
stellar contract install \
  --wasm target/wasm32-unknown-unknown/release/oracle.optimized.wasm \
  --source alice \
  --network testnet
```

**Output**: WASM hash (e.g., `abc123...`)

### 3. Deploy Contract Instance

```bash
stellar contract deploy \
  --wasm-hash <WASM_HASH> \
  --source alice \
  --network testnet
```

**Output**: Contract ID (e.g., `CAEDF...`)

### 4. Initialize Contract

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- initialize \
  --admin <ADMIN_ADDRESS> \
  --asset_pair "XLM/USD"
```

## Key Management

### Generate Keys

```bash
# Generate new keypair
stellar keys generate alice --network testnet

# Show public address
stellar keys address alice

# Show secret key
stellar keys show alice
```

### Fund Account (Testnet)

```bash
stellar keys fund alice --network testnet
```

## Contract Interaction

### Invoke Contract Function

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source <ACCOUNT> \
  --network testnet \
  -- <FUNCTION_NAME> \
  --arg1 <VALUE1> \
  --arg2 <VALUE2>
```

### Example: Add Provider

```bash
stellar contract invoke \
  --id CAEDF... \
  --source alice \
  --network testnet \
  -- add_provider \
  --provider GBXYZ... \
  --weight 5000
```

### Example: Submit Price

```bash
stellar contract invoke \
  --id CAEDF... \
  --source bob \
  --network testnet \
  -- submit_price \
  --provider GBXYZ... \
  --price 10000000 \
  --confidence 9000
```

### Example: Query Price

```bash
stellar contract invoke \
  --id CAEDF... \
  --network testnet \
  -- get_price
```

## Contract Inspection

### Read Contract Code

```bash
stellar contract fetch \
  --id <CONTRACT_ID> \
  --network testnet
```

### Get Contract Info

```bash
stellar contract info \
  --id <CONTRACT_ID> \
  --network testnet
```

## Network Configuration

### Available Networks

- `testnet` - Stellar testnet
- `futurenet` - Stellar futurenet  
- `mainnet` - Stellar mainnet (production)

### Configure Custom Network

```bash
stellar network add \
  --name custom \
  --rpc-url https://custom-rpc.example.com \
  --network-passphrase "Custom Network Passphrase"
```

## Common Patterns

### Deploy and Initialize (One-liner)

```bash
# Install WASM
WASM_HASH=$(stellar contract install --wasm oracle.wasm --source alice --network testnet)

# Deploy contract
CONTRACT_ID=$(stellar contract deploy --wasm-hash $WASM_HASH --source alice --network testnet)

# Initialize
stellar contract invoke --id $CONTRACT_ID --source alice --network testnet \
  -- initialize --admin $(stellar keys address alice) --asset_pair "XLM/USD"
```

### Save Contract Info

```bash
# Save for later use
echo $CONTRACT_ID > .contract-id
echo $WASM_HASH > .wasm-hash

# Load later
CONTRACT_ID=$(cat .contract-id)
WASM_HASH=$(cat .wasm-hash)
```

## Argument Types

### Address

```bash
--admin GBXYZ...ABC123
```

### String

```bash
--asset_pair "XLM/USD"
```

### Integer (i128)

```bash
--price 10000000
--amount 1000000
```

### Unsigned Integer (u32, u64)

```bash
--weight 5000
--confidence 9000
--timestamp 1234567890
```

### Boolean

```bash
--is_active true
--is_active false
```

## Testing

### Run Tests

```bash
cd contracts/oracle
cargo test

# With output
cargo test -- --nocapture

# Specific test
cargo test test_initialize
```

### Test with Local Network

```bash
# Start local network
stellar network start local

# Deploy to local
stellar contract deploy \
  --wasm oracle.wasm \
  --source alice \
  --network local
```

## Optimization Tips

### Optimize WASM Size

```bash
stellar contract optimize \
  --wasm input.wasm \
  --wasm-out output.optimized.wasm
```

### Check WASM Size

```bash
ls -lh target/wasm32-unknown-unknown/release/*.wasm
```

### Build in Release Mode

Always use `--release` for deployment:

```bash
cargo build --target wasm32-unknown-unknown --release
```

## Debugging

### View Transaction Details

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  --verbose \
  -- get_price
```

### Check Account Balance

```bash
stellar account balance \
  --address <ADDRESS> \
  --network testnet
```

### View Events

```bash
stellar events \
  --id <CONTRACT_ID> \
  --network testnet \
  --start-ledger <LEDGER_NUMBER>
```

## Environment Variables

### Set Default Network

```bash
export STELLAR_NETWORK=testnet
```

### Set Default Account

```bash
export STELLAR_ACCOUNT=alice
```

## Common Errors & Solutions

### "Account not found"

**Solution**: Fund the account first
```bash
stellar keys fund alice --network testnet
```

### "Insufficient balance"

**Solution**: Fund account or check balance
```bash
stellar account balance --address <ADDRESS> --network testnet
```

### "Contract not found"

**Solution**: Verify contract ID
```bash
stellar contract info --id <CONTRACT_ID> --network testnet
```

### "WASM hash not found"

**Solution**: Reinstall WASM
```bash
stellar contract install --wasm oracle.wasm --source alice --network testnet
```

## Best Practices

1. **Always test on testnet first** before mainnet
2. **Save contract IDs and WASM hashes** for future reference
3. **Use `--release` builds** for deployment
4. **Optimize WASM** to reduce fees
5. **Fund accounts** before deployment
6. **Verify contracts** after deployment
7. **Monitor events** for debugging

## Quick Commands

```bash
# Complete deployment workflow
./test.sh              # Test
./build.sh             # Build
./deploy.sh            # Deploy and initialize

# Provider management
./add-provider.sh bob 5000          # Add provider
./submit-price.sh bob 10000000 9000 # Submit price
./get-price.sh                       # Query price

# Configuration
./update-config.sh 3 300 500  # Update config
```

## Official Documentation

- **Stellar Docs**: https://developers.stellar.org/docs/build/smart-contracts/
- **Soroban CLI**: https://developers.stellar.org/docs/tools/stellar-cli
- **Soroban SDK**: https://docs.rs/soroban-sdk/

## Version Compatibility

This reference is for:
- Stellar CLI: Latest
- Soroban SDK: 21.7.12
- Rust: Edition 2021

---

**Tip**: Use `stellar --help` or `stellar <command> --help` for detailed command information.
