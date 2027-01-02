"use client";

import { useEffect, useRef, useState } from "react";
import { useFlash } from "@/lib/useFlash";

const BOOL_PARAMS = new Set(["GridTrading", "UseRSIFilter", "EnableBreakEven", "AutoConfig"]);

// The free-text inputs shown in the form. MetaTrader reads an unparseable value as 0 (Lots=0 means the EA never
// trades), so the file is only offered once every visible field holds a plain number in range.
const EDITABLE_NUMBERS = {
  Lots: { label: "Starting Lots", positive: true },
  MartingaleMultiplier: { label: "Martingale Multiplier", positive: true },
  TakeProfit: { label: "Take Profit" },
  minDistance: { label: "Min Distance" },
  distanceIncrement: { label: "Distance Incr" },
  MaxDrawdownPct: { label: "Max Drawdown %", max: 100 },
  MinMarginLevelToTrade: { label: "Min Margin Level %" },
  EmergencyMarginLevel: { label: "Emergency Margin Stop %" },
};
const PLAIN_NUMBER = /^\d+(\.\d+)?$/;

// First visible field that would write a bad value, as a message; "" when the file is safe to write.
function findInvalidField(params) {
  for (const [key, rule] of Object.entries(EDITABLE_NUMBERS)) {
    const raw = String(params[key] ?? "").trim();
    if (!PLAIN_NUMBER.test(raw)) return `${rule.label} must be a number like 0.01 (use a dot for decimals).`;
    const n = Number(raw);
    if (rule.positive && n <= 0) return `${rule.label} must be greater than 0.`;
    if (rule.max !== undefined && n > rule.max) return `${rule.label} must be ${rule.max} or less.`;
  }
  return "";
}

// Input names exactly as declared in the EA, in declaration order: [preset key, EA input name].
// MetaTrader silently ignores .set keys that don't match an input, so these must stay in sync with the EA sources.
// Since v1.67 the MT4 and MT5 builds declare the same inputs (pip inputs carry the _Inp suffix on both).
const V167_INPUTS = [
  ["Lots", "Lots"],
  ["GridTrading", "GridTrading"],
  ["MartingaleMultiplier", "MartingaleMultiplier"],
  ["MaxLot", "MaxLot"],
  ["TakeProfit", "TakeProfit_Inp"],
  ["StopLoss", "StopLoss_Inp"],
  ["minDistance", "minDistance_Inp"],
  ["distanceIncrement", "distanceIncrement_Inp"],
  ["maxDistance", "maxDistance_Inp"],
  ["MaxTrade", "MaxTrade"],
  ["StartTime", "StartTime"],
  ["StopTime", "StopTime"],
  ["UseRSIFilter", "UseRSIFilter"],
  ["RSI_TF", "RSI_TF"],
  ["RSI_Period", "RSI_Period"],
  ["RSI_BuyCeiling", "RSI_BuyCeiling"],
  ["RSI_SellFloor", "RSI_SellFloor"],
  ["MaxSpread_Pips", "MaxSpread_Pips"],
  ["MaxDrawdownPct", "MaxDrawdownPct"],
  ["EnableBreakEven", "EnableBreakEven"],
  ["BreakEven_Trigger", "BreakEven_Trigger"],
  ["BreakEven_Lock", "BreakEven_Lock"],
  ["MinMarginLevelToTrade", "MinMarginLevelToTrade"],
  ["EmergencyMarginLevel", "EmergencyMarginLevel"],
  ["AutoConfig", "AutoConfig"],
  ["MagicNumber", "MagicNumber"],
];

const PLATFORMS = {
  mt5: {
    label: "⚡ MetaTrader 5 (v1.68)",
    ea: "EA Budak Ubat v1.68 (MT5)",
    fileTag: "v1.68_MT5",
    boolValues: ["false", "true"],
    inputs: V167_INPUTS,
  },
  mt4: {
    label: "💻 MetaTrader 4 (v1.68)",
    ea: "EA Budak Ubat v1.68 (MT4)",
    fileTag: "v1.68_MT4",
    boolValues: ["0", "1"],
    inputs: V167_INPUTS,
  },
};

const PRESETS = [
  {
    id: "conservative",
    name: "Conservative / Low Drawdown",
    icon: "🛡️",
    badge: "Low Risk",
    desc: "Wider grid distance and lower multiplier designed to withstand sustained trends with minimal drawdown.",
    symbol: "EURUSD / EURGBP",
    timeframe: "M15",
    params: {
      Lots: "0.01",
      GridTrading: "1",
      MartingaleMultiplier: "1.25",
      MaxLot: "100.0",
      MaxTrade: "10",
      TakeProfit: "20.0",
      StopLoss: "0.0",
      minDistance: "6.0",
      distanceIncrement: "3.0",
      maxDistance: "120.0",
      UseRSIFilter: "1",
      RSI_TF: "15",
      RSI_Period: "14",
      RSI_BuyCeiling: "68.0",
      RSI_SellFloor: "32.0",
      MaxSpread_Pips: "3.0",
      MaxDrawdownPct: "25.0",
      EnableBreakEven: "1",
      BreakEven_Trigger: "15.0",
      BreakEven_Lock: "2.0",
      MinMarginLevelToTrade: "200.0",
      EmergencyMarginLevel: "60.0",
      StartTime: "00:00",
      StopTime: "23:59",
      AutoConfig: "0",
      MagicNumber: "110111",
    },
  },
  {
    id: "balanced",
    name: "Balanced / Standard Multi-Pair",
    icon: "⚖️",
    badge: "Recommended",
    desc: "Default factory calibrated settings balancing consistent daily profit take and moderate grid recovery.",
    symbol: "EURUSD, GBPUSD, AUDUSD",
    timeframe: "M5",
    params: {
      Lots: "0.01",
      GridTrading: "1",
      MartingaleMultiplier: "1.30",
      MaxLot: "500.0",
      MaxTrade: "20",
      TakeProfit: "25.0",
      StopLoss: "0.0",
      minDistance: "4.0",
      distanceIncrement: "2.0",
      maxDistance: "100.0",
      UseRSIFilter: "1",
      RSI_TF: "15",
      RSI_Period: "14",
      RSI_BuyCeiling: "70.0",
      RSI_SellFloor: "30.0",
      MaxSpread_Pips: "5.0",
      MaxDrawdownPct: "0.0",
      EnableBreakEven: "0",
      BreakEven_Trigger: "15.0",
      BreakEven_Lock: "2.0",
      MinMarginLevelToTrade: "0.0",
      EmergencyMarginLevel: "0.0",
      StartTime: "00:00",
      StopTime: "23:59",
      AutoConfig: "0",
      MagicNumber: "123456",
    },
  },
  {
    id: "gold",
    name: "Gold (XAUUSD) Trend & Swing",
    icon: "🪙",
    badge: "Gold Engine",
    desc: "Calibrated for Gold price scaling (1 pip = $0.01): 3,500 TP ($35.00 trend capture), 350 minDistance ($3.50 spacing), RSI filter disabled, spread guard 60 ($0.60; raise it if your broker's normal gold spread is wider, see the Spread line on the EA panel), Break-Even profit lock and margin guards enabled.",
    symbol: "XAUUSD (Gold)",
    timeframe: "M5 / M15",
    params: {
      Lots: "0.01",
      GridTrading: "1",
      MartingaleMultiplier: "1.20",
      MaxLot: "50.0",
      MaxTrade: "6",
      TakeProfit: "3500.0",
      StopLoss: "0.0",
      minDistance: "350.0",
      distanceIncrement: "150.0",
      maxDistance: "1500.0",
      UseRSIFilter: "0", // Disabled as requested for gold macro runs
      RSI_TF: "15",
      RSI_Period: "14",
      RSI_BuyCeiling: "75.0",
      RSI_SellFloor: "25.0",
      MaxSpread_Pips: "60.0", // $0.60; many retail gold spreads sit at $0.40-0.55, so 40 blocked every entry
      MaxDrawdownPct: "25.0",
      EnableBreakEven: "1",
      BreakEven_Trigger: "1200.0",
      BreakEven_Lock: "200.0",
      MinMarginLevelToTrade: "200.0",
      EmergencyMarginLevel: "60.0",
      StartTime: "01:00",
      StopTime: "22:00",
      AutoConfig: "0",
      MagicNumber: "888163",
    },
  },
  {
    id: "scalper",
    name: "High-Frequency Cent Scalper",
    icon: "🚀",
    badge: "Aggressive Cent",
    desc: "Tight pip distances with fast take profit cycles. Recommended exclusively on Cent/Micro accounts.",
    symbol: "EURUSD, USDJPY",
    timeframe: "M1 / M5",
    params: {
      Lots: "0.01",
      GridTrading: "1",
      MartingaleMultiplier: "1.35",
      MaxLot: "500.0",
      MaxTrade: "30",
      TakeProfit: "15.0",
      StopLoss: "0.0",
      minDistance: "3.0",
      distanceIncrement: "1.5",
      maxDistance: "80.0",
      UseRSIFilter: "1",
      RSI_TF: "5",
      RSI_Period: "14",
      RSI_BuyCeiling: "72.0",
      RSI_SellFloor: "28.0",
      MaxSpread_Pips: "4.0",
      MaxDrawdownPct: "0.0",
      EnableBreakEven: "0",
      BreakEven_Trigger: "10.0",
      BreakEven_Lock: "2.0",
      MinMarginLevelToTrade: "0.0",
      EmergencyMarginLevel: "0.0",
      StartTime: "00:00",
      StopTime: "23:59",
      AutoConfig: "1",
      MagicNumber: "777333",
    },
  },
];

// initialPresetId: preset to open with (used by the /tools#gold link); the page scrolls to its download button.
export default function SetGenerator({ initialPresetId = null }) {
  const initialPreset = PRESETS.find((p) => p.id === initialPresetId) || PRESETS[1];
  const previewRef = useRef(null);
  const [platformId, setPlatformId] = useState("mt5");
  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset.id);
  const [customParams, setCustomParams] = useState(initialPreset.params);
  // "Downloaded" describes the file just saved; any edit below resets it (states: valid / invalid / downloaded).
  const [downloaded, flashDownloaded, resetDownloaded] = useFlash(4000, false);

  const platform = PLATFORMS[platformId];
  const isMt5 = platformId === "mt5";
  const selectedPreset = PRESETS.find((p) => p.id === selectedPresetId) || PRESETS[1];
  const invalidMessage = findInvalidField(customParams);
  const changedKeys = platform.inputs
    .map(([key]) => key)
    .filter((key) => String(customParams[key]) !== String(selectedPreset.params[key]));

  useEffect(() => {
    if (initialPresetId) previewRef.current?.scrollIntoView({ block: "center" });
  }, [initialPresetId]);

  const handleSelectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setCustomParams({ ...preset.params });
    resetDownloaded();
  };

  const handleSelectPlatform = (id) => {
    setPlatformId(id);
    resetDownloaded();
  };

  const handleParamChange = (key, val) => {
    setCustomParams((prev) => ({ ...prev, [key]: val }));
    resetDownloaded();
  };

  const handleDownload = () => {
    if (invalidMessage) return;
    const lines = [
      "; ====================================================",
      `; ${platform.ea} Parameter Preset`,
      `; Strategy: ${selectedPreset.name}${changedKeys.length ? ` (customised: ${changedKeys.join(", ")})` : ""}`,
      `; Recommended Asset: ${selectedPreset.symbol}`,
      `; Generated: ${new Date().toISOString().split("T")[0]}`,
      `; Source: https://eabudakubat.com`,
      "; ====================================================",
      "",
    ];

    platform.inputs.forEach(([key, inputName]) => {
      const raw = customParams[key];
      const value = BOOL_PARAMS.has(key) ? platform.boolValues[raw === "1" ? 1 : 0] : String(raw).trim();
      lines.push(`${inputName}=${value}`);
    });

    const content = lines.join("\r\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `EA_Budak_Ubat_${selectedPreset.id}_${platform.fileTag}.set`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Revoking in the same tick can cancel the download in some browsers (older Safari / Firefox).
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    flashDownloaded(true);
  };

  return (
    <div className="set-generator-card glass-card animate-in">
      <div className="checker-header">
        <div className="checker-badge">
          <span className="checker-badge-icon">⚙️</span>
          One-Click Preset Generator
        </div>
        <h3 className="checker-title">MT4 & MT5 Preset (.set) Download Portal</h3>
        <p className="checker-subtitle">
          Pick your platform and an optimized risk strategy, inspect or adjust the inputs, and instantly download a ready-to-load <code>.set</code> configuration file for MetaTrader.
        </p>
        <div className="platform-tab-group" style={{ justifyContent: "center", marginTop: 12 }}>
          {Object.entries(PLATFORMS).map(([id, p]) => (
            <button
              key={id}
              type="button"
              className={`platform-pill ${platformId === id ? "active" : ""}`}
              onClick={() => handleSelectPlatform(id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* PRESET SELECTOR CARDS */}
      <div className="preset-cards-grid">
        {PRESETS.map((preset) => (
          <div
            key={preset.id}
            className={`preset-card-item ${selectedPresetId === preset.id ? "active" : ""}`}
            onClick={() => handleSelectPreset(preset)}
          >
            <div className="preset-card-top">
              <span className="preset-card-icon">{preset.icon}</span>
              <span className={`preset-badge ${preset.id}`}>{preset.badge}</span>
            </div>
            <h4 className="preset-name">{preset.name}</h4>
            <p className="preset-desc">{preset.desc}</p>
            <div className="preset-meta-tags">
              <span className="preset-tag">🎯 {preset.symbol}</span>
              <span className="preset-tag">⏱️ {preset.timeframe}</span>
            </div>
          </div>
        ))}
      </div>

      {/* CAPITAL GUIDE: the question clients ask most after "which preset?" */}
      <div className="how-to-load-box set-capital-note">
        <div>
          <strong>Capital guide (starting lot 0.01):</strong> about USD 100 per pair on a Cent account.
          On a Standard account the same lot carries 100 times the risk, so the like-for-like figure is
          about USD 10,000 per pair. With less capital on Standard, set a StopLoss, MaxTrade and
          EmergencyMarginLevel and run one pair only. The Gold and Cent Scalper presets are meant for
          Cent accounts. Test on demo first and check your own numbers in the{" "}
          <a href="#calculator">risk calculator</a>.
        </div>
      </div>

      {/* PRESET PARAMETERS PREVIEW & CUSTOMIZER */}
      <div className="preset-preview-section">
        <div className="preset-preview-header" ref={previewRef}>
          <div>
            <h4>
              Selected: <span className="highlight-text">{selectedPreset.name}</span>
            </h4>
            <span className="preset-symbol-hint">
              {platform.ea} · Recommended for {selectedPreset.symbol} on {selectedPreset.timeframe}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-download-set"
            onClick={handleDownload}
            disabled={Boolean(invalidMessage)}
            aria-describedby={invalidMessage ? "set-generator-error" : undefined}
            style={{ animation: "none", opacity: invalidMessage ? 0.5 : 1, cursor: invalidMessage ? "not-allowed" : "pointer" }}
          >
            {downloaded ? "✓ Downloaded .set File!" : `📥 Download ${isMt5 ? "MT5" : "MT4"} .set File`}
          </button>
        </div>

        {invalidMessage && (
          <div id="set-generator-error" className="checker-alert checker-alert-error" role="alert" style={{ marginBottom: 12 }}>
            ⚠️ {invalidMessage}
          </div>
        )}

        <div className="params-quick-grid">
          <div className="param-field">
            <label>Starting Lots</label>
            <input
              type="text"
              value={customParams.Lots}
              onChange={(e) => handleParamChange("Lots", e.target.value)}
              className="param-field-input"
            />
          </div>
          <div className="param-field">
            <label>Martingale Multiplier</label>
            <input
              type="text"
              value={customParams.MartingaleMultiplier}
              onChange={(e) => handleParamChange("MartingaleMultiplier", e.target.value)}
              className="param-field-input"
            />
          </div>
          <div className="param-field">
            <label>Take Profit (Pips)</label>
            <input
              type="text"
              value={customParams.TakeProfit}
              onChange={(e) => handleParamChange("TakeProfit", e.target.value)}
              className="param-field-input"
            />
          </div>
          <div className="param-field">
            <label>Min Distance (Pips)</label>
            <input
              type="text"
              value={customParams.minDistance}
              onChange={(e) => handleParamChange("minDistance", e.target.value)}
              className="param-field-input"
            />
          </div>
          <div className="param-field">
            <label>Distance Incr (Pips)</label>
            <input
              type="text"
              value={customParams.distanceIncrement}
              onChange={(e) => handleParamChange("distanceIncrement", e.target.value)}
              className="param-field-input"
            />
          </div>
          {(
            <>
              <div className="param-field">
                <label>RSI Filter Toggle</label>
                <select
                  value={customParams.UseRSIFilter}
                  onChange={(e) => handleParamChange("UseRSIFilter", e.target.value)}
                  className="param-field-select"
                >
                  <option value="1">On (Standard)</option>
                  <option value="0">Off (Gold Safe)</option>
                </select>
              </div>
              <div className="param-field">
                <label>Break-Even Lock</label>
                <select
                  value={customParams.EnableBreakEven}
                  onChange={(e) => handleParamChange("EnableBreakEven", e.target.value)}
                  className="param-field-select"
                >
                  <option value="1">On (Lock Profit)</option>
                  <option value="0">Off (Standard)</option>
                </select>
              </div>
              <div className="param-field">
                <label>Max Drawdown % (0 = off)</label>
                <input
                  type="text"
                  value={customParams.MaxDrawdownPct}
                  onChange={(e) => handleParamChange("MaxDrawdownPct", e.target.value)}
                  className="param-field-input"
                />
              </div>
              <div className="param-field">
                <label>Min Margin Level % (0 = off)</label>
                <input
                  type="text"
                  value={customParams.MinMarginLevelToTrade}
                  onChange={(e) => handleParamChange("MinMarginLevelToTrade", e.target.value)}
                  className="param-field-input"
                />
              </div>
              <div className="param-field">
                <label>Emergency Margin Stop % (0 = off)</label>
                <input
                  type="text"
                  value={customParams.EmergencyMarginLevel}
                  onChange={(e) => handleParamChange("EmergencyMarginLevel", e.target.value)}
                  className="param-field-input"
                />
              </div>
            </>
          )}
        </div>

        {/* HOW TO LOAD IN METATRADER */}
        <div className="how-to-load-box">
          <span className="load-icon">💡</span>
          <div>
            <strong>How to load in MetaTrader:</strong> Open chart → Press <kbd>F7</kbd> (or right-click → <em>Expert Advisors</em> → <em>Properties</em>) → Go to <strong>Inputs</strong> tab → Click <strong>Load</strong> → Choose the downloaded <code>.set</code> file → Click <strong>OK</strong>!
            <br />
            <strong>In the {isMt5 ? "MT5" : "MT4"} Strategy Tester:</strong>{" "}
            {isMt5 ? (
              <>Pick the EA, symbol and timeframe in the <em>Settings</em> tab → Go to the <strong>Inputs</strong> tab → Right-click the list → <strong>Load</strong> → Choose the <code>.set</code> file.</>
            ) : (
              <>Pick the EA, symbol and timeframe → Click <em>Expert properties</em> → <strong>Inputs</strong> tab → <strong>Load</strong> → Choose the <code>.set</code> file.</>
            )}
            <br />
            <strong>Did it load?</strong> The list should now show Take profit in pips = {customParams.TakeProfit} and MagicNumber = {customParams.MagicNumber}.
          </div>
        </div>
      </div>
    </div>
  );
}
