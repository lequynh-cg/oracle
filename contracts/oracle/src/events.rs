use soroban_sdk::{symbol_short, Address, Env, String};

/// Emit oracle initialized event
pub fn emit_oracle_initialized(env: &Env, admin: &Address, asset_pair: &String) {
    env.events().publish(
        (symbol_short!("init"),),
        (admin, asset_pair),
    );
}

/// Emit provider added event
pub fn emit_provider_added(env: &Env, provider: &Address, weight: u32) {
    env.events().publish(
        (symbol_short!("add_prov"),),
        (provider, weight),
    );
}

/// Emit provider removed event
pub fn emit_provider_removed(env: &Env, provider: &Address) {
    env.events().publish(
        (symbol_short!("rm_prov"),),
        provider,
    );
}

/// Emit provider weight updated event
pub fn emit_provider_weight_updated(env: &Env, provider: &Address, new_weight: u32) {
    env.events().publish(
        (symbol_short!("upd_wght"),),
        (provider, new_weight),
    );
}

/// Emit price submitted event
pub fn emit_price_submitted(
    env: &Env,
    provider: &Address,
    price: i128,
    confidence: u32,
    timestamp: u64,
) {
    env.events().publish(
        (symbol_short!("price"),),
        (provider, price, confidence, timestamp),
    );
}

/// Emit price aggregated event
pub fn emit_price_aggregated(
    env: &Env,
    price: i128,
    confidence: u32,
    source_count: u32,
) {
    env.events().publish(
        (symbol_short!("aggr"),),
        (price, confidence, source_count),
    );
}

/// Emit config updated event
pub fn emit_config_updated(
    env: &Env,
    min_sources: u32,
    max_delay: u64,
    deviation_threshold: u32,
) {
    env.events().publish(
        (symbol_short!("config"),),
        (min_sources, max_delay, deviation_threshold),
    );
}

/// Emit provider status changed event
pub fn emit_provider_status_changed(env: &Env, provider: &Address, is_active: bool) {
    env.events().publish(
        (symbol_short!("status"),),
        (provider, is_active),
    );
}

/// Emit emergency pause event
pub fn emit_emergency_pause(env: &Env, admin: &Address) {
    env.events().publish(
        (symbol_short!("pause"),),
        admin,
    );
}

/// Emit resumed event
pub fn emit_resumed(env: &Env, admin: &Address) {
    env.events().publish(
        (symbol_short!("resume"),),
        admin,
    );
}

/// Emit admin transferred event
pub fn emit_admin_transferred(env: &Env, old_admin: &Address, new_admin: &Address) {
    env.events().publish(
        (symbol_short!("admin"),),
        (old_admin, new_admin),
    );
}
