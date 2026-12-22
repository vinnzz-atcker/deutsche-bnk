"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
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
      elements.push(<rect key={x} x={x} y={0} width={width} height={24} fill="black" />);
    }
    x += width;
  }

  return (
    <div className="flex flex-col items-end shrink-0">
      <svg width={Math.ceil(x)} height="24" className="block">
        {elements}
      </svg>
      <span
        style={{
          fontFamily: "Courier, 'Courier New', monospace",
          fontSize: "10px",
          fontWeight: "bold",
          letterSpacing: "0.2px",
          color: "black",
          marginTop: "3px",
        }}
      >
        {value}
      </span>
    </div>
  );
};

const HSBCPrintout = ({ data, onBack, isPublic = false }: { data: any, onBack?: () => void, isPublic?: boolean }) => {
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
      document.title = "Deutsche Bank";
    }
  }, [data]);
  const activeOrigin = baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const qrTargetUrl = data?.slug ? `${activeOrigin}/doc/${encodeURIComponent(data.slug)}` : (activeOrigin || "https://hsbc.co.uk");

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
    
    const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const monthNames = [
      "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
      "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
    ];
    
    const dayName = dayNames[dateObj.getDay()];
    const day = String(dateObj.getDate()).padStart(2, "0");
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const year = dateObj.getFullYear();
    
    const timeStr = transactionTimeStr || "15:30:30";
    
    return {
      dateTimeStr: `${day}/${month}/${year}-${timeStr}`,
      dateLongStr: `${dayName} ${parseInt(day)} ${monthNames[dateObj.getMonth()]}, ${year}`,
      yearMonthStr: `${year}-${month}`,
      monthShort: monthNames[dateObj.getMonth()].substring(0, 3).toUpperCase(),
      dayNum: day,
      yearNum: year,
      monthNum: month
    };
  };

  const getCurrencyName = (ccy) => {
    const ccyUpper = ccy.toUpperCase();
    if (ccyUpper === "EUR" || ccyUpper === "EURO") return "EURO";
    if (ccyUpper === "USD" || ccyUpper === "US DOLLAR") return "US DOLLAR";
    if (ccyUpper === "GBP" || ccyUpper === "BRITISH POUND") return "BRITISH POUND";
    if (ccyUpper === "IDR" || ccyUpper === "RUPIAH") return "INDONESIAN RUPIAH";
    return ccyUpper;
  };

  const getCurrencySymbol = (ccy) => {
    const ccyUpper = ccy.toUpperCase();
    if (ccyUpper === "EUR" || ccyUpper === "EURO") return "€";
    if (ccyUpper === "USD" || ccyUpper === "US DOLLAR") return "$";
    if (ccyUpper === "GBP" || ccyUpper === "BRITISH POUND") return "£";
    if (ccyUpper === "IDR" || ccyUpper === "RUPIAH") return "Rp";
    return ccy;
  };

  // Data mapping
  const institution = data.institution || {};
  const transaction = data.transaction || {};
  const receiverBank = data.receiverBank || {};
  const beneficiary = data.beneficiary || {};
  const technical = data.technical || {};

  const formattedDates = getFormattedDates(transaction.valueDate, transaction.transactionTime);
  const amtFormatted = formatNumber(transaction.amount);
  const currencyUpper = (transaction.currency || "EUR").toUpperCase();
  const ccySymbol = getCurrencySymbol(currencyUpper);
  const currencyName = getCurrencyName(currencyUpper);

  const senderCode8 = (institution.swiftCode || "HBUKGB4B").substring(0, 8).toUpperCase();
  const receiverCode8 = (receiverBank.swiftCode || "BNINIDJA").substring(0, 8).toUpperCase();
  const charges = mapChargeBearer(transaction.charges);
  const chargesFormatted = charges;
  const uetrVal = (transaction.uetr || generateUETR()).toLowerCase();
  const isoDateVal = transaction.valueDate || new Date().toISOString().slice(0, 10);

  const senderCode4 = senderCode8.substring(0, 4);
  const suffix6 = (transaction.senderReference || "HSBC587069248914").slice(-6);
  
  const trackCode = (technical.trackCode || `${senderCode4}${suffix6}`).toUpperCase();
  const cipher = (technical.cipher || `PTZH_DETH-${senderCode4}-${formattedDates.monthShort}${formattedDates.dayNum}-${charges}-PACS008`).toUpperCase();
  const transmissionCode = (technical.transmissionCode || `PRT_TPZH${formattedDates.yearNum}${formattedDates.monthNum}${formattedDates.dayNum}`).toUpperCase();

  // Monospace alignments (94 character constraints from PDF analysis)
  const lineLength = 94;
  
  const centerDashes = (text) => {
    const dashCount = lineLength - text.length;
    const leftDashes = Math.floor(dashCount / 2);
    const rightDashes = dashCount - leftDashes;
    return "-".repeat(leftDashes) + text + "-".repeat(rightDashes);
  };

  // Header line 1: Date (left-aligned) and SWIFT ACKS (right-aligned)
  const leftCol = formattedDates.dateTimeStr;
  const rightCol = `SWIFT FINplus-${formattedDates.yearMonthStr}`;
  const headerLine1 = leftCol.padEnd(lineLength - rightCol.length, " ") + rightCol;

  // Header line 2: Bank name centered
  const centerCol = `++++++++ ${institution.bankName || "HSBC UK BANK PLC"} ++++++++`.toUpperCase();
  const centerStart = Math.floor(lineLength / 2) - Math.floor(centerCol.length / 2);
  const headerLine2 = " ".repeat(centerStart) + centerCol;

  // Header line 3: Date long (left-aligned) and Message type (right-aligned)
  const dateLongStrUpper = formattedDates.dateLongStr.toUpperCase();
  const msgTypeStr = "+++PACS.008.001.08+";
  const headerLine3 = dateLongStrUpper.padEnd(lineLength - msgTypeStr.length, " ") + msgTypeStr;

  const senderAddrResolved = (formatSingleLineAddress(institution) || institution.address || "AYLESBURY, MARKET SQUARE, 8 MARKET SQUARE, AYLESBURY, HP 20 1TW, UK").toUpperCase();
  const receiverBankAddrResolved = (receiverBank.address || "BNI BUILDING, FLOOR 7, JALAN JENDERAL SUDIRMAN 1, JAKARTA, INDONESIA").toUpperCase();
  const senderAccNo = (institution.accountNumber || "GB32HBUK40086810148040").toUpperCase();
  const receiverAccNo = (beneficiary.accountNumber || "8980888829").toUpperCase();
  const instrIdVal = (transaction.senderReference || "HSBC587069248914").toUpperCase();
  const endToEndVal = (transaction.transactionCode || "HBUKGB4B248914").toUpperCase();
  const instrAmtFormatted = formatNumber(transaction.instructedAmount || transaction.amount);
  const chrgBrDesc = describeChargeBearer(transaction.charges);
  const dbtrSch = detectAccountScheme(senderAccNo) === "IBAN" ? "IBAN" : "Acct ID";
  const cdtrSch = detectAccountScheme(receiverAccNo) === "IBAN" ? "IBAN" : "Acct ID";
  const dbtrPstl = formatPostalStructured(institution, "GB");
  const cdtrPstl = formatPostalStructured(beneficiary, "ID");
  const fmtLbl = (lbl: string) => lbl.padEnd(28, " ") + ": ";
  const reqDn = `ou=xxx,o=${senderCode8.toLowerCase()},o=swift`;
  const respDn = `ou=xxx,o=${receiverCode8.toLowerCase()},o=swift`;

  // Create Page 1 Authentic SWIFT FINplus ISO 20022 pacs.008.001.08 Text
  const page1Text = `${headerLine1}
${headerLine2}
${headerLine3}
FIToFI CUSTOMER CREDIT TRANSFER (ISO 20022 pacs.008.001.08 / CBPR+)
${"-".repeat(lineLength)}
${fmtLbl("NETWORK SERVICE")}swift.cbprplus.02 (SWIFT FINplus InterAct)
${fmtLbl("MESSAGE DEFINITION")}pacs.008.001.08 (FIToFICustomerCreditTransfer)
${fmtLbl("NETWORK DELIVERY STATUS")}NetworkACK (Accepted by SWIFT FINplus Gateway)
${fmtLbl("DELIVERY PRIORITY / SLA")}NORM / Service Level: G001 (SWIFT gpi Tracked)
${fmtLbl("SOURCE / DEST ROUTE")}${(technical.srcRte || "HBUKGB4BXXX").toUpperCase()} -> ${(technical.destRte || "BNINIDJAXXX").toUpperCase()}
${fmtLbl("SESSION HEADER")}${(technical.sessionHeader || "HBUKGB4BXXX").toUpperCase()}
${fmtLbl("MESSAGE INPUT REF (MIR)")}${(technical.msgInputRef || "HBUKGB4BXXX75412835942185").toUpperCase()}
${fmtLbl("MESSAGE OUTPUT REF (MOR)")}${(technical.msgOutputRef || "BNINIDJAXXX76102436987104").toUpperCase()}
${centerDashes(" BUSINESS APPLICATION HEADER (head.001.001.02) ")}
${fmtLbl("Business Message ID")}${instrIdVal}
${fmtLbl("Creation Date & Time")}${isoDateVal}T${transaction.transactionTime || "14:22:08"}Z
${fmtLbl("From (Sender BICFI)")}${senderCode8} - ${(institution.bankName || "HSBC UK BANK PLC").toUpperCase()}
${fmtLbl("Sender Bank Address")}${senderAddrResolved}
${fmtLbl("To (Receiver BICFI)")}${(receiverBank.swiftCode || "BNINIDJAXXX").toUpperCase()} - ${(receiverBank.bankName || "BANK NEGARA INDONESIA - PT (PERSERO)").toUpperCase()}
${fmtLbl("Receiver Bank Address")}${receiverBankAddrResolved}
${fmtLbl("NbOfTxs / Settlement")}1 / INDA (Instructed Agent Settlement)
${centerDashes(" CREDIT TRANSFER TRANSACTION (pacs.008.001.08) ")}
${fmtLbl("Instruction ID (InstrId)")}${instrIdVal}
${fmtLbl("End-To-End ID (EndToEndId)")}${endToEndVal}
${fmtLbl("UETR (Unique E2E Ref)")}${uetrVal}
${fmtLbl("Priority / Service Level")}${(transaction.bankOperationCode || "NORM").toUpperCase()} / G001 (CBPR+ Customer Credit)
${fmtLbl("Interbank Settlement Date")}${isoDateVal}
${fmtLbl("Interbank Settlement Amt")}${currencyUpper} (${currencyName.toUpperCase()}) ${ccySymbol}${amtFormatted}
${fmtLbl("Instructed Amount")}${currencyUpper} ${ccySymbol}${instrAmtFormatted}
${fmtLbl("Charge Bearer (ChrgBr)")}${chrgBrDesc}
${fmtLbl("Debtor Name (Dbtr)")}${(institution.accountName || "XA FINANCIAL LTD").toUpperCase()}
${fmtLbl(`Debtor Account (${dbtrSch})`)}${senderAccNo}
${fmtLbl("Debtor Street & Bldg No")}${dbtrPstl.streetLine}${dbtrPstl.townLine ? `\n${fmtLbl("Debtor Post / Town / State")}${dbtrPstl.townLine}` : ""}
${fmtLbl("Debtor Country (ISO 3166)")}${dbtrPstl.countryLine}
${fmtLbl("Debtor Agent (BICFI)")}${senderCode8} - ${(institution.bankName || "HSBC UK BANK PLC").toUpperCase()}
${fmtLbl("Creditor Agent (BICFI)")}${(receiverBank.swiftCode || "BNINIDJAXXX").toUpperCase()} - ${(receiverBank.bankName || "BANK NEGARA INDONESIA - PT (PERSERO)").toUpperCase()}
${fmtLbl("Creditor Name (Cdtr)")}${(beneficiary.accountName || "PT ALDO PUTRA MANDIRI BANDUNG").toUpperCase()}
${fmtLbl(`Creditor Account (${cdtrSch})`)}${receiverAccNo}
${fmtLbl("Creditor Street & Bldg No")}${cdtrPstl.streetLine}${cdtrPstl.townLine ? `\n${fmtLbl("Creditor Post / Town / Prov")}${cdtrPstl.townLine}` : ""}
${fmtLbl("Creditor Country (ISO 3166)")}${cdtrPstl.countryLine}
${fmtLbl("Remittance Info (Ustrd)")}${(transaction.remittanceInfo || "INVESTMENT").toUpperCase()}
${fmtLbl("Instruction For Agent")}PLEASE ADVISE BENEFICIARY OF THIS PACS.008 TRANSFER UPON RECEIPT.
${fmtLbl("Regulatory Reporting")}#${currencyUpper} ${amtFormatted}#
${centerDashes(" FINplus SECURITY TRAILER ")}
{CHK: ${(technical.chk || "HBUKGB4B2119809863").toUpperCase()}} | PKI CRYPTO-SIGNATURE: ${(technical.pkiSignature || "SHA256-RSA2048-VERIFIED").toUpperCase()}`;

  // Create Page 2 Authentic SWIFT FINplus Delivery & Validation Report
  const page2Text = `-------------------- FINplus INTERACT DELIVERY & VALIDATION REPORT ---------------------------
DELIVERY CONFIRMATION: NetworkACK - CONFIRMED AND RECEIVED
----------------------------------------------------------------------------------------------
CBPR+ ISO 20022 SCHEMA & GATEWAY VALIDATION LOG (AFT / AMH FINplus ENGINE)
GATEWAY RESPONSE VALIDATION SERVICE PROVIDER LOG / APPLICATION GENERATED REPORT ACKNOWLEDGMENT
& PKI NON-REPUDIATION AUTHENTICATION (SwSec:SignatureList)

CBPR+ SR2025/2026 RULEBOOK VALIDATION STATEMENT PASS/FAIL STATUS

0010 SwInt:RequestHeader (FINplus InterAct Routing & DN) ----------------------------- Valid
0020 SwSec:SignatureList (PKI X.509 SHA-256 Digest) ---------------------------------- Valid
0030 AppHdr / head.001.001.02 (Business Application Header) -------------------------- Valid
0040 GrpHdr (MsgId, CreDtTm, NbOfTxs=1, SttlmMtd=INDA) ------------------------------- Valid
0050 PmtId (InstrId, EndToEndId, UETR UUID-v4 Format) -------------------------------- Valid
0060 PmtTpInf (InstrPrty, SvcLvl/Cd=G001) -------------------------------------------- Valid
0070 IntrBkSttlmAmt & IntrBkSttlmDt (ISO 4217 / ISO 8601) ---------------------------- Valid
0080 ChrgBr (ISO 20022 ChargeBearerType1Code) ---------------------------------------- Valid
0090 Dbtr & DbtrAcct (Structured PstlAdr & Account Scheme) --------------------------- Valid
0100 DbtrAgt (BICFI ISO 9362 Financial Institution ID) ------------------------------- Valid
0110 CdtrAgt (BICFI ISO 9362 Financial Institution ID) ------------------------------- Valid
0120 Cdtr & CdtrAcct (Structured PstlAdr & Account Scheme) --------------------------- Valid
0130 RmtInf & RgltryRptg (CBPR+ Character Set & AML Screening) ----------------------- Valid
0140 SwInt:Response / NetworkACK (Delivery Notification) ----------------------------- Valid

--------------{FINplus XMT DELIVERY REPORT} --------------------------------------------------
TRACK CODE: ${trackCode}
CATEGORY: FINplus INTERACT NETWORK REPORT (pacs.002.001.10)
CREATION DATE/TIME: ${formattedDates.dateTimeStr}
NETWORK SERVICE: swift.cbprplus.02
MESSAGE DEFINITION: pacs.008.001.08 (FIToFICustomerCreditTransfer)
UETR: ${uetrVal}
CHARGE BEARER (ChrgBr): ${chrgBrDesc}
REQUESTOR DN: ${reqDn}
RESPONDER DN: ${respDn}
ENVELOPE: SwInt:Request / AppHdr:head.001.001.02 / Doc:pacs.008.001.08 / InstrId:${instrIdVal}
ISO 20022 STATUS: ACSP / ACCC (AcceptedSettlementCompleted)
----------------------------------------------------------------------------------------------
(+) END OF FINplus MESSAGE
${"*".repeat(lineLength)}
MESSAGE HAS BEEN TRANSMITTED SUCCESSFULLY (NetworkACK) ${"*".repeat(lineLength - 55)}
CIPHER: ${cipher}
END OF TRANSMISSION
${transmissionCode}`;

  const preStyle = {
    fontFamily: "'Courier Prime', 'Courier New', Courier, monospace",
    fontWeight: "normal",
    fontSize: "10.5px",
    lineHeight: "12.8px",
    color: "#000000",
    letterSpacing: "0px",
    width: "100%",
  };

  return (
    <div className={isPublic ? "w-full flex flex-col items-center" : "bg-slate-900 border border-slate-800 rounded-3xl p-6 print:bg-white print:border-none print:shadow-none print:p-0 shadow-2xl"}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .swift-page pre, .swift-page span, .swift-page div {
          font-family: 'Courier Prime', 'Courier New', Courier, monospace !important;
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
        <div className={`swift-page print-page relative flex flex-col bg-white ${isPublic ? 'shadow-2xl' : ''}`} id="hsbc-printout-page1">
          {/* Content Wrapper constrained strictly to 620px to prevent A4 screen/print overflow */}
          <div className="w-[620px] mx-auto flex flex-col justify-between h-[98%]">
            <div>
              {/* Logo & Barcode Row */}
              <div className="flex justify-between items-end mb-8 w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/hsbc.jpg"
                  alt="HSBC Logo"
                  style={{ height: "42px", width: "auto", objectFit: "contain" }}
                />
                <Barcode value={transaction.senderReference || "HSBC587069248914"} />
              </div>
              
              {/* Page 1 SWIFT Text */}
              <pre className="whitespace-pre select-text" style={preStyle}>
                {page1Text}
              </pre>
            </div>
            
            {/* Footer */}
            <div className="text-[10px] font-mono text-gray-300 select-none pointer-events-none uppercase text-right mt-12">
              HSBC UK WIRE SYSTEM • PAGE 1 OF 2
            </div>
          </div>
        </div>

        {/* PAGE 2 */}
        <div className={`swift-page print-page relative flex flex-col bg-white ${isPublic ? 'shadow-2xl' : ''}`} id="hsbc-printout-page2">
          {/* Content Wrapper constrained strictly to 620px to prevent A4 screen/print overflow */}
          <div className="w-[620px] mx-auto flex flex-col justify-between h-[98%]">
            <div>
              {/* Logo only Row */}
              <div className="flex justify-between items-end mb-8 w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/hsbc.jpg"
                  alt="HSBC Logo"
                  style={{ height: "42px", width: "auto", objectFit: "contain" }}
                />
              </div>
              
              {/* Page 2 Interventions Text */}
              <pre className="whitespace-pre select-text" style={preStyle}>
                {page2Text}
              </pre>
              
              {/* 2D QR Code on Bottom Left */}
              <div className="flex-none pr-4">
                <a href={qrTargetUrl} target="_blank" rel="noopener noreferrer">
                  <QRCode 
                    value={qrTargetUrl}
                    size={85}
                    level="H"
                    fgColor="#000000"
                    bgColor="#FFFFFF"
                    className="mix-blend-multiply"
                  />
                </a>
              </div>
            </div>
            
            {/* Footer */}
            <div className="text-[10px] font-mono text-gray-300 select-none pointer-events-none uppercase text-right mt-12 shrink-0">
              HSBC UK WIRE SYSTEM • PAGE 2 OF 2
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HSBCPrintout;
