import { Client as OracleClient } from "../contracts/oracle";
import { getPublicKey, signTransaction } from "./stellar-wallets-kit";

const rpcUrl = import.meta.env.VITE_STELLAR_RPC_URL;
const networkPassphrase = import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE;
const contractId = import.meta.env.VITE_CONTRACT_ID;

export function createOracleClient() {
  return new OracleClient({
    contractId,
    networkPassphrase,
    rpcUrl,
    publicKey: undefined,
  });
}

export async function getOracleClientWithSigner(): Promise<OracleClient> {
  const publicKey = await getPublicKey();
  if (!publicKey) {
    throw new Error("Wallet not connected");
  }
  
  return new OracleClient({
    contractId,
    networkPassphrase,
    rpcUrl,
    publicKey,
    signTransaction,
  });
}

export function formatPrice(price: bigint | string | number): string {
  const priceNum = typeof price === "bigint" ? Number(price) : Number(price);
  return (priceNum / 100000000).toFixed(8);
}

export function parsePrice(price: string): bigint {
  const priceNum = parseFloat(price) * 100000000;
  return BigInt(Math.round(priceNum));
}

export function formatConfidence(confidence: number): string {
  return (confidence / 100).toFixed(2) + "%";
}

export function parseConfidence(confidence: string): number {
  return Math.round(parseFloat(confidence) * 100);
}

export function formatWeight(weight: number): string {
  return (weight / 100).toFixed(2) + "%";
}

export function parseWeight(weight: string): number {
  return Math.round(parseFloat(weight) * 100);
}

export function formatTimestamp(timestamp: bigint | number): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleString();
}

export function truncateAddress(address: string, chars = 4): string {
  return `${address.substring(0, chars)}...${address.substring(address.length - chars)}`;
}
