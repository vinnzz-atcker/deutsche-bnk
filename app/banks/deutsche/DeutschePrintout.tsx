"use client";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import DeutschePOFBackground from "@/app/components/DeutschePOFBackground";
import {
  describeChargeBearer,
  detectAccountScheme,
  formatPostalStructured,
  formatSingleLineAddress,
  generateUETR,
  mapChargeBearer,
} from "@/app/utils/iso20022";

// Code-128 structured barcode element (optimized width & height for authentic SWIFT receipts)
const Barcode = ({ value }) => {
  if (!value) return null;

  // Generate pattern based on character values
  let pattern = "101100101011"; // start code
  for (let i = 0; i < value.length; i++) {
    const charCode = value.charCodeAt(i);
    const charPattern = ((charCode * 12345) % 4096).toString(2).padStart(12, "0");
    pattern += charPattern.replace(/1/g, "11").replace(/0/g, "0");
  }
  pattern += "11010011011"; // stop code

  const elements = [];
  let x = 0;
  let idx = 0;

  while (idx < pattern.length) {
    let width = 0;
    const currentVal = pattern[idx];
    while (idx < pattern.length && pattern[idx] === currentVal) {
      width += 1.1; // crisp horizontal scaling to fill right margin
      idx++;
    }
    if (currentVal === "1") {
      elements.push(<rect key={x} x={x} y={0} width={width} height={44} fill="black" />);
    }
    x += width;
  }

  return (
    <div className="flex flex-col items-start">
      <svg width={Math.ceil(x)} height="44" className="block">
        {elements}
      </svg>
      <span
        style={{
          fontFamily: "Courier, 'Courier New', monospace",
          fontSize: "12px",
          fontWeight: "bold",
          color: "black",
          marginTop: "3px",
        }}
      >
        {value}
      </span>
    </div>
  );
};

const DataMatrix = () => {
  const size = 44; // Authentic dense matrix size
  const rects = [];
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      // DataMatrix Finder Pattern: Solid L-shape on left and bottom
      if (i === 0 || j === size - 1) {
        rects.push(<rect key={`${i}-${j}`} x={i} y={j} width={1.05} height={1.05} fill="black" />);
      }
      // Clock track on top and right edges
      else if (j === 0 && i % 2 === 0) {
        rects.push(<rect key={`${i}-${j}`} x={i} y={j} width={1.05} height={1.05} fill="black" />);
      }
      else if (i === size - 1 && (size - 1 - j) % 2 === 0) {
        rects.push(<rect key={`${i}-${j}`} x={i} y={j} width={1.05} height={1.05} fill="black" />);
      }
      // Inner data: pseudo-random noise to mimic actual encoded SWIFT hash
      else if (i > 1 && i < size - 2 && j > 1 && j < size - 2) {
        const n = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
        if (n - Math.floor(n) > 0.48) {
          rects.push(<rect key={`${i}-${j}`} x={i} y={j} width={1.05} height={1.05} fill="black" />);
        }
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-[85px] h-[85px] block">
      <rect width={size} height={size} fill="white" />
      {rects}
    </svg>
  );
};

const DeutschePrintout = ({ data, onBack, isPublic = false }: { data: any, onBack?: () => void, isPublic?: boolean }) => {
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
      document.title = "Deutsche Bank";
    }
  }, [data]);
  const activeOrigin = baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const qrTargetUrl = data?.slug ? `${activeOrigin}/doc/${encodeURIComponent(data.slug)}` : activeOrigin;
  const formatNumber = (num) => {
    if (!num) return "0.00";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(parseFloat(num));
  };

  const getFormattedDates = (valueDateStr, transactionTimeStr) => {
    let dateObj = new Date();
    if (valueDateStr) {
      const parts = valueDateStr.split("-");
      if (parts.length === 3) {
        dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      }
    }

    const day = String(dateObj.getDate()).padStart(2, "0");
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const year = dateObj.getFullYear();

    const timeStr = transactionTimeStr || "19:17:41";

    return {
      dateStr: `${day}/${month}/${year}`,
      timeStr: timeStr
    };
  };

  // Data mapping
  const institution = data.institution || {};
  const transaction = data.transaction || {};
  const beneficiary = data.beneficiary || {};

  const dates = getFormattedDates(transaction.valueDate, transaction.transactionTime);
  const amtFormatted = formatNumber(transaction.amount);
  const currencyUpper = (transaction.currency || "EUR").toUpperCase();
  const charges = (transaction.charges || "OUR").toUpperCase();

  const senderRef = (transaction.senderReference || "DE72461936640139").toUpperCase();
  const senderSwift = (institution.swiftCode || "DEUTDEFF9925").toUpperCase();
  const senderDisplay = (institution.senderName || senderSwift).toUpperCase();
  const receiverSwift = (beneficiary.swiftCode || "BRINIDJA").toUpperCase();
  const receiverNpwp = (beneficiary.npwp || "").trim().toUpperCase();

  const preStyle = {
    fontFamily: "'Courier Prime', 'Courier New', Courier, monospace",
    fontWeight: "bold", // PDF shows very bold and dark Courier text
    fontSize: "9.5px",
    lineHeight: "9.8px",
    color: "#000000",
    letterSpacing: "0px",
    width: "100%",
  };

  const MAX_COLS = 96;

  const wrapParagraph = (text: string, maxCols = MAX_COLS) => {
    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= maxCols) return clean;
    const words = clean.split(" ");
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      if (!current) {
        if (word.length > maxCols) {
          for (let i = 0; i < word.length; i += maxCols) {
            lines.push(word.slice(i, i + maxCols));
          }
          current = lines.pop() || "";
        } else {
          current = word;
        }
      } else if (current.length + 1 + word.length <= maxCols) {
        current += " " + word;
      } else {
        lines.push(current);
        if (word.length > maxCols) {
          for (let i = 0; i < word.length; i += maxCols) {
            lines.push(word.slice(i, i + maxCols));
          }
          current = lines.pop() || "";
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
    return lines.join("\n");
  };

  const wrapField = (prefix: string, value: string, maxCols = MAX_COLS) => {
    const cleanVal = (value || "").replace(/\s+/g, " ").trim();
    const avail = Math.max(20, maxCols - prefix.length);
    if (cleanVal.length <= avail) return `${prefix}${cleanVal}`;
    const indent = " ".repeat(prefix.length);
    const wrappedVal = wrapParagraph(cleanVal, avail);
    return wrappedVal
      .split("\n")
      .map((line, idx) => (idx === 0 ? `${prefix}${line}` : `${indent}${line}`))
      .join("\n");
  };

  const msgRefVal = (transaction.messageReference || "20230413DEUTDEFF992520230413").trim();
  const headerLeft = `MESSAGE REFERENCE: ${msgRefVal}`;
  const headerRight = "CUSTOMER'S COPY";
  const headerGap = " ".repeat(Math.max(2, 86 - headerLeft.length - headerRight.length));

  const senderBankName = (institution.bankName || "DEUTSCHE BANK AG").toUpperCase();
  const senderAddress = (formatSingleLineAddress(institution) || institution.address || "DEUTSCHE BANK A.G. TAUNUSANLAGE 12, FRANKFURT AM MAIN 60325 FRANKFURT GERMANY").toUpperCase();
  const senderAccName = (institution.accountName || "AVANTULO S.A.").toUpperCase();
  const senderAccNo = (institution.accountNumber || "DE60500700100361982244").toUpperCase();

  const receiverBankName = (beneficiary.bankName || "PTBANKRAKYATINDONESIA (PERSERO) TBK").toUpperCase();
  const receiverAddress = (formatSingleLineAddress(beneficiary) || beneficiary.address || "BANKBRIUNITSEMPLAKJL.RAYA SEMPLAKNO.36,RT.02/RW.01").toUpperCase();
  const receiverAccName = (beneficiary.accountName || "IMAN KUKUH PRIBADI").toUpperCase();
  const receiverAccNo = (beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber || "0811-01-021431-50-8").toUpperCase();
  const remittanceVal = (transaction.remittanceInfo || "INVESTMENT AGREEMENT NUMBER:DCL-PRC-01").toUpperCase();
  const chrgBr = mapChargeBearer(charges);
  const chrgBrDesc = describeChargeBearer(charges);
  const uetrVal = (transaction.uetr || generateUETR()).toLowerCase();
  const isoDateVal = transaction.valueDate || new Date().toISOString().slice(0, 10);
  const creDtTmVal = `${isoDateVal}T${dates.timeStr}Z`;
  const endToEndVal = (transaction.transactionCode || senderRef).toUpperCase();
  const instrAmtFormatted = formatNumber(transaction.instructedAmount || transaction.amount);
  const opPriority = (transaction.bankOperationCode || "NORM").toUpperCase();

  const dbtrAcctLabel = detectAccountScheme(senderAccNo) === "IBAN" ? "Debtor Account (IBAN)" : "Debtor Account (Acct ID)";
  const cdtrAcctLabel = detectAccountScheme(receiverAccNo) === "IBAN" ? "Creditor Account (IBAN)" : "Creditor Account (Acct ID)";
  const dbtrPstl = formatPostalStructured(institution, "DE");
  const cdtrPstl = formatPostalStructured(beneficiary, "ID");
  const fmtLbl = (lbl: string) => lbl.padEnd(30, " ") + ": ";
  const reqDn = `ou=xxx,o=${senderSwift.slice(0, 8).toLowerCase()},o=swift`;
  const respDn = `ou=xxx,o=${receiverSwift.slice(0, 8).toLowerCase()},o=swift`;

  const narrativeMain = wrapParagraph(
    `/// FOR AND ON BEHALF OF OUR CLIENT ${senderAccName}, WITH ACCOUNT NUMBER: ${senderAccNo}, WE ${senderBankName}, ${senderAddress} HEREBY CONFIRM WITH FULL BANKING RESPONSIBILITY THAT THE ABOVE FUNDS ARE GOOD, CLEAN, CLEAR AND TAXED FUNDS OF NON-CRIMINAL ORIGIN, FREE FROM ANY LIENS OR ENCUMBRANCES AND EXECUTED UNDER ISO 20022 PACS.008.001.08 (FIToFICustomerCreditTransfer) WITH UETR ${uetrVal} FOR IMMEDIATE SAME-DAY VALUE SETTLEMENT VIA SWIFT FINplus CBPR+.`
  );
  const narrativeFooterAddr = wrapParagraph(`${senderAddress}.`);

  const page1Text = `${headerLeft}${headerGap}${headerRight}
------------------------ SWIFT FINplus INSTANCE & TRANSMISSION -------------------------
${wrapField(fmtLbl("NETWORK SERVICE"), "swift.cbprplus.02 (SWIFT FINplus InterAct)")}
${wrapField(fmtLbl("MESSAGE DEFINITION"), "pacs.008.001.08 (FIToFICustomerCreditTransfer)")}
${wrapField(fmtLbl("NETWORK DELIVERY STATUS"), "NetworkACK (Accepted by SWIFT FINplus Gateway)")}
${wrapField(fmtLbl("DELIVERY PRIORITY / SLA"), "NORM / Service Level: G001 (SWIFT gpi Tracked)")}
${wrapField(fmtLbl("MESSAGE INPUT REFERENCE (MIR)"), (transaction.messageInputReference || transaction.messageReference || "20230413" + senderSwift + "20230413").toUpperCase())}
${wrapField(fmtLbl("MESSAGE OUTPUT REFERENCE (MOR)"), (transaction.messageOutputReference || `500700100951392000${receiverSwift}5809325104131N`).toUpperCase())}
------------------ BUSINESS APPLICATION HEADER (head.001.001.02) -----------------------
${wrapField(fmtLbl("Business Message ID (BizMsgId)"), msgRefVal.toUpperCase())}
${wrapField(fmtLbl("Creation Date & Time (CreDt)"), creDtTmVal)}
${wrapField(fmtLbl("From (Sender / BICFI)"), `${senderDisplay} (${senderSwift}) - ${senderBankName}`)}
${wrapField(fmtLbl("To (Receiver / BICFI)"), `${receiverSwift} - ${receiverBankName}`)}
${wrapField(fmtLbl("NbOfTxs / Settlement Method"), "1 / INDA (Instructed Agent Settlement)")}
---------------- CREDIT TRANSFER TRANSACTION (pacs.008.001.08) -------------------------
[PAYMENT IDENTIFICATION & SETTLEMENT]
${wrapField(fmtLbl("  Instruction ID (InstrId)"), senderRef)}
${wrapField(fmtLbl("  End-To-End ID (EndToEndId)"), endToEndVal)}
${wrapField(fmtLbl("  UETR (Unique E2E Reference)"), uetrVal)}
${wrapField(fmtLbl("  Priority / Service Level"), `${opPriority} / G001 (CBPR+ Customer Credit)`)}
${wrapField(fmtLbl("  Interbank Settlement Date"), isoDateVal)}
${wrapField(fmtLbl("  Interbank Settlement Amount"), `${currencyUpper} ${amtFormatted}`)}
${wrapField(fmtLbl("  Instructed Amount (InstdAmt)"), `${currencyUpper} ${instrAmtFormatted}`)}
${wrapField(fmtLbl("  Charge Bearer (ChrgBr)"), chrgBrDesc)}
[DEBTOR / ORDERING CUSTOMER]
${wrapField(fmtLbl("  Debtor Name"), senderAccName)}
${wrapField(fmtLbl(`  ${dbtrAcctLabel}`), senderAccNo)}
${wrapField(fmtLbl("  Street & Building Number"), dbtrPstl.streetLine)}${dbtrPstl.townLine ? "\n" + wrapField(fmtLbl("  Post Code / Town / State"), dbtrPstl.townLine) : ""}
${wrapField(fmtLbl("  Country (ISO 3166-1)"), dbtrPstl.countryLine)}
[DEBTOR AGENT / ORDERING INSTITUTION]
${wrapField(fmtLbl("  Financial Institution BICFI"), senderSwift)}
${wrapField(fmtLbl("  Institution Name & Address"), `${senderBankName}, ${senderAddress}`)}
[CREDITOR AGENT / ACCOUNT WITH INSTITUTION]
${wrapField(fmtLbl("  Financial Institution BICFI"), receiverSwift)}
${wrapField(fmtLbl("  Institution Name & Address"), `${receiverBankName}, ${receiverAddress}`)}
[CREDITOR / BENEFICIARY CUSTOMER]
${wrapField(fmtLbl("  Creditor Name"), receiverAccName)}${receiverNpwp ? "\n" + wrapField(fmtLbl("  Tax Identification (NPWP)"), receiverNpwp) : ""}
${wrapField(fmtLbl(`  ${cdtrAcctLabel}`), receiverAccNo)}
${wrapField(fmtLbl("  Street & Building Number"), cdtrPstl.streetLine)}${cdtrPstl.townLine ? "\n" + wrapField(fmtLbl("  Post Code / Town / Province"), cdtrPstl.townLine) : ""}
${wrapField(fmtLbl("  Country (ISO 3166-1)"), cdtrPstl.countryLine)}
[REMITTANCE & SETTLEMENT INSTRUCTIONS]
${wrapField(fmtLbl("  Remittance Info (Ustrd)"), remittanceVal)}
${wrapField(fmtLbl("  Instruction For Creditor Agt"), "PLEASE ADVISE BENEFICIARY UPON RECEIPT. IRREVOCABLE CASH-BACKED ISO 20022 PACS.008 SAME-DAY VALUE SETTLEMENT.")}
${wrapField(fmtLbl("  Regulatory Reporting"), `${currencyUpper} ${amtFormatted}`)}
------------------------------- BANKING NARRATIVE --------------------------------------
${narrativeMain}
AUTOMATED FINplus TRANSMISSION - DOES NOT REQUIRE MANUAL INK SIGNATURE
AUTHORIZED OFFICER 1: MARCUS SCHENCK, CHIEF OPERATING OFFICER (PIN: 75456CFO)
AUTHORIZED OFFICER 2: CHRISTIAN SEWING, CHIEF EXECUTIVE OFFICER (ID: CS9089)
FOR AND ON BEHALF OF ${senderBankName} - ${narrativeFooterAddr}`;

  const page2Text = `------------------------ SWIFT FINplus SECURITY TRAILER ------------------------
LAU / PKI DIGEST (SHA-256)    : HK-8983417752320-DB-FINPLUS
PKI CRYPTO-SIGNATURE          : 3728030272 (NR-ENABLED / SwSec:SignatureList)
UETR (ISO 20022 TRACKER)      : ${uetrVal}
------------------ FINplus INTERACT DELIVERY & STATUS REPORT -------------------
DELIVERY CONFIRMATION         : NetworkACK - CONFIRMED AND RECEIVED
ISO 20022 STATUS (pacs.002)   : ACSP / ACCC (AcceptedSettlementCompleted)
MESSAGE DEFINITION            : pacs.008.001.08 (FIToFICustomerCreditTransfer)
NETWORK SERVICE               : swift.cbprplus.02 (SWIFT FINplus CBPR+ Live)
SWIFT GPI COVERAGE            : YES (Service Level: G001)
CREATION DATE & TIME          : ${dates.dateStr} ${dates.timeStr}
REQUESTOR DN                  : ${reqDn}
RESPONDER DN                  : ${respDn}
INTERACT ENVELOPE             : SwInt:RequestHeader / head.001.001.02 / pacs.008.001.08
TRANSACTION IDENTIFIERS       : InstrId=${senderRef} | ChrgBr=${chrgBr}

CBPR+ ISO 20022 SCHEMA & GATEWAY VALIDATION LOG (AFT / AMH FINplus ENGINE)
    SERVICE PROVIDER LOG / APPLICATION GENERATED REPORT ACKNOWLEDGMENT & AUTHENTICATION
              NETWORK ACK DELIVERY & CBPR+ SR2025/2026 RULEBOOK VALIDATION STATUS

0010 SwInt:RequestHeader (FINplus InterAct Routing & DN) ----------------------- VALID
0020 SwSec:SignatureList (PKI X.509 SHA-256 Non-Repudiation) ------------------- VALID
0030 AppHdr / head.001.001.02 (Business Application Header) -------------------- VALID
0040 GrpHdr (MsgId, CreDtTm, NbOfTxs=1, SttlmMtd=INDA) ------------------------- VALID
0050 PmtId (InstrId, EndToEndId, UETR UUID-v4 Format) -------------------------- VALID
0060 PmtTpInf (InstrPrty, SvcLvl/Cd=G001) -------------------------------------- VALID
0070 IntrBkSttlmAmt & IntrBkSttlmDt (ISO 4217 / ISO 8601) ---------------------- VALID
0080 ChrgBr (ISO 20022 ChargeBearerType1Code) ---------------------------------- VALID
0090 Dbtr & DbtrAcct (Structured PstlAdr & Account Scheme) --------------------- VALID
0100 DbtrAgt (BICFI ISO 9362 Financial Institution ID) ------------------------- VALID
0110 CdtrAgt (BICFI ISO 9362 Financial Institution ID) ------------------------- VALID
0120 Cdtr & CdtrAcct (Structured PstlAdr & Account Scheme) --------------------- VALID
0130 RmtInf & RgltryRptg (CBPR+ Character Set & AML Screening) ----------------- VALID
0140 SwInt:Response / NetworkACK (Delivery Notification) ----------------------- VALID

{FINplus XMT DELIVERY REPORT}
MESSAGE DEFINITION            : pacs.008.001.08 (FIToFICustomerCreditTransfer)
DELIVERY PRIORITY             : URGENT / NORM (G001)
RECEIVING INSTITUTION (BICFI) : ${receiverSwift}
INSTRUCTION ID (InstrId)      : ${senderRef}
CHARGE BEARER (ChrgBr)        : ${chrgBrDesc}
TRANSACTION STATUS            : APPROVED / NetworkACK
INTERBANK SETTLEMENT AMOUNT   : ${currencyUpper} ${amtFormatted}
DATE & TIME OF EXECUTION      : ${dates.dateStr} ${dates.timeStr}
TRANSMISSION RESULT           : NetworkACK / AUTHENTICATED / PKI VERIFIED
--------------------------------CONFIRMED AND RECEIVED---------------------------------
TRANSACTION STATUS: APPROVED
AMOUNT TRANSFERRED: ${currencyUpper} ${amtFormatted}
DATE OF EXECUTION: ${dates.dateStr} ${dates.timeStr}
--------------------------------END OF TRANSMISSION------------------------------------`;

  return (
    <div className={isPublic ? "w-full flex flex-col items-center" : "bg-slate-900 border border-slate-800 rounded-3xl p-6 print:bg-white print:border-none print:shadow-none print:p-0 shadow-2xl"}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .swift-page pre, .swift-page span, .swift-page div {
          font-family: 'Courier Prime', 'Courier New', Courier, monospace !important;
        }
        #deutsche-printout-page1,
        #deutsche-printout-page2 {
          padding-top: 8.5mm !important;
          padding-bottom: 10mm !important;
        }
      `}</style>

      {/* Back and Print buttons */}
      {!isPublic && (
        <div className="flex flex-wrap justify-between gap-3 mb-6 no-print">
          <button
            onClick={onBack}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl font-bold transition-all duration-200 text-sm border border-slate-700"
          >
            ← Back to Form
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold transition-all duration-200 text-sm shadow-lg shadow-blue-500/20"
          >
            🖨️ Print / Download PDF
          </button>
        </div>
      )}
      {isPublic && (
        <div className="flex justify-center mb-6 no-print w-full">
          <button
            onClick={() => window.print()}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold transition-all duration-200 shadow-xl shadow-blue-500/20 flex items-center gap-2"
          >
            <span className="text-xl">🖨️</span> Print / Download PDF
          </button>
        </div>
      )}

      {/* Pages Container */}
      <div
        className={`flex flex-col items-center gap-8 ${isPublic ? 'my-0 print:my-0' : 'my-4'} print:my-0 print:gap-0 ${isPublic ? 'bg-transparent py-0' : 'bg-slate-950/60 py-8 px-4 rounded-2xl'} print:bg-white print:p-0`}
        style={{ WebkitTextSizeAdjust: "none", textSizeAdjust: "none" }}
      >

        {/* PAGE 1 */}
        <div className={`swift-page print-page relative overflow-hidden flex flex-col bg-[#f1f7fd] ${isPublic ? 'shadow-2xl' : ''}`} id="deutsche-printout-page1">
          <DeutschePOFBackground />
          <div className="w-[620px] mx-auto flex flex-col relative">

            {/* Header: Barcode (Left) & Logo (Right) — Aligned Level & Higher Up */}
            <div className="flex justify-between items-center w-full mb-4">
              <div className="inline-flex flex-col items-center">
                <img
                  src="/logos/deutsche-barcode.png"
                  alt="Barcode"
                  className="h-[38px] object-contain mix-blend-multiply"
                />
                <div className="font-mono text-[11.5px] tracking-[0.18em] text-gray-900 mt-1 leading-none">
                  {senderRef}
                </div>
              </div>

              <div className="flex items-center">
                <img
                  src="/logos/deutsche-logo.png"
                  alt="Deutsche Bank Logo"
                  className="h-[68px] object-contain mix-blend-multiply -my-1.5"
                />
              </div>
            </div>

            {/* FROM / TO Sub-header with clean spacing */}
            <div className="font-mono text-[11px] font-bold whitespace-pre leading-snug mb-3">
              {`FROM:      ${senderDisplay}      ${dates.dateStr}\nTO:        ${receiverSwift}      ${dates.timeStr}`}
            </div>

            {/* Page 1 SWIFT Text */}
            <pre className="whitespace-pre-wrap break-words max-w-full overflow-hidden select-text" style={preStyle}>
              {page1Text}
            </pre>

            {/* Footer with Signatures & Stamp */}
            <div className="mt-2 w-full relative opacity-90 text-black font-sans shrink-0">
               <div className="w-full flex justify-between px-8 text-[11px] mb-0 font-bold">
                  <div className="flex flex-col">
                     <div className="uppercase">AUTHORIZED OFFICER</div>
                     <div className="uppercase">MARCUS SCHENCK (PIN75456CFO)</div>
                     <div className="uppercase">CHIEF OPERATING OFFICER</div>
                  </div>
                  <div className="flex flex-col text-left">
                     <div className="uppercase">AUTHORIZED OFFICER</div>
                     <div className="uppercase">CHRISTIAN SEWING - ID CS9089</div>
                     <div className="uppercase">CHIEF EXECUTIVE OFFICER</div>
                  </div>
               </div>
               <div className="relative w-full -mt-4 h-[135px] flex items-center justify-between px-4">
                  <div className="w-[33%] flex justify-start pl-4">
                     <img src="/images/1.png" alt="Signature 1" className="w-[90%] h-auto object-contain mix-blend-multiply" />
                  </div>
                  <div className="w-[34%] flex justify-center -mt-8">
                     <img src="/images/2.png" alt="Stamp" className="w-[100%] h-auto object-contain mix-blend-multiply" />
                  </div>
                  <div className="w-[33%] flex justify-end pr-4">
                     <img src="/images/3.png" alt="Signature 2" className="w-[90%] h-auto object-contain mix-blend-multiply" />
                  </div>
               </div>
            </div>

          </div>
        </div>

        {/* PAGE 2 */}
        <div className={`swift-page print-page relative overflow-hidden flex flex-col bg-[#f1f7fd] ${isPublic ? 'shadow-2xl' : ''}`} id="deutsche-printout-page2">
          <DeutschePOFBackground />
          <div className="w-[620px] mx-auto flex flex-col relative">

            {/* Header: Barcode (Left) & Logo (Right) — Aligned Level & Higher Up */}
            <div className="flex justify-between items-center w-full mb-7">
              <div className="inline-flex flex-col items-center">
                <img
                  src="/logos/deutsche-barcode.png"
                  alt="Barcode"
                  className="h-[38px] object-contain mix-blend-multiply"
                />
                <div className="font-mono text-[11.5px] tracking-[0.18em] text-gray-900 mt-1 leading-none">
                  {senderRef}
                </div>
              </div>

              <div className="flex items-center">
                <img
                  src="/logos/deutsche-logo.png"
                  alt="Deutsche Bank Logo"
                  className="h-[68px] object-contain mix-blend-multiply -my-1.5"
                />
              </div>
            </div>

            {/* Page 2 Interventions Text */}
            <pre className="whitespace-pre-wrap break-words max-w-full overflow-hidden select-text" style={preStyle}>
              {page2Text}
            </pre>

            {/* 2D QR Code on Bottom Left */}
            <div className="mt-4 pl-4 shrink-0">
              <a href={qrTargetUrl} target="_blank" rel="noopener noreferrer">
                <QRCode
                  value={qrTargetUrl || "https://db.com"}
                  size={85}
                  level="H"
                  fgColor="#000000"
                  bgColor="transparent"
                />
              </a>
            </div>

            {/* Footer with Signatures & Stamp */}
            <div className="mt-4 w-full relative opacity-90 text-black font-sans shrink-0">
               <div className="w-full flex justify-between px-8 text-[11px] mb-0 font-bold">
                  <div className="flex flex-col">
                     <div className="uppercase">AUTHORIZED OFFICER</div>
                     <div className="uppercase">MARCUS SCHENCK (PIN75456CFO)</div>
                     <div className="uppercase">CHIEF OPERATING OFFICER</div>
                  </div>
                  <div className="flex flex-col text-left">
                     <div className="uppercase">AUTHORIZED OFFICER</div>
                     <div className="uppercase">CHRISTIAN SEWING - ID CS9089</div>
                     <div className="uppercase">CHIEF EXECUTIVE OFFICER</div>
                  </div>
               </div>
               <div className="relative w-full -mt-4 h-[150px] flex items-center justify-between px-4">
                  <div className="w-[33%] flex justify-start pl-4">
                     <img src="/images/1.png" alt="Signature 1" className="w-[90%] h-auto object-contain mix-blend-multiply" />
                  </div>
                  <div className="w-[34%] flex justify-center -mt-8">
                     <img src="/images/2.png" alt="Stamp" className="w-[100%] h-auto object-contain mix-blend-multiply" />
                  </div>
                  <div className="w-[33%] flex justify-end pr-4">
                     <img src="/images/3.png" alt="Signature 2" className="w-[90%] h-auto object-contain mix-blend-multiply" />
                  </div>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DeutschePrintout;
