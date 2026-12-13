"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DeutschePrintout from "@/app/banks/deutsche/DeutschePrintout";
import DeutschePrintoutV2 from "@/app/banks/deutsche/DeutschePrintoutV2";
import DeutschePrintoutV3 from "@/app/banks/deutsche/DeutschePrintoutV3";
import HSBCPrintout from "@/app/banks/hsbc/HSBCPrintout";
import POFPrintout from "@/app/banks/pof/POFPrintout";

import CISPrintout from "@/app/banks/cis/CISPrintout";
import CISPrintoutV2 from "@/app/banks/cis/CISPrintoutV2";
import BSIView from "@/app/banks/bsi/BSIView";

export default function PublicDocumentPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.title = "Deutsche Bank";
    }
    // Override viewport for this specific page so the A4 document fits on mobile screens without being cut off
    const meta = document.querySelector('meta[name="viewport"]');
    if (meta) {
      meta.setAttribute('content', 'width=1100, initial-scale=0.35, maximum-scale=2.0');
    }
    
    if (!slug) return;
    const fetchDoc = async () => {
      try {
        const res = await fetch(`/api/transactions?slug=${encodeURIComponent(slug as string)}`);
        const json = await res.json();
        
        if (!res.ok) {
          throw new Error(json.error || "Document not found");
        }
        
        setData(json.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();

    return () => {
      // Restore viewport on unmount
      if (meta) {
        meta.setAttribute('content', 'width=device-width, initial-scale=1');
      }
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-red-400 font-mono text-xl">
        [ERROR]: {error || "Document not found"}
      </div>
    );
  }

  // Render the appropriate bank printout
  // Right now only Deutsche is fully configured for QR code in this task, but we can switch if needed
  if (data.bankId === "deutsche") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <DeutschePrintout data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "deutsche_v2") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <DeutschePrintoutV2 data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "deutsche_v3") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <DeutschePrintoutV3 data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "hsbc") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <HSBCPrintout data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "pof") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <POFPrintout data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "cis") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <CISPrintout data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "cis_v2" || data.bankId === "cis-v2") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-gray-100 print:bg-white flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <CISPrintoutV2 data={data} isPublic={true} />
      </div>
    );
  } else if (data.bankId === "bsi") {
    return (
      <div translate="no" className="notranslate min-h-screen bg-[#2b2f2d] print:bg-transparent flex flex-col items-center py-8 print:py-0 px-2 print:px-0 overflow-x-auto print:overflow-visible">
        <BSIView data={data} isPublic={true} />
      </div>
    );
  }

  return (
    <div className="flex h-screen items-center justify-center bg-slate-900 text-yellow-400 font-mono text-xl text-center px-6">
      [WARNING]: Public view for {data.selectedBank} is not fully implemented yet.
    </div>
  );
}
