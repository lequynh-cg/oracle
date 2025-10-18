# Stellar Oracle Implementation - Quick Start Guide

## Overview

This is a production-ready decentralized oracle implementation for Stellar smart contracts. It provides secure, reliable price feeds with multi-source aggregation, provider management, and comprehensive security features.

## What Makes This Oracle Unique

1. **Weighted Median Aggregation**: Unlike simple averaging, uses weighted median for outlier resistance
2. **Provider Weight System**: Flexible weight distribution based on provider reliability
3. **Built-in Security**: Rate limiting, emergency pause, access controls
4. **Confidence Scoring**: Each price submission includes confidence level
5. **Freshness Validation**: Automatic stale data detection and rejection
6. **Event System**: Comprehensive event logging for monitoring and analytics

## Project Structure

```
stellar-oracle/
├── contracts/oracle/
│   ├── src/
│   │   ├── lib.rs          # Main contract implementation
│   │   ├── storage.rs      # Data storage management
│   │   ├── events.rs       # Event emission
│   │   ├── errors.rs       # Error definitions
│   │   ├── security.rs     # Security features
│   │   └── test.rs         # Test suite
│   └── Cargo.toml
├── build.sh                 # Build script
├── deploy.sh                # Deployment script
├── add-provider.sh          # Add data provider
├── submit-price.sh          # Submit price data
├── get-price.sh             # Query price
├── update-config.sh         # Update configuration
└── README.md
```

## Installation & Setup

### Prerequisites

```bash
# Install Stellar CLI
cargo install --locked stellar-cli

# Verify installation
stellar --version
```

### Configuration

Generate keys for testing:

```bash
# Admin account
stellar keys generate alice --network testnet

# Provider accounts
stellar keys generate bob --network testnet
stellar keys generate charlie --network testnet
stellar keys generate david --network testnet

# Fund accounts on testnet
stellar keys fund alice --network testnet
stellar keys fund bob --network testnet
stellar keys fund charlie --network testnet
stellar keys fund david --network testnet
```

## Quick Start

### 1. Build the Contract

```bash
cd stellar-oracle
./build.sh
```

### 2. Deploy to Testnet

```bash
./deploy.sh
```

This will:
- Build the contract
- Deploy to Stellar testnet
- Initialize with XLM/USD pair
- Save contract ID to `.contract-id`

### 3. Add Data Providers

```bash
# Add 3 providers with equal weights (33.33% each)
./add-provider.sh bob 3333
./add-provider.sh charlie 3333
./add-provider.sh david 3334
```

### 4. Submit Price Data

```bash
# Provider 1: Submit $0.10 with 90% confidence
./submit-price.sh bob 10000000 9000

# Provider 2: Submit $0.101 with 95% confidence
./submit-price.sh charlie 10100000 9500

# Provider 3: Submit $0.099 with 92% confidence
./submit-price.sh david 9900000 9200
```

### 5. Query Aggregated Price

```bash
./get-price.sh
```

## Detailed Usage

### Price Format

Prices use 8 decimal places for precision:

```
1.00 USD = 100,000,000
0.10 USD =  10,000,000
0.01 USD =   1,000,000
0.001 USD =    100,000
```

### Weight System

Weights are in basis points (10000 = 100%):

```
100% = 10,000
 50% =  5,000
 33% =  3,333
 10% =  1,000
```

### Confidence Levels

Confidence is in basis points (10000 = 100%):

```
100% = 10,000
 95% =  9,500
 90% =  9,000
 50% =  5,000
```

### Manual Contract Interactions

#### Query Price

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --network testnet \
  -- get_price
```

#### Get Provider Info

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --network testnet \
  -- get_provider_info \
  --provider <PROVIDER_ADDRESS>
```

#### Get All Active Providers

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --network testnet \
  -- get_active_providers
```

#### Update Provider Weight

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- update_provider_weight \
  --provider <PROVIDER_ADDRESS> \
  --new_weight 7000
```

#### Set Provider Status

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- set_provider_status \
  --provider <PROVIDER_ADDRESS> \
  --is_active false
```

#### Emergency Pause

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- emergency_pause
```

#### Resume Operations

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- resume
```

## Configuration Management

### Default Configuration

- **min_sources**: 3 (minimum data sources required)
- **max_delay**: 300 seconds (5 minutes)
- **deviation_threshold**: 500 basis points (5%)

### Update Configuration

```bash
# Require 5 sources, 10 minute delay, 10% max deviation
./update-config.sh 5 600 1000
```

### Configuration Guidelines

**min_sources**:
- More sources = higher reliability
- Fewer sources = faster updates
- Recommended: 3-5 for most use cases

**max_delay**:
- Shorter delay = fresher data
- Longer delay = more tolerance for provider delays
- Recommended: 300-600 seconds

**deviation_threshold**:
- Lower threshold = stricter consensus
- Higher threshold = more tolerance for variance
- Recommended: 500-1000 (5-10%) depending on asset volatility

## Testing

### Run Unit Tests

```bash
cd contracts/oracle
cargo test
```

### Test Scenarios Covered

1. ✅ Initialization and setup
2. ✅ Provider management (add/remove/update)
3. ✅ Price submission and aggregation
4. ✅ Weighted median calculation
5. ✅ Data freshness validation
6. ✅ Provider status management
7. ✅ Emergency pause/resume
8. ✅ Rate limiting
9. ✅ Access control

## Security Best Practices

### Provider Selection

1. **Diversity**: Choose providers from different geographic regions and data sources
2. **Reputation**: Vet providers for reliability and track record
3. **Independence**: Ensure providers use independent data sources
4. **Monitoring**: Continuously monitor provider performance

### Weight Distribution

1. **Start Equal**: Begin with equal weights for all providers
2. **Performance Based**: Adjust weights based on historical accuracy
3. **Regular Review**: Review and adjust weights monthly
4. **Avoid Concentration**: No single provider should have >50% weight

### Configuration Tuning

1. **Asset Specific**: Tune parameters based on asset characteristics
2. **Volatility**: Higher deviation threshold for volatile assets
3. **Liquidity**: Shorter max_delay for highly liquid assets
4. **Testing**: Test configuration changes on testnet first

### Operational Security

1. **Multi-Sig Admin**: Use multi-signature admin control in production
2. **Emergency Procedures**: Have clear procedures for emergency pause
3. **Monitoring**: Set up alerts for unusual activity
4. **Regular Audits**: Conduct regular security audits
5. **Provider KYC**: Know your providers and their data sources

## Monitoring & Alerts

### Key Events to Monitor

- `price`: Price submissions from providers
- `aggr`: Price aggregation events
- `add_prov`: New providers added
- `rm_prov`: Providers removed
- `pause`: Emergency pause triggered

### Alert Conditions

1. **No Updates**: No price updates for > max_delay
2. **High Deviation**: Prices from providers diverging significantly
3. **Provider Failures**: Providers consistently failing to submit
4. **Manipulation Attempts**: Unusual submission patterns

## Advanced Use Cases

### Multi-Asset Oracle

Deploy separate oracle instances for each asset pair:

```bash
# Deploy XLM/USD oracle
stellar contract deploy --wasm target/wasm32-unknown-unknown/release/stellar_oracle.wasm

# Deploy BTC/USD oracle
stellar contract deploy --wasm target/wasm32-unknown-unknown/release/stellar_oracle.wasm

# Deploy ETH/USD oracle
stellar contract deploy --wasm target/wasm32-unknown-unknown/release/stellar_oracle.wasm
```

### Integration with DeFi Protocols

```rust
// Example: Using oracle in a lending protocol
let oracle = OracleClient::new(&env, &oracle_contract_id);
let price_data = oracle.get_price();

// Calculate collateral value
let collateral_value = collateral_amount * price_data.price / 100_000_000;

// Check if sufficiently collateralized
if collateral_value >= required_collateral {
    // Allow borrowing
}
```

### Custom Aggregation Logic

The contract uses weighted median by default. For custom aggregation:

1. Fork the repository
2. Modify `calculate_weighted_median` in `lib.rs`
3. Implement your aggregation logic
4. Test thoroughly
5. Deploy custom version

## Troubleshooting

### "Provider not registered" Error

**Cause**: Provider hasn't been added to the oracle
**Solution**: Use `./add-provider.sh` to add the provider first

### "Rate limit exceeded" Error

**Cause**: Provider submitting too frequently (< 10 seconds between submissions)
**Solution**: Wait at least 10 seconds between submissions

### "Price data is stale" Error

**Cause**: No recent price updates within max_delay window
**Solution**: Ensure providers are submitting regularly

### "Contract is paused" Error

**Cause**: Emergency pause is active
**Solution**: Admin must call `resume()` to restore operations

### "Insufficient sources" Error

**Cause**: Not enough active providers with recent data
**Solution**: Add more providers or check existing provider status

## Production Deployment Checklist

- [ ] Smart contract audit completed
- [ ] Thorough testing on testnet
- [ ] Multi-sig admin setup
- [ ] Providers vetted and added
- [ ] Configuration tuned for asset
- [ ] Monitoring and alerts configured
- [ ] Emergency procedures documented
- [ ] Team trained on operations
- [ ] Backup admin keys secured
- [ ] Documentation published

## Support & Resources

- **Stellar Documentation**: https://developers.stellar.org/docs/build/smart-contracts
- **Soroban SDK**: https://docs.rs/soroban-sdk/
- **Contract Source**: oracle

## License

MIT License - Free to use, modify, and distribute

---

## Example: Complete Workflow

```bash
# 1. Setup
cd stellar-oracle
./build.sh
./deploy.sh

# 2. Configure providers
./add-provider.sh bob 3333     # 33.33%
./add-provider.sh charlie 3333 # 33.33%
./add-provider.sh david 3334   # 33.34%

# 3. Configure parameters
./update-config.sh 3 300 500   # 3 sources, 5 min delay, 5% deviation

# 4. Providers submit prices
./submit-price.sh bob 10000000 9000
./submit-price.sh charlie 10050000 9500
./submit-price.sh david 9950000 9200

# 5. Query aggregated price
./get-price.sh

# Output will show:
# - Aggregated price (weighted median)
# - Timestamp
# - Confidence level
# - Number of sources
```

---

**Built with ❤️ for the Stellar ecosystem**
