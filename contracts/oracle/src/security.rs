use soroban_sdk::{Address, Env};
use crate::storage;

const MIN_SUBMIT_INTERVAL: u64 = 10; // 10 seconds between submissions

/// Initialize security features
pub fn initialize_security(env: &Env) {
    set_paused(env, false);
}

/// Check if contract is paused
pub fn is_paused(env: &Env) -> bool {
    env.storage()
        .instance()
        .get(&crate::storage::DataKey::Paused)
        .unwrap_or(false)
}

/// Set paused status
pub fn set_paused(env: &Env, paused: bool) {
    env.storage()
        .instance()
        .set(&crate::storage::DataKey::Paused, &paused);
}

/// Check rate limit for provider submissions
pub fn check_provider_rate_limit(env: &Env, provider: &Address) {
    if is_paused(env) {
        panic!("Contract is paused");
    }

    let current_time = env.ledger().timestamp();
    
    if let Some(last_submit) = storage::get_provider_last_submit(env, provider) {
        if current_time - last_submit < MIN_SUBMIT_INTERVAL {
            panic!("Rate limit exceeded");
        }
    }
    
    storage::set_provider_last_submit(env, provider, current_time);
}
