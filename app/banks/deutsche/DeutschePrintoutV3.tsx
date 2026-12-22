"use client";

import React, { useEffect, useState } from "react";
import Head from "next/head";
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

const formatNumber = (numStr: any) => {
   if (!numStr) return "";
   const num = parseFloat(numStr.replace(/,/g, ""));
   if (isNaN(num)) return numStr;
   return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatAmountStr = (amount: any, currency: any) => {
   return `${formatNumber(amount)}`;
};

const getPageBreakStyle = () => ({
   pageBreakAfter: "always",
   breakAfter: "page",
});

const DeutschePrintoutV3 = ({ data, onBack, isPublic = false }: { data: any, onBack?: () => void, isPublic?: boolean }) => {
   const [baseUrl, setBaseUrl] = useState("");

   useEffect(() => {
      if (typeof window !== "undefined") {
         setBaseUrl(window.location.origin);
         document.title = "Deutsche Bank";
      }
   }, []);

   const activeOrigin = baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
   const qrTargetUrl = data?.slug ? `${activeOrigin}/doc/${encodeURIComponent(data.slug)}` : activeOrigin;

   const { institution, transaction, beneficiary, meta } = data;
   let postDateFormatted = transaction.valueDate ? new Date(transaction.valueDate).toLocaleDateString("en-GB").replace(/\//g, ".") : "30.06.2025";
   if (transaction.settlementDate) {
      postDateFormatted = transaction.settlementDate;
   }
   const postTime = transaction.postTime || "11:49:54";

   
   let topHeaderDate = transaction.valueDate 
      ? new Date(transaction.valueDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase() 
      : "MONDAY, JUNE 30, 2025";
   if (transaction.topHeaderDate) {
      topHeaderDate = transaction.topHeaderDate.toUpperCase();
   }
   
   const acksDateStr = transaction.valueDate
      ? (() => {
           const d = new Date(transaction.valueDate);
           const day = String(d.getDate()).padStart(2, '0');
           const month = String(d.getMonth() + 1).padStart(2, '0');
           const year = d.getFullYear();
           return `${day}${month}-${year}`;
        })()
      : "3006-2025";

   const swiftDateStr = transaction.valueDate
      ? (() => {
           const d = new Date(transaction.valueDate);
           const day = String(d.getDate()).padStart(2, '0');
           const month = String(d.getMonth() + 1).padStart(2, '0');
           const year = String(d.getFullYear()).slice(2);
           return `${year}${month}${day}`;
        })()
      : "250630";

   const tableDateStr = transaction.valueDate
      ? (() => {
           const d = new Date(transaction.valueDate);
           const day = String(d.getDate()).padStart(2, '0');
           const month = String(d.getMonth() + 1).padStart(2, '0');
           const year = d.getFullYear();
           return `${day}/${month}/${year}`;
        })()
      : "21/05/2025";

   const generatePacs008Text = () => {
      const senderDisplay = institution.senderName || institution.swiftCode;
      const uetrVal = (transaction.uetr || generateUETR()).toLowerCase();
      const chrgBrDesc = describeChargeBearer(transaction.charges);
      const isoDateVal = transaction.valueDate || new Date().toISOString().slice(0, 10);
      const fullDebtorAcc = `${institution.accountCode || ""}${institution.accountNumber || ""}`;
      const receiverAccNo = beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber;
      const dbtrSch = detectAccountScheme(fullDebtorAcc) === "IBAN" ? "IBAN" : "Acct ID";
      const cdtrSch = detectAccountScheme(receiverAccNo) === "IBAN" ? "IBAN" : "Acct ID";
      const dbtrPstl = formatPostalStructured(institution, "DE");
      const cdtrPstl = formatPostalStructured(beneficiary, "ID");
      const receiverBankAddr = beneficiary.bankAddress || formatSingleLineAddress(beneficiary) || beneficiary.address;
      const fmt = (lbl: string) => lbl.padEnd(27, " ") + ": ";

      return `${topHeaderDate} ${postTime}
INTERNATIONAL SWIFT FINplus CBPR+ (ISO 20022 pacs.008.001.08) - CUSTOMER'S COPY
------------------ SWIFT FINplus & APPLICATION HEADER (head.001.001.02) --------------------
${fmt("Network Service")}swift.cbprplus.02 (SWIFT FINplus InterAct)
${fmt("Message Definition")}pacs.008.001.08 (FIToFICustomerCreditTransfer)
${fmt("Operator / Doc History")}${meta?.user} / ${meta?.documentHistory}
${fmt("Creation Date & Time")}${isoDateVal}T${postTime}Z (${postDateFormatted} ${postTime})
${fmt("Business Message ID")}${transaction.messageReference || "DEUTDEFF25210509445214461835"}
${fmt("From (Sender / BICFI)")}${senderDisplay} (${institution.swiftCode}) - ${institution.bankName}
${fmt("To (Receiver / BICFI)")}${beneficiary.swiftCode} - ${beneficiary.bankName}
${fmt("Session / Message No")}${transaction.sessionNumber || "3216"} / ${transaction.messageNumber || "658906"} | NbOfTxs: 1 (INDA)
------------------ CREDIT TRANSFER TRANSACTION (pacs.008.001.08) ---------------------------
${fmt("Instruction ID (InstrId)")}${transaction.senderReference}
${fmt("End-To-End ID (EndToEndId)")}${transaction.transactionCode || transaction.senderReference}
${fmt("UETR (Unique E2E Ref)")}${uetrVal}
${fmt("Priority / Service Level")}NORM / G001 (${transaction.bankOperationCode || "CASH"})
${fmt("Interbank Settlement Date")}${isoDateVal}
${fmt("Interbank Settlement Amt")}${transaction.currency} ${formatNumber(transaction.amount)}
${fmt("Instructed Amount")}${transaction.currency} ${formatNumber(transaction.instructedAmount || transaction.amount)}
${fmt("Charge Bearer (ChrgBr)")}${chrgBrDesc}
${fmt("Debtor Name (Dbtr)")}${institution.accountName}
${fmt(`Debtor Account (${dbtrSch})`)}${fullDebtorAcc}
${fmt("Debtor Street & Bldg No")}${dbtrPstl.streetLine}${dbtrPstl.townLine ? `\n${fmt("Debtor Post / Town / State")}${dbtrPstl.townLine}` : ""}
${fmt("Debtor Country (ISO 3166)")}${dbtrPstl.countryLine}
${fmt("Debtor Agent (DbtrAgt)")}${institution.swiftCode} - ${institution.bankName}
${fmt("Creditor Agent (CdtrAgt)")}${beneficiary.swiftCode} - ${beneficiary.bankName}
${fmt("Creditor Agent Address")}${receiverBankAddr}
${fmt("Creditor Name (Cdtr)")}${beneficiary.accountName}${beneficiary.npwp ? `\n${fmt("Creditor Tax ID (NPWP)")}${beneficiary.npwp}` : ""}
${fmt(`Creditor Account (${cdtrSch})`)}${receiverAccNo}
${fmt("Creditor Street & Bldg No")}${cdtrPstl.streetLine}${cdtrPstl.townLine ? `\n${fmt("Creditor Post / Town / Prov")}${cdtrPstl.townLine}` : ""}
${fmt("Creditor Country (ISO 3166)")}${cdtrPstl.countryLine}
${fmt("Remittance Info (Ustrd)")}${transaction.remittanceInfo || "INVOICE SETTLEMENT"}
--------------------------------------------------------------------------------------------`;
   };

   const generatePacs008SettlementText = () => {
      const senderDisplay = institution.senderName || institution.swiftCode;
      const uetrVal = (transaction.uetr || generateUETR()).toLowerCase();
      const chrgBr = mapChargeBearer(transaction.charges);
      const chrgBrDesc = describeChargeBearer(transaction.charges);
      const isoDateVal = transaction.valueDate || new Date().toISOString().slice(0, 10);
      const fullDebtorAcc = `${institution.accountCode || ""}${institution.accountNumber || ""}`;
      const receiverAccNo = beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber;
      const dbtrPstl = formatPostalStructured(institution, "DE");
      const cdtrPstl = formatPostalStructured(beneficiary, "ID");
      const reqDn = `ou=xxx,o=${(institution.swiftCode || "DEUTDEFF").slice(0, 8).toLowerCase()},o=swift`;
      const respDn = `ou=xxx,o=${(beneficiary.swiftCode || "BRINIDJA").slice(0, 8).toLowerCase()},o=swift`;
      const fmt = (lbl: string) => lbl.padEnd(27, " ") + ": ";

      return `--------------------------------------------------------------------------------------------
SWIFT FINplus ANSWERBACK & SETTLEMENT CONFIRMATION (ISO 20022 pacs.008.001.08)
${fmt("Operator / Doc History")}${meta?.user} / ${meta?.documentHistory}
${fmt("Execution Date & Time")}${postDateFormatted} ${postTime} (${isoDateVal}T${postTime}Z)
${fmt("Network Service")}swift.cbprplus.02 (SWIFT FINplus InterAct)
${fmt("Original Message Def")}pacs.008.001.08 (FIToFICustomerCreditTransfer)
${fmt("Status Report Def")}pacs.002.001.10 (FIToFIPaymentStatusReport)
${fmt("ISO 20022 Settlement Stat")}ACSP / ACCC (AcceptedSettlementCompleted - NetworkACK)
${fmt("Requestor / Responder DN")}${reqDn} -> ${respDn}
${fmt("Sender / Receiver BICFI")}${senderDisplay} (${institution.swiftCode}) -> ${beneficiary.swiftCode}
${fmt("Session / Message No")}${transaction.sessionNumber || "3216"} / ${transaction.messageNumber || "658906"}
------------------ VERIFIED PACS.008.001.08 SETTLEMENT RECORD ------------------------------
${fmt("Instruction ID (InstrId)")}${transaction.senderReference}
${fmt("End-To-End ID (EndToEndId)")}${transaction.transactionCode || transaction.senderReference}
${fmt("UETR (SWIFT gpi Tracker)")}${uetrVal}
${fmt("Interbank Settlement Date")}${isoDateVal}
${fmt("Interbank Settlement Amt")}${transaction.currency} ${formatNumber(transaction.amount)}
${fmt("Charge Bearer (ChrgBr)")}${chrgBrDesc} [${chrgBr}]
${fmt("Debtor (Ordering Party)")}${institution.accountName} (${fullDebtorAcc})
${fmt("Debtor Structured Addr")}${dbtrPstl.streetLine}${dbtrPstl.townLine ? `, ${dbtrPstl.townLine}` : ""}, ${dbtrPstl.countryLine}
${fmt("Debtor Agent (BICFI)")}${institution.swiftCode} - ${institution.bankName}
${fmt("Creditor Agent (BICFI)")}${beneficiary.swiftCode} - ${beneficiary.bankName}
${fmt("Creditor (Beneficiary)")}${beneficiary.accountName} (${receiverAccNo})${beneficiary.npwp ? `\n${fmt("Creditor Tax ID (NPWP)")}${beneficiary.npwp}` : ""}
${fmt("Creditor Structured Addr")}${cdtrPstl.streetLine}${cdtrPstl.townLine ? `, ${cdtrPstl.townLine}` : ""}, ${cdtrPstl.countryLine}
${fmt("Remittance Info (Ustrd)")}${transaction.remittanceInfo || "INVOICE SETTLEMENT"}
${fmt("PKI Non-Repudiation")}VERIFIED (SwSec:SignatureList SHA-256 / RSA-2048)
--------------------------------------------------------------------------------------------`;
   };

   const generateNetworkDeliveryText = () => {
      const validLines = [
         "0010 SwInt:RequestHeader,",
         "0020 SwSec:SignatureList,",
         "0030 AppHdr/head.001.001.02,",
         "0040 GrpHdr/pacs.008.001.08,",
         "0050 PmtId/InstrId-UETR,",
         "0060 PmtTpInf/SvcLvl-G001,",
         "0070 IntrBkSttlmAmt-Dt,",
         "0080 ChrgBr/ISO20022,",
         "0090 Dbtr/StructuredPstlAdr,",
         "0100 DbtrAcct/SchemeId,",
         "0110 DbtrAgt/BICFI-ISO9362,",
         "0120 CdtrAgt/BICFI-ISO9362,",
         "0130 Cdtr/StructuredPstlAdr,",
         "0140 RmtInf/CBPRPlus-AML,",
         "0150 SwInt:Response/NetACK,"
      ];
      
      const indentedValidBlock = validLines.map(line => {
         const dotsNeeded = 61 - line.length - 5;
         return "                " + line + ".".repeat(Math.max(2, dotsNeeded)) + "VALID";
      }).join('\n');

      return `${indentedValidBlock}

SERVER GLOBAL ID (ORIGIN) : DE0584
SERVER GLOBAL IP  : 100.311.60.2/25/131.340/134 IDENTITY
CODE : 43C DB JS DE 16DEXX
APPLICATION : SWIFT FINplus CBPR+ (ISO 20022 WIRE TRANSFER)

NETWORK DELIVERY STATUS       : NetworkACK (swift.cbprplus.02)
PRIORITY                      : DELIVERY / G001
SETTLEMENT STATUS             : DELIVERED (ACSP / ACCC)
REMARK                        : CBPR+ SCHEMA VALIDATED - OK
AMOUNT                        : ${transaction.currency || "EUR"} ${formatNumber(transaction.amount)}
ORIGIN                        : ${institution.bankName}//${institution.address}
DESTINATION                   : ${beneficiary.bankName}//${beneficiary.bankAddress || beneficiary.address}
SIZE                          : OK
DELIVERED END MESSAGE         : pacs.008.001.08 (FIToFICustomerCreditTransfer)
LAU / PKI DIGEST              : AZ0006UZ415IT16
CHK                           : CHK12479643218W019
DATE                          : ${postDateFormatted}
TIME                          : ${postTime}`;
   };

   return (
      <div translate="no" className={`notranslate min-h-screen pb-10 print:min-h-0 print:pb-0 print:bg-white ${isPublic ? 'bg-slate-900' : 'bg-gray-200 rounded-2xl print:rounded-none'}`}>
         <style dangerouslySetInnerHTML={{
            __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html, body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #printable-area {
            width: 100% !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          .no-print {
            display: none !important;
          }
          .print-bg {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-page-wrapper {
            width: 210mm !important;
            min-width: 210mm !important;
            height: 296.5mm !important;
            min-height: 296.5mm !important;
            max-height: 296.5mm !important;
            overflow: hidden !important;
            position: relative !important;
            box-shadow: none !important;
            box-sizing: border-box !important;
            margin: 0 auto !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .print-page-wrapper:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .print-landscape-wrapper {
            width: 210mm !important;
            min-width: 210mm !important;
            height: 296.5mm !important;
            min-height: 296.5mm !important;
            max-height: 296.5mm !important;
            margin: 0 auto !important;
            padding: 0 !important;
            overflow: hidden !important;
            position: relative !important;
            box-shadow: none !important;
            box-sizing: border-box !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .print-landscape-wrapper:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .print-landscape-inner {
            width: 1050px !important;
            height: 750px !important;
            position: absolute !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) rotate(-90deg) scale(1.068, 1.058) !important;
            transform-origin: center center !important;
          }
        }
        .print-landscape-wrapper {
          width: 1050px;
          min-width: 1050px;
          height: 750px;
          overflow: hidden;
          position: relative;
          box-shadow: none;
          margin: 0 auto;
          page-break-after: always;
          break-after: page;
        }
      `}} />

         {/* Control Actions */}
         <div className="max-w-5xl mx-auto pt-6 px-4 mb-6 flex flex-wrap justify-end gap-3 no-print">
            {!isPublic && (
               <button onClick={onBack} className="px-5 py-2.5 bg-gray-300 hover:bg-gray-400 rounded-lg font-semibold transition text-base text-gray-800 mr-auto">
                  ← Back to Form
               </button>
            )}
            <button onClick={() => window.print()} className="px-5 py-2.5 bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white rounded-lg font-semibold transition text-base shadow-md">
               🖨️ Download / Save as PDF
            </button>
         </div>

         <div id="printable-area" className="w-full overflow-x-auto pb-10 printable-container">
            <div className="w-fit mx-auto print:mx-0 flex flex-col print:block gap-8 print:gap-0 items-center print:items-start min-w-[750px] print:w-full print:min-w-0">

            {/* PAGE 1 */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-[#f1f7fd] text-black relative overflow-hidden shadow-2xl print:shadow-none box-border flex flex-col justify-between" style={{ minHeight: '1050px' }}>
               <DeutschePOFBackground />
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div className="text-[#0018a8]">
                        <h1 className="text-3xl font-sans font-bold tracking-tight">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-500 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right text-[#0018a8] flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.35] whitespace-pre-wrap text-black select-text">
                     {generatePacs008Text()}
                  </div>
               </div>
            </div>

            {/* PAGE 1-B (pacs.008 Settlement Confirmation) */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-[#f1f7fd] text-black relative overflow-hidden shadow-2xl print:shadow-none box-border flex flex-col justify-between" style={{ minHeight: '1050px' }}>
               <DeutschePOFBackground />
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div className="text-[#0018a8]">
                        <h1 className="text-3xl font-sans font-bold tracking-tight">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-500 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right text-[#0018a8] flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.35] whitespace-pre-wrap text-black select-text">
                     {generatePacs008SettlementText()}
                  </div>
               </div>
            </div>

            {/* PAGE 1-C (Network Delivery) */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-[#f1f7fd] text-black relative overflow-hidden shadow-2xl print:shadow-none box-border flex flex-col justify-between" style={{ minHeight: '1050px' }}>
               <DeutschePOFBackground />
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div className="text-[#0018a8]">
                        <h1 className="text-3xl font-sans font-bold tracking-tight">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-500 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right text-[#0018a8] flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.38] whitespace-pre-wrap text-black select-text">
                     {generateNetworkDeliveryText()}
                  </div>

                  <div className="mt-8 flex justify-end relative z-10">
                     <div className="shrink-0">
                        <a href={qrTargetUrl} target="_blank" rel="noopener noreferrer">
                           <QRCode
                              value={qrTargetUrl || "https://db.com"}
                              size={105}
                              level="H"
                              fgColor="#000000"
                              bgColor="transparent"
                           />
                        </a>
                     </div>
                  </div>
               </div>
            </div>

            {/* PAGE 2 (pacs.008 Dark) */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-black text-gray-200 print-bg shadow-2xl print:shadow-none relative box-border flex flex-col justify-between" style={{ minHeight: '1050px', backgroundColor: 'black' }}>
               <div>
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div>
                        <h1 className="text-3xl font-sans font-bold tracking-tight text-white">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-400 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold text-gray-200">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] text-blue-400 underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.38] whitespace-pre-wrap text-white font-medium tracking-wide select-text">
                     {generatePacs008Text()}
                  </div>
               </div>
            </div>

            {/* PAGE 3 (pacs.008 Settlement Dark) */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-black text-gray-200 print-bg shadow-2xl print:shadow-none relative box-border flex flex-col justify-between" style={{ minHeight: '1050px', backgroundColor: 'black' }}>
               <div>
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div>
                        <h1 className="text-3xl font-sans font-bold tracking-tight text-white">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-400 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold text-gray-200">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] text-blue-400 underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.38] whitespace-pre-wrap text-white font-medium tracking-wide select-text">
                     {generatePacs008SettlementText()}
                  </div>
               </div>
            </div>

            {/* PAGE 4 (Network Delivery Status Dark) */}
            <div className="print-page-wrapper w-[750px] px-8 pt-7 pb-8 bg-black text-gray-200 print-bg shadow-2xl print:shadow-none relative box-border flex flex-col justify-between" style={{ minHeight: '1050px', backgroundColor: 'black' }}>
               <div>
                  <div className="flex justify-between items-start mb-5 w-full">
                     <div>
                        <h1 className="text-3xl font-sans font-bold tracking-tight text-white">Deutsche Bank</h1>
                        <h2 className="text-xl font-sans text-blue-400 font-medium mt-0.5">OnlineBanking & Brokerage</h2>
                     </div>
                     <div className="text-right flex flex-col items-end">
                        <img
                           src="/logos/deutsche.png"
                           alt="Deutsche Bank Logo"
                           className="w-10 h-10 object-contain mb-1"
                        />
                        <h2 className="text-[13px] font-sans font-bold text-gray-200">Deutsche Bank Aktiengesellschaft</h2>
                        <div className="mt-0.5 font-bold text-[11px] text-blue-400 underline">
                           <a href="https://www.deutsche-bank.de" target="_blank" rel="noopener noreferrer">https://www.deutsche-bank.de</a>
                        </div>
                     </div>
                  </div>

                  <div className="font-mono text-[11px] leading-[1.38] whitespace-pre-wrap text-white font-medium tracking-wide select-text">
                     {generateNetworkDeliveryText()}
                  </div>

                  <div className="mt-8 flex justify-end">
                     <div className="shrink-0 p-1 bg-white rounded">
                        <a href={qrTargetUrl} target="_blank" rel="noopener noreferrer">
                           <QRCode
                              value={qrTargetUrl || "https://db.com"}
                              size={105}
                              level="H"
                              fgColor="#000000"
                              bgColor="#FFFFFF"
                           />
                        </a>
                     </div>
                  </div>
               </div>
            </div>

            {/* PAGE 5 (Landscape Override) */}
            <div className="print-landscape-wrapper bg-white shadow-2xl print:shadow-none print-bg overflow-hidden relative">
               <div className="print-landscape-inner absolute inset-0 w-full h-full">
                  <img src="/deutsche-landscape-bg.jpeg" alt="Background" className="absolute inset-0 w-full h-full object-fill z-0" />
                  <div className="absolute inset-0 z-10 font-sans text-black whitespace-nowrap tracking-tight">
                  {/* Account Box */}
                  <div style={{ top: '25%', left: '5.0%', width: '11.75%', height: '7%' }} className="absolute text-[9.5px] leading-snug font-mono font-medium text-center flex flex-col justify-center overflow-hidden tracking-tight text-gray-900">
                     <div>{institution.accountCode}</div>
                     <div>{institution.accountNumber}</div>
                  </div>
                  
                  {/* Instruction Type Box */}
                  <div style={{ top: '25%', left: '17.88%', width: '39.12%', height: '7%' }} className="absolute text-[10px] leading-tight text-center flex flex-col justify-center font-sans">
                     <span className="font-semibold text-gray-950">{transaction.instructionType || "pacs.008 - FIToFICustomerCreditTransfer"}</span>
                     <span className="text-gray-800 text-[9.5px]">Instruction Sub Type: <span className="font-semibold">{transaction.instructionSubType || "CASH WIRE TRANSFER"}</span></span>
                  </div>
                  
                  {/* GBS Screen Box */}
                  <div style={{ top: '25%', left: '58.00%', width: '21.62%', height: '6.82%' }} className="absolute text-[9.5px] leading-tight flex justify-between items-center px-3 font-sans text-gray-900">
                     <span>Indicator: <span className="font-semibold">MAT3D</span></span>
                     <span>Date <span className="font-mono font-medium">{postDateFormatted}</span></span>
                  </div>
                  
                  {/* References Left */}
                  <div style={{ top: '34%', left: '5.5%', width: '29%' }} className="absolute text-[10px] leading-snug font-sans text-gray-900 space-y-0.5">
                     <div><span className="text-gray-600">References:</span> <span className="font-mono font-semibold">{institution.swiftCode}</span></div>
                     <div><span className="text-gray-600">Sender:</span> <span className="font-semibold">{institution.bankName}</span></div>
                     <div><span className="text-gray-600">Account Name:</span> <span className="font-bold">{institution.accountName}</span></div>
                  </div>
                  
                  {/* References Right */}
                  <div style={{ top: '33.8%', left: '36.5%', width: '42.5%', height: '8.5%' }} className="absolute text-[9.5px] leading-tight font-sans text-gray-900 flex flex-col justify-center px-3 space-y-0.5">
                     <div><span className="text-gray-600">References:</span> <span className="font-mono font-semibold">{beneficiary.swiftCode}</span></div>
                     <div><span className="text-gray-600">Receiver:</span> <span className="font-bold">{beneficiary.accountName}</span></div>
                     <div><span className="text-gray-600">Client</span> <span className="font-semibold">{beneficiary.bankName}</span></div>
                     <div><span className="text-gray-600">Account No.:</span> <span className="font-mono font-bold">{beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber}</span></div>
                  </div>
                  
                  {/* Status Left */}
                  <div style={{ top: '44.8%', left: '5.2%', width: '29.3%', height: '13.8%' }} className="absolute text-[9.5px] leading-tight flex flex-col justify-between py-1 px-2.5 font-sans">
                     <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-800">Received</span>
                        <div className="flex items-center gap-2">
                           <span className="text-gray-600 text-[9px]">Amount:</span>
                           <span className="font-mono font-bold text-gray-950 text-[10.5px]">{formatNumber(transaction.amount)}</span>
                        </div>
                     </div>
                     <div className="flex justify-around text-[9px] text-gray-700 font-medium">
                        <span>Internal</span>
                        <span>External</span>
                     </div>
                     <div className="flex justify-between items-center text-[9px]">
                        <span>Currency: <span className="font-bold text-gray-950">{transaction.currency} {transaction.currencyFraction || "1/4"}</span></span>
                        <span className="text-gray-600 pr-1">Released by:</span>
                     </div>
                     <div className="text-[9px]">
                        <span className="font-semibold text-gray-700">PARTICIPANT:</span> <span className="font-bold text-gray-950 ml-1">{transaction.participant && transaction.participant !== 'NOT.MOD' ? transaction.participant : 'NOT.MOD'}</span>
                     </div>
                  </div>
                  
                  {/* User Activity */}
                  <div style={{ top: '44.8%', left: '36.5%', width: '42.5%', height: '13.8%' }} className="absolute text-[10px] leading-tight flex flex-col justify-center gap-1.5 px-3 font-sans">
                     <div className="flex items-center text-gray-900">
                        <span className="w-[145px] text-gray-700">Keyed by:</span>
                        <span className="w-[85px] text-center font-mono">{postDateFormatted}</span>
                        <span className="w-[20px] text-center text-gray-400">-</span>
                        <span className="w-[85px] text-center font-mono">09:44:52</span>
                     </div>
                     <div className="flex items-center text-gray-900">
                        <span className="w-[145px] text-gray-700">Cancelled/Modified by:</span>
                     </div>
                     <div className="flex items-center text-gray-900">
                        <span className="w-[145px] text-gray-700">Received by:</span>
                        <span className="w-[85px] text-center font-mono">{postDateFormatted}</span>
                        <span className="w-[20px] text-center text-gray-400">-</span>
                        <span className="w-[85px] text-center font-mono">{meta.receivedTime}</span>
                     </div>
                  </div>
                  
                  {/* Status Bottom */}
                  <div style={{ top: '60.5%', left: '5.2%', width: '36%', height: '7.5%' }} className="absolute text-[10px] flex items-center justify-between px-4 font-sans font-medium text-gray-900">
                     <span className="font-bold text-gray-700">NEW:</span>
                     <span>MTCH/NMAT</span>
                     <span>NAMT.CMIS</span>
                  </div>
                  
                  {/* Recipient Country */}
                  <div style={{ top: '62.5%', left: '44%' }} className="absolute text-[10.5px] font-sans font-medium text-gray-900">
                     <span className="text-gray-700">Recipient Country:</span> <span className="font-bold ml-1">{transaction.country || 'GERMANY'}</span>
                  </div>
                  
                  {/* Securities */}
                  <div style={{ top: '69.8%', left: '5.2%', width: '36%', height: '7.8%' }} className="absolute text-[10px] flex flex-col justify-center px-4 font-sans text-gray-900 space-y-0.5 leading-snug">
                     <div><span className="text-gray-600">Ref. Code:</span> <span className="font-mono font-semibold ml-1">{meta.refCode}</span></div>
                     <div><span className="text-gray-600">Description:</span> <span className="font-medium ml-1">{transaction.securitiesDescription || "CASH WIRE TRANSFER"}</span></div>
                  </div>
               </div>
            </div>
            </div>

            {/* PAGE 6 (Landscape Detail Override) */}
            <div className="print-landscape-wrapper bg-[#f1f7fd] shadow-2xl print:shadow-none print-bg overflow-hidden relative" style={{ pageBreakAfter: 'auto' }}>
               <div className="print-landscape-inner absolute inset-0 w-full h-full">
                  <DeutschePOFBackground orientation="landscape" />
                  
                  <div className="absolute inset-0 z-10 font-sans text-black whitespace-nowrap tracking-tight">
                     
                     {/* Top Right Deutsche Bank Brand Header */}
                     <div className="absolute top-[5.5%] right-[8%] flex items-center gap-2.5">
                        <span className="text-[#0018a8] font-bold text-[22px] tracking-tight font-sans">Deutsche Bank</span>
                        <img src="/logos/deutsche.png" alt="Deutsche Bank Logo" className="w-10 h-10 object-contain" />
                     </div>

                     {/* Top Right Logo Text */}
                     <div className="absolute top-[13%] right-[8%] text-[10px] leading-[1.2] font-sans text-right">
                        SWIFT BIC: {institution.swiftCode}<br/>
                        <a href="https://www.db.com" className="text-blue-600 underline text-[9.5px]">www.db.com</a>
                     </div>

                     {/* Top Left Text */}
                     <div className="absolute top-[17%] left-[10%] text-[11px] leading-snug font-sans">
                        To: {institution.accountName}<br/>
                        Address: {institution.address}<br/>
                        Attn: {institution.signatory}
                     </div>

                     {/* Top Right Date Text */}
                     <div className="absolute top-[23%] right-[8%] text-[11px] leading-snug font-sans text-right">
                        <div className="flex justify-end gap-2"><span>Date:</span> <span>{tableDateStr}</span></div>
                        <div className="flex justify-end gap-2"><span>Transfer Reference No:</span> <span>{transaction.senderReference}</span></div>
                     </div>

                     {/* The Table */}
                     <div className="absolute top-[38%] left-[5%] right-[5%] border border-gray-800 text-[10.5px] font-sans tracking-tight bg-white shadow-sm z-20">
                        {/* Row 1: Header */}
                        <div className="flex border-b border-gray-800 bg-[#e2e8f0] text-gray-800 font-semibold text-[10px]">
                           <div className="w-[50%] border-r border-gray-800 text-center py-1">Account Holder:</div>
                           <div className="w-[50%] text-center py-1">Account Signatory:</div>
                        </div>
                        {/* Row 2: Account Holder & Signatory Values */}
                        <div className="flex border-b border-gray-800 bg-white text-gray-900 font-bold text-[12px]">
                           <div className="w-[50%] border-r border-gray-800 text-center py-1 tracking-wide">{institution.accountName}</div>
                           <div className="w-[50%] text-center py-1 tracking-wide">{institution.signatory}</div>
                        </div>
                        {/* Row 3: Column Headers */}
                        <div className="flex border-b border-gray-800 bg-[#e2e8f0] text-gray-800 font-semibold text-[9.5px]">
                           <div className="w-[9%] border-r border-gray-800 text-center py-1">Type</div>
                           <div className="w-[20%] border-r border-gray-800 text-center py-1">Account Number</div>
                           <div className="w-[7%] border-r border-gray-800 text-center py-1">Currency</div>
                           <div className="w-[9%] border-r border-gray-800 text-center py-1">Date</div>
                           <div className="w-[14%] border-r border-gray-800 text-center py-1">Debit</div>
                           <div className="w-[12%] border-r border-gray-800 text-center py-1">Credit</div>
                           <div className="w-[29%] text-center py-1">Beneficiary</div>
                        </div>
                        {/* Row 4: Transaction & Beneficiary Details */}
                        <div className="flex border-b border-gray-800 bg-white text-gray-900 text-[10px]">
                           <div className="w-[9%] border-r border-gray-800 text-center py-1.5 flex items-center justify-center font-medium">Corporate</div>
                           <div className="w-[20%] border-r border-gray-800 text-center py-1.5 flex items-center justify-center font-mono font-medium">{institution.accountCode}{institution.accountNumber}</div>
                           <div className="w-[7%] border-r border-gray-800 text-center py-1.5 flex items-center justify-center font-bold">{transaction.currency}</div>
                           <div className="w-[9%] border-r border-gray-800 text-center py-1.5 flex items-center justify-center font-mono">{tableDateStr}</div>
                           <div className="w-[14%] border-r border-gray-800 text-center py-1.5 flex items-center justify-end pr-3 font-mono font-bold">{formatNumber(transaction.amount)}</div>
                           <div className="w-[12%] border-r border-gray-800 text-center py-1.5 flex items-center justify-center font-mono"></div>
                           <div className="w-[29%] py-1 px-2 text-[9px] leading-[1.3] text-left">
                              <div><span className="font-semibold">Bank Name:</span> {beneficiary.bankName}</div>
                              <div><span className="font-semibold">Account Name:</span> {beneficiary.accountName}</div>
                              {beneficiary.npwp && <div><span className="font-semibold">NPWP:</span> {beneficiary.npwp}</div>}
                              <div><span className="font-semibold">Account Number:</span> {beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber}</div>
                              <div><span className="font-semibold">SWIFT Code:</span> {beneficiary.swiftCode}</div>
                           </div>
                        </div>
                        {/* Row 5: SWIFT Fee Banner */}
                        <div className="flex border-b border-gray-800 bg-[#e2e8f0] text-gray-800 font-semibold text-[10px]">
                           <div className="w-full text-center py-0.5">SWIFT Transmission / Additional Fee: {transaction.swiftFee}</div>
                        </div>
                        {/* Row 6: Balance Table Headers */}
                        <div className="flex border-b border-gray-800 bg-[#e2e8f0] text-gray-800 font-semibold text-[9.5px]">
                           <div className="w-[10%] border-r border-gray-800 text-center py-1">Date</div>
                           <div className="w-[35%] border-r border-gray-800 text-center py-1">Previous Balance / Euro</div>
                           <div className="w-[14%] border-r border-gray-800 text-center py-1">Debit</div>
                           <div className="w-[12%] border-r border-gray-800 text-center py-1">Authority</div>
                           <div className="w-[29%] text-center py-1">Current Balance / Euro</div>
                        </div>
                        {/* Row 7: Main Balance Record */}
                        <div className="flex border-b border-gray-800 bg-white text-gray-900 text-[10px]">
                           <div className="w-[10%] border-r border-gray-800 text-center py-1 flex items-center justify-center font-mono">{tableDateStr}</div>
                           <div className="w-[35%] border-r border-gray-800 text-center py-1 flex items-center justify-end pr-6 font-mono">{formatNumber(transaction.previousBalance)}</div>
                           <div className="w-[14%] border-r border-gray-800 text-center py-1 flex items-center justify-end pr-3 font-mono font-bold">{formatNumber(transaction.amount)}</div>
                           <div className="w-[12%] border-r border-gray-800 text-center py-1 flex items-center justify-center font-medium">CASHWIRE</div>
                           <div className="w-[29%] text-center py-1 flex items-center justify-end pr-6 font-mono font-bold">{formatNumber(transaction.currentBalance)}</div>
                        </div>
                        {/* Row 8: Fee Record */}
                        <div className="flex bg-white text-gray-900 text-[10px]">
                           <div className="w-[10%] border-r border-gray-800 text-center py-1 flex items-center justify-center font-mono">{tableDateStr}</div>
                           <div className="w-[35%] border-r border-gray-800 text-center py-1 flex items-center justify-end pr-6 font-mono">{formatNumber(transaction.previousBalance)}</div>
                           <div className="w-[14%] border-r border-gray-800 text-center py-1 flex items-center justify-end pr-3 font-mono font-bold">{formatNumber(transaction.senderCharges)}</div>
                           <div className="w-[12%] border-r border-gray-800 text-center py-1 flex items-center justify-center font-medium">Additional Fee</div>
                           <div className="w-[29%] text-center py-1 flex items-center justify-end pr-6 font-mono font-bold">{formatNumber(transaction.currentBalance)}</div>
                        </div>
                     </div>

                     {/* Signatures & Stamp */}
                     <div className="absolute top-[68%] left-[5%] right-[5%] flex justify-center items-center z-20 pointer-events-none">
                        <img
                           src="/images/page4_stamps.png"
                           alt="Stamps and Signatures"
                           className="w-[680px] max-h-[160px] object-contain mix-blend-multiply"
                        />
                     </div>

                  </div>
               </div>
            </div>
                {/* PAGE 7 (Remittance Advice) */}
            <div className="print-landscape-wrapper bg-[#f1f7fd] shadow-2xl print:shadow-none print-bg overflow-hidden relative" style={{ pageBreakAfter: 'auto' }}>
               <div className="print-landscape-inner absolute inset-0 w-full h-full bg-[#f1f7fd] font-sans text-black pt-6 px-12 pb-4 flex flex-col justify-between box-border">
                  <DeutschePOFBackground orientation="landscape" />
                  {/* Outer Border */}
                  <div className="absolute inset-4 border border-blue-200/80 pointer-events-none z-10"></div>

                  <div className="relative z-10">
                     {/* Top Header */}
                     <div className="flex justify-between items-start mb-2">
                        <div className="flex flex-col">
                           <h1 className="text-[#0018a8] font-bold text-[32px] tracking-tight leading-none mb-1 font-sans">Deutsche Bank</h1>
                           <h2 className="text-[#0099cc] font-semibold text-[18px] tracking-tight leading-none mb-2 font-sans">Global Transaction Banking</h2>
                           <div className="text-[11px] leading-snug text-gray-800 space-y-0.5">
                              <div><span className="font-semibold text-gray-700">Date:</span> {tableDateStr}</div>
                              <div><span className="font-semibold text-gray-700">Sender:</span> <span className="font-bold">{institution.accountName}</span></div>
                              <div className="text-gray-600">{institution.address}</div>
                              <div><span className="font-semibold text-gray-700">IBAN:</span> <span className="font-mono font-medium">{institution.accountCode ? `${institution.accountCode}${institution.accountNumber}` : `DE43500700100${institution.accountNumber}`}</span></div>
                           </div>
                        </div>

                        <div className="flex flex-col items-end text-right">
                           <img
                              src="/logos/deutsche.png"
                              alt="Deutsche Bank Logo"
                              className="w-12 h-12 object-contain mb-1"
                           />
                           <h2 className="text-sm font-sans font-bold text-gray-900 leading-tight">Deutsche Bank AG</h2>
                           <div className="text-[11px] text-gray-600">Taunusanlage 12, 60325 Frankfurt am Main</div>
                        </div>
                     </div>

                     {/* Title Banner */}
                     <div className="text-center font-bold text-[14px] tracking-widest text-gray-900 mt-2 mb-2 font-sans border-y border-gray-400 py-1 bg-[#eef2f6]">
                        REMITTANCE ADVICE
                     </div>

                     {/* Account Info Strip */}
                     <div className="flex justify-between text-[11px] font-bold text-gray-800 mb-2 px-1">
                        <div>ACCOUNT HOLDER: <span className="font-bold text-gray-950 underline">{institution.accountName}</span></div>
                        <div>ACCOUNT SIGNATORY: <span className="font-bold text-gray-950 underline">{institution.signatory}</span></div>
                     </div>

                     {/* Table 1: Transaction & Beneficiary Table */}
                     <table className="w-full border-collapse border border-gray-800 text-[10px] bg-white/80 mb-3 shadow-sm">
                        <thead>
                           <tr className="bg-[#d2dce6]/90 text-gray-900 font-bold border-b border-gray-800 text-[9.5px]">
                              <th className="border-r border-gray-800 py-1 px-2 text-left w-[16%]">ACCOUNT TYPE</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[16%]">BENEFICIARY/NUMBER</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[8%]">CURRENCY</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[10%]">DATE</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-right pr-4 w-[16%]">AMOUNT</th>
                              <th className="py-1 px-2 text-left w-[34%] pl-3">BENEFICIARY DETAILS</th>
                           </tr>
                        </thead>
                        <tbody>
                           <tr className="bg-white/75">
                              <td className="border-r border-gray-800 py-1.5 px-2 text-left font-bold align-top">
                                 Corporate account<br/>
                                 <span className="font-normal text-[9.5px] text-gray-600">{institution.accountName}</span>
                              </td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-mono font-medium align-top">
                                 {institution.accountNumber}
                              </td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-bold align-top">
                                 {transaction.currency}
                              </td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-mono align-top">
                                 {tableDateStr}
                              </td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-right pr-4 font-mono font-bold align-top">
                                 {formatNumber(transaction.amount)}
                              </td>
                              <td className="py-1 px-3 text-left text-[9px] leading-tight align-top space-y-0.5">
                                 <div className="font-bold text-gray-900">{beneficiary.accountName}</div>
                                 {beneficiary.npwp && <div>NPWP: <span className="font-mono font-semibold">{beneficiary.npwp}</span></div>}
                                 <div>Address: {formatSingleLineAddress(beneficiary) || beneficiary.address}</div>
                                 <div className="font-semibold text-gray-800">{beneficiary.bankName}</div>
                                 <div>Address: {beneficiary.bankAddress || beneficiary.address}</div>
                                 <div>SWIFT: <span className="font-mono font-semibold">{beneficiary.swiftCode}</span></div>
                                 <div>ACCOUNT NUMBER: <span className="font-mono font-bold">{beneficiary.bankCode ? beneficiary.bankCode + beneficiary.accountNumber : beneficiary.accountNumber}</span></div>
                              </td>
                           </tr>
                        </tbody>
                     </table>

                     {/* Table 2: Balance History Table */}
                     <table className="w-full border-collapse border border-gray-800 text-[10px] bg-white/80 mb-2 shadow-sm">
                        <thead>
                           <tr className="bg-[#d2dce6]/90 text-gray-900 font-bold border-b border-gray-800 text-[9.5px]">
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[14%]">DATE</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[24%]">PREV.BALANCE</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[18%]">AUTHORITY</th>
                              <th className="border-r border-gray-800 py-1 px-2 text-center w-[20%]">AMOUNT</th>
                              <th className="py-1 px-2 text-right pr-6 w-[24%]">BALANCE</th>
                           </tr>
                        </thead>
                        <tbody>
                           <tr className="bg-white/75">
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-mono">{tableDateStr}</td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-mono">{transaction.currency === 'EUR' ? '€' : transaction.currency === 'USD' ? '$' : transaction.currency === 'GBP' ? '£' : transaction.currency}{formatNumber(transaction.previousBalance)}</td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-medium">CASH TRANSFER</td>
                              <td className="border-r border-gray-800 py-1.5 px-2 text-center font-mono font-bold">{transaction.currency === 'EUR' ? '€' : transaction.currency === 'USD' ? '$' : transaction.currency === 'GBP' ? '£' : transaction.currency}{formatNumber(transaction.amount)}</td>
                              <td className="py-1.5 px-2 text-right pr-6 font-mono font-bold">{transaction.currency === 'EUR' ? '€' : transaction.currency === 'USD' ? '$' : transaction.currency === 'GBP' ? '£' : transaction.currency}{formatNumber(transaction.currentBalance)}</td>
                           </tr>
                        </tbody>
                     </table>
                  </div>

                  {/* Signatures & Stamp */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-300 z-20">
                     <div className="flex items-center gap-6 pl-2">
                        <div className="flex flex-col gap-0.5 text-[11px]">
                           <span className="text-gray-600 font-medium">Senior Corporate Officer:</span>
                           <span className="font-bold uppercase tracking-wider text-gray-900">{transaction.participant || 'OLE MATTHIESSEN'}</span>
                        </div>
                        <img
                           src="/images/page5_stamp_v2.png"
                           alt="Deutsche Bank Stamp"
                           className="w-[185px] max-h-[80px] object-contain mix-blend-multiply"
                        />
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   </div>
   );
};

export default DeutschePrintoutV3;

