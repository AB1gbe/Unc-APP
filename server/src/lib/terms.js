// The Terms (session 40). Raise TERMS_VERSION whenever the wording on the
// /terms page changes in a way members must agree to again: everyone is
// then asked once more before they post, offer or answer.
// 2 (session 107): Terms rewritten for all sections, plus the Privacy policy.
export const TERMS_VERSION = 2;
export const termsAccepted = (u) => (u.terms_version ?? 0) >= TERMS_VERSION;
