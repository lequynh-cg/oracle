#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    Address, Env, String,
};

#[test]
fn test_initialize() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    
    // Test that get_price panics when no price data is available
    // This is tested in a separate function below
}

#[test]
#[should_panic(expected = "No price data available")]
fn test_get_price_without_data() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    
    // This should panic
    client.get_price();
}

#[test]
fn test_add_provider() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &5000); // 50% weight
    
    let provider_info = client.get_provider_info(&provider);
    assert_eq!(provider_info.weight, 5000);
    assert!(provider_info.is_active);
}

#[test]
fn test_submit_and_aggregate_price() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    
    // Add three providers
    let provider1 = Address::generate(&env);
    let provider2 = Address::generate(&env);
    let provider3 = Address::generate(&env);
    
    client.add_provider(&provider1, &3333);
    client.add_provider(&provider2, &3333);
    client.add_provider(&provider3, &3334);
    
    // Submit prices
    client.submit_price(&provider1, &10000000, &9000); // 0.10 USD
    client.submit_price(&provider2, &10100000, &9500); // 0.101 USD
    client.submit_price(&provider3, &9900000, &9200);  // 0.099 USD
    
    // Get aggregated price
    let price_data = client.get_latest_price();
    assert!(price_data.price > 9800000 && price_data.price < 10200000);
    assert_eq!(price_data.source_count, 3);
}

#[test]
fn test_price_freshness() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    
    // Update config with very short max_delay
    client.update_config(&3, &5, &500);
    
    let provider1 = Address::generate(&env);
    let provider2 = Address::generate(&env);
    let provider3 = Address::generate(&env);
    
    client.add_provider(&provider1, &3333);
    client.add_provider(&provider2, &3333);
    client.add_provider(&provider3, &3334);
    
    client.submit_price(&provider1, &10000000, &9000);
    client.submit_price(&provider2, &10000000, &9000);
    client.submit_price(&provider3, &10000000, &9000);
    
    // This should work
    let _price = client.get_latest_price();
}

#[test]
#[should_panic(expected = "Price data is stale")]
fn test_stale_price_rejection() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    
    // Update config with very short max_delay
    client.update_config(&3, &5, &500);
    
    let provider1 = Address::generate(&env);
    let provider2 = Address::generate(&env);
    let provider3 = Address::generate(&env);
    
    client.add_provider(&provider1, &3333);
    client.add_provider(&provider2, &3333);
    client.add_provider(&provider3, &3334);
    
    client.submit_price(&provider1, &10000000, &9000);
    client.submit_price(&provider2, &10000000, &9000);
    client.submit_price(&provider3, &10000000, &9000);
    
    // Advance time beyond max_delay
    env.ledger().set_timestamp(env.ledger().timestamp() + 10);
    
    // This should panic due to stale data
    client.get_price();
}

#[test]
fn test_update_provider_weight() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &5000);
    
    // Update weight
    client.update_provider_weight(&provider, &7000);
    
    let provider_info = client.get_provider_info(&provider);
    assert_eq!(provider_info.weight, 7000);
}

#[test]
fn test_pause_and_resume() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Pause contract
    client.emergency_pause();
}

#[test]
#[should_panic(expected = "Contract is paused")]
fn test_pause_blocks_submission() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Pause contract
    client.emergency_pause();
    
    // Try to submit price - should panic
    client.submit_price(&provider, &10000000, &9000);
}

#[test]
fn test_resume_after_pause() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Pause and resume
    client.emergency_pause();
    client.resume();
    
    // Now should work
    client.submit_price(&provider, &10000000, &9000);
}

#[test]
fn test_remove_provider() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Remove provider
    client.remove_provider(&provider);
}

#[test]
#[should_panic]
fn test_get_removed_provider() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Remove provider
    client.remove_provider(&provider);
    
    // Try to get provider info - should panic
    client.get_provider_info(&provider);
}

#[test]
fn test_provider_status_toggle() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Deactivate provider
    client.set_provider_status(&provider, &false);
    
    let provider_info = client.get_provider_info(&provider);
    assert!(!provider_info.is_active);
}

#[test]
#[should_panic(expected = "Provider is not active")]
fn test_inactive_provider_cannot_submit() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Deactivate provider
    client.set_provider_status(&provider, &false);
    
    // Try to submit - should panic
    client.submit_price(&provider, &10000000, &9000);
}

#[test]
fn test_reactivate_provider() {
    let env = Env::default();
    env.mock_all_auths();
    
    let contract_id = env.register(OracleContract, ());
    let client = OracleContractClient::new(&env, &contract_id);
    
    let admin = Address::generate(&env);
    let provider = Address::generate(&env);
    let asset_pair = String::from_str(&env, "XLM/USD");
    
    client.initialize(&admin, &asset_pair);
    client.add_provider(&provider, &10000);
    
    // Deactivate and reactivate
    client.set_provider_status(&provider, &false);
    client.set_provider_status(&provider, &true);
    
    // Now should work
    client.submit_price(&provider, &10000000, &9000);
}
