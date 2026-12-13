"use client";

import HSBCPrintout from "../banks/hsbc/HSBCPrintout";
import DeutschePrintout from "../banks/deutsche/DeutschePrintout";
import DeutschePrintoutV2 from "../banks/deutsche/DeutschePrintoutV2";
import DeutschePrintoutV3 from "../banks/deutsche/DeutschePrintoutV3";
import CISPrintout from "../banks/cis/CISPrintout";
import CISPrintoutV2 from "../banks/cis/CISPrintoutV2";
import POFPrintout from "../banks/pof/POFPrintout";
import BSIView from "../banks/bsi/BSIView";

const TransactionResult = ({ data, onBack }) => {
  // Cek bank ID, render sesuai bank
  if (data?.bankId === "hsbc") {
    return <HSBCPrintout data={data} onBack={onBack} />;
  }
  
  if (data?.bankId === "deutsche") {
    return <DeutschePrintout data={data} onBack={onBack} />;
  }

  if (data?.bankId === "deutsche_v3") {
    return <DeutschePrintoutV3 data={data} onBack={onBack} />;
  }

  if (data?.bankId === "deutsche_v2") {
    return <DeutschePrintoutV2 data={data} onBack={onBack} />;
  }

  if (data?.bankId === "cis") {
    return <CISPrintout data={data} onBack={onBack} />;
  }

  if (data?.bankId === "cis_v2" || data?.bankId === "cis-v2") {
    return <CISPrintoutV2 data={data} onBack={onBack} />;
  }

  if (data?.bankId === "pof") {
    return <POFPrintout data={data} onBack={onBack} />;
  }

  if (data?.bankId === "bsi") {
    return <BSIView data={data} onBack={onBack} isResult={true} />;
  }

  // Default fallback untuk bank lain (sementara)
  return (
    <div translate="no" className="notranslate bg-gray-200 rounded-2xl p-4 md:p-6">
      <div className="flex flex-wrap justify-between gap-3 mb-6">
        <button onClick={onBack} className="px-5 py-2.5 bg-gray-300 hover:bg-gray-400 rounded-lg font-semibold transition text-base">
          ← Back to Form
        </button>
        <button onClick={() => window.print()} className="px-5 py-2.5 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white rounded-lg font-semibold transition text-base shadow-md">
          🖨️ Print / Download PDF
        </button>
      </div>
      <div className="bg-white rounded-2xl p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-lg font-bold text-gray-800">✅ Transaction Generated Successfully</p>
          <p className="text-base text-gray-500 mt-2">Bank: {data?.selectedBank || "Unknown"}</p>
          <p className="text-base text-gray-500">
            Amount: {data?.transaction?.currency || "USD"} {data?.transaction?.amount || "0"}
          </p>
          <p className="text-base text-gray-500 mt-4">Printout untuk bank ini sedang dalam pengembangan.</p>
          <p className="text-sm text-gray-400 mt-2">Saat ini hanya HSBC dan Deutsche Bank yang memiliki format printout lengkap.</p>
        </div>
      </div>
    </div>
  );
};

export default TransactionResult;
