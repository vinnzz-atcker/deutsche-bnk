export interface StructuredPartyAddress {
  streetName?: string;
  buildingNumber?: string;
  postCode?: string;
  townName?: string;
  countrySubDivision?: string;
  country?: string;
  address?: string;
}

export function generateUETR(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function mapChargeBearer(charges?: string): "DEBT" | "SHAR" | "CRED" {
  const c = (charges || "OUR").trim().toUpperCase();
  if (c === "DEBT" || c === "OUR" || c === "OURS") return "DEBT";
  if (c === "SHAR" || c === "SHA" || c === "SHARED") return "SHAR";
  if (c === "CRED" || c === "BEN" || c === "BENEFICIARY") return "CRED";
  return "DEBT";
}

export function extractCountryCode(country?: string, fallback = "ID"): string {
  const raw = (country || "").trim();
  if (!raw) return fallback;
  const parenMatch = raw.match(/\(([A-Za-z]{2})\)/);
  if (parenMatch) return parenMatch[1].toUpperCase();
  if (/^[A-Za-z]{2}$/.test(raw)) return raw.toUpperCase();
  const upper = raw.toUpperCase();
  if (upper.includes("GERMANY") || upper.includes("DEUTSCHLAND")) return "DE";
  if (upper.includes("INDONESIA")) return "ID";
  if (upper.includes("UNITED KINGDOM") || upper === "UK" || upper.includes("LONDON")) return "GB";
  if (upper.includes("UNITED STATES") || upper.includes("USA")) return "US";
  if (upper.includes("SINGAPORE")) return "SG";
  if (upper.includes("SWITZERLAND")) return "CH";
  if (upper.includes("POLAND")) return "PL";
  return fallback;
}

export function formatSingleLineAddress(party: StructuredPartyAddress): string {
  const parts = [
    party.streetName,
    party.buildingNumber ? `NO. ${party.buildingNumber}` : "",
    party.townName,
    party.countrySubDivision,
    party.postCode,
    party.country,
  ]
    .map((p) => (p || "").trim())
    .filter(Boolean);
  if (parts.length > 0) return parts.join(", ");
  return (party.address || "").trim();
}

export function describeChargeBearer(charges?: string): string {
  const code = mapChargeBearer(charges);
  if (code === "SHAR") return "SHAR (Shared Charges)";
  if (code === "CRED") return "CRED (Borne By Creditor)";
  return "DEBT (Borne By Debtor)";
}

export function detectAccountScheme(accountNumber?: string): "IBAN" | "ACCOUNT ID" {
  const clean = (accountNumber || "").replace(/\s+/g, "");
  return /^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/i.test(clean) ? "IBAN" : "ACCOUNT ID";
}

const ISO_COUNTRY_NAMES: Record<string, string> = {
  DE: "GERMANY",
  ID: "INDONESIA",
  GB: "UNITED KINGDOM",
  US: "UNITED STATES",
  SG: "SINGAPORE",
  CH: "SWITZERLAND",
  PL: "POLAND",
  NL: "NETHERLANDS",
  FR: "FRANCE",
  HK: "HONG KONG",
  JP: "JAPAN",
  AU: "AUSTRALIA",
};

export function formatPostalStructured(
  party: StructuredPartyAddress,
  fallbackCountry = "ID"
): { streetLine: string; townLine: string; countryLine: string } {
  const hasStructuredStreet = Boolean(party.streetName && party.streetName.trim());
  const streetLine = hasStructuredStreet
    ? `${party.streetName!.trim()}${party.buildingNumber?.trim() ? `, NO. ${party.buildingNumber.trim()}` : ""}`.toUpperCase()
    : (party.address || "-").trim().toUpperCase();

  const townParts = [
    party.postCode?.trim(),
    party.townName?.trim(),
    party.countrySubDivision?.trim(),
  ].filter(Boolean);
  const townLine = townParts.join(", ").toUpperCase();

  const code = extractCountryCode(party.country || party.address, fallbackCountry);
  const cleanCountryLabel = (party.country || "")
    .replace(/\([A-Za-z]{2}\)/g, "")
    .trim()
    .toUpperCase();
  const fullCountry =
    cleanCountryLabel && cleanCountryLabel.length > 2
      ? cleanCountryLabel
      : ISO_COUNTRY_NAMES[code] || code;
  const countryLine = `${code} (${fullCountry})`;

  return { streetLine, townLine, countryLine };
}

