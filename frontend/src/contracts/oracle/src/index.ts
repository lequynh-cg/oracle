import { Buffer } from "buffer";
import { Address } from '@stellar/stellar-sdk';
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from '@stellar/stellar-sdk/contract';
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Typepoint,
  Duration,
} from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk'
export * as contract from '@stellar/stellar-sdk/contract'
export * as rpc from '@stellar/stellar-sdk/rpc'

if (typeof window !== 'undefined') {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ",
  }
} as const

export type DataKey = {tag: "Admin", values: void} | {tag: "AssetPair", values: void} | {tag: "Initialized", values: void} | {tag: "FeedConfig", values: void} | {tag: "Provider", values: readonly [string]} | {tag: "ProviderPrice", values: readonly [string]} | {tag: "AggregatedPrice", values: void} | {tag: "AllProviders", values: void} | {tag: "Paused", values: void} | {tag: "ProviderLastSubmit", values: readonly [string]};

export const OracleError = {
  /**
   * Contract is already initialized
   */
  1: {message:"AlreadyInitialized"},
  /**
   * Unauthorized access attempt
   */
  2: {message:"Unauthorized"},
  /**
   * Invalid input parameter
   */
  3: {message:"InvalidInput"},
  /**
   * Provider not found
   */
  4: {message:"ProviderNotFound"},
  /**
   * Provider already exists
   */
  5: {message:"ProviderExists"},
  /**
   * Insufficient data sources
   */
  6: {message:"InsufficientSources"},
  /**
   * Data is too old/stale
   */
  7: {message:"StaleData"},
  /**
   * Price deviation too high
   */
  8: {message:"HighDeviation"},
  /**
   * Contract is paused
   */
  9: {message:"Paused"},
  /**
   * Rate limit exceeded
   */
  10: {message:"RateLimitExceeded"},
  /**
   * Invalid weight value
   */
  11: {message:"InvalidWeight"},
  /**
   * Invalid price value
   */
  12: {message:"InvalidPrice"},
  /**
   * Invalid confidence value
   */
  13: {message:"InvalidConfidence"},
  /**
   * Provider is not active
   */
  14: {message:"ProviderInactive"},
  /**
   * No price data available
   */
  15: {message:"NoPriceData"}
}


/**
 * Price data structure representing oracle feed data
 */
export interface PriceData {
  asset_pair: string;
  confidence: u32;
  price: i128;
  source_count: u32;
  timestamp: u64;
}


/**
 * Oracle feed configuration
 */
export interface FeedConfig {
  deviation_threshold: u32;
  max_delay: u64;
  min_sources: u32;
}


/**
 * Data source information
 */
export interface DataSource {
  is_active: boolean;
  last_update: u64;
  provider: string;
  weight: u32;
}

export interface Client {
  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Initialize the oracle contract
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `admin` - The admin address for the contract
   * * `asset_pair` - The asset pair this oracle tracks (e.g., "XLM/USD")
   * 
   * # Security
   * - Can only be called once during contract deployment
   * - Sets up access controls and initial configuration
   */
  initialize: ({admin, asset_pair}: {admin: string, asset_pair: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a add_provider transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Add a new data source provider
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider address
   * * `weight` - The weight for this provider (0-10000, where 10000 = 100%)
   * 
   * # Security
   * - Only admin can add providers
   * - Validates weight is within bounds
   */
  add_provider: ({provider, weight}: {provider: string, weight: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a remove_provider transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Remove a data source provider
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider address to remove
   * 
   * # Security
   * - Only admin can remove providers
   */
  remove_provider: ({provider}: {provider: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a update_provider_weight transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update provider weight
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider address
   * * `new_weight` - The new weight value
   * 
   * # Security
   * - Only admin can update weights
   */
  update_provider_weight: ({provider, new_weight}: {provider: string, new_weight: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a submit_price transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Submit price data from a provider
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider submitting data
   * * `price` - The price with 8 decimals
   * * `confidence` - Confidence level (0-10000)
   * 
   * # Security
   * - Only registered active providers can submit
   * - Validates price and confidence bounds
   * - Protected against spam with rate limiting
   */
  submit_price: ({provider, price, confidence}: {provider: string, price: i128, confidence: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_price transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get the latest aggregated price data
   * 
   * # Returns
   * The latest aggregated price data with timestamp and confidence
   * 
   * # Security
   * - Returns only validated and aggregated data
   * - Checks data freshness against max_delay
   */
  get_price: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<PriceData>>

  /**
   * Construct and simulate a get_latest_price transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get price data without freshness check (for historical queries)
   * 
   * # Returns
   * The latest aggregated price data (may be stale)
   */
  get_latest_price: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<PriceData>>

  /**
   * Construct and simulate a update_config transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update feed configuration
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `min_sources` - Minimum number of sources required
   * * `max_delay` - Maximum acceptable delay in seconds
   * * `deviation_threshold` - Maximum deviation in basis points
   * 
   * # Security
   * - Only admin can update configuration
   */
  update_config: ({min_sources, max_delay, deviation_threshold}: {min_sources: u32, max_delay: u64, deviation_threshold: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a set_provider_status transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Pause/unpause a provider
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider address
   * * `is_active` - New active status
   * 
   * # Security
   * - Only admin can change provider status
   */
  set_provider_status: ({provider, is_active}: {provider: string, is_active: boolean}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_active_providers transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get all active providers
   * 
   * # Returns
   * Vector of active provider addresses
   */
  get_active_providers: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Array<string>>>

  /**
   * Construct and simulate a get_provider_info transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get provider information
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `provider` - The provider address
   * 
   * # Returns
   * DataSource struct with provider details
   */
  get_provider_info: ({provider}: {provider: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<DataSource>>

  /**
   * Construct and simulate a emergency_pause transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Emergency pause - stops all price updates
   * 
   * # Arguments
   * * `env` - The contract environment
   * 
   * # Security
   * - Only admin can trigger emergency pause
   */
  emergency_pause: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a resume transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Resume operations after emergency pause
   * 
   * # Arguments
   * * `env` - The contract environment
   * 
   * # Security
   * - Only admin can resume
   */
  resume: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a transfer_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfer admin role
   * 
   * # Arguments
   * * `env` - The contract environment
   * * `new_admin` - The new admin address
   * 
   * # Security
   * - Only current admin can transfer
   */
  transfer_admin: ({new_admin}: {new_admin: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAACgAAAAAAAAAAAAAABUFkbWluAAAAAAAAAAAAAAAAAAAJQXNzZXRQYWlyAAAAAAAAAAAAAAAAAAALSW5pdGlhbGl6ZWQAAAAAAAAAAAAAAAAKRmVlZENvbmZpZwAAAAAAAQAAAAAAAAAIUHJvdmlkZXIAAAABAAAAEwAAAAEAAAAAAAAADVByb3ZpZGVyUHJpY2UAAAAAAAABAAAAEwAAAAAAAAAAAAAAD0FnZ3JlZ2F0ZWRQcmljZQAAAAAAAAAAAAAAAAxBbGxQcm92aWRlcnMAAAAAAAAAAAAAAAZQYXVzZWQAAAAAAAEAAAAAAAAAElByb3ZpZGVyTGFzdFN1Ym1pdAAAAAAAAQAAABM=",
        "AAAABAAAAAAAAAAAAAAAC09yYWNsZUVycm9yAAAAAA8AAAAfQ29udHJhY3QgaXMgYWxyZWFkeSBpbml0aWFsaXplZAAAAAASQWxyZWFkeUluaXRpYWxpemVkAAAAAAABAAAAG1VuYXV0aG9yaXplZCBhY2Nlc3MgYXR0ZW1wdAAAAAAMVW5hdXRob3JpemVkAAAAAgAAABdJbnZhbGlkIGlucHV0IHBhcmFtZXRlcgAAAAAMSW52YWxpZElucHV0AAAAAwAAABJQcm92aWRlciBub3QgZm91bmQAAAAAABBQcm92aWRlck5vdEZvdW5kAAAABAAAABdQcm92aWRlciBhbHJlYWR5IGV4aXN0cwAAAAAOUHJvdmlkZXJFeGlzdHMAAAAAAAUAAAAZSW5zdWZmaWNpZW50IGRhdGEgc291cmNlcwAAAAAAABNJbnN1ZmZpY2llbnRTb3VyY2VzAAAAAAYAAAAVRGF0YSBpcyB0b28gb2xkL3N0YWxlAAAAAAAACVN0YWxlRGF0YQAAAAAAAAcAAAAYUHJpY2UgZGV2aWF0aW9uIHRvbyBoaWdoAAAADUhpZ2hEZXZpYXRpb24AAAAAAAAIAAAAEkNvbnRyYWN0IGlzIHBhdXNlZAAAAAAABlBhdXNlZAAAAAAACQAAABNSYXRlIGxpbWl0IGV4Y2VlZGVkAAAAABFSYXRlTGltaXRFeGNlZWRlZAAAAAAAAAoAAAAUSW52YWxpZCB3ZWlnaHQgdmFsdWUAAAANSW52YWxpZFdlaWdodAAAAAAAAAsAAAATSW52YWxpZCBwcmljZSB2YWx1ZQAAAAAMSW52YWxpZFByaWNlAAAADAAAABhJbnZhbGlkIGNvbmZpZGVuY2UgdmFsdWUAAAARSW52YWxpZENvbmZpZGVuY2UAAAAAAAANAAAAFlByb3ZpZGVyIGlzIG5vdCBhY3RpdmUAAAAAABBQcm92aWRlckluYWN0aXZlAAAADgAAABdObyBwcmljZSBkYXRhIGF2YWlsYWJsZQAAAAALTm9QcmljZURhdGEAAAAADw==",
        "AAAAAQAAADJQcmljZSBkYXRhIHN0cnVjdHVyZSByZXByZXNlbnRpbmcgb3JhY2xlIGZlZWQgZGF0YQAAAAAAAAAAAAlQcmljZURhdGEAAAAAAAAFAAAAAAAAAAphc3NldF9wYWlyAAAAAAAQAAAAAAAAAApjb25maWRlbmNlAAAAAAAEAAAAAAAAAAVwcmljZQAAAAAAAAsAAAAAAAAADHNvdXJjZV9jb3VudAAAAAQAAAAAAAAACXRpbWVzdGFtcAAAAAAAAAY=",
        "AAAAAQAAABlPcmFjbGUgZmVlZCBjb25maWd1cmF0aW9uAAAAAAAAAAAAAApGZWVkQ29uZmlnAAAAAAADAAAAAAAAABNkZXZpYXRpb25fdGhyZXNob2xkAAAAAAQAAAAAAAAACW1heF9kZWxheQAAAAAAAAYAAAAAAAAAC21pbl9zb3VyY2VzAAAAAAQ=",
        "AAAAAQAAABdEYXRhIHNvdXJjZSBpbmZvcm1hdGlvbgAAAAAAAAAACkRhdGFTb3VyY2UAAAAAAAQAAAAAAAAACWlzX2FjdGl2ZQAAAAAAAAEAAAAAAAAAC2xhc3RfdXBkYXRlAAAAAAYAAAAAAAAACHByb3ZpZGVyAAAAEwAAAAAAAAAGd2VpZ2h0AAAAAAAE",
        "AAAAAAAAATdJbml0aWFsaXplIHRoZSBvcmFjbGUgY29udHJhY3QKCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKKiBgYWRtaW5gIC0gVGhlIGFkbWluIGFkZHJlc3MgZm9yIHRoZSBjb250cmFjdAoqIGBhc3NldF9wYWlyYCAtIFRoZSBhc3NldCBwYWlyIHRoaXMgb3JhY2xlIHRyYWNrcyAoZS5nLiwgIlhMTS9VU0QiKQoKIyBTZWN1cml0eQotIENhbiBvbmx5IGJlIGNhbGxlZCBvbmNlIGR1cmluZyBjb250cmFjdCBkZXBsb3ltZW50Ci0gU2V0cyB1cCBhY2Nlc3MgY29udHJvbHMgYW5kIGluaXRpYWwgY29uZmlndXJhdGlvbgAAAAAKaW5pdGlhbGl6ZQAAAAAAAgAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAphc3NldF9wYWlyAAAAAAAQAAAAAA==",
        "AAAAAAAAAQlBZGQgYSBuZXcgZGF0YSBzb3VyY2UgcHJvdmlkZXIKCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKKiBgcHJvdmlkZXJgIC0gVGhlIHByb3ZpZGVyIGFkZHJlc3MKKiBgd2VpZ2h0YCAtIFRoZSB3ZWlnaHQgZm9yIHRoaXMgcHJvdmlkZXIgKDAtMTAwMDAsIHdoZXJlIDEwMDAwID0gMTAwJSkKCiMgU2VjdXJpdHkKLSBPbmx5IGFkbWluIGNhbiBhZGQgcHJvdmlkZXJzCi0gVmFsaWRhdGVzIHdlaWdodCBpcyB3aXRoaW4gYm91bmRzAAAAAAAADGFkZF9wcm92aWRlcgAAAAIAAAAAAAAACHByb3ZpZGVyAAAAEwAAAAAAAAAGd2VpZ2h0AAAAAAAEAAAAAA==",
        "AAAAAAAAAKlSZW1vdmUgYSBkYXRhIHNvdXJjZSBwcm92aWRlcgoKIyBBcmd1bWVudHMKKiBgZW52YCAtIFRoZSBjb250cmFjdCBlbnZpcm9ubWVudAoqIGBwcm92aWRlcmAgLSBUaGUgcHJvdmlkZXIgYWRkcmVzcyB0byByZW1vdmUKCiMgU2VjdXJpdHkKLSBPbmx5IGFkbWluIGNhbiByZW1vdmUgcHJvdmlkZXJzAAAAAAAAD3JlbW92ZV9wcm92aWRlcgAAAAABAAAAAAAAAAhwcm92aWRlcgAAABMAAAAA",
        "AAAAAAAAALxVcGRhdGUgcHJvdmlkZXIgd2VpZ2h0CgojIEFyZ3VtZW50cwoqIGBlbnZgIC0gVGhlIGNvbnRyYWN0IGVudmlyb25tZW50CiogYHByb3ZpZGVyYCAtIFRoZSBwcm92aWRlciBhZGRyZXNzCiogYG5ld193ZWlnaHRgIC0gVGhlIG5ldyB3ZWlnaHQgdmFsdWUKCiMgU2VjdXJpdHkKLSBPbmx5IGFkbWluIGNhbiB1cGRhdGUgd2VpZ2h0cwAAABZ1cGRhdGVfcHJvdmlkZXJfd2VpZ2h0AAAAAAACAAAAAAAAAAhwcm92aWRlcgAAABMAAAAAAAAACm5ld193ZWlnaHQAAAAAAAQAAAAA",
        "AAAAAAAAAV1TdWJtaXQgcHJpY2UgZGF0YSBmcm9tIGEgcHJvdmlkZXIKCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKKiBgcHJvdmlkZXJgIC0gVGhlIHByb3ZpZGVyIHN1Ym1pdHRpbmcgZGF0YQoqIGBwcmljZWAgLSBUaGUgcHJpY2Ugd2l0aCA4IGRlY2ltYWxzCiogYGNvbmZpZGVuY2VgIC0gQ29uZmlkZW5jZSBsZXZlbCAoMC0xMDAwMCkKCiMgU2VjdXJpdHkKLSBPbmx5IHJlZ2lzdGVyZWQgYWN0aXZlIHByb3ZpZGVycyBjYW4gc3VibWl0Ci0gVmFsaWRhdGVzIHByaWNlIGFuZCBjb25maWRlbmNlIGJvdW5kcwotIFByb3RlY3RlZCBhZ2FpbnN0IHNwYW0gd2l0aCByYXRlIGxpbWl0aW5nAAAAAAAADHN1Ym1pdF9wcmljZQAAAAMAAAAAAAAACHByb3ZpZGVyAAAAEwAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAApjb25maWRlbmNlAAAAAAAEAAAAAA==",
        "AAAAAAAAANFHZXQgdGhlIGxhdGVzdCBhZ2dyZWdhdGVkIHByaWNlIGRhdGEKCiMgUmV0dXJucwpUaGUgbGF0ZXN0IGFnZ3JlZ2F0ZWQgcHJpY2UgZGF0YSB3aXRoIHRpbWVzdGFtcCBhbmQgY29uZmlkZW5jZQoKIyBTZWN1cml0eQotIFJldHVybnMgb25seSB2YWxpZGF0ZWQgYW5kIGFnZ3JlZ2F0ZWQgZGF0YQotIENoZWNrcyBkYXRhIGZyZXNobmVzcyBhZ2FpbnN0IG1heF9kZWxheQAAAAAAAAlnZXRfcHJpY2UAAAAAAAAAAAAAAQAAB9AAAAAJUHJpY2VEYXRhAAAA",
        "AAAAAAAAAHpHZXQgcHJpY2UgZGF0YSB3aXRob3V0IGZyZXNobmVzcyBjaGVjayAoZm9yIGhpc3RvcmljYWwgcXVlcmllcykKCiMgUmV0dXJucwpUaGUgbGF0ZXN0IGFnZ3JlZ2F0ZWQgcHJpY2UgZGF0YSAobWF5IGJlIHN0YWxlKQAAAAAAEGdldF9sYXRlc3RfcHJpY2UAAAAAAAAAAQAAB9AAAAAJUHJpY2VEYXRhAAAA",
        "AAAAAAAAASBVcGRhdGUgZmVlZCBjb25maWd1cmF0aW9uCgojIEFyZ3VtZW50cwoqIGBlbnZgIC0gVGhlIGNvbnRyYWN0IGVudmlyb25tZW50CiogYG1pbl9zb3VyY2VzYCAtIE1pbmltdW0gbnVtYmVyIG9mIHNvdXJjZXMgcmVxdWlyZWQKKiBgbWF4X2RlbGF5YCAtIE1heGltdW0gYWNjZXB0YWJsZSBkZWxheSBpbiBzZWNvbmRzCiogYGRldmlhdGlvbl90aHJlc2hvbGRgIC0gTWF4aW11bSBkZXZpYXRpb24gaW4gYmFzaXMgcG9pbnRzCgojIFNlY3VyaXR5Ci0gT25seSBhZG1pbiBjYW4gdXBkYXRlIGNvbmZpZ3VyYXRpb24AAAANdXBkYXRlX2NvbmZpZwAAAAAAAAMAAAAAAAAAC21pbl9zb3VyY2VzAAAAAAQAAAAAAAAACW1heF9kZWxheQAAAAAAAAYAAAAAAAAAE2RldmlhdGlvbl90aHJlc2hvbGQAAAAABAAAAAA=",
        "AAAAAAAAAMJQYXVzZS91bnBhdXNlIGEgcHJvdmlkZXIKCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKKiBgcHJvdmlkZXJgIC0gVGhlIHByb3ZpZGVyIGFkZHJlc3MKKiBgaXNfYWN0aXZlYCAtIE5ldyBhY3RpdmUgc3RhdHVzCgojIFNlY3VyaXR5Ci0gT25seSBhZG1pbiBjYW4gY2hhbmdlIHByb3ZpZGVyIHN0YXR1cwAAAAAAE3NldF9wcm92aWRlcl9zdGF0dXMAAAAAAgAAAAAAAAAIcHJvdmlkZXIAAAATAAAAAAAAAAlpc19hY3RpdmUAAAAAAAABAAAAAA==",
        "AAAAAAAAAEdHZXQgYWxsIGFjdGl2ZSBwcm92aWRlcnMKCiMgUmV0dXJucwpWZWN0b3Igb2YgYWN0aXZlIHByb3ZpZGVyIGFkZHJlc3NlcwAAAAAUZ2V0X2FjdGl2ZV9wcm92aWRlcnMAAAAAAAAAAQAAA+oAAAAT",
        "AAAAAAAAAJ9HZXQgcHJvdmlkZXIgaW5mb3JtYXRpb24KCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKKiBgcHJvdmlkZXJgIC0gVGhlIHByb3ZpZGVyIGFkZHJlc3MKCiMgUmV0dXJucwpEYXRhU291cmNlIHN0cnVjdCB3aXRoIHByb3ZpZGVyIGRldGFpbHMAAAAAEWdldF9wcm92aWRlcl9pbmZvAAAAAAAAAQAAAAAAAAAIcHJvdmlkZXIAAAATAAAAAQAAB9AAAAAKRGF0YVNvdXJjZQAA",
        "AAAAAAAAAI5FbWVyZ2VuY3kgcGF1c2UgLSBzdG9wcyBhbGwgcHJpY2UgdXBkYXRlcwoKIyBBcmd1bWVudHMKKiBgZW52YCAtIFRoZSBjb250cmFjdCBlbnZpcm9ubWVudAoKIyBTZWN1cml0eQotIE9ubHkgYWRtaW4gY2FuIHRyaWdnZXIgZW1lcmdlbmN5IHBhdXNlAAAAAAAPZW1lcmdlbmN5X3BhdXNlAAAAAAAAAAAA",
        "AAAAAAAAAHtSZXN1bWUgb3BlcmF0aW9ucyBhZnRlciBlbWVyZ2VuY3kgcGF1c2UKCiMgQXJndW1lbnRzCiogYGVudmAgLSBUaGUgY29udHJhY3QgZW52aXJvbm1lbnQKCiMgU2VjdXJpdHkKLSBPbmx5IGFkbWluIGNhbiByZXN1bWUAAAAABnJlc3VtZQAAAAAAAAAAAAA=",
        "AAAAAAAAAJdUcmFuc2ZlciBhZG1pbiByb2xlCgojIEFyZ3VtZW50cwoqIGBlbnZgIC0gVGhlIGNvbnRyYWN0IGVudmlyb25tZW50CiogYG5ld19hZG1pbmAgLSBUaGUgbmV3IGFkbWluIGFkZHJlc3MKCiMgU2VjdXJpdHkKLSBPbmx5IGN1cnJlbnQgYWRtaW4gY2FuIHRyYW5zZmVyAAAAAA50cmFuc2Zlcl9hZG1pbgAAAAAAAQAAAAAAAAAJbmV3X2FkbWluAAAAAAAAEwAAAAA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    initialize: this.txFromJSON<null>,
        add_provider: this.txFromJSON<null>,
        remove_provider: this.txFromJSON<null>,
        update_provider_weight: this.txFromJSON<null>,
        submit_price: this.txFromJSON<null>,
        get_price: this.txFromJSON<PriceData>,
        get_latest_price: this.txFromJSON<PriceData>,
        update_config: this.txFromJSON<null>,
        set_provider_status: this.txFromJSON<null>,
        get_active_providers: this.txFromJSON<Array<string>>,
        get_provider_info: this.txFromJSON<DataSource>,
        emergency_pause: this.txFromJSON<null>,
        resume: this.txFromJSON<null>,
        transfer_admin: this.txFromJSON<null>
  }
}