import { useState, useRef } from "react";
import ConnectWallet from "./components/ConnectWallet";
import PriceDisplay from "./components/PriceDisplay";
import SubmitPrice from "./components/SubmitPrice";
import ProvidersList from "./components/ProvidersList";
import "./App.css";

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const priceDisplayRef = useRef<HTMLDivElement>(null);

  const handlePriceSubmitted = () => {
    // Scroll to price display
    priceDisplayRef.current?.scrollIntoView({ behavior: "smooth" });
    // Trigger price refresh after a short delay
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <div className="header-content">
            <div className="logo-section">
              <h1>
                <span className="logo-icon">🔮</span>
                Stellar Oracle
              </h1>
              <p className="tagline">Decentralized Price Feed for XLM/USD</p>
            </div>
            <ConnectWallet onConnectionChange={setIsConnected} />
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="hero-section">
            <h2>Real-Time Price Aggregation</h2>
            <p>
              Our Oracle aggregates price data from multiple trusted providers using a
              weighted median algorithm to ensure accuracy and reliability.
            </p>
          </div>

          <div ref={priceDisplayRef}>
            <PriceDisplay />
          </div>

          <div className="grid-2col">
            <div>
              <SubmitPrice onSuccess={handlePriceSubmitted} />
              
              {!isConnected && (
                <div className="info-banner">
                  <span className="banner-icon">ℹ️</span>
                  <p>
                    <strong>Connect your wallet</strong> to submit price data.
                    Make sure you're registered as a provider first!
                  </p>
                </div>
              )}
            </div>

            <div>
              <ProvidersList />
            </div>
          </div>

          <div className="contract-info">
            <h3>📋 Contract Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Network:</span>
                <span className="info-value">Stellar Testnet</span>
              </div>
              <div className="info-item">
                <span className="info-label">Contract ID:</span>
                <code className="info-value contract-id">
                  {import.meta.env.VITE_CONTRACT_ID}
                </code>
              </div>
              <div className="info-item">
                <span className="info-label">Asset Pair:</span>
                <span className="info-value">{import.meta.env.VITE_ASSET_PAIR}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Explorer:</span>
                <a
                  href={`https://stellar.expert/explorer/testnet/contract/${import.meta.env.VITE_CONTRACT_ID}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="info-link"
                >
                  View on Stellar Expert →
                </a>
              </div>
            </div>
          </div>

          <div className="features-section">
            <h3>✨ Features</h3>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h4>Weighted Median</h4>
                <p>
                  Aggregates prices using weighted median calculation for outlier
                  resistance
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔒</div>
                <h4>Secure</h4>
                <p>
                  Rate limiting, access control, and emergency pause mechanisms
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h4>Real-Time</h4>
                <p>Continuous price updates from multiple trusted data providers</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">✅</div>
                <h4>Confidence Scoring</h4>
                <p>Each price includes confidence metrics for quality assessment</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>
            Built with ❤️ on <strong>Stellar</strong> | Powered by Soroban Smart
            Contracts
          </p>
          <div className="footer-links">
            <a
              href="https://developers.stellar.org/docs"
              target="_blank"
              rel="noopener noreferrer"
            >
              Documentation
            </a>
            <span>•</span>
            <a
              href="https://github.com/stellar"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <span>•</span>
            <a
              href="https://discord.gg/stellardev"
              target="_blank"
              rel="noopener noreferrer"
            >
              Discord
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
