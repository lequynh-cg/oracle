import { useState } from "react";
import { getOracleClientWithSigner, parsePrice, parseConfidence } from "../lib/oracle-utils";
import { getPublicKey } from "../lib/stellar-wallets-kit";
import "./SubmitPrice.css";

interface SubmitPriceProps {
  onSuccess?: () => void;
}

export default function SubmitPrice({ onSuccess }: SubmitPriceProps) {
  const [price, setPrice] = useState("");
  const [confidence, setConfidence] = useState("90");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const publicKey = await getPublicKey();
      if (!publicKey) {
        throw new Error("Please connect your wallet first");
      }

      const priceValue = parsePrice(price);
      const confidenceValue = parseConfidence(confidence);

      const client = await getOracleClientWithSigner();
      const tx = await client.submit_price({
        provider: publicKey,
        price: priceValue,
        confidence: confidenceValue,
      });

      await tx.signAndSend();
      
      setSuccess(`✅ Price submitted successfully: $${price} with ${confidence}% confidence`);
      setPrice("");
      setConfidence("90");
      
      if (onSuccess) {
        setTimeout(onSuccess, 1000);
      }
    } catch (err: any) {
      console.error("Error submitting price:", err);
      setError(err.message || "Failed to submit price");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submit-price">
      <h2>💰 Submit Price Data</h2>
      <p className="description">
        Submit price data as a registered provider
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="price">
            Price (USD)
            <span className="hint">Enter price with up to 8 decimals</span>
          </label>
          <input
            id="price"
            type="number"
            step="0.00000001"
            min="0"
            placeholder="0.10000000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="confidence">
            Confidence (%)
            <span className="hint">0-100, higher means more confident</span>
          </label>
          <input
            id="confidence"
            type="number"
            step="0.01"
            min="0"
            max="100"
            placeholder="90.00"
            value={confidence}
            onChange={(e) => setConfidence(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        {error && (
          <div className="alert alert-error">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span>✅</span>
            <p>{success}</p>
          </div>
        )}

        <button
          type="submit"
          className="btn-submit"
          disabled={loading || !price || !confidence}
        >
          {loading ? "Submitting..." : "Submit Price"}
        </button>
      </form>

      <div className="info-box">
        <h4>📝 Requirements:</h4>
        <ul>
          <li>Must be a registered provider</li>
          <li>Wait 10 seconds between submissions</li>
          <li>Oracle must not be paused</li>
          <li>Price format: 8 decimals (e.g., 0.10000000 = $0.10)</li>
        </ul>
      </div>
    </div>
  );
}
