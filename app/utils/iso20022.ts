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

function escapeXml(val: string): string {
  return (val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildPstlAdrXml(
  party: StructuredPartyAddress,
  indent = "        ",
  fallbackCountry = "ID"
): string {
  const lines: string[] = [`${indent}<PstlAdr>`];
  const strtNm = (party.streetName || party.address || "").trim();
  if (strtNm) lines.push(`${indent}  <StrtNm>${escapeXml(strtNm)}</StrtNm>`);
  if (party.buildingNumber?.trim()) lines.push(`${indent}  <BldgNb>${escapeXml(party.buildingNumber.trim())}</BldgNb>`);
  if (party.postCode?.trim()) lines.push(`${indent}  <PstCd>${escapeXml(party.postCode.trim())}</PstCd>`);
  if (party.townName?.trim()) lines.push(`${indent}  <TwnNm>${escapeXml(party.townName.trim())}</TwnNm>`);
  if (party.countrySubDivision?.trim()) {
    lines.push(`${indent}  <CtrySubDvsn>${escapeXml(party.countrySubDivision.trim())}</CtrySubDvsn>`);
  }
  const ctry = extractCountryCode(party.country || party.address, fallbackCountry);
  lines.push(`${indent}  <Ctry>${escapeXml(ctry)}</Ctry>`);
  lines.push(`${indent}</PstlAdr>`);
  return lines.join("\n");
}

function isIban(accountNumber: string): boolean {
  const clean = (accountNumber || "").replace(/\s+/g, "");
  return /^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/i.test(clean);
}

export function buildAccountIdXml(accountNumber: string, indent = "          "): string {
  const clean = (accountNumber || "").trim();
  if (isIban(clean)) {
    return `${indent}<Id>\n${indent}  <IBAN>${escapeXml(clean.replace(/\s+/g, "").toUpperCase())}</IBAN>\n${indent}</Id>`;
  }
  return `${indent}<Id>\n${indent}  <Othr>\n${indent}    <Id>${escapeXml(clean)}</Id>\n${indent}  </Othr>\n${indent}</Id>`;
}

export interface Pacs008Params {
  instrId: string;
  endToEndId: string;
  uetr: string;
  currency: string;
  amount: string;
  settlementDate: string;
  charges: string;
  debtorName: string;
  debtorAccount: string;
  debtorAddress: StructuredPartyAddress;
  debtorAgentBic: string;
  creditorAgentBic: string;
  creditorName: string;
  creditorAccount: string;
  creditorAddress: StructuredPartyAddress;
  creditorNpwp?: string;
  remittanceInfo: string;
}

export function buildPacs008Xml(p: Pacs008Params): string {
  const chrgBr = mapChargeBearer(p.charges);
  const amtNum = (p.amount || "0.00").toString().replace(/,/g, "").trim();
  const ccy = (p.currency || "EUR").trim().toUpperCase();
  const dt = (p.settlementDate || new Date().toISOString().slice(0, 10)).trim();
  const uetr = (p.uetr || generateUETR()).trim();

  return `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>${escapeXml(p.instrId)}</InstrId>
        <EndToEndId>${escapeXml(p.endToEndId)}</EndToEndId>
        <UETR>${escapeXml(uetr)}</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="${escapeXml(ccy)}">${escapeXml(amtNum)}</IntrBkSttlmAmt>
      <IntrBkSttlmDt>${escapeXml(dt)}</IntrBkSttlmDt>
      <ChrgBr>${chrgBr}</ChrgBr>
      <Dbtr>
        <Nm>${escapeXml(p.debtorName)}</Nm>
${buildPstlAdrXml(p.debtorAddress, "        ", "DE")}
      </Dbtr>
      <DbtrAcct>
${buildAccountIdXml(p.debtorAccount, "        ")}
      </DbtrAcct>
      <DbtrAgt>
        <FinInstnId>
          <BICFI>${escapeXml(p.debtorAgentBic)}</BICFI>
        </FinInstnId>
      </DbtrAgt>
      <CdtrAgt>
        <FinInstnId>
          <BICFI>${escapeXml(p.creditorAgentBic)}</BICFI>
        </FinInstnId>
      </CdtrAgt>
      <Cdtr>
        <Nm>${escapeXml(p.creditorName)}</Nm>
${buildPstlAdrXml(p.creditorAddress, "        ", "ID")}${p.creditorNpwp ? `\n        <Id><OrgId><Othr><Id>${escapeXml(p.creditorNpwp)}</Id><SchmeNm><Cd>TXID</Cd></SchmeNm></Othr></OrgId></Id>` : ""}
      </Cdtr>
      <CdtrAcct>
${buildAccountIdXml(p.creditorAccount, "        ")}
      </CdtrAcct>
      <RmtInf>
        <Ustrd>${escapeXml(p.remittanceInfo)}</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;
}

export function buildPacs009Xml(p: Pacs008Params): string {
  const amtNum = (p.amount || "0.00").toString().replace(/,/g, "").trim();
  const ccy = (p.currency || "EUR").trim().toUpperCase();
  const dt = (p.settlementDate || new Date().toISOString().slice(0, 10)).trim();
  const uetr = (p.uetr || generateUETR()).trim();

  return `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.009.001.08">
  <FICdtTrf>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>${escapeXml(p.instrId)}</InstrId>
        <EndToEndId>${escapeXml(p.endToEndId)}</EndToEndId>
        <UETR>${escapeXml(uetr)}</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="${escapeXml(ccy)}">${escapeXml(amtNum)}</IntrBkSttlmAmt>
      <IntrBkSttlmDt>${escapeXml(dt)}</IntrBkSttlmDt>
      <Dbtr>
        <FinInstnId>
          <BICFI>${escapeXml(p.debtorAgentBic)}</BICFI>
          <Nm>${escapeXml(p.debtorName)}</Nm>
${buildPstlAdrXml(p.debtorAddress, "          ", "DE")}
        </FinInstnId>
      </Dbtr>
      <Cdtr>
        <FinInstnId>
          <BICFI>${escapeXml(p.creditorAgentBic)}</BICFI>
          <Nm>${escapeXml(p.creditorName)}</Nm>
${buildPstlAdrXml(p.creditorAddress, "          ", "ID")}
        </FinInstnId>
      </Cdtr>
    </CdtTrfTxInf>
  </FICdtTrf>
</Document>`;
}

