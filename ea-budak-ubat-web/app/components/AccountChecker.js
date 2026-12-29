"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { checkAccount, getEa, EA_DATABASE, BROKERS, MT4_AUTHORIZED_ACCOUNTS, MT5_AUTHORIZED_ACCOUNTS } from "@/lib/authorizedAccounts";
import RotatingAdBanner from "@/app/components/RotatingAdBanner";
import { copyText } from "@/lib/clipboard";
import { useFlash } from "@/lib/useFlash";
import { FEATURED_BROKERS, PARTNER_BROKERS } from "@/lib/partnerBrokers";
import { useHiddenBrokers } from "@/lib/useHiddenBrokers";

const FLAGSHIP = getEa("ea-budak-ubat");

// The full card shows only the featured brokers; the complete list lives on /brokers. Listing all of them here
// made every EA page about 4,000 px longer on phones. A broker we may not promote in the visitor's country
// (lib/brokerRestrictions.js) is skipped, and the next partner broker takes its place.
function featuredBrokers(hidden) {
  const names = PARTNER_BROKERS.filter((b) => !hidden.includes(b.name))
    .slice(0, FEATURED_BROKERS.length)
    .map((b) => b.name);
  // Keep the ranking order of PARTNER_BROKERS (Headway first), not the order of BROKERS.
  return names.map((n) => BROKERS.find((b) => b.name === n)).filter(Boolean);
}

// States (see docs/state-flows.md, section 2):
//   idle      - nothing submitted yet (submittedAccount === "")
//   invalid   - searchError is set
//   checked   - results belong to submittedAccount; EA/platform filters re-run the same number
//   stale     - checked, but the input now holds a different number (press Check Status again)
//   no match  - checked, but the EA filter has no build for the chosen platform
export default function AccountChecker({
  initialEa = "all",
  title = "Authorized Account Verification",
  subtitle = "Check your MetaTrader account status across all Expert Advisors or filter by specific EA.",
  showAllOption = true,
  compact = false,
  // Where "Get Permanent Authorization" goes. Compact mode hides #partner-brokers, so the host passes its own section.
  authorizeHref = "#partner-brokers",
}) {
  const [selectedEa, setSelectedEa] = useState(initialEa);
  const hiddenBrokers = useHiddenBrokers();
  const shownBrokers = useMemo(() => featuredBrokers(hiddenBrokers), [hiddenBrokers]);
  const brokerCount = BROKERS.filter((b) => !hiddenBrokers.includes(b.name)).length;
  const [platformFilter, setPlatformFilter] = useState("all");
  const [accountNumber, setAccountNumber] = useState("");
  const [submittedAccount, setSubmittedAccount] = useState("");
  const [searchError, setSearchError] = useState("");
  const [copyState, flashCopy] = useFlash(2500); // { id, ok } while the label shows

  const results = useMemo(() => {
    if (!submittedAccount) return [];
    return checkAccount(submittedAccount, selectedEa, platformFilter);
  }, [submittedAccount, selectedEa, platformFilter]);

  const isStale = submittedAccount !== "" && accountNumber !== submittedAccount;
  const noMatch = submittedAccount !== "" && results.length === 0;

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const clean = accountNumber.trim();
    if (!clean) {
      setSearchError("Please enter a valid MetaTrader account number (digits only).");
      setSubmittedAccount("");
      return;
    }
    if (!/^\d+$/.test(clean)) {
      setSearchError("Account number must contain digits only.");
      setSubmittedAccount("");
      return;
    }
    setSearchError("");
    setSubmittedAccount(clean);
  };

  const handleQuickExample = (num) => {
    setAccountNumber(String(num));
    setSearchError("");
    setSubmittedAccount(String(num));
  };

  const handleCopyId = async (id) => {
    const ok = await copyText(id);
    flashCopy({ id, ok });
  };

  const summary = useMemo(() => {
    if (!results.length) return null;
    const authorizedCount = results.filter((r) => r.status === "authorized").length;
    const trialCount = results.filter((r) => r.status === "trial").length;
    const trialEndedCount = results.filter((r) => r.status === "trial_expired").length;
    const openSourceCount = results.filter((r) => r.status === "open_source").length;
    return { authorizedCount, trialCount, trialEndedCount, openSourceCount, total: results.length };
  }, [results]);

  const selectedEaInfo = selectedEa === "all" ? null : getEa(selectedEa);

  return (
    <div className="account-checker-card glass-card visible">
      {!compact && (
      <div className="checker-header">
        <div className="checker-badge">
          <span className="checker-badge-icon">🔐</span>
          Multi-EA Authorization Portal
        </div>
        <h3 className="checker-title">{title}</h3>
        {subtitle && <p className="checker-subtitle">{subtitle}</p>}
      </div>
      )}

      {/* QUICK DOWNLOAD CALLOUT FOR ALREADY WHITELISTED TRADERS (compact mode: the host page shows its own) */}
      {!compact && (
      <div className="checker-whitelisted-quickbar" style={{
        background: "linear-gradient(135deg, rgba(0, 240, 255, 0.08), rgba(16, 185, 129, 0.08))",
        border: "1px solid rgba(0, 240, 255, 0.25)",
        borderRadius: "14px",
        padding: "16px 20px",
        marginBottom: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "14px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "1.8rem" }}>⚡</span>
          <div>
            <div style={{ fontWeight: 800, color: "#ffffff", fontSize: "0.95rem" }}>
              Already Whitelisted by Syarief? Download Your Updated Files:
            </div>
            <div style={{ color: "#94a3b8", fontSize: "0.82rem" }}>
              Permanent authorization active · Latest v1.68 builds for MT5 &amp; MT4
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <a
            href={FLAGSHIP.downloadMt5}
            download
            className="btn btn-primary btn-sm"
            style={{ fontWeight: 800, padding: "8px 16px" }}
          >
            ⬇️ MT5 (.ex5 v1.68)
          </a>
          <a
            href={FLAGSHIP.downloadMt4}
            download
            className="btn btn-secondary btn-sm"
            style={{ fontWeight: 700, padding: "8px 16px" }}
          >
            ⬇️ MT4 (.ex4 v1.68)
          </a>
        </div>
      </div>
      )}

      {/* EA SELECTOR TABS */}
      <div className="checker-ea-selector">
        <label className="selector-label">Select EA / Strategy:</label>
        <div className="ea-tab-group">
          {showAllOption && (
            <button
              type="button"
              className={`ea-tab ${selectedEa === "all" ? "active" : ""}`}
              onClick={() => setSelectedEa("all")}
            >
              <span className="ea-tab-icon">🌐</span>
              <span className="ea-tab-name">All EAs (Global)</span>
            </button>
          )}
          {EA_DATABASE.map((ea) => (
            <button
              key={ea.slug}
              type="button"
              className={`ea-tab ${selectedEa === ea.slug ? "active" : ""}`}
              onClick={() => setSelectedEa(ea.slug)}
            >
              <span className="ea-tab-icon">{ea.icon}</span>
              <span className="ea-tab-name">{ea.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* PLATFORM SELECTOR TABS */}
      <div className="checker-platform-selector">
        <label className="selector-label">Platform Scope:</label>
        <div className="platform-tab-group">
          <button
            type="button"
            className={`platform-pill ${platformFilter === "all" ? "active" : ""}`}
            onClick={() => setPlatformFilter("all")}
          >
            🌐 All Platforms
          </button>
          <button
            type="button"
            className={`platform-pill ${platformFilter === "mt4" ? "active" : ""}`}
            onClick={() => setPlatformFilter("mt4")}
          >
            💻 MetaTrader 4 (MT4 Pool: {MT4_AUTHORIZED_ACCOUNTS.size})
          </button>
          <button
            type="button"
            className={`platform-pill ${platformFilter === "mt5" ? "active" : ""}`}
            onClick={() => setPlatformFilter("mt5")}
          >
            ⚡ MetaTrader 5 (MT5 Pool: {MT5_AUTHORIZED_ACCOUNTS.size})
          </button>
        </div>
      </div>

      {/* SEARCH FORM */}
      <form onSubmit={handleSearch} className="checker-form">
        <div className="checker-input-group">
          <div className="checker-input-wrapper">
            <span className="input-prefix-icon">🔢</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={15}
              className="checker-input"
              placeholder="e.g. 440204090 or your MetaTrader account number..."
              value={accountNumber}
              onChange={(e) => {
                setAccountNumber(e.target.value.replace(/\D/g, ""));
                setSearchError("");
              }}
            />
            {accountNumber && (
              <button
                type="button"
                className="input-clear-btn"
                onClick={() => {
                  setAccountNumber("");
                  setSubmittedAccount("");
                  setSearchError("");
                }}
                title="Clear"
              >
                ✕
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-primary checker-submit-btn" style={{ animation: "none" }}>
            🔍 Check Status
          </button>
        </div>

        {searchError && (
          <div className="checker-alert checker-alert-error" role="alert">
            ⚠️ {searchError}
          </div>
        )}

        {isStale && !searchError && (
          <div className="checker-alert" role="status" style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
            Showing results for <strong>{submittedAccount}</strong>.
            {accountNumber ? <> Press Check Status to check <strong>{accountNumber}</strong>.</> : null}
          </div>
        )}

        {/* QUICK EXAMPLES */}
        <div className="quick-examples">
          <span className="examples-label">Try example:</span>
          <button
            type="button"
            className="example-pill"
            onClick={() => handleQuickExample("440204090")}
          >
            440204090 (MT5 Whitelisted)
          </button>
          <button
            type="button"
            className="example-pill"
            onClick={() => handleQuickExample("391619624")}
          >
            391619624 (MT4 & MT5)
          </button>
          <button
            type="button"
            className="example-pill"
            onClick={() => handleQuickExample("987654321")}
          >
            987654321 (Trial Mode)
          </button>
        </div>
      </form>

      {/* DEMO NOTICE */}
      <div className="demo-notice-box">
        <span className="demo-notice-icon">🧪</span>
        <div>
          <strong>Demo Accounts:</strong> All EAs automatically detect and authorize MetaTrader Demo accounts with <strong>zero restrictions</strong>. No whitelist registration needed for demo testing!
        </div>
      </div>

      {/* NO MATCH: the chosen EA has no build for the chosen platform */}
      {noMatch && (
        <div className="checker-alert" role="status" style={{ color: "#e2e8f0" }}>
          {selectedEaInfo
            ? <>{selectedEaInfo.name} is available for {selectedEaInfo.platforms.join(" & ")} only. </>
            : <>No EA matches this filter. </>}
          <button
            type="button"
            className="example-pill"
            onClick={() => setPlatformFilter("all")}
          >
            Show all platforms
          </button>
        </div>
      )}

      {/* RESULTS DISPLAY */}
      {results.length > 0 && (
        <div className="checker-results-wrapper">
          {summary && selectedEa === "all" && (
            <div className="results-summary-banner">
              <div className="summary-account">
                Results for Account: <strong>{submittedAccount}</strong>
              </div>
              <div className="summary-stats">
                {summary.authorizedCount > 0 && (
                  <span className="summary-stat-pill authorized">
                    ✅ {summary.authorizedCount} Authorized (Permanent)
                  </span>
                )}
                {summary.trialCount > 0 && (
                  <span className="summary-stat-pill trial">
                    ⏳ {summary.trialCount} Trial Mode (Active)
                  </span>
                )}
                {summary.trialEndedCount > 0 && (
                  <span className="summary-stat-pill trial">
                    ⌛ {summary.trialEndedCount} Trial Ended
                  </span>
                )}
                {summary.openSourceCount > 0 && (
                  <span className="summary-stat-pill open-source">
                    🆓 {summary.openSourceCount} Open Access
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="checker-results-grid">
            {results.map((res) => (
              <div key={res.slug} className={`result-item-card ${res.badgeClass}`}>
                <div className="result-card-header">
                  <div className="result-ea-info">
                    <span className="result-ea-icon">{res.icon}</span>
                    <div>
                      <div className="result-ea-name-row">
                        <h4 className="result-ea-name">{res.name}</h4>
                        <span className="result-ea-version">{res.version}</span>
                      </div>
                      <p className="result-ea-tagline">{res.tagline}</p>
                    </div>
                  </div>

                  <div className="result-status-badge-container">
                    <span className={`result-status-badge ${res.badgeClass}`}>
                      {res.status === "authorized" && `✅ ${res.platformBadge || "Permanent License"}`}
                      {res.status === "trial" && "⏳ Trial Active"}
                      {res.status === "trial_expired" && "⌛ Trial Ended"}
                      {res.status === "open_source" && "🆓 Open Source"}
                    </span>
                  </div>
                </div>

                <div className="result-card-body">
                  <div className="result-meta-row">
                    <span className="result-meta-label">Supported:</span>
                    <span className="result-meta-value">
                      {res.platforms.map((p) => (
                        <span key={p} className="platform-tag">{p}</span>
                      ))}
                    </span>
                  </div>
                  {res.authorizedPlatforms && res.authorizedPlatforms.length > 0 && (
                    <div className="result-meta-row">
                      <span className="result-meta-label">Authorized On:</span>
                      <span className="result-meta-value">
                        {res.authorizedPlatforms.map((p) => (
                          <span key={p} className="platform-tag authorized-platform-tag">
                            ✓ {p} Whitelisted
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                  <div className="result-meta-row">
                    <span className="result-meta-label">License Expiry:</span>
                    <span className="result-meta-value highlight-expiry">
                      {res.expiryDate}
                    </span>
                  </div>
                  <p className="result-message">{res.message}</p>
                </div>

                <div className="result-card-footer">
                  <Link href={`/${res.slug}`} className="result-link">
                    View EA Details →
                  </Link>

                  {res.status === "authorized" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      {res.downloadMt5 && (
                        <a
                          href={res.downloadMt5}
                          download
                          className="btn-get-authorized"
                          style={{
                            background: "linear-gradient(135deg, #00f0ff, #0070f3)",
                            color: "#0a0e1a",
                            fontWeight: 800,
                            border: "none",
                            boxShadow: "0 0 15px rgba(0, 240, 255, 0.35)",
                          }}
                        >
                          ⬇️ Download MT5 (.ex5)
                        </a>
                      )}
                      {res.downloadMt4 && (
                        <a
                          href={res.downloadMt4}
                          download
                          className="btn-get-authorized"
                          style={{
                            background: "rgba(255, 255, 255, 0.1)",
                            color: "#ffffff",
                            borderColor: "rgba(255, 255, 255, 0.3)",
                            fontWeight: 700,
                          }}
                        >
                          ⬇️ Download MT4 (.ex4)
                        </a>
                      )}
                    </div>
                  )}

                  {res.status === "trial" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      {res.downloadMt5 && (
                        <a
                          href={res.downloadMt5}
                          download
                          className="btn-get-authorized"
                          style={{ background: "rgba(0, 240, 255, 0.12)", color: "#00f0ff", borderColor: "rgba(0, 240, 255, 0.3)" }}
                        >
                          ⬇️ Download MT5
                        </a>
                      )}
                      {res.downloadMt4 && (
                        <a
                          href={res.downloadMt4}
                          download
                          className="btn-get-authorized"
                          style={{ background: "rgba(255, 255, 255, 0.08)", color: "#e2e8f0", borderColor: "rgba(255, 255, 255, 0.2)" }}
                        >
                          ⬇️ Download MT4
                        </a>
                      )}
                      <a
                        href={authorizeHref}
                        className="btn-get-authorized"
                      >
                        🔓 Get Permanent Authorization
                      </a>
                      {res.marketUrl && (
                        <a
                          href={res.marketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-get-authorized"
                          style={{ background: "linear-gradient(135deg, #10b981, #059669)", borderColor: "transparent", color: "#ffffff" }}
                        >
                          🛒 Buy on MQL5 Market
                        </a>
                      )}
                    </div>
                  )}

                  {/* Trial ended: the dated builds no longer run on this account, so no download, only the ways forward */}
                  {res.status === "trial_expired" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <a href={authorizeHref} className="btn-get-authorized">
                        🔓 Get Permanent Authorization
                      </a>
                      {res.marketUrl && (
                        <a
                          href={res.marketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-get-authorized"
                          style={{ background: "linear-gradient(135deg, #10b981, #059669)", borderColor: "transparent", color: "#ffffff" }}
                        >
                          🛒 Buy on MQL5 Market
                        </a>
                      )}
                    </div>
                  )}

                  {res.status === "open_source" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      {res.downloadMt5 && (
                        <a
                          href={res.downloadMt5}
                          download
                          className="btn-get-authorized"
                          style={{ background: "linear-gradient(135deg, #10b981, #059669)", borderColor: "transparent", color: "#ffffff" }}
                        >
                          ⬇️ Download MT5 (.ex5)
                        </a>
                      )}
                      {res.downloadMt4 && (
                        <a
                          href={res.downloadMt4}
                          download
                          className="btn-get-authorized"
                          style={{ background: "rgba(255, 255, 255, 0.1)", color: "#ffffff", borderColor: "rgba(255, 255, 255, 0.3)" }}
                        >
                          ⬇️ Download MT4 (.ex4)
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOW TO GET AUTHORIZED & PARTNER BROKERS (compact mode: the host page shows its own steps and brokers) */}
      {!compact && (
      <div className="how-to-authorize-section" id="partner-brokers">
        <div className="authorize-header">
          <h4>🌟 How to Get Permanent Authorization (No Expiry)</h4>
          <p>
            Follow these 3 easy steps to authorize any live MetaTrader account number permanently:
          </p>
        </div>

        <div className="steps-flow-grid">
          <div className="step-box">
            <span className="step-number">1</span>
            <h5>Register via Partner Link</h5>
            <p>Choose a broker below that you have not registered before with maximum leverage.</p>
          </div>
          <div className="step-box">
            <span className="step-number">2</span>
            <h5>Deposit $100 USD</h5>
            <p>Any account type is accepted (Cent recommended for accounts under $1,000 USD).</p>
          </div>
          <div className="step-box">
            <span className="step-number">3</span>
            <h5>Request Your License</h5>
            <p>
              Send the broker, the platform (MT4 or MT5) and your account number to{" "}
              <a
                href="https://t.me/SyariefAzman"
                target="_blank"
                rel="noopener noreferrer"
                className="tg-link-highlight"
              >
                @SyariefAzman on Telegram
              </a>{" "}
              or use the <a href="/brokers#claim" className="tg-link-highlight">license request form</a>.
            </p>
          </div>
        </div>

        <div className="brokers-container">
          {/* ROTATING SPONSOR PROMO BANNER */}
          <RotatingAdBanner variant="card" />

          <h5 className="brokers-title">Recommended partner brokers</h5>
          <div className="broker-interactive-grid">
            {shownBrokers.map((b) => (
              <div key={b.name} className="broker-card-interactive" data-broker={b.name}>
                <div className="broker-card-top">
                  <div className="broker-title-group">
                    <span className="broker-badge-icon">🏛️</span>
                    <strong className="broker-name">{b.name}</strong>
                  </div>
                  <a
                    href={b.url}
                    className="btn-broker-register"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Register ↗
                  </a>
                </div>

                <div className="broker-code-box">
                  <div className="broker-code-label">
                    <span>Partner ID:</span>
                    <strong className="broker-code-val">{b.id}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn-copy-code"
                    onClick={() => handleCopyId(b.id)}
                    title="Copy Partner ID"
                  >
                    {copyState?.id === b.id ? (copyState.ok ? "✓ Copied!" : "Select & copy") : "📋 Copy"}
                  </button>
                </div>

                <div className="broker-card-bottom">
                  <span className="broker-support">✉️ {b.support}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="brokers-more">
            <Link href="/brokers">Compare all {brokerCount} partner brokers →</Link>
          </p>
        </div>

        <div className="contact-callout">
          <span>💬 Already registered under our link?</span>
          <a
            href="https://t.me/SyariefAzman"
            className="btn btn-secondary btn-sm"
            target="_blank"
            rel="noopener noreferrer"
            style={{ animation: "none" }}
          >
            💬 Contact @SyariefAzman on Telegram
          </a>
        </div>
      </div>
      )}
    </div>
  );
}
