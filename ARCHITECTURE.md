# Stellar Oracle Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                       STELLAR ORACLE SYSTEM                          │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Provider 1 │     │  Provider 2 │     │  Provider 3 │
│  (Weight:   │     │  (Weight:   │     │  (Weight:   │
│   33.33%)   │     │   33.33%)   │     │   33.34%)   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       │ submit_price()    │ submit_price()    │ submit_price()
       │ ┌──────────┐      │ ┌──────────┐      │ ┌──────────┐
       └►│  Price:  │      └►│  Price:  │      └►│  Price:  │
         │ $0.100   │        │ $0.101   │        │ $0.099   │
         │ Conf: 90%│        │ Conf: 95%│        │ Conf: 92%│
         └─────┬────┘        └─────┬────┘        └─────┬────┘
               │                   │                   │
               └───────────────────┼───────────────────┘
                                   │
                                   ▼
        ┌──────────────────────────────────────────────────┐
        │         ORACLE CONTRACT                           │
        │  ┌────────────────────────────────────────────┐  │
        │  │  1. Validate Submissions                    │  │
        │  │     ✓ Provider registered?                  │  │
        │  │     ✓ Provider active?                      │  │
        │  │     ✓ Rate limit ok?                        │  │
        │  │     ✓ Price positive?                       │  │
        │  │     ✓ Confidence valid?                     │  │
        │  └────────────────────────────────────────────┘  │
        │                     │                             │
        │                     ▼                             │
        │  ┌────────────────────────────────────────────┐  │
        │  │  2. Store Provider Prices                   │  │
        │  │     Provider 1: $0.100 (90%)                │  │
        │  │     Provider 2: $0.101 (95%)                │  │
        │  │     Provider 3: $0.099 (92%)                │  │
        │  └────────────────────────────────────────────┘  │
        │                     │                             │
        │                     ▼                             │
        │  ┌────────────────────────────────────────────┐  │
        │  │  3. Aggregate Prices                        │  │
        │  │     Algorithm: Weighted Median              │  │
        │  │     ┌─────────────────────────────┐         │  │
        │  │     │ Sort by price:               │         │  │
        │  │     │ $0.099 (weight: 3334)        │         │  │
        │  │     │ $0.100 (weight: 3333)        │         │  │
        │  │     │ $0.101 (weight: 3333)  ← 50% │         │  │
        │  │     │                               │         │  │
        │  │     │ Weighted Median: $0.100      │         │  │
        │  │     └─────────────────────────────┘         │  │
        │  └────────────────────────────────────────────┘  │
        │                     │                             │
        │                     ▼                             │
        │  ┌────────────────────────────────────────────┐  │
        │  │  4. Store Aggregated Price                  │  │
        │  │     Price: $0.100                           │  │
        │  │     Confidence: 92% (average)               │  │
        │  │     Timestamp: 1234567890                   │  │
        │  │     Source Count: 3                         │  │
        │  └────────────────────────────────────────────┘  │
        └──────────────────────┬───────────────────────────┘
                               │
                               │ get_price()
                               ▼
        ┌──────────────────────────────────────────────────┐
        │  CONSUMER CONTRACTS (DeFi Protocols)              │
        │  ┌────────────────────────────────────────────┐  │
        │  │  Lending Protocol                           │  │
        │  │  ✓ Get current price                        │  │
        │  │  ✓ Validate freshness (< 5 min)             │  │
        │  │  ✓ Check confidence (> 80%)                 │  │
        │  │  ✓ Calculate collateral value               │  │
        │  └────────────────────────────────────────────┘  │
        └──────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
                    ADMIN OPERATIONS
                    ┌──────────────┐
                    │ add_provider │
                    │remove_provider│
                    │update_weight │
                    │update_config │
                    │emergency_pause│
                    └───────┬──────┘
                            │
                            ▼
┌───────────────────────────────────────────────────────┐
│                  ORACLE CONTRACT                       │
│  ┌─────────────────────────────────────────────────┐  │
│  │          PROVIDER REGISTRY                       │  │
│  │  ┌──────────────────────────────────────────┐   │  │
│  │  │ Provider 1: Active, Weight 3333          │   │  │
│  │  │ Provider 2: Active, Weight 3333          │   │  │
│  │  │ Provider 3: Active, Weight 3334          │   │  │
│  │  └──────────────────────────────────────────┘   │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │          CONFIGURATION                           │  │
│  │  Min Sources: 3                                  │  │
│  │  Max Delay: 300 seconds                          │  │
│  │  Deviation Threshold: 500 bp (5%)                │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │          PRICE STORAGE                           │  │
│  │  ┌─────────────────────────────────────────┐    │  │
│  │  │ Provider Submissions:                    │    │  │
│  │  │ P1: (price, confidence, timestamp)       │    │  │
│  │  │ P2: (price, confidence, timestamp)       │    │  │
│  │  │ P3: (price, confidence, timestamp)       │    │  │
│  │  └─────────────────────────────────────────┘    │  │
│  │  ┌─────────────────────────────────────────┐    │  │
│  │  │ Aggregated Price:                        │    │  │
│  │  │ {price, confidence, timestamp, sources}  │    │  │
│  │  └─────────────────────────────────────────┘    │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │          SECURITY CONTROLS                       │  │
│  │  ✓ Rate Limiting (10 sec interval)               │  │
│  │  ✓ Emergency Pause                               │  │
│  │  ✓ Access Control                                │  │
│  │  ✓ Input Validation                              │  │
│  └─────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
```

## Function Call Flow

```
┌────────────┐
│ INITIALIZE │
└─────┬──────┘
      │
      ├─► Set admin
      ├─► Set asset pair
      ├─► Set default config
      └─► Initialize security
          │
          ▼
┌────────────────┐
│ ADD PROVIDERS  │
└─────┬──────────┘
      │
      ├─► Validate admin auth
      ├─► Check provider doesn't exist
      ├─► Create DataSource struct
      └─► Store in registry
          │
          ▼
┌────────────────┐
│ SUBMIT PRICE   │
└─────┬──────────┘
      │
      ├─► Validate provider registered
      ├─► Check provider active
      ├─► Verify rate limit
      ├─► Validate price & confidence
      ├─► Store submission
      ├─► Update provider last_update
      └─► Try aggregate
          │
          ▼
┌────────────────────┐
│ AGGREGATE PRICES   │
└─────┬──────────────┘
      │
      ├─► Check min sources met
      ├─► Collect valid prices (not stale)
      ├─► Calculate weighted median
      ├─► Calculate average confidence
      ├─► Store aggregated result
      └─► Emit aggregation event
          │
          ▼
┌────────────────┐
│ GET PRICE      │
└─────┬──────────┘
      │
      ├─► Retrieve aggregated price
      ├─► Check freshness (timestamp)
      └─► Return PriceData struct
```

## Security Layer

```
┌───────────────────────────────────────────────────┐
│           SECURITY LAYERS                          │
├───────────────────────────────────────────────────┤
│                                                    │
│  Layer 1: Authentication                           │
│  ├─► Admin functions require admin.require_auth() │
│  └─► Provider functions require provider auth     │
│                                                    │
│  Layer 2: Authorization                            │
│  ├─► Check provider registered                    │
│  └─► Check provider active status                 │
│                                                    │
│  Layer 3: Rate Limiting                            │
│  ├─► Min 10 sec between submissions               │
│  └─► Temporary storage for tracking               │
│                                                    │
│  Layer 4: Input Validation                         │
│  ├─► Price must be positive                       │
│  ├─► Confidence 0-10000                           │
│  └─► Weight 0-10000                               │
│                                                    │
│  Layer 5: State Validation                         │
│  ├─► Contract not paused                          │
│  ├─► Data freshness check                         │
│  └─► Minimum sources requirement                  │
│                                                    │
│  Layer 6: Emergency Controls                       │
│  ├─► Emergency pause                              │
│  └─► Admin-only resume                            │
│                                                    │
│  Layer 7: Overflow Protection                      │
│  ├─► Safe math operations                         │
│  └─► Bounds checking                              │
│                                                    │
│  Layer 8: Event Logging                            │
│  ├─► All state changes logged                     │
│  └─► Audit trail maintained                       │
│                                                    │
└───────────────────────────────────────────────────┘
```

## Storage Layout

```
┌────────────────────────────────────────────────────┐
│                INSTANCE STORAGE                     │
│  (Contract lifetime, cheaper)                       │
├────────────────────────────────────────────────────┤
│  ✓ Admin address                                    │
│  ✓ Asset pair                                       │
│  ✓ Initialization flag                              │
│  ✓ Feed configuration                               │
│  ✓ Aggregated price data                            │
│  ✓ Pause status                                     │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│               PERSISTENT STORAGE                    │
│  (Long-term, more expensive)                        │
├────────────────────────────────────────────────────┤
│  ✓ Provider registry (all providers)                │
│  ✓ Provider data sources                            │
│  ✓ Provider price submissions                       │
│  ✓ All providers list                               │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│                TEMPORARY STORAGE                    │
│  (Short-lived, cheapest)                            │
├────────────────────────────────────────────────────┤
│  ✓ Provider last submit timestamp                   │
│  ✓ Rate limiting data                               │
└────────────────────────────────────────────────────┘
```

## Integration Pattern

```
┌─────────────────────────────────────────────────────┐
│          YOUR DEFI PROTOCOL                          │
│  ┌───────────────────────────────────────────────┐  │
│  │  function calculate_collateral()              │  │
│  │  {                                            │  │
│  │    // Get oracle price                        │  │
│  │    let oracle = OracleClient::new();          │  │
│  │    let price_data = oracle.get_price();       │  │
│  │                                               │  │
│  │    // Validate quality                        │  │
│  │    require(price_data.confidence >= 8000);    │  │
│  │    require(price_data.source_count >= 3);     │  │
│  │                                               │  │
│  │    // Calculate value                         │  │
│  │    let value = collateral_amount              │  │
│  │              * price_data.price               │  │
│  │              / 100_000_000;                   │  │
│  │                                               │  │
│  │    return value;                              │  │
│  │  }                                            │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Event System

```
┌──────────────────────────────────────────────────┐
│              EVENT TYPES                          │
├──────────────────────────────────────────────────┤
│                                                   │
│  init        │ Oracle initialized                │
│  add_prov    │ Provider added                    │
│  rm_prov     │ Provider removed                  │
│  upd_wght    │ Weight updated                    │
│  price       │ Price submitted                   │
│  aggr        │ Price aggregated                  │
│  config      │ Config updated                    │
│  status      │ Provider status changed           │
│  pause       │ Emergency pause                   │
│  resume      │ Resumed operations                │
│  admin       │ Admin transferred                 │
│                                                   │
└──────────────────────────────────────────────────┘

        │
        ▼
┌──────────────────────────────────────────────────┐
│        MONITORING & ANALYTICS                     │
│  ┌────────────────────────────────────────────┐  │
│  │  • Track price updates                     │  │
│  │  • Monitor provider performance            │  │
│  │  • Detect anomalies                        │  │
│  │  • Generate alerts                         │  │
│  │  • Audit trail                             │  │
│  └────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

---

**This architecture ensures**: Security, Reliability, Transparency, and Scalability
