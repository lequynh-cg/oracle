import { Buffer } from "buffer";
import { Client as ContractClient, Spec as ContractSpec, } from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk';
export * as contract from '@stellar/stellar-sdk/contract';
export * as rpc from '@stellar/stellar-sdk/rpc';
if (typeof window !== 'undefined') {
    //@ts-ignore Buffer exists
    window.Buffer = window.Buffer || Buffer;
}
export const networks = {
    testnet: {
        networkPassphrase: "Test SDF Network ; September 2015",
        contractId: "CAJN7GDMXZBAHDI3Z6IPUIBNHKXOC5SQYBGCMTXF3RSEY6YQMBVSFSFQ",
    }
};
export const OracleError = {
    /**
     * Contract is already initialized
     */
    1: { message: "AlreadyInitialized" },
    /**
     * Unauthorized access attempt
     */
    2: { message: "Unauthorized" },
    /**
     * Invalid input parameter
     */
    3: { message: "InvalidInput" },
    /**
     * Provider not found
     */
    4: { message: "ProviderNotFound" },
    /**
     * Provider already exists
     */
    5: { message: "ProviderExists" },
    /**
     * Insufficient data sources
     */
    6: { message: "InsufficientSources" },
    /**
     * Data is too old/stale
     */
    7: { message: "StaleData" },
    /**
     * Price deviation too high
     */
    8: { message: "HighDeviation" },
    /**
     * Contract is paused
     */
    9: { message: "Paused" },
    /**
     * Rate limit exceeded
     */
    10: { message: "RateLimitExceeded" },
    /**
     * Invalid weight value
     */
    11: { message: "InvalidWeight" },
    /**
     * Invalid price value
     */
    12: { message: "InvalidPrice" },
    /**
     * Invalid confidence value
     */
    13: { message: "InvalidConfidence" },
    /**
     * Provider is not active
     */
    14: { message: "ProviderInactive" },
    /**
     * No price data available
     */
    15: { message: "NoPriceData" }
};
export class Client extends ContractClient {
    options;
    static async deploy(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options) {
        return ContractClient.deploy(null, options);
    }
    constructor(options) {
        super(new ContractSpec(["AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAACgAAAAAAAAAAAAAABUFkbWluAAAAAAAAAAAAAAAAAAAJQXNzZXRQYWlyAAAAAAAAAAAAAAAAAAALSW5pdGlhbGl6ZWQAAAAAAAAAAAAAAAAKRmVlZENvbmZpZwAAAAAAAQAAAAAAAAAIUHJvdmlkZXIAAAABAAAAEwAAAAEAAAAAAAAADVByb3ZpZGVyUHJpY2UAAAAAAAABAAAAEwAAAAAAAAAAAAAAD0FnZ3JlZ2F0ZWRQcmljZQAAAAAAAAAAAAAAAAxBbGxQcm92aWRlcnMAAAAAAAAAAAAAAAZQYXVzZWQAAAAAAAEAAAAAAAAAElByb3ZpZGVyTGFzdFN1Ym1pdAAAAAAAAQAAABM=",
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
            "AAAAAAAAAJdUcmFuc2ZlciBhZG1pbiByb2xlCgojIEFyZ3VtZW50cwoqIGBlbnZgIC0gVGhlIGNvbnRyYWN0IGVudmlyb25tZW50CiogYG5ld19hZG1pbmAgLSBUaGUgbmV3IGFkbWluIGFkZHJlc3MKCiMgU2VjdXJpdHkKLSBPbmx5IGN1cnJlbnQgYWRtaW4gY2FuIHRyYW5zZmVyAAAAAA50cmFuc2Zlcl9hZG1pbgAAAAAAAQAAAAAAAAAJbmV3X2FkbWluAAAAAAAAEwAAAAA="]), options);
        this.options = options;
    }
    fromJSON = {
        initialize: (this.txFromJSON),
        add_provider: (this.txFromJSON),
        remove_provider: (this.txFromJSON),
        update_provider_weight: (this.txFromJSON),
        submit_price: (this.txFromJSON),
        get_price: (this.txFromJSON),
        get_latest_price: (this.txFromJSON),
        update_config: (this.txFromJSON),
        set_provider_status: (this.txFromJSON),
        get_active_providers: (this.txFromJSON),
        get_provider_info: (this.txFromJSON),
        emergency_pause: (this.txFromJSON),
        resume: (this.txFromJSON),
        transfer_admin: (this.txFromJSON)
    };
}
