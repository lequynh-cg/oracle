import { useState, useEffect } from "react";
import { createOracleClient, truncateAddress } from "../lib/oracle-utils";
import "./ProvidersList.css";

export default function ProvidersList() {
  const [providers, setProviders] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    setLoading(true);
    setError(null);

    try {
      const client = createOracleClient();
      const tx = await client.get_active_providers();
      const result = await tx.simulate();
      setProviders(result.result as string[]);
    } catch (err: any) {
      console.error("Error fetching providers:", err);
      setError(err.message || "Failed to fetch providers");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="providers-list">
      <div className="providers-header">
        <h2>👥 Active Providers</h2>
        <button
          onClick={fetchProviders}
          disabled={loading}
          className="btn-refresh-small"
          title="Refresh providers"
        >
          🔄
        </button>
      </div>

      {error && (
        <div className="error-message">
          <p>⚠️ {error}</p>
        </div>
      )}

      {loading ? (
        <div className="providers-loading">
          <p>Loading providers...</p>
        </div>
      ) : providers.length > 0 ? (
        <div className="providers-grid">
          {providers.map((provider, index) => (
            <div key={provider} className="provider-card">
              <div className="provider-number">#{index + 1}</div>
              <div className="provider-address" title={provider}>
                {truncateAddress(provider, 8)}
              </div>
              <a
                href={`https://stellar.expert/explorer/testnet/account/${provider}`}
                target="_blank"
                rel="noopener noreferrer"
                className="provider-link"
              >
                View on Explorer →
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="providers-empty">
          <p>No active providers found</p>
        </div>
      )}

      <div className="providers-count">
        Total Active Providers: <strong>{providers.length}</strong>
      </div>
    </div>
  );
}
