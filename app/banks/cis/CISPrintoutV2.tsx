import React, { useEffect } from "react";

const BorderWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full h-full relative border-[8px] border-double border-black p-[4px] box-border">
    <div className="w-full h-full border-[3px] border-black px-8 py-6 relative flex flex-col box-border overflow-hidden">
      {children}
    </div>
  </div>
);

const CISPrintoutV2 = ({ data, onBack, isPublic = false }: { data: any, onBack?: () => void, isPublic?: boolean }) => {
  useEffect(() => {
    if (!isPublic) {
      document.body.classList.add("print-mode");
      return () => document.body.classList.remove("print-mode");
    }
  }, [isPublic]);

  const company = data.companyInfo || {};
  const bank = data.bankInfo || {};
  const meta = data.meta || {};

  const passportSrc = meta.passportImage || "/images/passport.png";
  const certificateSrc = meta.certificateImage || "/images/canvas.png";

  return (
    <div className={isPublic ? "w-full flex flex-col items-center" : "bg-slate-900 border border-slate-800 rounded-3xl p-6 print:bg-white print:border-none print:shadow-none print:p-0 shadow-2xl text-slate-100"}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
          }
          .cis-v2-sheet {
            width: 210mm !important;
            height: 296.5mm !important;
            min-height: 296.5mm !important;
            max-height: 296.5mm !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            background: white !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .cis-v2-sheet:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .cis-v2-page1 {
            padding: 12mm 14mm !important;
          }
          .cis-v2-appendix {
            padding: 10mm !important;
          }
        }
      `}} />

      {/* Back and Print buttons */}
      {!isPublic && (
        <div className="flex flex-wrap justify-between gap-3 mb-6 no-print">
          {onBack ? (
            <button
              onClick={onBack}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl font-bold transition-all duration-200 text-sm border border-slate-700"
            >
              ← Back to Form
            </button>
          ) : <div />}
          <button
            onClick={() => window.print()}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl font-bold transition-all duration-200 text-sm shadow-lg shadow-cyan-500/20"
          >
            🖨️ Print / Download PDF
          </button>
        </div>
      )}
      {isPublic && (
        <div className="flex justify-center mb-6 no-print w-full">
          <button
            onClick={() => window.print()}
            className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl font-bold transition-all duration-200 shadow-xl shadow-cyan-500/20 flex items-center gap-2"
          >
            <span className="text-xl">🖨️</span> Print / Download PDF
          </button>
        </div>
      )}

      {/* Pages Container */}
      <div
        className={`flex flex-col items-center gap-8 ${isPublic ? "my-0 print:my-0" : "my-4"} print:my-0 print:gap-0 ${isPublic ? "bg-transparent py-0" : "bg-slate-950/60 py-8 px-4 rounded-2xl"} print:bg-white print:p-0 w-full overflow-x-auto print:overflow-visible`}
      >
        {/* PAGE 1: CLIENT INFORMATION SHEET (CIS V2) */}
        <div
          className="cis-v2-sheet cis-v2-page1 w-[210mm] h-[297mm] shrink-0 mx-auto bg-white py-[12mm] px-[14mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden flex flex-col justify-between"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          <div>
            {/* Title */}
            <div className="text-center mb-4">
              <h1 className="text-2xl font-bold tracking-wide">CLIENT INFORMATION SHEET</h1>
            </div>

            {/* Subtitle */}
            <div className="mb-3 text-blue-600 font-semibold uppercase text-[13.5px]">
              COMPANY INFORMATION
            </div>

            {/* Table */}
            <table className="w-full border-collapse border border-black mb-4 text-[13px] leading-snug">
              <tbody>
                <tr className="border-b border-black">
                  <td className="w-1/3 border-r border-black py-1.5 px-3">Company Name:</td>
                  <td className="w-2/3 py-1.5 px-3 uppercase">{company.companyName}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Company Reg. Address:</td>
                  <td className="py-1.5 px-3 uppercase">{company.companyRegAddress}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Company Reg. No:</td>
                  <td className="py-1.5 px-3 uppercase">{company.companyRegNo}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Represented by:</td>
                  <td className="py-1.5 px-3 uppercase">{company.representedBy}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Title:</td>
                  <td className="py-1.5 px-3 uppercase">{company.title}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Passport №:</td>
                  <td className="py-1.5 px-3 uppercase">{company.passportNo}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Date of Issue:</td>
                  <td className="py-1.5 px-3 uppercase">{company.dateOfIssue}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Date of Expiry:</td>
                  <td className="py-1.5 px-3 uppercase">{company.dateOfExpiry}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Place of Issue:</td>
                  <td className="py-1.5 px-3 uppercase">{company.placeOfIssue}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Bank Name:</td>
                  <td className="py-1.5 px-3 uppercase">{bank.bankName}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Bank Address:</td>
                  <td className="py-1.5 px-3">{bank.bankAddress}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Swift Code:</td>
                  <td className="py-1.5 px-3 uppercase">{bank.swiftCode}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Account Number :</td>
                  <td className="py-1.5 px-3 uppercase">{bank.accountNumber}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">IBAN :</td>
                  <td className="py-1.5 px-3 uppercase">{bank.iban}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Account Name:</td>
                  <td className="py-1.5 px-3 uppercase">{bank.accountName}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="border-r border-black py-1.5 px-3">Bank Officer:</td>
                  <td className="py-1.5 px-3 uppercase">{bank.bankOfficer}</td>
                </tr>
                <tr>
                  <td className="border-r border-black py-1.5 px-3">Bank E-Mail:</td>
                  <td className="py-1.5 px-3 text-blue-600 underline">{bank.bankEmail}</td>
                </tr>
              </tbody>
            </table>

            {/* Oath */}
            <div className="mb-3 text-[13.5px] leading-snug">
              I, {company.representedBy}, hereby swear under penalty of perjury, that the information provided herein is accurate and true as of this date: <span className="text-blue-700 font-medium">{meta.oathDate}</span>
            </div>

            {/* Signature Section */}
            <div className="mb-1.5 text-[13.5px]">
              For and on behalf of {company.companyName}:
            </div>

            <div className="my-1.5 relative w-[320px] h-[110px]">
              <img
                src="/images/cis-v2-stamp.png"
                alt="Signature and Stamp"
                className="w-full h-full object-contain opacity-90 mix-blend-multiply"
              />
            </div>

            <div className="mt-2 text-[13.5px]">
              <div className="flex items-end mb-2">
                <span className="mr-2">Signature:</span>
                <span className="border-b border-black inline-block w-64 max-w-[300px]"></span>
              </div>
              <div>
                Name: {company.representedBy}
              </div>
            </div>
          </div>
        </div>

        {/* PAGE 2: APPENDIX B - PASSPORT COPY (Matching Gambar 1) */}
        <div
          className="cis-v2-sheet cis-v2-appendix w-[210mm] h-[297mm] shrink-0 mx-auto bg-white p-[10mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden"
          style={{ fontFamily: '"Arial Narrow", "Helvetica Condensed", Arial, sans-serif', fontStretch: "condensed" }}
        >
          <BorderWrapper>
            <div className="text-center mt-4 mb-5 font-bold uppercase text-[18px] tracking-wide leading-snug shrink-0">
              <div>APPENDIX B.</div>
              <div>PASSPORT COPY</div>
            </div>

            <div className="w-full flex-1 min-h-0 flex justify-center items-center py-2">
              <img
                src={passportSrc}
                alt="Passport Copy"
                className="max-w-[88%] max-h-full w-auto h-auto object-contain block mx-auto"
              />
            </div>
          </BorderWrapper>
        </div>

        {/* PAGE 3: APPENDIX C - CERTIFICATE OF REGISTRATION (Matching Gambar 2) */}
        <div
          className="cis-v2-sheet cis-v2-appendix w-[210mm] h-[297mm] shrink-0 mx-auto bg-white p-[10mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden"
          style={{ fontFamily: '"Arial Narrow", "Helvetica Condensed", Arial, sans-serif', fontStretch: "condensed" }}
        >
          <BorderWrapper>
            <div className="text-center mt-4 mb-4 font-bold uppercase text-[18px] tracking-wide leading-snug shrink-0">
              <div>APPENDIX C.</div>
              <div>CERTIFICATE OF REGISTRATION</div>
            </div>

            <div className="w-full flex-1 min-h-0 flex justify-center items-center py-1">
              <img
                src={certificateSrc}
                alt="Certificate of Registration"
                className="max-w-[92%] max-h-full w-auto h-auto object-contain block mx-auto"
              />
            </div>
          </BorderWrapper>
        </div>
      </div>
    </div>
  );
};

export default CISPrintoutV2;
