import React, { useEffect } from "react";

const BorderWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full h-full relative border-[8px] border-double border-black p-[4px] box-border">
    <div className="w-full h-full border-[3px] border-black px-7 py-5 relative flex flex-col box-border overflow-hidden">
      {children}
    </div>
  </div>
);

const CISPrintout = ({ data, onBack, isPublic = false }: { data: any, onBack?: () => void, isPublic?: boolean }) => {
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
          .cis-sheet {
            width: 210mm !important;
            height: 296.5mm !important;
            min-height: 296.5mm !important;
            max-height: 296.5mm !important;
            padding: 10mm !important;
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
          .cis-sheet:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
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
        {/* PAGE 1: APPENDIX A */}
        <div
          className="cis-sheet w-[210mm] h-[297mm] shrink-0 mx-auto bg-white p-[10mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden"
          style={{ fontFamily: '"Arial Narrow", "Helvetica Condensed", Impact, Arial, sans-serif', fontStretch: "condensed" }}
        >
          <BorderWrapper>
            {/* Header / Logo */}
            <div className="w-full flex justify-start mb-3 mt-1 shrink-0">
              <img
                src="/images/pat.png"
                alt="PAT Logo"
                className="max-w-[430px] h-[54px] w-auto object-contain object-left"
              />
            </div>

            {/* Title */}
            <div className="text-center mb-4 shrink-0">
              <h1 className="text-2xl font-bold tracking-widest" style={{ transform: "scaleY(1.18)" }}>
                CLIENT INFORMATION SHEET
              </h1>
            </div>

            {/* Subtitle */}
            <div className="text-center mb-3 font-bold uppercase text-[15px] tracking-wide leading-tight shrink-0">
              <div>APPENDIX A.</div>
              <div>COMPANY INFORMATION</div>
            </div>

            {/* Table */}
            <table className="w-full border-collapse border-2 border-black text-[12.5px] font-bold tracking-wide leading-snug">
              <tbody>
                <tr className="border-b-2 border-black">
                  <td className="w-1/3 border-r-2 border-black py-[3.5px] px-2 uppercase">COMPANY NAME:</td>
                  <td className="w-2/3 py-[3.5px] px-2 uppercase">{company.companyName}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">COMPANY REG. ADDRESS:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.companyRegAddress}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">COMPANY REG. NO:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.companyRegNo}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">REPRESENTED BY:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.representedBy}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">TITLE:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.title}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">PASSPORT №:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.passportNo}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">DATE OF ISSUE:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.dateOfIssue}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">DATE OF EXPIRY:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.dateOfExpiry}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">PLACE OF ISSUE:</td>
                  <td className="py-[3.5px] px-2 uppercase">{company.placeOfIssue}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">BANK NAME:</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.bankName}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">BANK ADDRESS:</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.bankAddress}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">SWIFT CODE:</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.swiftCode}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">ACCOUNT NUMBER :</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.accountNumber}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">IBAN :</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.iban}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">ACCOUNT NAME:</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.accountName}</td>
                </tr>
                <tr className="border-b-2 border-black">
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">BANK OFFICER:</td>
                  <td className="py-[3.5px] px-2 uppercase">{bank.bankOfficer}</td>
                </tr>
                <tr>
                  <td className="border-r-2 border-black py-[3.5px] px-2 uppercase">BANK E-MAIL:</td>
                  <td className="py-[3.5px] px-2 text-blue-700 underline font-normal uppercase">{bank.bankEmail}</td>
                </tr>
              </tbody>
            </table>

            {/* Oath and Signature Section */}
            <div className="mt-4 text-[12px] font-bold tracking-wide uppercase">
              <p className="mb-2.5 leading-snug">
                I, {company.representedBy}, HEREBY SWEAR UNDER PENALTY OF PERJURY, THAT THE INFORMATION PROVIDED HEREIN IS ACCURATE AND TRUE AS OF THIS DATE: <span className="text-blue-700">{meta.oathDate}</span>
              </p>

              <p className="mb-1.5">
                FOR AND ON BEHALF OF {company.companyName}:
              </p>

              <div className="relative w-full max-w-[260px] h-[64px] mb-2.5">
                <img
                  src="/pat-signature.jpeg"
                  alt="Signature and Stamp"
                  className="w-full h-full object-contain object-left opacity-95 mix-blend-multiply"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-end">
                  <span className="mr-2">SIGNATURE:</span>
                  <div className="border-b-2 border-black w-48 max-w-[300px]"></div>
                </div>
                <div>
                  NAME: {company.representedBy}
                </div>
              </div>
            </div>
          </BorderWrapper>
        </div>

        {/* PAGE 2: APPENDIX B */}
        <div
          className="cis-sheet w-[210mm] h-[297mm] shrink-0 mx-auto bg-white p-[10mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden"
          style={{ fontFamily: '"Arial Narrow", "Helvetica Condensed", Impact, Arial, sans-serif', fontStretch: "condensed" }}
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

        {/* PAGE 3: APPENDIX C */}
        <div
          className="cis-sheet w-[210mm] h-[297mm] shrink-0 mx-auto bg-white p-[10mm] text-black shadow-2xl print:shadow-none relative font-sans text-sm box-border overflow-hidden"
          style={{ fontFamily: '"Arial Narrow", "Helvetica Condensed", Impact, Arial, sans-serif', fontStretch: "condensed" }}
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

export default CISPrintout;
