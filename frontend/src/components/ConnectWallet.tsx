import { useState, useEffect } from "react";
import { connect, disconnect, getPublicKey } from "../lib/stellar-wallets-kit";
import { truncateAddress } from "../lib/oracle-utils";
import "./ConnectWallet.css";

interface ConnectWalletProps {
  onConnectionChange?: (connected: boolean) => void;
}

export default function ConnectWallet({ onConnectionChange }: ConnectWalletProps) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const key = await getPublicKey();
    setPublicKey(key);
    if (onConnectionChange) {
      onConnectionChange(!!key);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    try {
      await connect(async () => {
        await checkConnection();
      });
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnect(async () => {
      setPublicKey(null);
      if (onConnectionChange) {
        onConnectionChange(false);
      }
    });
  };

  return (
    <div className="connect-wallet">
      {publicKey ? (
        <div className="wallet-connected">
          <span className="wallet-address" title={publicKey}>
            Connected: {truncateAddress(publicKey, 6)}
          </span>
          <button onClick={handleDisconnect} className="btn-disconnect">
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          disabled={loading}
          className="btn-connect"
        >
          {loading ? "Connecting..." : "Connect Wallet"}
        </button>
      )}
    </div>
  );
}
