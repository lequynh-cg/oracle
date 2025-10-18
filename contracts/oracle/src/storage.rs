use soroban_sdk::{contracttype, Address, Env, String, Vec};
use crate::{DataSource, FeedConfig, PriceData};

#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Admin,
    AssetPair,
    Initialized,
    FeedConfig,
    Provider(Address),
    ProviderPrice(Address), // Stores (price, confidence, timestamp)
    AggregatedPrice,
    AllProviders,
    Paused,
    ProviderLastSubmit(Address), // For rate limiting
}

/// Check if contract has been initialized
pub fn has_been_initialized(env: &Env) -> bool {
    env.storage().instance().has(&DataKey::Initialized)
}

/// Mark contract as initialized
pub fn set_initialized(env: &Env) {
    env.storage()
        .instance()
        .set(&DataKey::Initialized, &true);
}

/// Set admin address
pub fn set_admin(env: &Env, admin: &Address) {
    env.storage().instance().set(&DataKey::Admin, admin);
}

/// Get admin address
pub fn get_admin(env: &Env) -> Address {
    env.storage()
        .instance()
        .get(&DataKey::Admin)
        .unwrap()
}

/// Set asset pair
pub fn set_asset_pair(env: &Env, asset_pair: &String) {
    env.storage()
        .instance()
        .set(&DataKey::AssetPair, asset_pair);
}

/// Get asset pair
pub fn get_asset_pair(env: &Env) -> String {
    env.storage()
        .instance()
        .get(&DataKey::AssetPair)
        .unwrap()
}

/// Set feed configuration
pub fn set_feed_config(env: &Env, config: &FeedConfig) {
    env.storage()
        .instance()
        .set(&DataKey::FeedConfig, config);
}

/// Get feed configuration
pub fn get_feed_config(env: &Env) -> FeedConfig {
    env.storage()
        .instance()
        .get(&DataKey::FeedConfig)
        .unwrap()
}

/// Check if provider exists
pub fn has_provider(env: &Env, provider: &Address) -> bool {
    env.storage()
        .persistent()
        .has(&DataKey::Provider(provider.clone()))
}

/// Set provider information
pub fn set_provider(env: &Env, provider: &Address, source: &DataSource) {
    env.storage()
        .persistent()
        .set(&DataKey::Provider(provider.clone()), source);
    
    // Add to all providers list if new
    let mut all_providers = get_all_providers_internal(env);
    if !all_providers.contains(provider) {
        all_providers.push_back(provider.clone());
        env.storage()
            .persistent()
            .set(&DataKey::AllProviders, &all_providers);
    }
}

/// Get provider information
pub fn get_provider(env: &Env, provider: &Address) -> DataSource {
    env.storage()
        .persistent()
        .get(&DataKey::Provider(provider.clone()))
        .unwrap()
}

/// Remove provider
pub fn remove_provider(env: &Env, provider: &Address) {
    env.storage()
        .persistent()
        .remove(&DataKey::Provider(provider.clone()));
    
    env.storage()
        .persistent()
        .remove(&DataKey::ProviderPrice(provider.clone()));
    
    // Remove from all providers list
    let all_providers = get_all_providers_internal(env);
    let mut new_providers: Vec<Address> = Vec::new(env);
    for p in all_providers.iter() {
        if &p != provider {
            new_providers.push_back(p);
        }
    }
    env.storage()
        .persistent()
        .set(&DataKey::AllProviders, &new_providers);
}

/// Store provider's price submission
pub fn set_provider_price(
    env: &Env,
    provider: &Address,
    price: i128,
    confidence: u32,
    timestamp: u64,
) {
    let data = (price, confidence, timestamp);
    env.storage()
        .persistent()
        .set(&DataKey::ProviderPrice(provider.clone()), &data);
}

/// Get provider's price submission
pub fn get_provider_price(env: &Env, provider: &Address) -> Option<(i128, u32, u64)> {
    env.storage()
        .persistent()
        .get(&DataKey::ProviderPrice(provider.clone()))
}

/// Set aggregated price data
pub fn set_aggregated_price(env: &Env, price_data: &PriceData) {
    env.storage()
        .instance()
        .set(&DataKey::AggregatedPrice, price_data);
}

/// Get aggregated price data
pub fn get_aggregated_price(env: &Env) -> PriceData {
    env.storage()
        .instance()
        .get(&DataKey::AggregatedPrice)
        .unwrap_or_else(|| panic!("No price data available"))
}

/// Get all providers (internal)
fn get_all_providers_internal(env: &Env) -> Vec<Address> {
    env.storage()
        .persistent()
        .get(&DataKey::AllProviders)
        .unwrap_or_else(|| Vec::new(env))
}

/// Get all active providers
pub fn get_all_active_providers(env: &Env) -> Vec<Address> {
    let all_providers = get_all_providers_internal(env);
    let mut active: Vec<Address> = Vec::new(env);
    
    for provider in all_providers.iter() {
        if let Some(source) = env
            .storage()
            .persistent()
            .get::<DataKey, DataSource>(&DataKey::Provider(provider.clone()))
        {
            if source.is_active {
                active.push_back(provider);
            }
        }
    }
    
    active
}

/// Set provider last submit timestamp (for rate limiting)
pub fn set_provider_last_submit(env: &Env, provider: &Address, timestamp: u64) {
    env.storage()
        .temporary()
        .set(&DataKey::ProviderLastSubmit(provider.clone()), &timestamp);
}

/// Get provider last submit timestamp
pub fn get_provider_last_submit(env: &Env, provider: &Address) -> Option<u64> {
    env.storage()
        .temporary()
        .get(&DataKey::ProviderLastSubmit(provider.clone()))
}
