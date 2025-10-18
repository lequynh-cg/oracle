use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum OracleError {
    /// Contract is already initialized
    AlreadyInitialized = 1,
    /// Unauthorized access attempt
    Unauthorized = 2,
    /// Invalid input parameter
    InvalidInput = 3,
    /// Provider not found
    ProviderNotFound = 4,
    /// Provider already exists
    ProviderExists = 5,
    /// Insufficient data sources
    InsufficientSources = 6,
    /// Data is too old/stale
    StaleData = 7,
    /// Price deviation too high
    HighDeviation = 8,
    /// Contract is paused
    Paused = 9,
    /// Rate limit exceeded
    RateLimitExceeded = 10,
    /// Invalid weight value
    InvalidWeight = 11,
    /// Invalid price value
    InvalidPrice = 12,
    /// Invalid confidence value
    InvalidConfidence = 13,
    /// Provider is not active
    ProviderInactive = 14,
    /// No price data available
    NoPriceData = 15,
}
