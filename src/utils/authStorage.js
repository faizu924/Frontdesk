const LAST_ID_KEY = "blh_frontdesk_last_identifier";
const SAVED_ACCOUNTS_KEY = "blh_frontdesk_saved_accounts";

export function getLastUserIdentifier() {
  try {
    return localStorage.getItem(LAST_ID_KEY) || "";
  } catch {
    return "";
  }
}

export function setLastUserIdentifier(identifier) {
  try {
    localStorage.setItem(LAST_ID_KEY, identifier);
  } catch {
    // ignore storage errors
  }
}

export function getSavedAccounts() {
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function removeSavedAccount(account) {
  const target = (account.email || account.mobile || account.fullName || "").toLowerCase();
  const updated = getSavedAccounts().filter(
    (acc) => (acc.email || acc.mobile || acc.fullName || "").toLowerCase() !== target
  );
  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}
