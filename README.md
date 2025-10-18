# Stellar Oracle Contract

A decentralized oracle implementation for Stellar smart contracts that provides secure, reliable price feeds with multiple data sources.

## Features

- **Multi-Source Aggregation**: Combines data from multiple providers using weighted median
- **Configurable Parameters**: Adjustable minimum sources, max delay, and deviation thresholds
- **Provider Management**: Add, remove, and weight data providers
- **Security Features**: Rate limiting, emergency pause, access controls
- **Data Validation**: Confidence levels, freshness checks, and outlier detection
- **Event Logging**: Comprehensive event emissions for monitoring

## Architecture

### Core Components

1. **OracleContract**: Main contract implementation
2. **Storage**: Persistent and instance storage management
3. **Events**: Event emission system for monitoring
4. **Security**: Rate limiting and access control
5. **Errors**: Custom error types for better debugging

### Data Structures

- **PriceData**: Aggregated price information with timestamp and confidence
- **FeedConfig**: Oracle configuration parameters
- **DataSource**: Provider information and status

## Usage

### Initialize Oracle

```rust
oracle.initialize(admin, "XLM/USD");
```

### Add Data Providers

```rust
// Add provider with 50% weight
oracle.add_provider(provider_address, 5000);
```

### Submit Price Data

```rust
// Price with 8 decimals, 90% confidence
oracle.submit_price(provider, 10000000, 9000);
```

### Query Price

```rust
let price_data = oracle.get_price(); // With freshness check
let latest = oracle.get_latest_price(); // Without freshness check
```

### Configuration

```rust
// min_sources, max_delay_seconds, deviation_basis_points
oracle.update_config(3, 300, 500);
```

## Price Aggregation

The oracle uses **weighted median** for robust price aggregation:

1. Collects prices from all active providers
2. Filters out stale data based on max_delay
3. Sorts prices and calculates weighted median
4. Computes average confidence from all sources

This approach is resistant to outliers and manipulation attempts.

## Security Features

### Rate Limiting
- Minimum 10 seconds between provider submissions
- Prevents spam and manipulation

### Access Control
- Admin-only functions for provider management
- Provider authentication for price submissions

### Emergency Controls
- Emergency pause to stop all operations
- Resume function to restore operations

### Data Validation
- Price positivity checks
- Confidence bounds (0-10000)
- Weight validation (0-10000)
- Freshness verification

## Build

```bash
stellar contract build
```

## Test

```bash
cargo test
```

## Deploy

```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/stellar_oracle.wasm \
  --source alice \
  --network testnet
```

## Initialize Deployed Contract

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source alice \
  --network testnet \
  -- initialize \
  --admin <ADMIN_ADDRESS> \
  --asset_pair "XLM/USD"
```

## Example Workflow

1. **Deploy and Initialize**
   ```bash
   stellar contract deploy --wasm target/wasm32-unknown-unknown/release/stellar_oracle.wasm
   stellar contract invoke --id <ID> -- initialize --admin <ADMIN> --asset_pair "XLM/USD"
   ```

2. **Add Providers**
   ```bash
   stellar contract invoke --id <ID> -- add_provider --provider <PROVIDER1> --weight 3333
   stellar contract invoke --id <ID> -- add_provider --provider <PROVIDER2> --weight 3333
   stellar contract invoke --id <ID> -- add_provider --provider <PROVIDER3> --weight 3334
   ```

3. **Submit Prices**
   ```bash
   stellar contract invoke --id <ID> --source provider1 -- submit_price --provider <PROVIDER1> --price 10000000 --confidence 9000
   ```

4. **Query Price**
   ```bash
   stellar contract invoke --id <ID> -- get_price
   ```

## Configuration Parameters

### Default Values
- **min_sources**: 3 (minimum data sources required)
- **max_delay**: 300 seconds (5 minutes)
- **deviation_threshold**: 500 basis points (5%)

### Price Format
Prices use 8 decimal places:
- 1.00 USD = 100000000
- 0.10 USD = 10000000
- 0.01 USD = 1000000

### Weight Format
Weights use basis points (10000 = 100%):
- 100% = 10000
- 50% = 5000
- 33.33% = 3333

### Confidence Format
Confidence uses basis points (10000 = 100%):
- 100% = 10000
- 90% = 9000
- 50% = 5000

## Events

The contract emits the following events:

- `init`: Oracle initialized
- `add_prov`: Provider added
- `rm_prov`: Provider removed
- `upd_wght`: Provider weight updated
- `price`: Price submitted by provider
- `aggr`: Price aggregated from multiple sources
- `config`: Configuration updated
- `status`: Provider status changed
- `pause`: Emergency pause activated
- `resume`: Operations resumed
- `admin`: Admin role transferred

## Best Practices

1. **Provider Selection**: Choose reputable, diverse data sources
2. **Weight Distribution**: Distribute weights based on provider reliability
3. **Monitoring**: Track events for anomalies and failures
4. **Configuration**: Adjust parameters based on asset volatility
5. **Updates**: Regular provider performance reviews

## Security Considerations

- Providers must be thoroughly vetted before addition
- Monitor for manipulation attempts or unusual patterns
- Use appropriate deviation thresholds for asset volatility
- Implement multi-sig admin controls in production
- Regular security audits recommended

## License

MIT
