"use client";

import { useState } from "react";
import Link from "next/link";
import AccountChecker from "@/app/components/AccountChecker";
import SiteNav from "@/app/components/SiteNav";
import SiteFooter from "@/app/components/SiteFooter";

const PRODUCTS = [
    {
        name: "EA Budak Ubat", slug: "ea-budak-ubat", icon: "📊", version: "v1.68",
        strategy: "Grid Martingale", platforms: "MT4, MT5", bestFor: "Ranging pairs, M5",
        license: "MIT + MQL5 Market (MT5)", expiry: "2027-01-30",
        description: "A grid-based martingale EA with 4 analysis methods (Classic Candle, SMA20, Alligator, Ichimoku), volatility-based AutoConfig, hedging support, and configurable time filters. Designed for ranging currency pairs on the M5 timeframe.",
        howItWorks: [
            { title: "Tick Received", desc: "Updates chart display, checks time filter (StartTime–StopTime)." },
            { title: "Execution Mode", desc: "Every Tick = instant logic. Every New Bar = waits for candle close." },
            { title: "Entry Signal", desc: "If no positions exist, evaluates selected Analysis Method + RSI H1 filter (Buy: RSI < 70, Sell: RSI > 30)." },
            { title: "Grid Layering", desc: "If positions exist and GridTrading is ON, checks distance from last position. Opens new position: Lots × Multiplier^(layer count)." },
            { title: "TP Modification", desc: "All positions updated to weighted average entry price (break-even) + configured TP pips." },
            { title: "Stop Loss", desc: "If enabled, calculated from first entry price of the basket." },
        ],
        params: [
            { name: "Execution_Mode", def: "on Every New Bar", desc: "Every Tick or Every New Bar" },
            { name: "Method", def: "Ichimoku", desc: "Classic Candle, SMA20, Alligator, Ichimoku" },
            { name: "Lots", def: "0.01", desc: "Initial lot size" },
            { name: "GridTrading", def: "true", desc: "Enable grid martingale layering" },
            { name: "MartingaleMultiplier", def: "1.3", desc: "Lot multiplier per grid layer" },
            { name: "TakeProfit", def: "25.0", desc: "TP in pips from weighted average" },
            { name: "StopLoss", def: "0", desc: "SL in pips (0 = disabled)" },
            { name: "minDistance", def: "4", desc: "Min pip distance between grid orders" },
            { name: "distanceIncrement", def: "2.0", desc: "Extra pips per successive layer" },
            { name: "UseRSIFilter", def: "true", desc: "Toggle RSI filter (set false for Gold)" },
            { name: "MaxSpread_Pips", def: "0.0", desc: "Spread filter limit (0 = disabled)" },
            { name: "MaxDrawdownPct", def: "0.0", desc: "Drawdown guard %: pauses new entries and layers, closes nothing (0 = off)" },
            { name: "EnableBreakEven", def: "false", desc: "Trailing Break-Even profit lock" },
            { name: "AutoConfig", def: "false", desc: "Rescale TakeProfit and grid distances from daily range (ADR)" },
            { name: "Hedging", def: "false", desc: "Allow simultaneous buy/sell baskets" },
            { name: "MagicNumber", def: "123456", desc: "Unique trade identifier" },
        ],
        tips: [
            "Cent account recommended for low capital ($100+); Standard accounts also supported",
            "Minimum $100 capital for 0.01 starting lot",
            "Use maximum leverage to reduce margin per trade",
            "Choose ranging/low-volatility pairs",
            "Set MaxLot to prevent runaway lot sizes",
            "Consider enabling StopLoss for protection",
            "Use a VPS for 24/7 operation",
        ],
        faqs: [
            { q: "New to trading, where to start?", a: "Without real money. Learn the basics in the free Forex Quest lessons at eabudakubat.com/learn, open a free MT4 or MT5 demo account, install the demo version and follow the installation steps on this page. Run it on demo for a few weeks before going live, then start small (Cent account, 0.01 lots, one pair)." },
            { q: "What balance for the demo?", a: "Match the account you plan to fund. To copy $100 on a Cent account, open a demo with a $10,000 balance and keep 0.01 lots, because $100 on Cent shows as 10,000 cents. A $100 demo in normal USD at 0.01 lots carries 100 times the risk, so it looks far worse than the real plan. A $5,000 demo is fine if that is your broker's maximum: it acts like $50 on Cent, so $100 on Cent shows about half that drawdown percentage. Use the same pair, timeframe and settings. To watch from your phone, log in to the same account number the EA runs on." },
            { q: "Can I use on multiple charts?", a: "Yes — use a different MagicNumber per chart." },
            { q: "MT4 vs MT5 difference?", a: "Identical trading logic, only underlying API differs. MT5 v1.63 includes dedicated RSI filter toggle, dynamic filling mode negotiation, spread guard, and break-even." },
            { q: "Best pairs? Only EURUSD?", a: "Any symbol: the license is per account number, not per pair (one chart per pair, each with its own MagicNumber). The defaults are tuned for EURUSD; ranging, low-spread pairs suit it best (Balanced preset: EURUSD, GBPUSD, AUDUSD; Conservative: EURUSD, EURGBP, at eabudakubat.com/tools). On other pairs set AutoConfig = true and keep EURUSD in Market Watch. Gold: Gold preset on a Cent account. Avoid trending/exotic pairs such as GBPJPY. Live: start with one or two pairs (about $100 per pair on Cent at 0.01 lots)." },
            { q: "Two pairs: one account or two?", a: "Both work. On one account, use one chart per pair; each chart manages only its own pair's trades, but balance and margin are shared, so a deep drawdown on one pair leaves less room for the other. Plan about $100 per pair on Cent at 0.01 lots. Separate accounts keep the risk apart, but each live account needs its own license (free through a partner broker, eabudakubat.com/brokers)." },
            { q: "Grow a small account fast?", a: "No EA can safely turn a small account into a large one in a day or a week: that needs very large lots, which can wipe out the account just as fast. EA Budak Ubat aims for small, frequent basket profits. For a small balance use a Cent account (about $100 per pair at 0.01 lots); the High-Frequency Cent Scalper preset at eabudakubat.com/tools trades more often but carries more risk (Cent only). Test on demo first." },
            { q: "Can I use on XAUUSD (Gold)?", a: "Yes, with care. It is the same EA with the Gold settings file loaded, not a separate version. Gold trends further and faster than EURUSD, so the risk is much higher. Use the Gold preset in the Set Generator at eabudakubat.com/tools#gold (RSI filter off, distances scaled for gold, MaxTrade 6, drawdown and margin guards on). On gold one pip in the EA's inputs is 0.01 in price, so a StopLoss of 50 is only $0.50; scale TP, StopLoss and grid distances to match. Use a Cent account with 0.01 lots and test on demo first." },
            { q: "Deriv or synthetic indices?", a: "The MT5 version runs on Deriv's MT5 and is free on demo. Deriv is not a partner broker, so a Deriv live account needs the MQL5 Market version (any broker); for the free license, open a live account through a partner broker at eabudakubat.com/brokers. Of our partners, Headway lists synthetic indices on MT5 (eabudakubat.com/headway). Forex pairs use the normal settings. On synthetic indices such as Volatility 75 the EA counts pips in the symbol's smallest price step, so TP and grid distances must be scaled up a lot: with 2 decimals one pip is 0.01, so a 50-point take profit is TakeProfit_Inp 5000. Settings from ChatGPT or another EA may use a different pip size, so check first, and keep AutoConfig off when you enter your own values. The EA is not tuned for synthetic indices, so test on demo first." },
            { q: "Stock indices (US30, NAS100, GER40, US500)?", a: "Not recommended: this is a grid tuned for EURUSD, and on an index the default TP and grid distances are far too small. For US30 and NAS100 use MathEdge Pro (eabudakubat.com/mathedge-pro): three fixed orders, no grid, no stop loss by default, so demo first. $100 on a Cent account covers about one EURUSD chart at 0.01 lots, not several symbols." },
            { q: "Attached but no trade yet?", a: "Usually normal. It checks for a first entry once per new bar, and the default Ichimoku method waits until the last closed candle is above or below the Tenkan, Kijun and cloud; the H1 RSI filter, MaxSpread_Pips, MaxDrawdownPct (account-wide) and StartTime/StopTime can also hold entries back. Check the panel says 'Account Authorized', Algo Trading is on and the Experts tab has no errors. Don't switch to M1 just to force entries." },
            { q: "Does it trade all day? Can I set hours?", a: "By default it runs 24 hours a day, Monday to Friday, while the market is open and MT4/MT5 stays on (PC that does not sleep, or a VPS). It waits for its entry signal, so quiet hours are normal. To limit it, set StartTime and StopTime in broker server time: outside those hours it opens no first entry and adds no grid layer, but open trades keep their take profit at the broker." },
            { q: "Which timeframe? Change settings too?", a: "Just change the chart timeframe; no input has to change. M5 (default) enters more often, H1 or H4 is calmer, M1 is not recommended. TP and grid distances are in pips and AutoConfig uses daily data, so they stay the same; RSI_TF is separate (H1) and can stay. Best to switch when no trades are open, because new grid layers follow the new timeframe's bars." },
            { q: "Why do my two accounts take different trades?", a: "Each copy of the EA runs on its own and enters at the open of a new bar using that account's prices, so the baskets drift apart once one of them closes later. To keep them close, use the same broker, account type, symbol, timeframe and .set file, keep lots in proportion to the balance, and start both with no open trades. For identical trades, run the EA on one account and use a trade copier for the other." },
            { q: "Some orders have no TP or SL?", a: "No SL is the default (StopLoss_Inp = 0): the grid closes the whole basket at one shared TP. Set StopLoss_Inp in pips from the first entry if you want one. Each new grid layer opens without a TP, then the EA moves every order to the new shared TP (weighted average + TakeProfit). A layer can wait until the next bar if the price is too close to the new TP for the broker's stop level, or if the server rejected the TP ('Could not attach SL/TP' in the Experts tab). Nothing updates outside StartTime/StopTime, while Algo Trading is off or while the terminal is closed." },
            { q: "Why does it buy while price falls?", a: "That is the grid. After the first trade, the EA adds a trade in the same direction every time the price moves one more grid step against the basket (steps widen with each layer), with a bigger lot (MartingaleMultiplier). This pulls the average entry closer, and the whole basket closes together at one shared TP (average + TakeProfit_Inp), so a smaller bounce is enough. Sells work the same way in a rising market. In a long one-way move the basket and the floating loss keep growing, so cap it with MaxTrade (unlimited by default), StopLoss_Inp, EmergencyMarginLevel and a small starting lot, and watch it on demo first." },
            { q: "Huge spread at the morning market open?", a: "That is the daily rollover at every broker: for about an hour from the broker's midnight (around 05:00 Malaysia time, 06:00 from November to March) spreads widen, most at Monday's open. Set MaxSpread_Pips a little above the normal spread (e.g. 3 on EURUSD; the Set Generator presets fill it in) and the EA adds no entry or grid layer while the spread is above it, or skip that hour with StartTime (server time, e.g. 01:00). Open trades stay open, so keep any StopLoss_Inp well away from the price." },
            { q: "News filter? High-impact news?", a: "There is no news filter: the EA trades through NFP, CPI and central-bank releases unless you pause it, and those can widen spreads and run the price one way, which makes a grid deep. Set MaxSpread_Pips (e.g. 3 on EURUSD; the Set Generator presets fill it in) so no entry or layer opens while the spread is blown out. With no basket open, switch Algo Trading/AutoTrading off about 30 minutes before a big release and back on after. With a basket open, switching off also stops the EA moving the basket take profit (each order keeps its current TP at the broker), so switch back on soon or rely on MaxTrade, EmergencyMarginLevel and any StopLoss_Inp." },
            { q: "Reduce drawdown / when to switch off?", a: "Use a small lot for your balance (Cent for small capital or gold), MartingaleMultiplier 1.1 to 1.2, wider grid steps and a MaxTrade limit. MaxTrade and MaxDrawdownPct only stop new trades; only StopLoss_Inp or EmergencyMarginLevel close a losing basket. Pause before high-impact USD news (NFP, CPI, FOMC) or a hard one-way breakout, ideally right after a basket closes in profit (Algo Trading off closes nothing). StartTime/StopTime (server time) limit when it opens trades and layers. Test a strong trend period in the Strategy Tester first." },
            { q: "Demo account lost everything?", a: "Find the cause before going live. Usual causes: gold or another non-FX symbol on the defaults (on gold the 4-pip grid step is only 4 cents, so layers stack nonstop: use the Gold preset at eabudakubat.com/tools#gold), a start lot too big for the balance or too many pairs on one small account (0.01 reaches about 0.5 lot by layer 16), and no limits (protections are off and MaxTrade is unlimited by default; only StopLoss_Inp or EmergencyMarginLevel close a losing basket). The History tab order comment ends in -N, the grid layer, so the highest N shows how deep it went. Send us the History and Inputs screenshots with the pair and timeframe, then re-test with the balance you plan to fund." },
            { q: "Live track record / investor login?", a: "The public record is our MQL5 signal FBS162Multi1 (mql5.com/en/signals/2266921), a real FBS account running since October 2024 with MQL5-verified history. It is an MT4 Standard account (not Cent) with very small lots for its balance, so your results follow your own lot size and capital. We do not share logins or investor passwords. Past results do not guarantee future results; test on demo first." },
            { q: "Tried many EAs, none worked?", a: "No EA wins in every market, and we do not promise profits. This is a grid EA: small, frequent basket profits while the market ranges, and heavy losses possible in a long one-way trend, especially with large lots and no StopLoss. Check it yourself instead: free demo with no time limit, the public MQL5 signal 2266921, guarded presets in the Set Generator (eabudakubat.com/tools), and send us your pair, timeframe and inputs for a settings check. Decide after a few weeks on demo." },
            { q: "Is this the official team?", a: "Our only contacts are Telegram @SyariefAzman, t.me/EABudakUbat, support@eabudakubat.com and the Facebook Page BuBat's Trading. We never offer account management or profit sharing, and never ask for your trading or investor password or for money sent to us (the paid version is sold only on MQL5 Market). A stranger messaging you first with such offers is a scam: report it. So are posts showing huge profits from a small deposit, and giveaways or bonuses that ask for a fee before you can withdraw. Comments under our Facebook posts or ads that invite you to a Telegram or WhatsApp signals or \"VIP\" group are not from us either: we hide them when we find them." },
            { q: "Free, but there is a price?", a: "Demo use is free with no time limit, and a live account opened through a partner broker (eabudakubat.com/brokers) gets a free, permanent license: at least $100 USD deposited in your own account, which stays yours, while the broker pays us a partner commission. The price ($149 USD for MT5, or rent from $30 USD a month) is for the MQL5 Market version, for traders who want to keep their current broker. We never ask you to send money to us directly." },
            { q: "Prop-firm (funded) account?", a: "Use the MQL5 Market version: a funded account is not opened through a partner broker, so the free license does not cover it. Check your firm's rules first (many restrict grid, martingale or third-party EAs). Keep a full basket loss below the daily loss limit: small lots, a limited MaxTrade, a StopLoss_Inp, one pair and the Conservative preset (eabudakubat.com/tools). MaxDrawdownPct only stops new entries; it does not close trades. Test on a demo or the firm's free trial first." },
            { q: "Copy trading (e.g. Cent account)?", a: "Not needed: run the EA directly on each MT4/MT5 account, and send every account number with its platform for the license (free-license accounts must be under our partner link). Copy trading is the broker's own service, and the broker decides which account types can join; some leave Cent accounts out because balances are in cents (USC), so ask your broker. Copied trades can open later or at different prices than the original, so test on demo first." },
            { q: "Install the MQL5 Market version?", a: "Create a free mql5.com account and click Buy or Rent on the product page (MT5 #195399, MT4 #105318); payment is upfront, and a rental runs from the day you pay. In MT4/MT5, log in to the same account under Tools > Options > Community, press Ctrl+T, open Market > Purchased and click Install (each new computer or VPS uses one of the 20 activations). Drag the EA from Navigator > Expert Advisors > Market onto the chart, tick Allow Algo Trading and Load a .set file from eabudakubat.com/tools (same input names). No file is sent by email after you buy: it shows under Market > Purchased; we only sell it on MQL5 and the download here is free, so anyone else who charged you is not us. Try the free version on demo first." },
            { q: "An EA without a grid?", a: "EA Budak Ubat is a grid by design. For single-entry trading use Aligator Gozaimasu or Encik Moku (trend-following, MT4/MT5, one position per direction, same license). They raise the lot after a loss by default (LotMultiplierOnLoss 2.25); set 1.0 for a fixed lot and cap MaxLots. Several MQL5 Market products on eabudakubat.com/products also trade one position at a time without grid or martingale." },
            { q: "How to get authorized?", a: "Register through a broker partner link, then send the broker, the platform (MT4 or MT5) and the account number to @SyariefAzman on Telegram, or use the license request form at eabudakubat.com/brokers." },
            { q: "Free licenses for several accounts?", a: "Yes: the license is per account number, so every live account opened through a partner link gets its own free, permanent license, at one broker or several. Send each number with its platform (an account is either MT4 or MT5). Accounts opened earlier without our link do not qualify; open a new one through the link, or use MQL5 Market MT5 #195399 (any broker, several accounts). Size each account for its own risk." },
            { q: "Existing account opened without your link?", a: "Only accounts under our partner code qualify. Ask the broker's support to move yours under our code (each broker's code is on its card at eabudakubat.com/brokers, and the license form there writes the request); the broker decides. If they cannot, open an account through the link at another partner broker and send the number with MT4 or MT5. Demo stays free meanwhile." },
            { q: "No-deposit bonus account (e.g. Headway $150)?", a: "The EA runs on it in trial mode until the date in the file name, so no license is needed to try it. The bonus account does not get the free permanent license, which needs a deposit of at least $100 USD on an account opened through a partner link; then send the account number with MT4 or MT5. Bonus rules (markets, days, EA use, withdrawals) are the broker's terms. On $150, run one pair at 0.01 lot. Not starting? Check the latest file, Algo Trading / AutoTrading on, and the Experts tab." },
            { q: "Which account type and leverage?", a: "MT4 or MT5, either works (same logic; tell us the platform with the account number). Small balance: a Cent account, about $100 per pair at 0.01 lots. Standard needs about $10,000 per pair for the same risk, or a StopLoss, MaxTrade and EmergencyMarginLevel on one pair. Leverage: the highest the broker offers; it lowers the margin per position, not the loss in a deep grid. Most partner brokers offer Cent (Tickmill has none, FBS no longer opens new ones); check it is available on your platform." },
            { q: "Demo account via your link?", a: "Not needed. A demo account from any broker runs the EA free with no expiry; the partner link is only for the free permanent license on a live account." },
            { q: "Run it on my phone?", a: "The MT4/MT5 phone apps (Android, iPhone) cannot run EAs. Run it in MT4/MT5 on a Windows PC or laptop, or on a forex VPS for 24/7 trading with your computer off (see Using a VPS below), then log in to the same account in the phone app to watch the trades. The EA only works while the PC or VPS terminal stays on." },
            { q: "VPS maintenance or a new VPS IP?", a: "Close MT4/MT5 before the maintenance and screenshot the EA's Inputs tab. No need to close your trades: they stay at the broker with the take profit (and stop loss, if set) already saved on them, but the EA adds no grid layers and runs no safety checks while the VPS is down. Afterwards, log in to the remote desktop (with the new IP if your provider changed it), open MT4/MT5, and check that the account is connected, the EA is on the chart with the same settings, and Algo Trading (AutoTrading in MT4) is on." },
            { q: "Laptop sleeps or shuts down?", a: "The EA stops until MT4/MT5 is running and connected again. Open trades stay at the broker with the take profit (and stop loss, if set) already saved on them, but no grid layers are added, the basket take profit is not moved and the safety checks do not run. Once the terminal is back on, the EA picks up its open trades again. Keep the laptop plugged in with Sleep set to Never, or use a forex VPS." },
            { q: "Broker not a partner?", a: "The EA runs on any MT4/MT5 broker: free on demo with no expiry, and in trial mode on a live account until the date in the file name. For permanent use at a non-partner broker, use the MQL5 Market version (MT5 #195399, any broker); the free permanent license needs a live account opened through a partner broker at eabudakubat.com/brokers." },
            { q: "How to update?", a: "Save your inputs (Inputs → Save), delete the old .ex4/.ex5 from MQL4/Experts or MQL5/Experts, copy in the latest file from eabudakubat.com/ea-budak-ubat, restart MT4/MT5, re-attach and load the inputs. MT4 v1.62 → v1.68 renamed several inputs (*_Inp), so check them. A licensed live account stays permanent, so updating is optional." },
            { q: "Move my license to a new account?", a: "Not possible: a license belongs to one account number, and a file already sent cannot be recalled. The old account stays licensed for good. For the new account, open it through a partner broker (eabudakubat.com/brokers) and send the number with MT4/MT5 for a free license, or use the MQL5 Market version (MT5 #195399), which runs on any broker and covers several accounts." },
        ],
    },
    {
        name: "GoldMind AI", slug: "goldmind-ai", icon: "🤖", version: "v1.01",
        strategy: "AI-Powered Signals", platforms: "MT5", bestFor: "XAUUSD (Gold)",
        license: "Open Source", expiry: "2027-01-30",
        description: "Uses OpenAI ChatGPT to analyze gold (XAUUSD) price charts and automatically place trades in MetaTrader 5. Runs entirely on your computer with a Python FastAPI backend.",
        howItWorks: [
            { title: "EA Collects Data", desc: "Every refresh interval, sends OHLC candle data to local Python server." },
            { title: "Server Forwards to AI", desc: "FastAPI backend sends price data to OpenAI ChatGPT with gold analysis prompt." },
            { title: "AI Analyzes Market", desc: "ChatGPT responds with JSON: buy stop / sell stop / no trade + entry, SL, TP." },
            { title: "Signal Validation", desc: "6 safety filters: spread, stop level, entry price, SL direction, R:R ratio, lot size." },
            { title: "Order Placement", desc: "Pending order placed. Automatically cancelled/refreshed after configured interval (e.g. 15 mins) if unfilled." },
            { title: "Cost Optimization", desc: "While position is open, skips signal requests to save API costs." },
        ],
        params: [
            { name: "BackendURL", def: "http://localhost:8000", desc: "Local Python server address" },
            { name: "MaxSpreadPoints", def: "50", desc: "Max allowed spread in points" },
            { name: "RiskPercent", def: "1.0", desc: "% of equity risked per trade" },
            { name: "MinRR", def: "1.5", desc: "Min reward-to-risk ratio" },
            { name: "Timeframe", def: "PERIOD_M15", desc: "Candle timeframe for AI data" },
            { name: "CandleCount", def: "200", desc: "Historical candles sent to AI" },
            { name: "RefreshMinutes", def: "15", desc: "Minutes between signal requests and pending order expiry" },
            { name: "MagicNumber", def: "20250226", desc: "Unique trade identifier" },
            { name: "Timeout", def: "10000", desc: "WebRequest timeout in milliseconds" },
        ],
        tips: [
            "Requires Python 3.10+, MetaTrader 5, and OpenAI API Key",
            "Each signal costs ~$0.01–$0.05 in API fees",
            "XAUUSD only — other symbols produce unreliable signals",
            "Must allow WebRequest for http://127.0.0.1:8000 in MT5",
            "Keep the Python server terminal open at all times",
            "Always test on demo first — AI predictions can be wrong",
        ],
        faqs: [
            { q: "Does this guarantee profits?", a: "No. AI can make wrong predictions. Always demo first." },
            { q: "How much does it cost?", a: "~$0.01–$0.02 per signal in OpenAI fees. Stops polling while position is open." },
            { q: "Can I use on other symbols?", a: "No — the prompt is designed specifically for gold." },
            { q: "Is my API key safe?", a: "Yes — stays in local .env file, never sent elsewhere." },
            { q: "Can I change AI model?", a: "Yes — edit OPENAI_MODEL in backend/.env." },
        ],
    },
    {
        name: "BracketBlitz EA", slug: "bracketblitz", icon: "⚡", version: "v1.00",
        strategy: "OCO Bracket Breakout", platforms: "MT4, MT5", bestFor: "All instruments, News",
        license: "Open Source", expiry: "2027-01-30",
        description: "Rapid-fire OCO bracket orders — Buy Stop + Sell Stop straddling the market, auto-refreshed every 30 seconds. Catches breakouts without predicting direction. Works on any instrument.",
        howItWorks: [
            { title: "Bracket Placement", desc: "Buy Stop at Ask + GapPips, Sell Stop at Bid − GapPips." },
            { title: "OCO Execution", desc: "One side triggers → opposite is instantly deleted." },
            { title: "Fresh Entries", desc: "If neither triggers within 30 seconds → delete both → re-place at new price." },
            { title: "Trailing Protection", desc: "Once in trade, SL follows price automatically (never moves back)." },
        ],
        params: [
            { name: "LotSize", def: "0.01", desc: "Position size per bracket order" },
            { name: "GapPips", def: "50", desc: "Distance from price for pending orders" },
            { name: "StopLossPips", def: "50", desc: "Stop loss distance from entry" },
            { name: "TrailingStopPips", def: "20", desc: "Trailing stop distance" },
            { name: "OrderLifetimeSec", def: "30", desc: "Seconds before orders refresh" },
            { name: "MagicNumber", def: "123456", desc: "Unique trade identifier" },
        ],
        tips: [
            "Works on forex, gold, indices, crypto CFDs",
            "No Take Profit — relies on trailing stop to exit",
            "Designed for volatile / breakout conditions",
            "Preset: Scalping (Gap=10, SL=15, Trail=8, Lifetime=15s)",
            "Preset: Swing (Gap=100, SL=80, Trail=40, Lifetime=120s)",
            "Preset: News (Gap=30, SL=50, Trail=20, Lifetime=10s)",
        ],
        faqs: [
            { q: "Does it work on all pairs?", a: "Yes — any MetaTrader instrument. Pip calc auto-adjusts." },
            { q: "Does it set a Take Profit?", a: "No — uses trailing stop to ride extended breakouts." },
            { q: "What about news events?", a: "Designed for breakout-capture. Beware wider spreads." },
            { q: "Can I use alongside manual trading?", a: "Yes — only manages its own MagicNumber orders." },
        ],
    },
    {
        name: "MathEdge Pro", slug: "mathedge-pro", icon: "📐", version: "v1.1",
        strategy: "Math-Based Levels", platforms: "MT4, MT5", bestFor: "US30, NAS100",
        license: "Open Source", expiry: "2027-01-30",
        description: "Automated math-based index trading. Calculates daily OHLC levels at NY session boundaries, determines directional bias from net change, and executes a strict 3-trade pending order sequence.",
        howItWorks: [
            { title: "Lock Daily Levels", desc: "At 18:00 NY time, reads PRV (2 days ago close), CV (yesterday close), H (high), L (low)." },
            { title: "Calculate Bias", desc: "Net Change = CV − PRV. Positive → Buy. Negative → Sell. Zero → No trades." },
            { title: "T1: Activation Trade", desc: "Pending order at PRV level. T2/T3 only place after T1 fills." },
            { title: "T2 & T3: Follow-Up", desc: "T2 enters at extreme (Low/High). T3 enters at CV." },
            { title: "Unified Take Profit", desc: "All trades share TP = CV + Net Change." },
            { title: "Window Closes", desc: "At 15:29 NY, unfilled pending orders cancelled automatically." },
        ],
        params: [
            { name: "MagicNumber", def: "260128", desc: "Unique trade identifier" },
            { name: "Lots", def: "0.10", desc: "Fixed lot size per trade" },
            { name: "UseRiskPercent", def: "false", desc: "Dynamic lot sizing" },
            { name: "RiskPercent", def: "1.0", desc: "% of margin risked" },
            { name: "MaxSpreadPoints", def: "300", desc: "Skip if spread exceeds this" },
            { name: "EmergencySL_Points", def: "0", desc: "Hard stop-loss (0 = disabled)" },
            { name: "DrawLevels", def: "true", desc: "Draw chart level lines" },
            { name: "ShowDashboard", def: "true", desc: "Display live info panel" },
        ],
        tips: [
            "US30 and NAS100 only — does not work on forex",
            "Timeframe-independent — uses daily OHLC internally",
            "No default SL — set EmergencySL_Points for safety",
            "Key levels: PRV=Orange, CV=Cyan, H=Red, L=Green, TP=Yellow",
            "Add broker symbol name to AllowedSymbolsCSV if needed",
            "Fully DST-aware for NY session timing",
        ],
        faqs: [
            { q: "What instruments?", a: "US30 and NAS100 (and variants like US30m, NAS100.cash)." },
            { q: "Need specific timeframe?", a: "No — timeframe-independent." },
            { q: "Why no T2/T3?", a: "They only place after T1 fills — by design." },
            { q: "Work on forex?", a: "No — the math is specific to US indices." },
            { q: "Is there a stop loss?", a: "Not by default. Set EmergencySL_Points > 0." },
        ],
    },
    {
        name: "Aligator Gozaimasu", slug: "aligator-gozaimasu", icon: "🐊", version: "v1.06",
        strategy: "MTF Alligator Trend", platforms: "MT4, MT5", bestFor: "Trending pairs",
        license: "Open Source", expiry: "2027-01-30",
        description: "Trades based on Bill Williams Alligator + Awesome Oscillator + RSI + Stochastic, confirmed across up to 4 timeframes. Buys uptrends, sells downtrends. Auto-compounding and martingale recovery.",
        howItWorks: [
            { title: "Buy Signal (all TFs)", desc: "Alligator: Lips > Teeth > Jaw · AO > 0 · Stochastic: Main < 80 & Main > Signal · RSI < 70" },
            { title: "Sell Signal (all TFs)", desc: "Alligator: Lips < Teeth < Jaw · AO < 0 · Stochastic: Main > 20 & Main < Signal · RSI > 30" },
            { title: "Entry Timeframe", desc: "On lowest TF, checks price vs Jaw instead of full Alligator alignment." },
            { title: "Close on Reversal", desc: "Automatically closes opposite trades when reversal signal appears." },
        ],
        params: [
            { name: "Lots", def: "0.01", desc: "Base lot size" },
            { name: "Takeprofit_Pips", def: "50", desc: "TP distance in pips" },
            { name: "Stoploss_Pips", def: "50", desc: "SL distance in pips" },
            { name: "Close_On_Reversal", def: "true", desc: "Close opposite on reversal" },
            { name: "MultiTimeFrame_Mode", def: "CC (Intradayz)", desc: "MTF mode" },
            { name: "AutoCompounding_Mode", def: "A (Off)", desc: "Auto lot-sizing" },
            { name: "LotMultiplierOnLoss", def: "2.25", desc: "Martingale multiplier" },
            { name: "MaxLots", def: "999", desc: "Maximum lot cap" },
            { name: "TrailingStop", def: "false", desc: "Enable trailing stop" },
        ],
        tips: [
            "MTF Modes: AA=No MTF, BB=Scalperz (H1→M1), CC=Intradayz (H4→M5), DD=Swingz (D1→M15), EE=Positionz (W1→H1)",
            "Chart timeframe doesn't matter — EA fetches data internally",
            "Best on EURUSD, GBPUSD, USDJPY, XAUUSD, indices",
            "Martingale 2.25x = ~11x lot after 3 losses — set MaxLots!",
            "6 auto-compounding modes available",
            "Supports email and push notifications",
        ],
        faqs: [
            { q: "Why isn't the EA trading?", a: "All 4 TFs × 4 indicators must agree. May take hours/days for a signal — quality over quantity." },
            { q: "Is martingale safe?", a: "Risky. 2.25x after 3 losses = ~11x base lot. Always cap with MaxLots." },
            { q: "Can I backtest?", a: "Yes. Open the Strategy Tester (Ctrl+R) and start with EURUSD M5, because the default settings are made for it. Avoid M1: the grid can add a layer every minute. For gold, download the Gold preset from eabudakubat.com/tools#gold, load it in the tester's Inputs tab (right-click the list > Load; MagicNumber at the bottom changes to 888163 once it is loaded) and set Stop loss in pips if you want a hard cut, since the preset has none. Use the deposit you plan to fund: for a $100 Cent account, test with 10,000. Include a strong one-way month, not only calm ones. MTF modes need history for all timeframes." },
        ],
    },
    {
        name: "Encik Moku", slug: "encik-moku", icon: "🏯", version: "v1.06",
        strategy: "MTF Ichimoku Trend", platforms: "MT4, MT5", bestFor: "Trending pairs",
        license: "Open Source", expiry: "2027-01-30",
        description: "Trades based on Ichimoku Kinko Hyo + RSI + Stochastic, confirmed across up to 4 timeframes. Buys above the Kumo cloud, sells below. Sister EA to Aligator Gozaimasu with identical architecture.",
        howItWorks: [
            { title: "Buy Signal (all TFs)", desc: "Ichimoku: Tenkan > Senkou A & B & Kijun (above cloud) · Stochastic: Main < 80 & Main > Signal · RSI < 70" },
            { title: "Sell Signal (all TFs)", desc: "Ichimoku: Tenkan < Senkou A & B & Kijun (below cloud) · Stochastic: Main > 20 & Main < Signal · RSI > 30" },
            { title: "Close on Reversal", desc: "Closes opposite trades when reversal signal appears." },
            { title: "Kumo Cloud", desc: "Senkou Span A & B form the cloud. Price above = bullish, below = bearish." },
        ],
        params: [
            { name: "Lots", def: "0.01", desc: "Base lot size" },
            { name: "Takeprofit_Pips", def: "50", desc: "TP distance in pips" },
            { name: "Stoploss_Pips", def: "50", desc: "SL distance in pips" },
            { name: "Close_On_Reversal", def: "true", desc: "Close opposite on reversal" },
            { name: "MultiTimeFrame_Mode", def: "CC (Intradayz)", desc: "MTF mode" },
            { name: "AutoCompounding_Mode", def: "A (Off)", desc: "Auto lot-sizing" },
            { name: "LotMultiplierOnLoss", def: "2.25", desc: "Martingale multiplier" },
            { name: "MaxLots", def: "999", desc: "Maximum lot cap" },
            { name: "TrailingStop", def: "false", desc: "Enable trailing stop" },
        ],
        tips: [
            "Ichimoku settings: Tenkan-sen (9), Kijun-sen (26), Senkou Span (52)",
            "Same MTF modes as Aligator Gozaimasu",
            "Best on trending pairs — EURUSD, GBPUSD, USDJPY, XAUUSD",
            "Chart timeframe doesn't matter",
            "Sister EA to Aligator Gozaimasu — same architecture, different indicator",
        ],
        faqs: [
            { q: "Difference from Aligator Gozaimasu?", a: "Same architecture, but uses Ichimoku instead of Bill Williams Alligator." },
            { q: "What is the Kumo cloud?", a: "Formed by Senkou Span A & B. Price above = bullish, below = bearish." },
            { q: "Why no trades for hours?", a: "All TFs × 3 indicators must agree. Strict by design." },
        ],
    },
];

const INSTALL_MT4 = [
    "Download the .ex4 file using the link on the product page",
    "Open MT4 → File → Open Data Folder → navigate to MQL4/Experts/",
    "Copy the .ex4 file into this folder",
    "Restart MT4 (or right-click Navigator → Refresh)",
    "Drag the EA onto a chart",
    "Common tab → check Allow live trading",
    "Configure parameters in the Inputs tab → Click OK",
    "Make sure AutoTrading button in toolbar is green",
];

const INSTALL_MT5 = [
    "Download the .ex5 file using the link on the product page",
    "Open MT5 → File → Open Data Folder → navigate to MQL5/Experts/",
    "Copy the .ex5 file into this folder",
    "Restart MT5 (or right-click Navigator → Refresh)",
    "Drag the EA onto a chart",
    "Common tab → check Allow Algo Trading",
    "Configure parameters in the Inputs tab → Click OK",
    "Make sure Algo Trading button in toolbar is green",
];


export default function GuidePage() {
    const [activeProduct, setActiveProduct] = useState(null);
    const [openFaqs, setOpenFaqs] = useState({});
    const [activeInstall, setActiveInstall] = useState("mt4");

    const toggleFaq = (productIdx, faqIdx) => {
        const key = `${productIdx}-${faqIdx}`;
        setOpenFaqs((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <>
            {/* NAVBAR */}
            <SiteNav
              active="/guide"
              sections={[{ href: "#overview", label: "Overview" }, { href: "#products", label: "Products" }, { href: "#installation", label: "Install" }, { href: "#brokers", label: "Brokers" }, { href: "#risk", label: "Risk" }]}
            />

            {/* HERO */}
            <section className="hero catalog-hero" id="hero">
                <div className="hero-bg-grid"></div>
                <div className="hero-glow hero-glow-1"></div>
                <div className="hero-glow hero-glow-2"></div>
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="hero-badge-dot"></span>
                        Complete Documentation
                    </div>
                    <h1><span className="gradient-text">Comprehensive Guide</span></h1>
                    <p className="hero-subtitle">
                        Everything you need to know about our 6 flagship Expert Advisors by Syarief Azman:
                        strategies, parameters, installation, and FAQs.
                    </p>
                    <div className="hero-actions">
                        <a href="#overview" className="btn btn-primary" style={{ animation: "none" }}>📖 Start Reading</a>
                        <a href="#products" className="btn btn-secondary">🔽 Jump to Products</a>
                    </div>
                </div>
            </section>

            {/* OVERVIEW */}
            <section id="overview">
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Overview</span>
                        <h2>Choose the Right Tool</h2>
                        <p>
                            6 flagship EAs, each designed for a different strategy and market condition. More EAs,
                            indicators, utilities and libraries are in the{" "}
                            <Link href="/products">MQL5 Market catalogue</Link>.
                        </p>
                    </div>
                    <div className="animate-in">
                        <div className="glass-card">
                            <div className="params-table-wrapper">
                                <table className="params-table">
                                    <thead>
                                        <tr>
                                            <th></th>
                                            <th>Product</th>
                                            <th>Strategy</th>
                                            <th>Platform</th>
                                            <th>Best For</th>
                                            <th>Version</th>
                                            <th>Expiry</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {PRODUCTS.map((p, i) => (
                                            <tr key={i} style={{ cursor: "pointer" }} onClick={() => document.getElementById(`product-${i}`)?.scrollIntoView({ behavior: "smooth" })}>
                                                <td style={{ fontSize: "1.3rem" }}>{p.icon}</td>
                                                <td><strong>{p.name}</strong></td>
                                                <td>{p.strategy}</td>
                                                <td><code>{p.platforms}</code></td>
                                                <td>{p.bestFor}</td>
                                                <td><code>{p.version}</code></td>
                                                <td><code>{p.expiry}</code></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* DECISION TREE */}
                    <div className="animate-in" style={{ marginTop: 40 }}>
                        <div className="glass-card" style={{ padding: "32px" }}>
                            <h3 style={{ marginBottom: 20, textAlign: "center" }}>🎯 Which EA Should I Use?</h3>
                            <div style={{ display: "grid", gap: 12, fontSize: "0.95rem", color: "var(--text-secondary)" }}>
                                <div style={{ padding: "12px 16px", background: "rgba(59,130,246,0.05)", borderRadius: 8, borderLeft: "3px solid var(--accent-blue)" }}>
                                    📊 <strong>Ranging pairs?</strong> → <Link href="/ea-budak-ubat" style={{ color: "var(--accent-cyan)" }}>EA Budak Ubat</Link> (Grid Martingale)
                                </div>
                                <div style={{ padding: "12px 16px", background: "rgba(245,158,11,0.05)", borderRadius: 8, borderLeft: "3px solid var(--accent-amber)" }}>
                                    🤖 <strong>Gold (XAUUSD)?</strong> → <Link href="/goldmind-ai" style={{ color: "var(--accent-amber)" }}>GoldMind AI</Link> (AI-Powered)
                                </div>
                                <div style={{ padding: "12px 16px", background: "rgba(16,185,129,0.05)", borderRadius: 8, borderLeft: "3px solid var(--accent-green)" }}>
                                    ⚡ <strong>News / Breakouts?</strong> → <Link href="/bracketblitz" style={{ color: "var(--accent-green)" }}>BracketBlitz EA</Link> (OCO Brackets)
                                </div>
                                <div style={{ padding: "12px 16px", background: "rgba(239,68,68,0.05)", borderRadius: 8, borderLeft: "3px solid var(--accent-red)" }}>
                                    📐 <strong>US30 / NAS100?</strong> → <Link href="/mathedge-pro" style={{ color: "var(--accent-red)" }}>MathEdge Pro</Link> (Math-Based)
                                </div>
                                <div style={{ padding: "12px 16px", background: "rgba(34,197,94,0.05)", borderRadius: 8, borderLeft: "3px solid #22c55e" }}>
                                    🐊 <strong>Trending + Alligator?</strong> → <Link href="/aligator-gozaimasu" style={{ color: "#22c55e" }}>Aligator Gozaimasu</Link> (MTF Trend)
                                </div>
                                <div style={{ padding: "12px 16px", background: "rgba(245,158,11,0.05)", borderRadius: 8, borderLeft: "3px solid var(--accent-amber)" }}>
                                    🏯 <strong>Trending + Ichimoku?</strong> → <Link href="/encik-moku" style={{ color: "var(--accent-amber)" }}>Encik Moku</Link> (MTF Trend)
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PRODUCTS */}
            <section id="products">
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Documentation</span>
                        <h2>Complete Product Guide</h2>
                        <p>Detailed documentation for every Expert Advisor. Click any product to expand.</p>
                    </div>

                    {PRODUCTS.map((product, pi) => (
                        <div key={pi} id={`product-${pi}`} className="animate-in" style={{ marginBottom: 32 }}>
                            {/* Product Header */}
                            <div
                                className="glass-card"
                                style={{ cursor: "pointer", padding: "24px 32px" }}
                                onClick={() => setActiveProduct(activeProduct === pi ? null : pi)}
                            >
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                        <span style={{ fontSize: "2rem" }}>{product.icon}</span>
                                        <div>
                                            <h3 style={{ fontSize: "1.3rem", marginBottom: 4 }}>{product.name} <code style={{ fontSize: "0.75rem" }}>{product.version}</code></h3>
                                            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>{product.strategy} · {product.platforms} · {product.bestFor}</p>
                                        </div>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                        <Link href={`/${product.slug}`} style={{ color: "var(--accent-cyan)", fontSize: "0.85rem", textDecoration: "none" }} onClick={(e) => e.stopPropagation()}>
                                            Visit Page →
                                        </Link>
                                        <span style={{ fontSize: "1.5rem", color: "var(--text-muted)", transition: "transform 0.3s", transform: activeProduct === pi ? "rotate(180deg)" : "rotate(0)" }}>▼</span>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Content */}
                            {activeProduct === pi && (
                                <div style={{ background: "var(--bg-secondary)", padding: "32px", borderRadius: "0 0 16px 16px", borderTop: "none" }}>
                                    {/* Description */}
                                    <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: 32 }}>
                                        {product.description}
                                    </p>

                                    {/* How It Works */}
                                    <h4 style={{ marginBottom: 16, color: "var(--accent-cyan)" }}>⚙️ How It Works</h4>
                                    <div className="flow-container" style={{ marginBottom: 40 }}>
                                        {product.howItWorks.map((step, i) => (
                                            <div key={i} className="flow-step">
                                                <div className="flow-line">
                                                    <div className="flow-number">{i + 1}</div>
                                                </div>
                                                <div className="flow-content">
                                                    <h3>{step.title}</h3>
                                                    <p>{step.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Parameters */}
                                    <h4 style={{ marginBottom: 16, color: "var(--accent-cyan)" }}>🔧 Parameters</h4>
                                    <div className="glass-card" style={{ marginBottom: 40 }}>
                                        <div className="params-table-wrapper">
                                            <table className="params-table">
                                                <thead>
                                                    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
                                                </thead>
                                                <tbody>
                                                    {product.params.map((p, i) => (
                                                        <tr key={i}>
                                                            <td><code>{p.name}</code></td>
                                                            <td><code>{p.def}</code></td>
                                                            <td>{p.desc}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Tips */}
                                    <h4 style={{ marginBottom: 16, color: "var(--accent-cyan)" }}>💡 Tips & Notes</h4>
                                    <div style={{ display: "grid", gap: 8, marginBottom: 40 }}>
                                        {product.tips.map((tip, i) => (
                                            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 16px", background: "var(--bg-glass)", borderRadius: 8, border: "1px solid var(--border-glass)" }}>
                                                <span style={{ color: "var(--accent-green)", flexShrink: 0 }}>✓</span>
                                                <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>{tip}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* FAQ */}
                                    <h4 style={{ marginBottom: 16, color: "var(--accent-cyan)" }}>❓ FAQ</h4>
                                    <div className="faq-list">
                                        {product.faqs.map((faq, fi) => (
                                            <div key={fi} className={`faq-item ${openFaqs[`${pi}-${fi}`] ? "open" : ""}`}>
                                                <button className="faq-question" onClick={() => toggleFaq(pi, fi)}>
                                                    {faq.q}
                                                    <span className="faq-chevron">▼</span>
                                                </button>
                                                <div className="faq-answer"><p>{faq.a}</p></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* INSTALLATION */}
            <section id="installation" style={{ background: "var(--bg-secondary)" }}>
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Getting Started</span>
                        <h2>General Installation Guide</h2>
                        <p>How to install any EA on MetaTrader 4 or MetaTrader 5.</p>
                    </div>
                    <div className="animate-in">
                        <div className="install-tabs">
                            <button className={`install-tab ${activeInstall === "mt4" ? "active" : ""}`} onClick={() => setActiveInstall("mt4")}>MetaTrader 4</button>
                            <button className={`install-tab ${activeInstall === "mt5" ? "active" : ""}`} onClick={() => setActiveInstall("mt5")}>MetaTrader 5</button>
                        </div>
                        <div className="install-steps glass-card">
                            {(activeInstall === "mt4" ? INSTALL_MT4 : INSTALL_MT5).map((step, i) => (
                                <div key={i} className="install-step">
                                    <span className="step-num">{i + 1}</span>
                                    <p>{step}</p>
                                </div>
                            ))}
                            {activeInstall === "mt5" && (
                                <div className="install-note">
                                    <strong>⚠️ MT5 Note:</strong> Ensure your broker supports <strong>hedging accounts</strong> (not netting) for EAs that open multiple positions. For GoldMind AI, you must also <strong>Allow WebRequest</strong> for <code>http://127.0.0.1:8000</code> in Tools → Options → Expert Advisors.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* VPS */}
                    <div className="animate-in" style={{ marginTop: 48 }}>
                        <div className="glass-card" style={{ padding: 32 }}>
                            <h3 style={{ marginBottom: 16 }}>🖥️ Using a VPS (Recommended)</h3>
                            <p style={{ color: "var(--text-secondary)", marginBottom: 20, fontSize: "0.95rem" }}>
                                A VPS keeps your EA running 24/7 without relying on your PC. Essential for uninterrupted trading.
                            </p>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
                                {["24/7 Uptime", "No power outages", "Low latency", "Secure environment"].map((b, i) => (
                                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                                        <span style={{ color: "var(--accent-green)" }}>✓</span> {b}
                                    </div>
                                ))}
                            </div>
                            <a href="https://secure.gbnetwork.com/aff.php?aff=515" className="btn btn-accent" style={{ display: "inline-flex" }} target="_blank" rel="noopener noreferrer">
                                Order VPS from GB Network →
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* AUTHORIZATION & BROKERS */}
            <section id="brokers" style={{ background: "var(--bg-secondary)", padding: "70px 0" }}>
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Verification & Access</span>
                        <h2>Multi-EA Authorization & Partner Brokers</h2>
                        <p>Check if your live trading account is authorized across our Expert Advisors, or register through a partner broker below for instant permanent access.</p>
                    </div>

                    <AccountChecker initialEa="all" />
                </div>
            </section>

            {/* RISK MANAGEMENT */}
            <section id="risk" className="risk-section">
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">⚠️ Important</span>
                        <h2>Risk Management Guide</h2>
                        <p>Automated trading carries significant risk. Follow these guidelines.</p>
                    </div>
                    <div className="risk-grid animate-in">
                        {[
                            { icon: "🏦", title: "Account Sizing", desc: "Cent account recommended for small capital; Standard also supported" },
                            { icon: "💰", title: "Min $100 Capital", desc: "Minimum $100 for 0.01 starting lot (Cent recommended)" },
                            { icon: "⚡", title: "Max Leverage", desc: "Reduces margin usage per trade" },
                            { icon: "📉", title: "Right Pairs", desc: "Ranging for grid EAs, trending for trend EAs" },
                            { icon: "🎯", title: "Set MaxLot", desc: "Prevent runaway lot sizes" },
                            { icon: "🛡️", title: "Enable StopLoss", desc: "Additional protection layer" },
                            { icon: "🧪", title: "Demo First", desc: "Always test before going live" },
                            { icon: "👀", title: "Monitor Daily", desc: "Check your account even on VPS" },
                            { icon: "💸", title: "Withdraw Profits", desc: "Don't let the account grow unchecked" },
                        ].map((r, i) => (
                            <div key={i} className="risk-item">
                                <span className="risk-icon">{r.icon}</span>
                                <div>
                                    <strong>{r.title}</strong>
                                    <p>{r.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* LEGAL */}
            <section style={{ background: "var(--bg-secondary)" }}>
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Legal</span>
                        <h2>Disclaimers</h2>
                    </div>
                    <div className="animate-in" style={{ maxWidth: 800, margin: "0 auto" }}>
                        <div className="glass-card" style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.8 }}>
                            <p style={{ marginBottom: 16 }}><strong style={{ color: "var(--text-secondary)" }}>Risk Warning:</strong> Products traded on margin carry a high level of risk, and it is possible to lose all your capital. These products may not be suitable for everyone.</p>
                            <p style={{ marginBottom: 16 }}><strong style={{ color: "var(--text-secondary)" }}>Restricted Jurisdictions:</strong> EA Budak Ubat does not offer services to residents of the USA, Malaysia, EU, UK, North Korea, Myanmar, Iran, or other restricted countries.</p>
                            <p style={{ marginBottom: 16 }}><strong style={{ color: "var(--text-secondary)" }}>No Investment Advice:</strong> Nothing in these materials constitutes investment, financial, legal, or tax advice.</p>
                            <p style={{ marginBottom: 16 }}><strong style={{ color: "var(--text-secondary)" }}>Past Performance:</strong> Historical results are not indicative of future performance. Market conditions can change rapidly.</p>
                            <p><strong style={{ color: "var(--text-secondary)" }}>Automation Risks:</strong> Automated trading involves technology risks including connectivity, latency, slippage, and execution errors. You are responsible for monitoring your account.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTACT */}
            <section id="contact">
                <div className="container">
                    <div className="section-header animate-in">
                        <span className="label">Connect</span>
                        <h2>Contact & Support</h2>
                    </div>
                    <div className="contact-grid animate-in">
                        {[
                            { icon: "✉️", title: "Email Support", desc: "support@eabudakubat.com", url: "mailto:support@eabudakubat.com" },
                            { icon: "💬", title: "Telegram", desc: "@SyariefAzman", url: "https://t.me/SyariefAzman" },
                            { icon: "🐦", title: "Twitter/X", desc: "@SyariefAzman", url: "https://www.twitter.com/SyariefAzman" },
                            { icon: "📢", title: "Telegram Channel", desc: "t.me/EABudakUbat", url: "https://t.me/EABudakUbat" },
                            { icon: "🛒", title: "MQL5 Market", desc: "Official MT5 Product", url: "https://www.mql5.com/en/market/product/195399" },
                            { icon: "📊", title: "MQL5 Signal", desc: "Signal Channel", url: "https://www.mql5.com/en/channels/eabudakubat" },
                        ].map((c, i) => (
                            <a key={i} href={c.url} className="contact-card" target="_blank" rel="noopener noreferrer">
                                <span className="contact-icon">{c.icon}</span>
                                <div>
                                    <strong>{c.title}</strong>
                                    <p>{c.desc}</p>
                                </div>
                                <span className="arrow">→</span>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <SiteFooter />
        </>
    );
}
