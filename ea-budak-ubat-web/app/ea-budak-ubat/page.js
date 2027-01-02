"use client";

import { useState } from "react";
import Link from "next/link";
import AccountChecker from "@/app/components/AccountChecker";
import PriceTierUrgency from "@/app/components/PriceTierUrgency";
import MQL5TrustBadge from "@/app/components/MQL5TrustBadge";
import SiteNav from "@/app/components/SiteNav";
import SiteFooter from "@/app/components/SiteFooter";
import { TRIAL_FILE_DATE } from "@/lib/authorizedAccounts";

const DOWNLOAD_MT4 = "https://github.com/syarief02/EA_Budak_Ubat_MT5_Public/raw/main/EA%20-%20Budak%20Ubat%20v1.68%20-%20MT4%20-%2020270130.ex4";
const DOWNLOAD_MT5 = "https://github.com/syarief02/EA_Budak_Ubat_MT5_Public/raw/main/EA%20-%20Budak%20Ubat%20v1.68%20-%20MT5%20-%2020270130.ex5";
const PURCHASE_LINK = "https://tinyurl.com/eabubuy";
const MQL5_MARKET_LINK = "https://www.mql5.com/en/market/product/195399";
const SIGNAL_LINK = "https://www.mql5.com/en/channels/eabudakubat";

const FEATURES = [
  { icon: "📊", title: "Multi-Platform", desc: "Runs on both MetaTrader 4 and MetaTrader 5 with identical trading logic." },
  { icon: "🧠", title: "4 Analysis Methods", desc: "Classic Candle, SMA20, Alligator, and Ichimoku for entry signals." },
  { icon: "📈", title: "Grid Martingale", desc: "Automatic position layering with configurable multiplier and distance." },
  { icon: "📊", title: "AutoConfig", desc: "Dynamic parameter optimization based on Average Daily Range." },
  { icon: "🔄", title: "Hedging Support", desc: "Trade both directions simultaneously or restrict to single-direction." },
  { icon: "⏰", title: "Time Filter", desc: "Schedule EA active hours with configurable Start/Stop times." },
  { icon: "🛑", title: "Close All Button", desc: "One-click close for all open positions directly on the chart." },
  { icon: "🔐", title: "Authorization System", desc: "Account-locked licensing with unlimited demo mode support." },
];

const PARAM_TABS = {
  core: [
    { name: "EA_Name", def: "[https://t.me/SyariefAzman]", desc: "Display name shown in trade comments" },
    { name: "Execution_Mode", def: "on Every New Bar", desc: "Every Tick = instant; Every New Bar = candle close" },
    { name: "Pos_Mode", def: "Buy & Sell", desc: "Buy & Sell, Buy Only, or Sell Only" },
    { name: "Hedging", def: "false", desc: "Allows simultaneous buy/sell baskets" },
    { name: "Method", def: "Ichimoku", desc: "Analysis method: Classic Candle, SMA20, Alligator, Ichimoku" },
  ],
  lot: [
    { name: "Lots", def: "0.01", desc: "Initial lot size for the first position" },
    { name: "GridTrading", def: "true", desc: "Enable/disable grid (martingale) layering" },
    { name: "MartingaleMultiplier", def: "1.3", desc: "Lot multiplier per grid layer (1.0 = flat)" },
    { name: "MaxLot", def: "500", desc: "Maximum lot size cap for martingale" },
    { name: "MaxTrade", def: "99999", desc: "Maximum grid layers per direction" },
  ],
  distance: [
    { name: "TakeProfit_Inp", def: "25.0", desc: "Take profit in pips from weighted average" },
    { name: "StopLoss_Inp", def: "0", desc: "Stop loss in pips from first entry (0 = disabled)" },
    { name: "minDistance_Inp", def: "4", desc: "Minimum pip distance between grid orders" },
    { name: "distanceIncrement_Inp", def: "2.0", desc: "Extra pips added per successive layer" },
    { name: "maxDistance_Inp", def: "100.0", desc: "Maximum distance cap between grid orders" },
  ],
  time: [
    { name: "StartTime", def: "00:00", desc: "EA active start time (HH:MM, server time)" },
    { name: "StopTime", def: "23:59", desc: "EA active stop time (HH:MM, server time)" },
    { name: "AutoConfig", def: "false", desc: "Rescale TakeProfit and grid distances from the symbol's daily range (ADR)" },
    { name: "MagicNumber", def: "123456", desc: "Unique magic number for trade identification" },
  ],
  filter: [
    { name: "UseRSIFilter", def: "true", desc: "Toggle RSI filter ON/OFF. Set false for Gold (XAUUSD) to avoid blocking buys during macro uptrends" },
    { name: "RSI_TF", def: "PERIOD_H1", desc: "Timeframe for RSI calculation (M1, M5, M15, M30, H1, etc.)" },
    { name: "RSI_Period", def: "14", desc: "Averaging period for RSI momentum calculation" },
    { name: "RSI_BuyCeiling", def: "70.0", desc: "Maximum RSI value allowed to open new Buy positions" },
    { name: "RSI_SellFloor", def: "30.0", desc: "Minimum RSI value allowed to open new Sell positions" },
  ],
  risk: [
    { name: "MaxSpread_Pips", def: "0.0", desc: "Spread filter in pips. EA pauses entries if spread exceeds this (0 = disabled)" },
    { name: "MaxDrawdownPct", def: "0.0", desc: "Drawdown guard %. While account drawdown is at or above this %, the EA opens no new entries or grid layers; open positions are not closed (0 = disabled)" },
    { name: "EnableBreakEven", def: "false", desc: "Automatically lock profits by moving SL once basket exceeds trigger pips" },
    { name: "BreakEven_Trigger", def: "15.0", desc: "Floating profit in pips required to activate Break-Even" },
    { name: "BreakEven_Lock", def: "1.0", desc: "Pips of profit locked above/below the average entry price once break-even triggers (price gaps and slippage can still fill worse)" },
    { name: "MinMarginLevelToTrade", def: "0.0", desc: "Skips a new entry or grid layer when the margin level after opening it would fall below this %. Fewer layers also means the basket needs a bigger reversal to reach its take profit (0 = off, 200% in Market Edition)" },
    { name: "EmergencyMarginLevel", def: "0.0", desc: "Closes all positions on the chart's symbol when the account margin level falls to this %, before the broker's stop-out (0 = off, 60% in Market Edition)" },
  ],
};

const FAQS = [
  { q: "I am new to trading. Where should I start?", a: "Start without real money. The free Forex Quest lessons at eabudakubat.com/learn cover the basics (currency pairs, spreads, indicators, risk management and how grid systems work). Then open a free demo account on MT4 or MT5, install the demo version of EA Budak Ubat from this page and follow the setup steps in the guide at eabudakubat.com/guide. Run it on the demo for a few weeks so you see how the grid behaves in both quiet and trending markets before you consider a live account, and start small (a Cent account, 0.01 lots, one pair). If you get stuck, message @SyariefAzman on Telegram." },
  { q: "Can I use this on multiple charts?", a: "Yes, but use a different MagicNumber for each chart to avoid conflicts between EA instances." },
  { q: "Does the MT5 version trade the same as MT4?", a: "Yes. Since v1.67 the MT4 and MT5 builds have the same inputs, entry rules, grid maths and protections (RSI filter, spread and drawdown guards, basket break-even, margin safeguards). Only the platform's trading functions differ." },
  { q: "What pairs work best? Is it only for EURUSD?", a: "It runs on any symbol your broker offers, and the license belongs to the account number, not to a pair, so a licensed account can run it on as many pairs as you like: one chart per pair, each with its own MagicNumber. The default inputs are tuned for EURUSD. Ranging pairs with a low spread suit the grid best: the Balanced preset in the Set Generator (eabudakubat.com/tools) covers EURUSD, GBPUSD and AUDUSD, and the Conservative preset EURUSD and EURGBP. On other pairs, set AutoConfig = true so the take profit and grid distances scale to that pair's daily range (keep EURUSD in Market Watch, because AutoConfig measures against it). Gold needs the Gold preset and a Cent account (see the Gold question below). Avoid fast-trending or exotic pairs such as GBPJPY. Testing many pairs on demo is fine; on a live account start with one or two, because every pair needs its own capital (about $100 per pair on a Cent account at 0.01 lots)." },
  { q: "Should I run two pairs on one account, or use separate accounts?", a: "Both work. On one account, open one chart per pair and attach the EA to each: every chart manages only its own pair's trades. The balance and margin are shared, though, so a deep drawdown on one pair leaves less room for the other, and MaxDrawdownPct counts the open trades of the whole account. Plan about $100 per pair on a Cent account at 0.01 lots, so about $200 for two pairs. With separate accounts, a bad run on one pair cannot touch the money in the other account, but each live account needs its own license (free through a partner broker, eabudakubat.com/brokers). If each account holds only about $100, keep it to one pair per account. Pairs that often move together, such as EURUSD and GBPUSD, add to the same risk in either setup." },
  { q: "Can I use this on XAUUSD (Gold)?", a: "Yes, with care. There is no separate gold version: it is the same EA with the Gold settings file loaded. Gold moves faster and trends further than EURUSD, so the grid gets deep quickly and the risk is much higher. Use the Gold preset in the Set Generator (eabudakubat.com/tools#gold): TP and grid distances scaled for gold, RSI filter off, MaxTrade 6, drawdown and margin guards on. In the EA's inputs one pip on gold is 0.01 in price, so a StopLoss of 50 that suits EURUSD is only $0.50 on gold; scale TP, StopLoss and grid distances to match. Use a Cent account with 0.01 lots, keep gold on its own account, and test on demo first." },
  { q: "Does it work with Deriv, or on synthetic indices like Volatility 75?", a: "The MT5 version runs on Deriv's MetaTrader 5 like on any MT5 broker, and it is free on a Deriv demo account. Deriv is not one of our partner brokers, so for a Deriv live account use the MQL5 Market version (mql5.com/en/market/product/195399, any broker), or open a live account through a partner broker on eabudakubat.com/brokers for the free license. Among our partner brokers, Headway lists synthetic indices on MT5 (eabudakubat.com/headway), so an account opened there through our link can use the free license. Deriv's forex pairs work with the normal settings. On synthetic indices the EA counts pips in the symbol's smallest price step, so the default take profit and grid distances become far too small and must be scaled up a lot. To convert a distance, divide the price move you want by the pip size: on a symbol with 2 decimals one pip is 0.01, so a take profit of 50 points is TakeProfit_Inp 5000. StopLoss_Inp and the grid distances work the same way. Settings suggested by ChatGPT or copied from another EA may use a different pip size, so check that first, and keep AutoConfig off when you enter your own values, because it overwrites the take profit and grid distances. The EA is not tuned for synthetic indices, so test them on demo for at least 1–2 weeks first." },
  { q: "Can I run it on stock indices such as US30, NAS100, GER40 or US500?", a: "It will run, but we do not recommend it. EA Budak Ubat is a grid tuned for EURUSD, and on an index the EA counts pips in the symbol's smallest price step, so the default take profit and grid distances are far too small. Indices can also move a long way in one direction or gap at the open, which makes a grid deep very quickly. For US30 and NAS100 we have a separate EA, MathEdge Pro (eabudakubat.com/mathedge-pro), with a fixed sequence of three orders instead of a grid; it sets no stop loss by default, so test it on a demo account first. With a small balance, start with one pair: $100 on a Cent account covers about one EURUSD chart at 0.01 lots, not several symbols at once." },
  { q: "What is the minimum capital needed?", a: "About $100 per pair on a Cent account with 0.01 starting lots. A Standard account carries 100 times the risk at the same lot, so the like-for-like figure is about $10,000 per pair; with less on Standard, set a StopLoss, MaxTrade and EmergencyMarginLevel and run one pair. Higher leverage lowers the margin per position, not the loss in a deep grid." },
  { q: "What balance should I use on the demo account?", a: "Match the account you plan to fund, or the demo tells you very little. To copy $100 on a Cent account, open a demo with a $10,000 balance and keep 0.01 lots: $100 on Cent shows as 10,000 cents, so the drawdown percentage works out the same. A $100 demo in normal USD at 0.01 lots carries 100 times the risk of $100 on Cent, so it will look far worse than your real plan. If your broker only offers up to $5,000, that is fine too: at 0.01 lots it acts like $50 on Cent, so $100 on Cent would show about half that drawdown percentage. Use the same pair, timeframe and settings as well. To watch the trades from your phone, log in to the same account number the EA is running on." },
  { q: "Can it grow a small account quickly, like a scalper?", a: "No EA can safely turn a small account into a large one in a day or a week. That needs very large lots, and the same lots can wipe out the account just as fast, so be careful with anyone who promises it. EA Budak Ubat aims for small, frequent basket profits; the result depends on the pair, the lot size against your capital and the market, and a strong trend can bring a deep drawdown. For a small balance, use a Cent account (about $100 per pair at 0.01 lots). The High-Frequency Cent Scalper preset in the Set Generator at eabudakubat.com/tools trades more often but carries more risk and is meant for Cent accounts only. Test it on a demo account first." },
  { q: "The EA is attached but has not opened a trade yet. Is something wrong?", a: "Usually not. The EA looks for a first entry once per new bar (Execution_Mode = Every New Bar), and the default Ichimoku method only enters when the last closed candle is above (buy) or below (sell) the Tenkan, the Kijun and both cloud lines, so in a sideways market it can wait for hours. The H1 RSI filter also blocks buys above 70 and sells below 30. New entries are skipped as well when the spread is above MaxSpread_Pips, when the account drawdown is above MaxDrawdownPct (it counts open trades on every chart), or outside StartTime to StopTime (broker server time). Check that the chart panel says 'Account Authorized', Algo Trading is on, and the Experts tab shows no errors. Switching to M1 to force entries is not recommended: it starts baskets on noise and can add a grid layer every minute." },
  { q: "Does the EA trade all day, and can I set the hours?", a: "Yes. By default (StartTime 00:00, StopTime 23:59) it runs 24 hours a day, Monday to Friday, while the market is open. It does not open trades every hour: it waits for its entry signal, so quiet hours are normal. MT4 or MT5 must stay open the whole time, on a PC that does not sleep or on a forex VPS. To limit the hours, change StartTime and StopTime in the inputs (broker server time, not your local time). Outside those hours the EA opens no first entry and adds no grid layer, while open trades stay open with the take profit already saved on them, and the break-even and emergency margin checks (if you switched them on) keep running." },
  { q: "Which timeframe should I use, and do I need to change the settings when I switch it?", a: "Just change the timeframe on the chart; no input has to change. The EA reads its entry signal from the chart timeframe and checks once per new bar, so M5 (our default) enters more often, and H1 or H4 trades less and calmer. Take Profit and the grid distances are in pips, and AutoConfig works from daily data, so they stay the same on every timeframe. RSI_TF is a separate setting (H1 by default) and can stay as it is. Open trades are still managed after the switch, but new grid layers then follow the bars of the new timeframe, so it is best to switch when no trades are open. Afterwards, check that Algo Trading is still on and your inputs are unchanged. M1 is not recommended." },
  { q: "I run it on two accounts. Why do they not take the same trades?", a: "That is normal. The EA runs separately on each account and the copies do not sync with each other. Each one looks for its first entry at the open of a new bar, using that account's own prices, so if one basket closes a little later than the other, the next basket starts at a different price and the two grids drift apart. To keep them close, use the same broker, account type, symbol and timeframe, load the same .set file on both, keep the lot size in proportion to the balance, and start both when neither has open trades. On an account with less free margin, MinMarginLevelToTrade can skip layers and EmergencyMarginLevel can close the basket while the other account carries on (both are on by default in the MQL5 Market version). If the accounts must match exactly, run the EA on one of them and use a trade copier for the other." },
  { q: "Why do some of my orders have no Take Profit or Stop Loss?", a: "No Stop Loss is the default: StopLoss_Inp = 0, because the grid closes the whole basket at one shared Take Profit instead. If you want one, set StopLoss_Inp in pips, measured from the first entry of the basket (on gold 1 EA pip = 0.01 in price, so 1000 = $10). For Take Profit, each new grid layer opens without a TP, and the EA then moves every order in the basket to the new shared TP (weighted average entry + TakeProfit). A layer can stay without a TP until the next bar if the price is already too close to the new TP level for the broker's stop level, or if a market-execution server rejected the TP (the Experts tab then shows 'Could not attach SL/TP'). The EA updates nothing outside StartTime to StopTime, while Algo Trading is off or while MT4/MT5 is closed, which is why a VPS is recommended. If a TP is still missing after a bar or two, send a screenshot of the Trade and Experts tabs." },
  { q: "Why does it keep buying while the price is falling?", a: "That is the grid working as designed. The first trade follows the entry signal (with the RSI H1 filter). If the price then moves against it, the EA opens another trade in the same direction each time the price moves one more grid step away (the steps widen as layers are added: minDistance_Inp, distanceIncrement_Inp, maxDistance_Inp), with a bigger lot each time (MartingaleMultiplier). This pulls the average entry price closer to the market, and the whole basket shares one Take Profit at that average plus TakeProfit_Inp, so a smaller bounce can close every trade together in profit. Sells work the same way when the price keeps rising. The risk is a long one-way move: the basket keeps growing, and so does the floating loss. Limit it with MaxTrade (maximum layers; unlimited by default), StopLoss_Inp (closes the basket at a set distance from the first entry), EmergencyMarginLevel and MinMarginLevelToTrade, keep the starting lot small, and watch it on a demo account first. MaxDrawdownPct only pauses new layers; it does not close trades." },
  { q: "Why does it only open sells (or only buys)?", a: "That is normal. There is no fixed side: each new basket follows the entry signal on that chart (Ichimoku by default, plus the RSI H1 filter, which blocks buys above 70 and sells below 30). With Hedging = false (the default) the EA runs one basket per pair, so while a sell basket is open it will not start a buy on that pair until the basket closes at its Take Profit, and the other way round. If it never opens one side at all, check that Pos_Mode in the Inputs is Buy & Sell, not Buy Only or Sell Only." },
  { q: "The spread is huge when the market opens in the morning. Will the EA trade then?", a: "That is the daily rollover, and it happens at every broker, whichever link you joined through. For about an hour from the broker's midnight (around 05:00 Malaysia time, 06:00 from November to March) liquidity is thin and spreads widen a lot, most of all at Monday's open. By default the EA does not check the spread (MaxSpread_Pips = 0). Set MaxSpread_Pips a little above your pair's normal spread (for example 3 on EURUSD; the presets in the Set Generator at eabudakubat.com/tools fill it in) and the EA opens no first entry and adds no grid layer while the spread is above that limit. To skip that hour completely, set StartTime and StopTime in broker server time, for example StartTime = 01:00. Trades already open stay open, and the wider spread shows as a bigger floating loss for a while, so keep StopLoss_Inp (if you use one) well away from the price, because a spike can hit a close stop by the spread alone." },
  { q: "Does the EA have a news filter? What happens during high-impact news?", a: "There is no news filter, so the EA keeps trading through releases such as NFP, CPI and central-bank decisions unless you pause it. Around those releases spreads widen, prices can jump, and the market can run a long way in one direction, which is when a grid gets deep. Three ways to handle it: 1) Set MaxSpread_Pips a little above your pair's normal spread (for example 3 on EURUSD; the presets in the Set Generator at eabudakubat.com/tools fill it in), so the EA opens no first entry and adds no grid layer while the spread is blown out. 2) Check the week's high-impact events in an economic calendar (MT5 has one in the Toolbox). If no basket is open, switch Algo Trading (MT5) or AutoTrading (MT4) off about 30 minutes before the release and back on afterwards. 3) If a basket is already open, switching it off stops new layers, but the EA also stops moving the basket's take profit (the take profit already on each order stays at the broker), so switch it back on soon after, or leave it running with your limits in place: MaxTrade, EmergencyMarginLevel and, if you use one, StopLoss_Inp. A small start (a Cent account, 0.01 lots, one pair) keeps a news spike from taking the whole account." },
  { q: "How can I reduce drawdown, and when should I switch the EA off?", a: "Drawdown grows when the market runs one way and the grid keeps adding bigger layers. To keep it smaller: start with a small lot for your balance (a Cent account for small capital or for gold), use a lower MartingaleMultiplier (for example 1.1 to 1.2, so lots grow slower), wider grid steps and a MaxTrade limit. MaxTrade and MaxDrawdownPct only stop new trades: the open basket still waits for its Take Profit. Only StopLoss_Inp (pips from the first entry) and EmergencyMarginLevel actually close a losing basket. Good times to pause are before high-impact USD news (NFP, CPI, FOMC) and when the market breaks out hard in one direction. The cleanest moment to switch off is right after a basket closes in profit: turning Algo Trading off mid-basket stops new layers but closes nothing. StartTime and StopTime (server time) limit when the EA opens trades and layers, and an open basket keeps its Take Profit outside those hours. Test your settings in the Strategy Tester over a strong trend period before going live. This is product guidance, not financial advice." },
  { q: "My demo account lost everything. What went wrong?", a: "A grid EA can lose a whole account, so find the cause on demo before you fund a live one. The usual causes: 1) Gold or another non-FX symbol on the default settings. The defaults are made for EURUSD. On gold one EA pip is 0.01, so the default 4-pip grid step is only 4 cents and new layers stack almost nonstop. Use the Gold preset in the Set Generator (eabudakubat.com/tools#gold) on its own demo. 2) A start lot that is too big for the balance, or several pairs on one small account. Each layer is 1.3 times bigger, so a 0.01 start reaches about 0.5 lot by layer 16. 3) No limits. All protections are off by default and MaxTrade is unlimited, so nothing stops the grid in a long one-way move, such as after big news. MaxTrade and MaxDrawdownPct only stop new layers. StopLoss_Inp and EmergencyMarginLevel are the inputs that close a losing basket. To see what happened, open the History tab: each order comment ends in -N, the grid layer, so the highest N shows how deep the grid went. Send us screenshots of the History and Inputs tabs with the pair and timeframe and we will look at them. Then test again on a demo with the balance you really plan to fund." },
  { q: "Is there a live track record? Can I get an investor login?", a: "The public live record is our MQL5 signal FBS162Multi1 (mql5.com/en/signals/2266921): a real FBS account running EA Budak Ubat since October 2024, with its trade history verified by MQL5. It is an MT4 Standard account (not Cent) that trades very small lots for its balance, which keeps its drawdown low; your results will follow your own lot size, capital and settings. We do not share account logins or investor passwords. Past results do not guarantee future results, so run the EA on a demo account or in the Strategy Tester to see how it trades with your own settings." },
  { q: "I have tried many EAs and none of them worked. Why would this one be different?", a: "No EA wins in every market, and we do not promise profits. EA Budak Ubat is a grid EA with a basket Take Profit: it makes small, frequent profits while the market ranges, and it can lose heavily in a long one-way trend, especially with large lots and no StopLoss. What we offer instead of promises is a way to check it yourself: the demo version is free with no time limit, the live record is public on MQL5 Signals (mql5.com/en/signals/2266921), the Set Generator at eabudakubat.com/tools has presets with drawdown and margin guards, and we will look at your settings if you send the pair, timeframe and inputs. Run it on demo for a few weeks on your own pair and decide from your own results." },
  { q: "How do I know I am talking to the official EA Budak Ubat team?", a: "Our only contacts are Telegram @SyariefAzman, the channel t.me/EABudakUbat, support@eabudakubat.com and the Facebook Page BuBat's Trading, all linked from eabudakubat.com. We do not offer account management or profit sharing, and we never ask for your trading or investor password, or for money sent to us. The free license only needs your broker, platform and account number, and the paid version is sold only through MQL5 Market. If someone you do not know messages you first on Telegram or WhatsApp offering to trade for you, grow your deposit or sell EA Budak Ubat, treat it as a scam and report it. The same goes for group posts showing huge profits from a small deposit, and for giveaways or bonuses that ask you to pay a fee before you can withdraw. Comments under our Facebook posts and ads that invite you to a Telegram or WhatsApp signals or \"VIP\" group are not from us, even when they appear as replies to our posts. We hide them when we find them, so please do not contact those accounts." },
  { q: "Is there an EA without a grid, one trade at a time?", a: "EA Budak Ubat is a grid system by design. For single-entry trading, use its sister EAs Aligator Gozaimasu (eabudakubat.com/aligator-gozaimasu) and Encik Moku (eabudakubat.com/encik-moku): trend-following, MT4 and MT5, one position per direction, no grid. They raise the lot after a losing trade by default (LotMultiplierOnLoss = 2.25); set it to 1.0 for a fixed lot and set MaxLots. The same license applies (demo free, permanent license through a partner broker). Several of our MQL5 Market products also hold one position at a time with no grid or martingale: see eabudakubat.com/products." },
  { q: "It says free, so why do I see a price?", a: "There are three ways to use EA Budak Ubat, and only one of them is paid. 1) On a demo account it is free, with no time limit. 2) On a live account opened through one of our partner brokers (eabudakubat.com/brokers) you get a free, permanent license. The offer needs at least $100 USD deposited in your own trading account; that money stays yours, and the broker pays us a partner commission, so you pay us nothing. 3) The MQL5 Market version is paid ($149 USD for MT5, or rent from $30 USD a month) and is for traders who want to keep their current broker: it works with any broker and account. The price you see is for option 3. We never ask you to send money to us directly." },
  { q: "Can I use it on a prop-firm (funded) account?", a: "Yes, with the MQL5 Market version. A funded or challenge account is not opened through one of our partner brokers, so the free license does not cover it. The MQL5 Market version works with any broker or prop-firm account ($149 USD for MT5, or rent from $30 USD a month; an MT4 version is also on MQL5 Market). Before you start, check two things. 1) Your prop firm's rules: many firms restrict or ban grid and martingale strategies or third-party EAs, so confirm with them first. 2) The daily and maximum loss limits: a grid adds positions when the price moves against it, so with the default settings one strong trend can break a daily limit. Use small lots, a limited MaxTrade, a StopLoss_Inp set so that a full basket loss stays below the daily limit, one pair, and the Conservative preset in the Set Generator (eabudakubat.com/tools), and check the sizes with the risk calculator on the same page. MaxDrawdownPct only stops new entries; it does not close open trades. Test the same settings on a demo account or the prop firm's free trial first." },
  { q: "Can I use copy trading, for example on a Cent account?", a: "You do not need copy trading to use EA Budak Ubat: install the EA directly on each MT4 or MT5 account you want to trade. Each live account needs its own license, so send every account number with its platform (MT4 or MT5); for the free license, each account must be opened under our partner link (eabudakubat.com/brokers). Copy-trading services are run by the broker, and the broker decides which account types can join. Some brokers leave Cent accounts out, because Cent balances are counted in cents (USC) and the lot sizes do not match Standard accounts, so ask your broker's support whether your account type is supported. Copied trades can also open later or at different prices than the original, which matters for a grid basket, so test on a demo account first." },
  { q: "How do I install the MQL5 Market version (buy or rent)?", a: "1) Create a free account at mql5.com, open the product page (MT5: mql5.com/en/market/product/195399, MT4: mql5.com/en/market/product/105318) and click Buy or Rent. MQL5 takes the payment upfront, and a rental runs from the day you pay. 2) In MT4 or MT5, go to Tools > Options > Community and log in with the same MQL5 account. 3) Press Ctrl+T (the Toolbox in MT5, the Terminal window in MT4), open the Market tab > Purchased and click Install. Each new computer or VPS uses one of the 20 activations, so install it where it will run, ideally on a VPS. 4) Open the chart (EURUSD M15 for the Conservative preset), find the EA under Expert Advisors > Market in the Navigator and drag it onto the chart. 5) Tick Allow Algo Trading in the Common tab, then click Load in the Inputs tab and choose a .set file from the Set Generator (eabudakubat.com/tools); the Market version uses the same input names. Check that the Algo Trading button is green and that the Experts tab shows no errors. Bought it but never received a file? MQL5 doesn't send one by email: it appears under Market > Purchased once you log in with the same MQL5 account. We only sell EA Budak Ubat on MQL5 and the download version here is free, so anyone else who charged you for it is not us. Before you buy or rent, you can try the free version on a demo account with no time limit." },
  { q: "How do I get authorized?", a: "Register through one of the broker partner links on this page, then send the broker, the platform (MT4 or MT5) and your trading account number to @SyariefAzman on Telegram, or use the license request form at eabudakubat.com/brokers." },
  { q: "Can I get free licenses for several accounts, on MT4 and MT5?", a: "Yes. The license is per account number, so every live account you open through a partner broker link (eabudakubat.com/brokers) gets its own free, permanent license, at one broker or at several. Each account is either MT4 or MT5, so send every number with its platform. Accounts opened earlier without our link do not qualify: open a new one through the link, or use the MQL5 Market version (MT5 #195399), which runs on any broker and covers several accounts. It is a grid EA, so size every account for its own risk and only trade money you can afford to lose." },
  { q: "I already have an account with one of your partner brokers. Does it qualify?", a: "Only if it is registered under our partner code, which happens when you sign up through our link. If you opened it another way, ask the broker's support (live chat, or the support email in your client area) to move it under our code. Each broker's code is on its card at eabudakubat.com/brokers, and the license request form there writes the transfer message for you. The broker decides whether the move is possible. If it is not, open an account through the link at another partner broker, then send the account number with MT4 or MT5. Until then the EA runs free on a demo account." },
  { q: "Does it work on a no-deposit bonus account, like Headway's $150 bonus?", a: `The EA runs on it in trial mode: the download version works on any live account until the trial date in the file name (currently ${TRIAL_FILE_DATE}), so you can try it there without a license. The bonus account itself does not get the free permanent license, which needs a deposit of at least $100 USD on an account opened through one of our partner links. After you deposit, send the account number with MT4 or MT5. The bonus rules (which markets, how many days, whether automated trading is allowed, how profit can be withdrawn) are the broker's terms. On a $150 balance, run one pair at 0.01 lot, because a grid can go deep. If the EA does not start, check that you have the latest file, that Algo Trading (MT5) or AutoTrading (MT4) is on, and what the Experts tab at the bottom of the terminal says.` },
  { q: "Which account should I open: MT4 or MT5, Cent or Standard, and what leverage?", a: "MT4 and MT5 run the same logic, so pick either one; the license is per account number and platform, so just tell us which when you send the number. With a small balance choose a Cent account (about $100 per pair at 0.01 lots). A Standard account needs about $10,000 per pair for the same risk, or a StopLoss, MaxTrade and EmergencyMarginLevel on one pair. Take the highest leverage the broker offers: it lowers the margin per position, not the loss in a deep grid. Most partner brokers on eabudakubat.com/brokers offer Cent accounts (Tickmill has none, and FBS no longer opens new ones); check that the broker offers Cent on the platform you pick." },
  { q: "Does my demo account need to be opened through your link?", a: "No. The EA runs free on a demo account from any broker, with no registration under our link and no expiry. The partner link only matters for the free permanent license on a live account." },
  { q: "Can I run it on my phone?", a: "Not inside the phone app: the MT4 and MT5 apps for Android and iPhone cannot run Expert Advisors. Run the EA in MT4 or MT5 on a Windows PC or laptop, or on a forex VPS so it keeps trading 24/7 with your computer off (see Using a VPS above). Then log in to the same trading account in the MT4/MT5 phone app to watch the trades, balance and equity from your phone. The phone app shows the trades the EA opens, but the EA only keeps working while the PC or VPS terminal stays on." },
  { q: "My VPS has scheduled maintenance. Do I need to close MT5 or my trades?", a: "Close MT4 or MT5 before the maintenance starts, and take a screenshot of the EA's Inputs tab as a backup. You do not need to close your trades: they stay at your broker, not on the VPS, together with the take profit (and stop loss, if you set one) already saved on them. While the VPS is down, the EA cannot add grid layers, move the basket take profit, or run its safety checks, so watch the account from the MT4/MT5 phone app if the market is open. Afterwards, log in to the remote desktop (with the new IP address if your provider changed it), open MT4 or MT5, and check three things: the account is connected, the EA is on the chart with the same settings, and Algo Trading (AutoTrading in MT4) is on. The EA then picks up its open trades by magic number and carries on." },
  { q: "What happens if my laptop sleeps or shuts down?", a: "The EA stops until MT4 or MT5 is running and connected again. Trades already open stay open at your broker, together with the take profit (and stop loss, if you set one) already saved on them. While the EA is off, it cannot add grid layers, move the basket take profit, or run its safety checks such as the emergency margin close. When the terminal is back on, the EA picks up its open trades by magic number and carries on. Keep the laptop plugged in and set Sleep to Never (Windows Settings → System → Power), or use a forex VPS." },
  { q: "My broker is not on your partner list. Can I still use it?", a: "Yes. EA Budak Ubat runs on any MT4 or MT5 broker. On a demo account it is free with no expiry. On a live account at a broker that is not a partner, the download version runs in trial mode until the date in the file name. For permanent use on that account, use the MQL5 Market version (mql5.com/en/market/product/195399 for MT5, any broker, $149 USD or rent from $30 USD a month). The free permanent license only covers live accounts opened through one of our partner brokers (eabudakubat.com/brokers)." },
  { q: "How do I update to a new version?", a: "Save your settings first (Inputs → Save). Download the latest file from this page, delete the old .ex4/.ex5 from MQL4/Experts or MQL5/Experts, copy the new file in, restart MT4/MT5, attach it again and load your settings. After a big version jump, check the Inputs: MT4 v1.62 → v1.68 renamed several inputs (*_Inp). A licensed live account stays permanent, so updating is optional." },
  { q: "Can my license move to a new account?", a: "No. A license belongs to one account number and cannot be moved, because a file sent for that account cannot be recalled. The old account keeps its license for good: if you fund it again, a file built after it was authorized still runs there. For a new account, open it through one of our partner brokers (eabudakubat.com/brokers) and send the account number with MT4 or MT5 for a free license, or use the MQL5 Market version (MT5 #195399), which runs on any broker and covers several accounts with its activations." },
  { q: "Why is there a date in the file name?", a: `The date (currently ${TRIAL_FILE_DATE}) is only the trial cutoff for live accounts that are not whitelisted yet. Demo accounts and whitelisted accounts never expire. New builds with a later trial date are published from time to time, not on a fixed schedule, so the trial can lapse for a while between builds. For uninterrupted use on a live account, get the free permanent license through a partner broker, or use the MQL5 Market version.` },
];

const INSTALL_MT4 = [
  <>Download <code>EA - Budak Ubat v1.68 - MT4 - 20270130.ex4</code></>,
  <>Open MT4 → <code>File</code> → <code>Open Data Folder</code></>,
  <>Navigate to <code>MQL4/Experts/</code></>,
  "Copy the .ex4 file into this folder",
  "Restart MT4 (or right-click Navigator panel → Refresh)",
  "Drag the EA onto a chart (recommended: M5 timeframe, ranging pair)",
  <>In the EA properties, go to <code>Common</code> tab → check <strong>Allow live trading</strong></>,
  <>Configure parameters in the <code>Inputs</code> tab</>,
  "Click OK — the EA will display its status on the chart",
  <>Make sure the <strong>AutoTrading</strong> button in the top toolbar is green. Messages and errors appear in the <code>Experts</code> tab (Ctrl+T)</>,
];

const INSTALL_MT5 = [
  <>Download <code>EA - Budak Ubat v1.68 - MT5 - 20270130.ex5</code></>,
  <>Open MT5 → <code>File</code> → <code>Open Data Folder</code></>,
  <>Navigate to <code>MQL5/Experts/</code></>,
  "Copy the .ex5 file into this folder",
  "Restart MT5 (or right-click Navigator panel → Refresh)",
  "Drag the EA onto a chart (recommended: M5 timeframe, ranging pair)",
  <>In the EA properties, go to <code>Common</code> tab → check <strong>Allow Algo Trading</strong></>,
  <>Configure parameters in the <code>Inputs</code> tab</>,
  "Click OK — the EA will display its status on the chart",
  <>Make sure the <strong>Algo Trading</strong> button in the top toolbar is green. Messages and errors appear in the <code>Experts</code> tab of the Toolbox (Ctrl+T). An MT4 account cannot log in to MT5, so use an MT5 demo or live account</>,
];

export default function EABudakUbatPage() {
  const [activeParamTab, setActiveParamTab] = useState("core");
  const [activeInstall, setActiveInstall] = useState("mt4");
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <>
      {/* NAVBAR */}
      <SiteNav
        active="/ea-budak-ubat"
        sections={[{ href: "#features", label: "Features" }, { href: "#parameters", label: "Parameters" }, { href: "#preset-generator", label: "Tools" }, { href: "#installation", label: "Install" }, { href: "#authorization", label: "License" }, { href: "#faq", label: "FAQ" }]}
      />

      {/* HERO */}
      <section className="hero" id="hero">
        <div className="hero-bg-grid"></div>
        <div className="hero-glow hero-glow-1"></div>
        <div className="hero-glow hero-glow-2"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            v1.68 — MT4 & MT5
          </div>
          <h1>
            <span className="gradient-text">EA Budak Ubat</span>
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: "16px" }}>
            A powerful grid-based martingale Expert Advisor for MetaTrader 4 & MetaTrader 5.
            Designed for ranging pairs on the M5 timeframe with 4 analysis methods and volatility-based AutoConfig.
          </p>
          <p style={{ margin: "0 auto 32px", fontSize: "0.95rem" }}>
            <a href="#download" style={{ textDecoration: "underline" }}>⬇️ Free demo download (MT4 / MT5)</a>
          </p>
          {/* DUAL-TRACK ACQUISITION MATRIX */}
          <div className="dual-track-container animate-in">
            {/* Track 1: Official MQL5 Market Edition */}
            <div className="track-card featured">
              <div>
                <span className="track-tag mql5">★ Recommended · Standalone</span>
                <h3 className="track-title">Official MQL5 Market Edition</h3>
                <p className="track-desc">
                  Instant activation via MetaQuotes MQL5 Market. No broker lock, no account number restriction, and zero monthly expiration.
                </p>
                <ul className="track-checklist">
                  <li><span className="check-icon">✓</span> 20 MetaTrader 5 Terminal Activations</li>
                  <li><span className="check-icon">✓</span> Native MetaQuotes DRM & Cloud Delivery</li>
                  <li><span className="check-icon">✓</span> Free Lifetime Automatic Updates in MT5</li>
                  <li><span className="check-icon">✓</span> Hedging & Netting Account Certified</li>
                </ul>
              </div>

              <div className="track-actions">
                <a
                  href={MQL5_MARKET_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-mql5-primary"
                >
                  <span className="btn-icon">🛒</span>
                  <span className="btn-text">
                    <strong>Buy on MQL5 Market ($149 USD)</strong>
                    <small>Lifetime License or Rent from $30/mo · Free Demo</small>
                  </span>
                  <span className="btn-arrow">→</span>
                </a>
              </div>
            </div>

            {/* Track 2: Free Community Edition */}
            <div className="track-card" id="download">
              <div>
                <span className="track-tag community">Free / Partner Whitelist</span>
                <h3 className="track-title">Community Whitelist Edition</h3>
                <p className="track-desc">
                  Run 100% free on unlimited Demo accounts or register a Live account under our broker partner link for permanent authorization.
                </p>
                <ul className="track-checklist">
                  <li><span className="check-icon">✓</span> MetaTrader 4 & MetaTrader 5 (.ex4 / .ex5)</li>
                  <li><span className="check-icon">✓</span> 100% Unlimited Free Demo Account Trading</li>
                  <li><span className="check-icon">✓</span> Whitelist Registration via Partner Brokers</li>
                  <li><span className="check-icon">✓</span> Full Access to Presets & Risk Calculator</li>
                </ul>
              </div>

              <div className="track-actions">
                <div className="track-buttons-row">
                  <a href={DOWNLOAD_MT5} className="btn btn-primary">⬇️ Download MT5 (v1.68)</a>
                  <a href={DOWNLOAD_MT4} className="btn btn-secondary">⬇️ Download MT4 (v1.68)</a>
                </div>
                <p style={{ margin: "6px 0 8px", fontSize: "0.82rem", lineHeight: 1.5, color: "var(--text-muted)" }}>
                  Runs in MT4/MT5 on a Windows PC or a <a href="#vps" style={{ textDecoration: "underline" }}>VPS</a>. The phone app can&apos;t run EAs, only show the trades.
                </p>
                <div className="track-buttons-row" style={{ marginTop: "4px" }}>
                  <Link href="/tools#presets" className="btn btn-secondary btn-sm">⚙️ Presets (.set)</Link>
                  <Link href="/tools#gold" className="btn btn-secondary btn-sm">🪙 Gold settings (.set)</Link>
                  <Link href="/tools#calculator" className="btn btn-secondary btn-sm">🧮 Risk Calculator</Link>
                  <a href={PURCHASE_LINK} className="btn btn-secondary btn-sm" target="_blank" rel="noopener noreferrer">🛒 Buy MT4</a>
                </div>
              </div>
            </div>
          </div>

          {/* DYNAMIC PRICE TIER URGENCY PROGRESS */}
          <PriceTierUrgency
            currentPrice={149}
            marketUrl={MQL5_MARKET_LINK}
          />

          {/* MQL5 OFFICIAL TRUST BADGE */}
          <MQL5TrustBadge productUrl={MQL5_MARKET_LINK} />
        </div>
      </section>

      {/* WHAT'S NEW IN V1.68 BANNER */}
      <div className="container" style={{ marginTop: "-20px", marginBottom: "30px", position: "relative", zIndex: 10 }}>
        <div className="v163-banner-card animate-in">
          <div className="v163-banner-left">
            <span className="v163-banner-icon">🚀</span>
            <div>
              <h4 className="v163-banner-title">What's New in v1.68</h4>
              <p className="v163-banner-desc">
                Margin safeguards fixed on MT4 and MT5: Min Margin Level now pauses new orders in every build, and the Market Editions follow both margin inputs.
              </p>
            </div>
          </div>
          <Link href="/changelog" className="btn btn-secondary btn-sm" style={{ animation: "none", whiteSpace: "nowrap" }}>
            View Full Changelog →
          </Link>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features">
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Capabilities</span>
            <h2>Everything You Need in One EA</h2>
            <p>Built with precision for automated grid trading on the worlds most popular platforms.</p>
          </div>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="glass-card animate-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Trading Logic</span>
            <h2>How It Works</h2>
            <p>Understanding the EAs step-by-step decision-making process on every tick.</p>
          </div>
          <div className="flow-container">
            {[
              { title: "Tick Received", desc: "On every tick, the EA updates the chart display and checks if the current time is within the configured Start/Stop window." },
              { title: "Execution Mode Check", desc: "Determines whether the main logic runs on every tick or only when a new bar appears on the chart." },
              { title: "Entry Signal", desc: "If no positions exist, the EA evaluates the selected analysis method (Candle, SMA20, Alligator, or Ichimoku) with an RSI H1 filter to determine entry direction." },
              { title: "Grid Layering", desc: "If positions exist and GridTrading is enabled, the EA checks distance from the last position and opens a new position with martingale lot sizing." },
              { title: "TP Modification", desc: "Take Profit for all positions is updated to the weighted average entry price (break-even) plus the configured TP in pips." },
              { title: "Stop Loss", desc: "If enabled, stop loss is calculated from the first entry price of the basket for risk protection." },
            ].map((step, i) => (
              <div key={i} className="flow-step animate-in">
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
        </div>
      </section>

      {/* PARAMETERS */}
      <section id="parameters">
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Configuration</span>
            <h2>EA Parameters</h2>
            <p>Fine-tune every aspect of the EAs behavior to match your trading strategy.</p>
          </div>
          <div className="animate-in">
            <div className="params-tabs">
              {[
                { key: "core", label: "Core" },
                { key: "lot", label: "Lot & Grid" },
                { key: "distance", label: "Distance & TP/SL" },
                { key: "filter", label: "Filter & RSI (v1.63)" },
                { key: "risk", label: "Risk & Break-Even (v1.63)" },
                { key: "time", label: "Time & Config" },
              ].map((t) => (
                <button key={t.key} className={`param-tab ${activeParamTab === t.key ? "active" : ""}`} onClick={() => setActiveParamTab(t.key)}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="glass-card">
              <div className="params-table-wrapper">
                <table className="params-table">
                  <thead>
                    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
                  </thead>
                  <tbody>
                    {PARAM_TABS[activeParamTab].map((p, i) => (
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
          </div>
        </div>
      </section>

      {/* AUTOCONFIG AI */}
      <section style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Intelligence</span>
            <h2>AutoConfig: Volatility-Based Settings</h2>
            <p>Let the EA automatically optimize parameters based on real-time market volatility.</p>
          </div>
          <div className="features-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
            {[
              { icon: "🔍", title: "EURUSD Detection", desc: "Automatically detects EURUSD (or broker variations) and calculates the 365-day Average Daily Range on D1." },
              { icon: "📐", title: "Ratio Derivation", desc: "Derives divisor ratios from the EURUSD ADR: TP÷25, minPipStep÷4, PipStepIncr÷(2×Multiplier^positions), maxPipStep÷100." },
              { icon: "🔄", title: "Dynamic Adaptation", desc: "Calculates the 20-day ADR of the current symbol and applies optimized parameters that recalculate every tick/bar." },
            ].map((f, i) => (
              <div key={i} className="glass-card animate-in">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRESETS & RISK CALCULATOR: the full tools live on /tools (the same components were embedded here twice,
          which added about 6,000 px on phones). Both old anchors still land on this card. */}
      <section id="preset-generator" style={{ padding: "60px 0" }}>
        <span id="risk-calculator" aria-hidden="true" />
        <div className="container hp">
          <div className="hp-card hp-standalone">
            <div>
              <p className="hp-eyebrow">Trader tools</p>
              <h3>Preset Studio and grid risk calculator</h3>
              <p>
                Generate a ready-made .set file for your pair and account type, and check the grid&rsquo;s lot
                progression, margin and drawdown before you trade live.
              </p>
            </div>
            <div className="hp-actions" style={{ marginTop: 0 }}>
              <Link href="/tools#presets" className="hp-btn hp-btn-primary">Open Preset Studio</Link>
              <Link href="/tools#calculator" className="hp-btn hp-btn-ghost">Open risk calculator</Link>
            </div>
          </div>
        </div>
      </section>

      {/* INSTALLATION */}
      <section id="installation">
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Getting Started</span>
            <h2>Installation Guide</h2>
            <p>Get up and running in minutes with this step-by-step guide.</p>
          </div>
          <div className="animate-in">
            <div className="install-tabs">
              <button className={`install-tab ${activeInstall === "mt4" ? "active" : ""}`} onClick={() => setActiveInstall("mt4")}>
                MetaTrader 4
              </button>
              <button className={`install-tab ${activeInstall === "mt5" ? "active" : ""}`} onClick={() => setActiveInstall("mt5")}>
                MetaTrader 5
              </button>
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
                  <strong>⚠️ MT5 Note:</strong> Make sure your broker supports <strong>hedging accounts</strong> (not netting) if you plan to run the EA with Hedging or grid trading enabled.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* AUTHORIZATION */}
      <section id="authorization" style={{ background: "var(--bg-secondary)", padding: "70px 0" }}>
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Access & Licensing</span>
            <h2>EA Budak Ubat Authorization</h2>
            <p>Check your account status and learn how to get permanent authorization.</p>
          </div>

          <AccountChecker initialEa="ea-budak-ubat" />
        </div>
      </section>

      {/* VPS */}
      <section id="vps">
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Infrastructure</span>
            <h2>Using a VPS</h2>
            <p>Run your EA 24/7 with maximum uptime and low latency.</p>
          </div>
          <div className="vps-content animate-in">
            <div>
              <ul className="vps-benefits">
                <li><span className="check">✓</span> 24/7 uptime without relying on your PC</li>
                <li><span className="check">✓</span> No disruption from power outages or internet drops</li>
                <li><span className="check">✓</span> Low latency with data center proximity</li>
                <li><span className="check">✓</span> Isolated, secure environment for your trading</li>
              </ul>
              <div className="vps-promo">
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Recommended Forex VPS Provider</p>
                <p className="promo-code" style={{ fontSize: "1.2rem" }}>GB Network Solutions</p>
                <p className="price">Reliable. Low Latency. 24/7 Uptime.</p>
                <a href="https://secure.gbnetwork.com/aff.php?aff=515" className="btn btn-accent" style={{ marginTop: 16, display: "inline-flex" }} target="_blank" rel="noopener noreferrer">
                  Order VPS →
                </a>
              </div>
            </div>
            <div className="vps-image">
              <img src="https://www.gbnetwork.my/wp-content/uploads/2023/07/featured-image-GB.jpg" alt="VPS Promotion" />
            </div>
          </div>
        </div>
      </section>

      {/* RISK MANAGEMENT */}
      <section className="risk-section">
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">⚠️ Important</span>
            <h2>Risk Management</h2>
            <p>Martingale strategies carry significant risk. Always use proper risk management.</p>
          </div>
          <div className="risk-grid animate-in">
            {[
              { icon: "🏦", title: "Account Sizing", desc: "Cent account recommended for small capital; Standard also supported" },
              { icon: "💰", title: "Min $100 Capital", desc: "Minimum $100 for 0.01 starting lot (Cent recommended)" },
              { icon: "⚡", title: "Max Leverage", desc: "Maximum leverage reduces margin usage per trade" },
              { icon: "📉", title: "Ranging Pairs", desc: "Choose low-volatility pairs, avoid trending pairs" },
              { icon: "🎯", title: "Set MaxLot", desc: "Set a reasonable cap to prevent runaway lot sizes" },
              { icon: "🛡️", title: "Enable StopLoss", desc: "Consider enabling SL for additional protection" },
              { icon: "👀", title: "Monitor Daily", desc: "Check your account daily, even on VPS" },
              { icon: "💸", title: "Withdraw Profits", desc: "Withdraw regularly, don't let it grow unchecked" },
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

      {/* FAQ */}
      <section id="faq" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="section-header animate-in">
            <span className="label">Support</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq-list animate-in">
            {FAQS.map((faq, i) => (
              <div key={i} className={`faq-item ${openFaq === i ? "open" : ""}`}>
                <button className="faq-question" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  {faq.q}
                  <span className="faq-chevron">▼</span>
                </button>
                <div className="faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <SiteFooter />
    </>
  );
}
