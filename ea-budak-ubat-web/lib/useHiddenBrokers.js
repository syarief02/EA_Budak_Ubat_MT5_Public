import { useMemo, useSyncExternalStore } from "react";
import { HIDDEN_BROKERS_COOKIE } from "./brokerRestrictions";

const NO_BROKERS = [];
const COOKIE_PATTERN = new RegExp(`(?:^|;\\s*)${HIDDEN_BROKERS_COOKIE}=([^;]*)`);

const readCookie = () => document.cookie.match(COOKIE_PATTERN)?.[1] ?? "";
const noCookieOnServer = () => "";
// proxy.js sets the cookie with the page response, and it does not change while the page is open.
const subscribe = () => () => {};

// Broker names to leave out for this visitor: the page's own `hide` list plus the ones hidden for the visitor's
// country (lib/brokerRestrictions.js). The country list is empty during server rendering and hydration, so the
// markup matches; until the component re-renders, the rule in globals.css keeps those brokers out of sight.
export function useHiddenBrokers(hide = NO_BROKERS) {
  const raw = useSyncExternalStore(subscribe, readCookie, noCookieOnServer);
  const hideKey = hide.join("|");
  return useMemo(() => {
    const names = new Set(hideKey ? hideKey.split("|") : NO_BROKERS);
    if (raw) {
      for (const name of decodeURIComponent(raw).split(",")) if (name) names.add(name);
    }
    return names.size ? [...names] : NO_BROKERS;
  }, [hideKey, raw]);
}
