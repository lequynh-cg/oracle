#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Vec};

mod storage;
mod events;
mod errors;
mod security;

pub use storage::*;
pub use events::*;
pub use errors::*;
pub use security::*;

/// Price data structure representing oracle feed data
#[derive(Clone)]
#[contracttype]
pub struct PriceData {
    pub asset_pair: String,      // e.g., "XLM/USD"
    pub price: i128,              // Price with 8 decimals (e.g., 10000000 = 0.10)
    pub timestamp: u64,           // Unix timestamp
    pub confidence: u32,          // Confidence level (0-10000, 10000 = 100%)
    pub source_count: u32,        // Number of sources aggregated
}

/// Oracle feed configuration
#[derive(Clone)]
#[contracttype]
pub struct FeedConfig {
    pub min_sources: u32,         // Minimum sources required
    pub max_delay: u64,           // Maximum acceptable delay in seconds
    pub deviation_threshold: u32, // Max deviation between sources (basis points)
}

/// Data source information
#[derive(Clone)]
#[contracttype]
pub struct DataSource {
    pub provider: Address,        // Provider address
    pub weight: u32,              // Weight in aggregation (0-10000)
    pub is_active: bool,          // Active status
    pub last_update: u64,         // Last update timestamp
}

/// The Oracle contract for decentralized price feeds
#[contract]
pub struct OracleContract;

#[contractimpl]
impl OracleContract {
    /// Initialize the oracle contract
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `admin` - The admin address for the contract
    /// * `asset_pair` - The asset pair this oracle tracks (e.g., "XLM/USD")
    /// 
    /// # Security
    /// - Can only be called once during contract deployment
    /// - Sets up access controls and initial configuration
    pub fn initialize(
        env: Env,
        admin: Address,
        asset_pair: String,
    ) {
        if storage::has_been_initialized(&env) {
            panic!("Already initialized");
        }

        admin.require_auth();

        // Initialize contract state
        storage::set_admin(&env, &admin);
        storage::set_asset_pair(&env, &asset_pair);
        storage::set_initialized(&env);
        
        // Set default feed configuration
        let default_config = FeedConfig {
            min_sources: 3,
            max_delay: 300,           // 5 minutes
            deviation_threshold: 500, // 5% max deviation
        };
        storage::set_feed_config(&env, &default_config);
        
        // Initialize security features
        security::initialize_security(&env);
        
        // Emit initialization event
        events::emit_oracle_initialized(&env, &admin, &asset_pair);
    }

    /// Add a new data source provider
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider address
    /// * `weight` - The weight for this provider (0-10000, where 10000 = 100%)
    /// 
    /// # Security
    /// - Only admin can add providers
    /// - Validates weight is within bounds
    pub fn add_provider(
        env: Env,
        provider: Address,
        weight: u32,
    ) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        if weight > 10000 {
            panic!("Weight must be <= 10000");
        }

        // Check if provider already exists
        if storage::has_provider(&env, &provider) {
            panic!("Provider already exists");
        }

        let source = DataSource {
            provider: provider.clone(),
            weight,
            is_active: true,
            last_update: 0,
        };

        storage::set_provider(&env, &provider, &source);
        
        events::emit_provider_added(&env, &provider, weight);
    }

    /// Remove a data source provider
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider address to remove
    /// 
    /// # Security
    /// - Only admin can remove providers
    pub fn remove_provider(
        env: Env,
        provider: Address,
    ) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        if !storage::has_provider(&env, &provider) {
            panic!("Provider does not exist");
        }

        storage::remove_provider(&env, &provider);
        
        events::emit_provider_removed(&env, &provider);
    }

    /// Update provider weight
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider address
    /// * `new_weight` - The new weight value
    /// 
    /// # Security
    /// - Only admin can update weights
    pub fn update_provider_weight(
        env: Env,
        provider: Address,
        new_weight: u32,
    ) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        if new_weight > 10000 {
            panic!("Weight must be <= 10000");
        }

        let mut source = storage::get_provider(&env, &provider);
        source.weight = new_weight;
        storage::set_provider(&env, &provider, &source);
        
        events::emit_provider_weight_updated(&env, &provider, new_weight);
    }

    /// Submit price data from a provider
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider submitting data
    /// * `price` - The price with 8 decimals
    /// * `confidence` - Confidence level (0-10000)
    /// 
    /// # Security
    /// - Only registered active providers can submit
    /// - Validates price and confidence bounds
    /// - Protected against spam with rate limiting
    pub fn submit_price(
        env: Env,
        provider: Address,
        price: i128,
        confidence: u32,
    ) {
        provider.require_auth();

        // Verify provider is registered and active
        if !storage::has_provider(&env, &provider) {
            panic!("Provider not registered");
        }

        let mut source = storage::get_provider(&env, &provider);
        if !source.is_active {
            panic!("Provider is not active");
        }

        // Validate inputs
        if price <= 0 {
            panic!("Price must be positive");
        }
        if confidence > 10000 {
            panic!("Confidence must be <= 10000");
        }

        // Rate limiting check
        security::check_provider_rate_limit(&env, &provider);

        // Store provider's price submission
        let timestamp = env.ledger().timestamp();
        storage::set_provider_price(&env, &provider, price, confidence, timestamp);

        // Update provider last update
        source.last_update = timestamp;
        storage::set_provider(&env, &provider, &source);

        // Try to aggregate prices from all providers
        Self::try_aggregate_prices(env.clone());

        events::emit_price_submitted(&env, &provider, price, confidence, timestamp);
    }

    /// Get the latest aggregated price data
    /// 
    /// # Returns
    /// The latest aggregated price data with timestamp and confidence
    /// 
    /// # Security
    /// - Returns only validated and aggregated data
    /// - Checks data freshness against max_delay
    pub fn get_price(env: Env) -> PriceData {
        let price_data = storage::get_aggregated_price(&env);
        
        // Check if data is fresh
        let config = storage::get_feed_config(&env);
        let current_time = env.ledger().timestamp();
        
        if current_time - price_data.timestamp > config.max_delay {
            panic!("Price data is stale");
        }

        price_data
    }

    /// Get price data without freshness check (for historical queries)
    /// 
    /// # Returns
    /// The latest aggregated price data (may be stale)
    pub fn get_latest_price(env: Env) -> PriceData {
        storage::get_aggregated_price(&env)
    }

    /// Update feed configuration
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `min_sources` - Minimum number of sources required
    /// * `max_delay` - Maximum acceptable delay in seconds
    /// * `deviation_threshold` - Maximum deviation in basis points
    /// 
    /// # Security
    /// - Only admin can update configuration
    pub fn update_config(
        env: Env,
        min_sources: u32,
        max_delay: u64,
        deviation_threshold: u32,
    ) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        if min_sources == 0 {
            panic!("Min sources must be > 0");
        }
        if deviation_threshold > 10000 {
            panic!("Deviation threshold must be <= 10000");
        }

        let config = FeedConfig {
            min_sources,
            max_delay,
            deviation_threshold,
        };

        storage::set_feed_config(&env, &config);
        
        events::emit_config_updated(&env, min_sources, max_delay, deviation_threshold);
    }

    /// Pause/unpause a provider
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider address
    /// * `is_active` - New active status
    /// 
    /// # Security
    /// - Only admin can change provider status
    pub fn set_provider_status(
        env: Env,
        provider: Address,
        is_active: bool,
    ) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        let mut source = storage::get_provider(&env, &provider);
        source.is_active = is_active;
        storage::set_provider(&env, &provider, &source);
        
        events::emit_provider_status_changed(&env, &provider, is_active);
    }

    /// Get all active providers
    /// 
    /// # Returns
    /// Vector of active provider addresses
    pub fn get_active_providers(env: Env) -> Vec<Address> {
        storage::get_all_active_providers(&env)
    }

    /// Get provider information
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `provider` - The provider address
    /// 
    /// # Returns
    /// DataSource struct with provider details
    pub fn get_provider_info(env: Env, provider: Address) -> DataSource {
        storage::get_provider(&env, &provider)
    }

    /// Internal function to aggregate prices from all active providers
    /// Uses weighted median for robust aggregation
    fn try_aggregate_prices(env: Env) {
        let config = storage::get_feed_config(&env);
        let active_providers = storage::get_all_active_providers(&env);

        if active_providers.len() < config.min_sources {
            // Not enough sources yet
            return;
        }

        let current_time = env.ledger().timestamp();
        let mut valid_prices: Vec<(i128, u32, u32)> = Vec::new(&env); // (price, weight, confidence)
        let mut total_weight = 0u32;

        // Collect valid prices from providers
        for provider in active_providers.iter() {
            if let Some((price, confidence, timestamp)) = storage::get_provider_price(&env, &provider) {
                // Check if price is recent enough
                if current_time - timestamp <= config.max_delay {
                    let source = storage::get_provider(&env, &provider);
                    valid_prices.push_back((price, source.weight, confidence));
                    total_weight += source.weight;
                }
            }
        }

        if valid_prices.len() < config.min_sources {
            // Not enough recent prices
            return;
        }

        // Calculate weighted median price
        let aggregated_price = Self::calculate_weighted_median(&env, &valid_prices, total_weight);
        
        // Calculate average confidence
        let mut total_confidence = 0u64;
        for (_, _, conf) in valid_prices.iter() {
            total_confidence += conf as u64;
        }
        let avg_confidence = (total_confidence / valid_prices.len() as u64) as u32;

        // Store aggregated price
        let asset_pair = storage::get_asset_pair(&env);
        let price_data = PriceData {
            asset_pair,
            price: aggregated_price,
            timestamp: current_time,
            confidence: avg_confidence,
            source_count: valid_prices.len(),
        };

        storage::set_aggregated_price(&env, &price_data);
        
        events::emit_price_aggregated(&env, aggregated_price, avg_confidence, valid_prices.len());
    }

    /// Calculate weighted median from price submissions
    /// 
    /// # Arguments
    /// * `_env` - The contract environment (unused but kept for API consistency)
    /// * `prices` - Vector of (price, weight, confidence) tuples
    /// * `total_weight` - Sum of all weights
    /// 
    /// # Returns
    /// The weighted median price
    fn calculate_weighted_median(
        _env: &Env,
        prices: &Vec<(i128, u32, u32)>,
        total_weight: u32,
    ) -> i128 {
        // Sort prices
        let mut sorted_prices = prices.clone();
        
        // Simple bubble sort for small arrays
        let len = sorted_prices.len();
        for i in 0..len {
            for j in 0..len - i - 1 {
                let (price1, _, _) = sorted_prices.get(j).unwrap();
                let (price2, _, _) = sorted_prices.get(j + 1).unwrap();
                if price1 > price2 {
                    let temp = sorted_prices.get(j).unwrap();
                    sorted_prices.set(j, sorted_prices.get(j + 1).unwrap());
                    sorted_prices.set(j + 1, temp);
                }
            }
        }

        // Find weighted median
        let target_weight = total_weight / 2;
        let mut cumulative_weight = 0u32;

        for (price, weight, _) in sorted_prices.iter() {
            cumulative_weight += weight;
            if cumulative_weight >= target_weight {
                return price;
            }
        }

        // Fallback to last price (should not reach here)
        let (price, _, _) = sorted_prices.get(sorted_prices.len() - 1).unwrap();
        price
    }

    /// Emergency pause - stops all price updates
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// 
    /// # Security
    /// - Only admin can trigger emergency pause
    pub fn emergency_pause(env: Env) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        security::set_paused(&env, true);
        
        events::emit_emergency_pause(&env, &admin);
    }

    /// Resume operations after emergency pause
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// 
    /// # Security
    /// - Only admin can resume
    pub fn resume(env: Env) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        security::set_paused(&env, false);
        
        events::emit_resumed(&env, &admin);
    }

    /// Transfer admin role
    /// 
    /// # Arguments
    /// * `env` - The contract environment
    /// * `new_admin` - The new admin address
    /// 
    /// # Security
    /// - Only current admin can transfer
    pub fn transfer_admin(env: Env, new_admin: Address) {
        let admin = storage::get_admin(&env);
        admin.require_auth();

        storage::set_admin(&env, &new_admin);
        
        events::emit_admin_transferred(&env, &admin, &new_admin);
    }
}

#[cfg(test)]
mod test;
