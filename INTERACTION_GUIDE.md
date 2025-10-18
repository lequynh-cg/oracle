# 📘 Oracle Contract Interaction Guide

Your Oracle contract is deployed! Here's how to interact with it.

## 🎯 Contract Information

**Contract ID**: `CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ`  
**Network**: Stellar Testnet  
**Asset Pair**: XLM/USD  
**Admin**: alice (GAF2PGFZ6YYX2NNFHL7VO7KMXZXSKMQXTXTQHQWZ3LXKU65AOPNTCRYI)

**Explorer**: https://stellar.expert/explorer/testnet/contract/CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ

---

## 🚀 Quick Start (5 Steps)

### Step 1: Create Provider Accounts

```bash
# Create provider accounts
stellar keys generate bob --network testnet
stellar keys generate charlie --network testnet
stellar keys generate david --network testnet

# Fund them with testnet XLM
stellar keys fund bob --network testnet
stellar keys fund charlie --network testnet
stellar keys fund david --network testnet
```

### Step 2: Add Providers to Oracle

```bash
# Add bob with 33.33% weight
./add-provider.sh bob 3333

# Add charlie with 33.33% weight
./add-provider.sh charlie 3333

# Add david with 33.34% weight
./add-provider.sh david 3334
```

### Step 3: Submit Price Data

```bash
# Bob submits: XLM = $0.10 with 90% confidence
./submit-price.sh bob 10000000 9000

# Charlie submits: XLM = $0.101 with 95% confidence
./submit-price.sh charlie 10100000 9500

# David submits: XLM = $0.099 with 92% confidence
./submit-price.sh david 9900000 9200
```

### Step 4: Query the Aggregated Price

```bash
# Get current price (with freshness check)
./get-price.sh
```

### Step 5: View Contract Activity

Visit the explorer to see all transactions:
https://stellar.expert/explorer/testnet/contract/CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ

---

## 📋 Available Operations

### 1️⃣ Provider Management

#### Add a Provider
```bash
./add-provider.sh <account> <weight>

# Example: Add provider with 50% weight
./add-provider.sh bob 5000
```

#### Remove a Provider (Admin only)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- remove_provider \
  --provider $(stellar keys address bob)
```

#### Update Provider Weight (Admin only)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- update_provider_weight \
  --provider $(stellar keys address bob) \
  --weight 6000
```

#### Set Provider Status (Admin only)
```bash
# Deactivate provider
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- set_provider_status \
  --provider $(stellar keys address bob) \
  --active false

# Reactivate provider
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- set_provider_status \
  --provider $(stellar keys address bob) \
  --active true
```

### 2️⃣ Price Submission

#### Submit Price
```bash
./submit-price.sh <account> <price> <confidence>

# Example: Submit $0.10 USD with 90% confidence
./submit-price.sh bob 10000000 9000
```

**Price Format** (8 decimals):
- $1.00 = 100000000
- $0.10 = 10000000
- $0.01 = 1000000

**Confidence Format** (basis points):
- 10000 = 100%
- 9000 = 90%
- 5000 = 50%

### 3️⃣ Price Queries

#### Get Current Price (with freshness check)
```bash
./get-price.sh
```

Or manually:
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --network testnet \
  -- get_price
```

#### Get Latest Price (no freshness check)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --network testnet \
  -- get_latest_price
```

### 4️⃣ Information Queries

#### Get Active Providers
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --network testnet \
  -- get_active_providers
```

#### Get Provider Info
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --network testnet \
  -- get_provider_info \
  --provider $(stellar keys address bob)
```

### 5️⃣ Configuration Management

#### Update Oracle Configuration (Admin only)
```bash
./update-config.sh <min_sources> <max_delay> <deviation_threshold>

# Example: min 2 sources, 5 min max delay, 5% deviation
./update-config.sh 2 300 500
```

Or manually:
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- update_config \
  --min_sources 2 \
  --max_delay 300 \
  --deviation_threshold 500
```

### 6️⃣ Emergency Controls

#### Pause Oracle (Admin only)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- emergency_pause
```

#### Resume Oracle (Admin only)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- resume
```

#### Transfer Admin (Admin only)
```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  -- transfer_admin \
  --new_admin $(stellar keys address new_admin_account)
```

---

## 📊 Example Workflow

Here's a complete workflow to test your Oracle:

```bash
# 1. Create and fund providers
stellar keys generate bob --network testnet && stellar keys fund bob --network testnet
stellar keys generate charlie --network testnet && stellar keys fund charlie --network testnet
stellar keys generate david --network testnet && stellar keys fund david --network testnet

# 2. Add providers (as admin)
./add-provider.sh bob 3333
./add-provider.sh charlie 3333
./add-provider.sh david 3334

# 3. Check active providers
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_active_providers

# 4. Submit prices from each provider
./submit-price.sh bob 10000000 9000
./submit-price.sh charlie 10100000 9500
./submit-price.sh david 9900000 9200

# 5. Query aggregated price
./get-price.sh

# 6. Get specific provider info
stellar contract invoke --id $(cat .contract-id) --network testnet -- get_provider_info --provider $(stellar keys address bob)
```

---

## 🎯 Understanding Price Aggregation

The Oracle uses **weighted median** for aggregation:

### Example with 3 Providers

| Provider | Price | Weight | Confidence |
|----------|-------|--------|------------|
| Bob      | $0.099 | 33.33% | 90% |
| Charlie  | $0.100 | 33.33% | 95% |
| David    | $0.101 | 33.34% | 92% |

**Result**: Median = $0.100 (middle value when sorted)

**Why Weighted Median?**
- More robust against outliers than average
- Gives more influence to trusted providers
- Required minimum sources for reliability

---

## 🔧 Troubleshooting

### Error: "No price data available"
**Solution**: Submit at least 2 prices from different providers (based on min_sources config)

### Error: "Provider not active"
**Solution**: Add the provider first using `./add-provider.sh`

### Error: "Rate limit exceeded"
**Solution**: Wait 10 seconds between submissions from the same provider

### Error: "Stale price data"
**Solution**: Prices older than max_delay (default 300s) are rejected. Submit fresh prices.

### Error: "Contract paused"
**Solution**: Admin needs to call `resume` function

---

## 📈 Monitoring

### View All Transactions
https://stellar.expert/explorer/testnet/contract/CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ

### Check Events
All operations emit events:
- `init` - Contract initialized
- `provider_added` - Provider added
- `provider_removed` - Provider removed
- `price_submitted` - Price submitted
- `price_aggregated` - Prices aggregated
- `config_updated` - Configuration changed
- `paused` / `resumed` - Emergency controls
- `admin_transferred` - Admin changed

---

## 🎓 Advanced Usage

### Custom Price Submission with Stellar CLI

```bash
stellar contract invoke \
  --id CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ \
  --source bob \
  --network testnet \
  -- submit_price \
  --provider $(stellar keys address bob) \
  --price 10000000 \
  --confidence 9000
```

### Query with JSON Output

```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --network testnet \
  -- get_price \
  --output json
```

### Simulate Transaction (No Submit)

```bash
stellar contract invoke \
  --id $(cat .contract-id) \
  --source alice \
  --network testnet \
  --simulate-only \
  -- add_provider \
  --provider $(stellar keys address bob) \
  --weight 5000
```

---

## 📝 Notes

- **Price Format**: All prices use 8 decimals (e.g., 10000000 = $0.10)
- **Weights**: Must sum to 10000 (100%) across all providers
- **Rate Limiting**: 10 seconds minimum between submissions per provider
- **Freshness**: Prices older than max_delay are considered stale
- **Minimum Sources**: Need at least min_sources active providers for aggregation

---

## 🎉 Next Steps

1. ✅ Deploy contract (Done!)
2. 🔄 Create provider accounts
3. 🔄 Add providers to oracle
4. 🔄 Submit test prices
5. 🔄 Query aggregated data
6. 🔄 Monitor on explorer
7. 📱 Integrate with your application

---

**Need Help?** Check the full documentation in:
- `README.md` - Technical overview
- `GUIDE.md` - Complete user guide
- `ARCHITECTURE.md` - System design
- `STELLAR_CLI_REFERENCE.md` - CLI commands

**Contract Ready!** Start by creating provider accounts with the commands above! 🚀
