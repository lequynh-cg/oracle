import { Buffer } from "buffer";
import { AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions } from '@stellar/stellar-sdk/contract';
import type { u32, u64, i128 } from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk';
export * as contract from '@stellar/stellar-sdk/contract';
export * as rpc from '@stellar/stellar-sdk/rpc';
export declare const networks: {
    readonly testnet: {
        readonly networkPassphrase: "Test SDF Network ; September 2015";
        readonly contractId: "CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ";
    };
};
export type DataKey = {
    tag: "Admin";
    values: void;
} | {
    tag: "AssetPair";
    values: void;
} | {
    tag: "Initialized";
    values: void;
} | {
    tag: "FeedConfig";
    values: void;
} | {
    tag: "Provider";
    values: readonly [string];
} | {
    tag: "ProviderPrice";
    values: readonly [string];
} | {
    tag: "AggregatedPrice";
    values: void;
} | {
    tag: "AllProviders";
    values: void;
} | {
    tag: "Paused";
    values: void;
} | {
    tag: "ProviderLastSubmit";
    values: readonly [string];
};
export declare const OracleError: {
    /**
     * Contract is already initialized
     */
    1: {
        message: string;
    };
    /**
     * Unauthorized access attempt
     */
    2: {
        message: string;
    };
    /**
     * Invalid input parameter
     */
    3: {
        message: string;
    };
    /**
     * Provider not found
     */
    4: {
        message: string;
    };
    /**
     * Provider already exists
     */
    5: {
        message: string;
    };
    /**
     * Insufficient data sources
     */
    6: {
        message: string;
    };
    /**
     * Data is too old/stale
     */
    7: {
        message: string;
    };
    /**
     * Price deviation too high
     */
    8: {
        message: string;
    };
    /**
     * Contract is paused
     */
    9: {
        message: string;
    };
    /**
     * Rate limit exceeded
     */
    10: {
        message: string;
    };
    /**
     * Invalid weight value
     */
    11: {
        message: string;
    };
    /**
     * Invalid price value
     */
    12: {
        message: string;
    };
    /**
     * Invalid confidence value
     */
    13: {
        message: string;
    };
    /**
     * Provider is not active
     */
    14: {
        message: string;
    };
    /**
     * No price data available
     */
    15: {
        message: string;
    };
};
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
    initialize: ({ admin, asset_pair }: {
        admin: string;
        asset_pair: string;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    add_provider: ({ provider, weight }: {
        provider: string;
        weight: u32;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    remove_provider: ({ provider }: {
        provider: string;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    update_provider_weight: ({ provider, new_weight }: {
        provider: string;
        new_weight: u32;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    submit_price: ({ provider, price, confidence }: {
        provider: string;
        price: i128;
        confidence: u32;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    }) => Promise<AssembledTransaction<PriceData>>;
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
    }) => Promise<AssembledTransaction<PriceData>>;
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
    update_config: ({ min_sources, max_delay, deviation_threshold }: {
        min_sources: u32;
        max_delay: u64;
        deviation_threshold: u32;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    set_provider_status: ({ provider, is_active }: {
        provider: string;
        is_active: boolean;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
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
    }) => Promise<AssembledTransaction<Array<string>>>;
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
    get_provider_info: ({ provider }: {
        provider: string;
    }, options?: {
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
    }) => Promise<AssembledTransaction<DataSource>>;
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
    }) => Promise<AssembledTransaction<null>>;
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
    }) => Promise<AssembledTransaction<null>>;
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
    transfer_admin: ({ new_admin }: {
        new_admin: string;
    }, options?: {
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
    }) => Promise<AssembledTransaction<null>>;
}
export declare class Client extends ContractClient {
    readonly options: ContractClientOptions;
    static deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions & Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
    }): Promise<AssembledTransaction<T>>;
    constructor(options: ContractClientOptions);
    readonly fromJSON: {
        initialize: (json: string) => AssembledTransaction<null>;
        add_provider: (json: string) => AssembledTransaction<null>;
        remove_provider: (json: string) => AssembledTransaction<null>;
        update_provider_weight: (json: string) => AssembledTransaction<null>;
        submit_price: (json: string) => AssembledTransaction<null>;
        get_price: (json: string) => AssembledTransaction<PriceData>;
        get_latest_price: (json: string) => AssembledTransaction<PriceData>;
        update_config: (json: string) => AssembledTransaction<null>;
        set_provider_status: (json: string) => AssembledTransaction<null>;
        get_active_providers: (json: string) => AssembledTransaction<string[]>;
        get_provider_info: (json: string) => AssembledTransaction<DataSource>;
        emergency_pause: (json: string) => AssembledTransaction<null>;
        resume: (json: string) => AssembledTransaction<null>;
        transfer_admin: (json: string) => AssembledTransaction<null>;
    };
}
