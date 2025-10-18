import { useState, useEffect } from "react";
import { createOracleClient, formatPrice, formatConfidence, formatTimestamp } from "../lib/oracle-utils";
import "./PriceDisplay.css";

interface PriceData {
  asset_pair: string;
  price: bigint;
  timestamp: bigint;
  confidence: number;
  source_count: number;
}

export default function PriceDisplay() {
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchPrice();
    
    if (autoRefresh) {
      const interval = setInterval(fetchPrice, 15000); // Refresh every 15 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const fetchPrice = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const client = createOracleClient();
      const tx = await client.get_latest_price();
      const result = await tx.simulate();
      setPriceData(result.result as PriceData);
    } catch (err: any) {
      console.error("Error fetching price:", err);
      setError(err.message || "Failed to fetch price data");
    } finally {
      setLoading(false);
    }
  };

  if (error && !priceData) {
    return (
      <div className="price-display error">
        <h2>📊 Current Oracle Price</h2>
        <div className="error-message">
          <p>⚠️ {error}</p>
          <button onClick={fetchPrice} className="btn-retry">
            Retry
          </button>
        </div>
        <p className="note">This might mean no price data has been submitted yet.</p>
      </div>
    );
  }

  return (
    <div className="price-display">
      <div className="price-header">
        <h2>📊 Current Oracle Price</h2>
        <div className="price-controls">
          <label className="auto-refresh">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh
          </label>
          <button
            onClick={fetchPrice}
            disabled={loading}
            className="btn-refresh"
            title="Refresh price"
          >
            {loading ? "🔄" : "🔄"}
          </button>
        </div>
      </div>

      {priceData ? (
        <div className="price-content">
          <div className="price-main">
            <div className="asset-pair">{priceData.asset_pair}</div>
            <div className="price-value">
              ${formatPrice(priceData.price)}
            </div>
          </div>

          <div className="price-details">
            <div className="detail-item">
              <span className="detail-label">Confidence</span>
              <span className="detail-value confidence">
                {formatConfidence(priceData.confidence)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Sources</span>
              <span className="detail-value">{priceData.source_count}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value timestamp">
                {formatTimestamp(priceData.timestamp)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="price-loading">
          <p>{loading ? "Loading..." : "No data available"}</p>
        </div>
      )}
    </div>
  );
}
