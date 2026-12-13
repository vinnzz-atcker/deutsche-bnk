"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import QRCode from "react-qr-code";
import { ExternalLink, Copy, Check, RefreshCw, Database } from "lucide-react";
import BIHologramBlue from "@/app/components/BIHologramBlue";

interface BSIViewProps {
  onSubmit?: (data: any) => void;
  data?: any;
  onBack?: () => void;
  isPublic?: boolean;
  isResult?: boolean;
}

const SAMPLE_NAMES = [
  "ANDI PRATAMA WIJAYA",
  "BUDI SANTOSO PUTRA",
  "HENDRA KUSUMA DARMA",
  "RINA MELATI SARI",
  "DEDI KURNIAWAN SAPUTRA",
  "AGUS SETIAWAN NUGROHO",
  "SITI RAHMAWATI DEWI",
  "FAJAR HIDAYATULLAH",
];

function generateRandomNik16(): string {
  const lastTwo = String(Math.floor(Math.random() * 90) + 10);
  return "32009999999999" + lastTwo;
}

function generateRandomSlug(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let res = "";
  for (let i = 0; i < 6; i++) {
    res += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return res;
}

export default function BSIView({ onSubmit, data, onBack, isPublic = false, isResult = false }: BSIViewProps) {
  const [showGuides, setShowGuides] = useState(false);
  const [sigScale, setSigScale] = useState(1);
  const [sigOffsetX, setSigOffsetX] = useState(0);
  const [sigOffsetY, setSigOffsetY] = useState(0);
  const [qrSize, setQrSize] = useState(120);

  // Responsive mobile/tablet viewport tracker for auto-fit sheet scaling
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [autoFitSheet, setAutoFitSheet] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        setViewportWidth(window.innerWidth);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isCompactScreen = viewportWidth < 980;
  const availableSheetWidth = Math.max(300, viewportWidth - 24);
  const responsiveScale = (isCompactScreen && autoFitSheet)
    ? Math.min(1, availableSheetWidth / 960)
    : 1;

  // Modal editor data barcode state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Barcode / Verification metadata fields
  const [qrJenis, setQrJenis] = useState("Sertifikat Bank Indonesia (SBI)");
  const [qrRegNo, setQrRegNo] = useState("81/001978");
  const [qrNama, setQrNama] = useState("ANDI PRATAMA WIJAYA");
  const [qrNik, setQrNik] = useState("3200999999999912");
  const [qrTtl, setQrTtl] = useState("Bandung, 14 Mei 1982");
  const [qrAlamat, setQrAlamat] = useState("Jl. Asia Afrika No. 88, Bandung, Jawa Barat");
  const [qrJumlah, setQrJumlah] = useState("Rp. 45.000.000.000.000,-");
  const [qrTglKeluar, setQrTglKeluar] = useState("01 Agustus 2025");
  const [qrTglJatuhTempo, setQrTglJatuhTempo] = useState("01 Agustus 2026");
  const [qrStatus, setQrStatus] = useState("VALID DAN TERCATAT PADA BANK INDONESIA");

  // Random slug / directory for the document, e.g. "gdkssd"
  const [slug, setSlug] = useState<string>(() => generateRandomSlug());

  // Domain host for QR code - dynamically adapts to current window origin (localhost in dev, vercel in prod)
  const [domainHost, setDomainHost] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatusMsg, setSaveStatusMsg] = useState("Menyimpan ke Neon DB...");

  const [customLogo, setCustomLogo] = useState<string | null>(null);
  const [customSig, setCustomSig] = useState<string | null>(null);
  const [customQR, setCustomQR] = useState<string | null>(null);

  // Stempel Bank Indonesia state
  const [showStamp, setShowStamp] = useState(true);
  const [stampScale, setStampScale] = useState(1);
  const [stampOffsetX, setStampOffsetX] = useState(0);
  const [stampOffsetY, setStampOffsetY] = useState(0);
  const [stampOpacity, setStampOpacity] = useState(0.58);
  const [customStamp, setCustomStamp] = useState<string | null>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);

  const activeOrigin = domainHost || (typeof window !== "undefined" ? window.location.origin : "");
  const qrLink = activeOrigin ? `${activeOrigin}/${slug}/qr` : `/${slug}/qr`;
  const [qrUrl, setQrUrl] = useState(
    `https://quickchart.io/qr?text=${encodeURIComponent(qrLink)}&size=400&margin=1&ecLevel=L&dark=2d3d35&light=00000000`
  );
  const [qrErrorCount, setQrErrorCount] = useState(0);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // References to editable elements for extracting latest innerText
  const noSeriRef = useRef<HTMLSpanElement>(null);
  const noRekeningRef = useRef<HTMLSpanElement>(null);
  const mainTitleRef = useRef<HTMLHeadingElement>(null);
  const subTitleRef = useRef<HTMLDivElement>(null);
  const bankNameRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLDivElement>(null);
  const terbilang1Ref = useRef<HTMLDivElement>(null);
  const terbilang2Ref = useRef<HTMLDivElement>(null);
  const terbilangSuffixRef = useRef<HTMLDivElement>(null);
  const sigDateRef = useRef<HTMLDivElement>(null);
  const sigOrgRef = useRef<HTMLDivElement>(null);
  const sigDeptRef = useRef<HTMLDivElement>(null);
  const footerLeftRef = useRef<HTMLDivElement>(null);
  const footerCenterRef = useRef<HTMLDivElement>(null);
  const signerNameRef = useRef<HTMLDivElement>(null);
  const signerTitleRef = useRef<HTMLDivElement>(null);

  // Dynamically set origin and page title on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      setDomainHost(window.location.origin);
      document.title = "Deutsche Bank";
    }
  }, []);

  // Update QR image whenever slug or domainHost changes
  useEffect(() => {
    const origin = domainHost || (typeof window !== "undefined" ? window.location.origin : "");
    const link = origin ? `${origin}/${slug}/qr` : `/${slug}/qr`;
    setQrUrl(`https://quickchart.io/qr?text=${encodeURIComponent(link)}&size=400&margin=1&ecLevel=L&dark=2d3d35&light=00000000`);
    setQrErrorCount(0);
  }, [domainHost, slug]);

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsQrModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getCertPayload = useCallback((targetSlug: string) => {
    const rawNoRek = noRekeningRef.current?.innerText || "017001882918901";
    const cleanNoRek = rawNoRek.replace("No. Rekening Khusus :", "").trim() || "017001882918901";
    const origin = domainHost || (typeof window !== "undefined" ? window.location.origin : "");
    const currentQrLink = origin ? `${origin}/${targetSlug}/qr` : `/${targetSlug}/qr`;

    return {
      bankId: "bsi",
      selectedBank: "SBI",
      slug: targetSlug,
      qrLink: currentQrLink,
      noSeri: noSeriRef.current?.innerText.trim() || qrRegNo || "81/001978",
      noRekening: cleanNoRek,
      mainTitle: mainTitleRef.current?.innerText.trim() || qrJenis || "SERTIFIKAT BANK INDONESIA (SBI)",
      subTitle: subTitleRef.current?.innerText.trim() || "(Berkedudukan di Jakarta)",
      bankName: bankNameRef.current?.innerText.trim() || "Bank Indonesia",
      statement: statementRef.current?.innerText.trim() || "Kami mengikat diri untuk membayar sejumlah",
      amount: amountRef.current?.innerText.trim() || qrJumlah || "Rp. **45.000.000.000.000,-**",
      terbilang1: terbilang1Ref.current?.innerText.trim() || '("EMPAT PULUH LIMA TRILYUN********************************************************',
      terbilang2: terbilang2Ref.current?.innerText.trim() || "******************************************************************************************************",
      terbilangSuffix: terbilangSuffixRef.current?.innerText.trim() || "Rupiah) termasuk bunga",
      sigDate: sigDateRef.current?.innerText.trim() || `Jakarta, ${qrTglKeluar}`,
      sigOrg: sigOrgRef.current?.innerText.trim() || "BANK INDONESIA",
      sigDept: sigDeptRef.current?.innerText.trim() || "DEPARTEMEN PENGELOLAAN UANG",
      footerLeft: footerLeftRef.current?.innerText.trim() || "PERURI",
      footerCenter: footerCenterRef.current?.innerText.trim() || "DAPAT DIPERDAGANGKAN",
      signerName: signerNameRef.current?.innerText.trim() || "MARLISON HAKIM",
      signerTitle: signerTitleRef.current?.innerText.trim() || "Direktur Eksekutif",
      customLogo,
      customSig,
      customQR,
      sigScale,
      sigOffsetX,
      sigOffsetY,
      qrSize,
      showStamp,
      stampScale,
      stampOffsetX,
      stampOffsetY,
      stampOpacity,
      customStamp,
      // Metadata specific to barcode scan page
      qrMetadata: {
        jenis: qrJenis,
        regNo: qrRegNo,
        nama: qrNama,
        nik: qrNik,
        ttl: qrTtl,
        alamat: qrAlamat,
        jumlah: qrJumlah,
        tglKeluar: qrTglKeluar,
        tglJatuhTempo: qrTglJatuhTempo,
        status: qrStatus,
      },
      transaction: {
        amount: (amountRef.current?.innerText.replace(/[^0-9]/g, "") || qrJumlah.replace(/[^0-9]/g, "") || "45000000000000"),
        currency: "IDR",
        senderReference: noSeriRef.current?.innerText.trim() || qrRegNo || "81/001978",
        valueDate: new Date().toISOString().split("T")[0],
      },
      savedAt: new Date().toISOString(),
    };
  }, [
    domainHost,
    customLogo,
    customSig,
    customQR,
    sigScale,
    sigOffsetX,
    sigOffsetY,
    qrSize,
    showStamp,
    stampScale,
    stampOffsetX,
    stampOffsetY,
    stampOpacity,
    customStamp,
    qrJenis,
    qrRegNo,
    qrNama,
    qrNik,
    qrTtl,
    qrAlamat,
    qrJumlah,
    qrTglKeluar,
    qrTglJatuhTempo,
    qrStatus,
  ]);

  const saveToDatabase = useCallback(async (targetSlug = slug) => {
    setIsSaving(true);
    try {
      const payload = getCertPayload(targetSlug);
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "sqr400",
          bank: "bsi",
          customSlug: targetSlug,
          transactionData: payload,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSaveStatusMsg(`Tersimpan di Neon DB (${targetSlug})`);
      } else {
        setSaveStatusMsg("Gagal menyimpan ke DB");
      }
    } catch (err) {
      console.error("Save error:", err);
      setSaveStatusMsg("Error koneksi database");
    } finally {
      setIsSaving(false);
    }
  }, [slug, getCertPayload]);

  // Automatically save initial certificate to Neon DB on mount / domainHost change
  useEffect(() => {
    saveToDatabase(slug);
  }, [slug, domainHost, saveToDatabase]);

  const handleGenerateNewSlug = async () => {
    const newSlug = generateRandomSlug();
    setSlug(newSlug);
    await saveToDatabase(newSlug);
  };

  const randomizeIdentity = () => {
    const randomName = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
    const randomNik = generateRandomNik16();
    setQrNama(randomName);
    setQrNik(randomNik);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleGuides = () => {
    setShowGuides((prev) => !prev);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>, target: "logo" | "sig" | "qr" | "stamp") => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (target === "logo") setCustomLogo(res);
      if (target === "sig") setCustomSig(res);
      if (target === "qr") setCustomQR(res);
      if (target === "stamp") setCustomStamp(res);
    };
    reader.readAsDataURL(file);
  };

  const handleQrError = () => {
    if (qrErrorCount === 0) {
      setQrErrorCount(1);
      setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=1&ecc=L&color=2d3d35&data=${encodeURIComponent(qrLink)}`);
    } else {
      setQrErrorCount(2);
    }
  };

  const resetAllGraphics = () => {
    setCustomLogo(null);
    setCustomSig(null);
    setCustomQR(null);
    setCustomStamp(null);
    setSigScale(1);
    setSigOffsetX(0);
    setSigOffsetY(0);
    setShowStamp(true);
    setStampScale(1);
    setStampOffsetX(0);
    setStampOffsetY(0);
    setStampOpacity(0.58);
    setQrSize(120);
    setQrErrorCount(0);
    setQrUrl(`https://quickchart.io/qr?text=${encodeURIComponent(qrLink)}&size=400&margin=1&ecLevel=L&dark=2d3d35&light=00000000`);
    if (logoInputRef.current) logoInputRef.current.value = "";
    if (sigInputRef.current) sigInputRef.current.value = "";
    if (stampInputRef.current) stampInputRef.current.value = "";
    if (qrInputRef.current) qrInputRef.current.value = "";
  };

  const handlePrint = async () => {
    await saveToDatabase(slug);
    window.print();
  };

  const previewScanPage = () => {
    window.open(qrLink, "_blank");
  };

  return (
    <div className="w-full flex flex-col items-center select-text">
      {/* Scoped CSS and Print Styles */}
      <style>{`
        @page {
          size: A4 landscape !important;
          margin: 0 !important;
        }

        .sbi-container {
          box-sizing: border-box;
          font-family: Arial, Helvetica, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }

        .toolbar {
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #ffffff;
          padding: 16px 20px;
          border-radius: 12px;
          margin-bottom: 24px;
          width: 100%;
          max-width: 960px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
          color: #374151;
        }

        .toolbar-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
          justify-content: center;
        }

        .toolbar button,
        .toolbar label.btn {
          background-color: #355241;
          color: #ffffff;
          border: none;
          padding: 8px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          justify-content: center;
        }

        .toolbar button:hover,
        .toolbar label.btn:hover {
          background-color: #23382c;
        }

        .toolbar button.accent {
          background-color: #1f5c3b;
        }

        .toolbar button.accent:hover {
          background-color: #16442b;
        }

        .toolbar button.secondary {
          background-color: #4b5563;
        }

        .toolbar button.secondary:hover {
          background-color: #374151;
        }

        .toolbar button.save-btn {
          background-color: #059669;
        }

        .toolbar button.save-btn:hover {
          background-color: #047857;
        }

        .toolbar button.print-btn {
          background-color: #1e3a8a;
        }

        .toolbar button.print-btn:hover {
          background-color: #172554;
        }

        .toolbar input[type="file"] {
          display: none;
        }

        .control-group {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f3f4f6;
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #374151;
        }

        .control-group input[type="range"] {
          width: 90px;
          cursor: pointer;
        }

        .toolbar .hint {
          text-align: center;
          font-size: 12px;
          color: #4b5563;
          line-height: 1.45;
        }

        .canvas-scroll {
          width: 100%;
          overflow-x: auto;
          display: flex;
          justify-content: center;
          padding-bottom: 12px;
        }

        .sbi-sheet {
          position: relative;
          width: 960px;
          height: 680px;
          flex-shrink: 0;
          color: #3b4a42;
          overflow: hidden;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
          background: linear-gradient(100deg, #b5c1b3 0%, #aebda9 38%, #a0b892 72%, #8fa97e 100%);
        }

        .sbi-sheet::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image:
            repeating-linear-gradient(
              0deg,
              rgba(255, 255, 255, 0.14) 0px,
              rgba(255, 255, 255, 0.14) 1px,
              transparent 1px,
              transparent 3px
            ),
            repeating-linear-gradient(
              90deg,
              rgba(55, 75, 58, 0.08) 0px,
              rgba(55, 75, 58, 0.08) 1px,
              transparent 1px,
              transparent 4px
            ),
            repeating-linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.06) 0px,
              rgba(255, 255, 255, 0.06) 14px,
              transparent 14px,
              transparent 28px
            ),
            radial-gradient(ellipse at center, transparent 58%, rgba(46, 62, 48, 0.14) 100%);
          z-index: 1;
        }

        .content-layer {
          position: relative;
          z-index: 2;
          width: 960px;
          height: 680px;
        }

        [contenteditable="true"] {
          outline: none;
          border-radius: 2px;
          transition: background-color 0.15s, outline 0.15s;
        }

        .show-guides [contenteditable="true"] {
          outline: 1px dashed rgba(45, 70, 55, 0.45);
          background-color: rgba(255, 255, 255, 0.12);
        }

        [contenteditable="true"]:focus {
          outline: 2px solid #1d4ed8 !important;
          background-color: rgba(255, 255, 255, 0.45) !important;
        }

        .no-seri {
          position: absolute;
          top: 76px;
          left: 188px;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.2px;
          color: #3f4e46;
        }

        .no-seri .label {
          font-size: 13px;
          font-weight: 600;
        }

        .no-rekening {
          position: absolute;
          top: 72px;
          right: 90px;
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.2px;
          color: #3f4e46;
        }

        .logo-container {
          position: absolute;
          top: 84px;
          left: 94px;
          width: 82px;
          height: 92px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-container img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .title-group {
          position: absolute;
          top: 124px;
          left: 224px;
          width: 530px;
          text-align: center;
        }

        .main-title {
          font-family: "Times New Roman", Georgia, serif;
          font-size: 27.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          margin: 0;
          color: #38473f;
          white-space: nowrap;
        }

        .sub-title {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 15.5px;
          font-weight: 600;
          margin-top: 8px;
          color: #404f47;
        }

        .bank-name-left {
          position: absolute;
          top: 218px;
          left: 96px;
          font-size: 16px;
          font-weight: 600;
          color: #3f4f47;
        }

        .statement {
          position: absolute;
          top: 248px;
          left: 96px;
          font-size: 16px;
          font-weight: 600;
          color: #3f4f47;
        }

        .amount {
          position: absolute;
          top: 280px;
          left: 228px;
          font-size: 38px;
          font-weight: 700;
          letter-spacing: 0.4px;
          color: #33423a;
          white-space: nowrap;
        }

        .terbilang-label {
          position: absolute;
          top: 342px;
          left: 96px;
          font-size: 16px;
          font-weight: 600;
          color: #3f4f47;
        }

        .terbilang-line1 {
          position: absolute;
          top: 332px;
          left: 178px;
          width: 686px;
          font-size: 16.5px;
          font-weight: 600;
          letter-spacing: 0.2px;
          color: #394840;
          white-space: nowrap;
          overflow: hidden;
        }

        .terbilang-line2 {
          position: absolute;
          top: 368px;
          left: 96px;
          width: 768px;
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          font-size: 16.5px;
          font-weight: 600;
          color: #394840;
        }

        .terbilang-stars {
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
          margin-right: 6px;
          letter-spacing: 0.4px;
        }

        .terbilang-suffix {
          white-space: nowrap;
        }

        .qr-container {
          position: absolute;
          bottom: 66px;
          left: 96px;
          width: 120px;
          height: 120px;
          padding: 0;
          background-color: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 3;
          cursor: pointer;
          transition: transform 0.15s ease;
        }

        .qr-container:hover {
          transform: scale(1.03);
        }

        .qr-container img,
        .qr-container svg {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          mix-blend-mode: multiply;
        }

        .sig-block {
          position: absolute;
          top: 416px;
          right: 66px;
          width: 290px;
          text-align: center;
          color: #394840;
        }

        .sig-date,
        .sig-org,
        .sig-dept {
          position: relative;
          z-index: 2;
        }

        .sig-date {
          font-size: 15.5px;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .sig-org {
          font-size: 16.5px;
          font-weight: 700;
          letter-spacing: 0.3px;
          line-height: 1.25;
        }

        .sig-dept {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.3;
          margin-bottom: 2px;
        }

        /* Stempel Bulat Bank Indonesia (Posisi Pas di Area TTD) */
        .bi-stamp-layer {
          position: absolute;
          top: 12px;
          left: 10px;
          width: 192px;
          height: 192px;
          z-index: 1;
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
          mix-blend-mode: multiply;
          transform-origin: center center;
          transition: transform 0.1s ease, opacity 0.1s ease;
        }

        .bi-stamp-layer.hidden {
          display: none !important;
        }

        .bi-stamp-layer svg,
        .bi-stamp-layer img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .sig-drawing {
          height: 122px;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 3;
          overflow: visible;
          pointer-events: none;
        }

        .sig-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          transform-origin: center center;
          transition: transform 0.1s ease;
        }

        .sig-inner img {
          max-height: 135px;
          max-width: 280px;
          object-fit: contain;
          mix-blend-mode: multiply;
          pointer-events: none;
        }

        .sig-inner svg {
          width: 255px;
          height: 145px;
          overflow: visible;
          margin-top: -18px;
          margin-left: -18px;
        }

        .footer-left {
          position: absolute;
          bottom: 42px;
          left: 96px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.4px;
          color: #4a5a51;
        }

        .footer-center {
          position: absolute;
          bottom: 38px;
          left: 340px;
          font-size: 17.5px;
          font-weight: 600;
          letter-spacing: 0.8px;
          color: #3c4c43;
        }

        .footer-right-name {
          position: absolute;
          bottom: 24px;
          right: 66px;
          width: 290px;
          text-align: center;
          color: #3c4c43;
          line-height: 1.3;
          z-index: 3;
        }

        .signer-name {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .signer-title {
          font-size: 14.5px;
          font-weight: 600;
        }

        /* Modal Editor Data Barcode */
        .qr-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 19, 0.72);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 14px;
          z-index: 999;
        }

        .qr-modal-overlay.open {
          display: flex;
        }

        .qr-card {
          position: relative;
          background: linear-gradient(165deg, #ffffff 0%, #f4f8ff 45%, #e9f2fe 100%);
          width: 100%;
          max-width: 610px;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 12px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
          border: 1.5px solid #2563eb;
          color: #1f2e26;
        }

        .qr-card-header {
          background: linear-gradient(100deg, #2d4638, #3d604c);
          color: #ffffff;
          padding: 14px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          position: sticky;
          top: 0;
          z-index: 5;
        }

        .qr-card-header-left h2 {
          margin: 0;
          font-size: 16px;
          letter-spacing: 0.5px;
          font-family: Georgia, "Times New Roman", serif;
        }

        .qr-card-header-left p {
          margin: 3px 0 0 0;
          font-size: 11.5px;
          color: #dbe8df;
        }

        .qr-card-header-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .bi-header-logo {
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.96);
          border-radius: 8px;
          padding: 6px 10px;
          display: flex;
          align-items: center;
          gap: 7px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
        }

        .bi-header-logo-text {
          display: flex;
          flex-direction: column;
          line-height: 1.05;
          color: #233b2e;
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 700;
          font-size: 10px;
          letter-spacing: 0.4px;
        }

        .qr-close-btn {
          background: rgba(255, 255, 255, 0.18);
          color: #ffffff;
          border: none;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .qr-close-btn:hover {
          background: rgba(255, 255, 255, 0.32);
        }

        .qr-card-body {
          position: relative;
          padding: 18px 20px 16px 20px;
          overflow: hidden;
        }

        .qr-holo-layer {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 0;
        }

        .form-list {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 185px 12px 1fr;
          align-items: start;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.8);
          gap: 4px;
        }

        .form-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .form-label {
          font-size: 13.5px;
          font-weight: 700;
          color: #1e3a5f;
          padding-top: 8px;
          line-height: 1.35;
        }

        .form-colon {
          font-size: 13.5px;
          font-weight: 700;
          color: #1e3a5f;
          padding-top: 8px;
          text-align: center;
        }

        .form-control {
          width: 100%;
          border: 1px solid rgba(147, 197, 253, 0.7);
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
          border-radius: 6px;
          padding: 8px 10px;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.4;
          transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
          box-shadow: 0 1px 3px rgba(37, 99, 235, 0.05);
        }

        .form-control:hover {
          border-color: #3b82f6;
        }

        .form-control:focus {
          outline: none;
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
        }

        textarea.form-control {
          resize: vertical;
          min-height: 54px;
        }

        .verify-badge {
          margin-top: 18px;
          background: #e3f3e8;
          border: 1.5px solid #266b44;
          border-radius: 8px;
          padding: 12px 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .verify-badge input {
          width: 100%;
          border: none;
          background: transparent;
          color: #164b2d;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 13.5px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-align: center;
          text-transform: uppercase;
          padding: 2px 4px;
        }

        .verify-badge input:focus {
          outline: 1px dashed #266b44;
          background: #ffffff;
          border-radius: 4px;
        }

        .qr-card-footer {
          padding: 12px 20px 16px 20px;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          border-top: 1px solid #e2e8e4;
          background: #f2f5f3;
        }

        .qr-footer-group {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .qr-card-footer button {
          background-color: #355241;
          color: #ffffff;
          border: none;
          padding: 8px 13px;
          border-radius: 5px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .qr-card-footer button:hover {
          background-color: #23382c;
        }

        .qr-card-footer button.outline {
          background-color: #ffffff;
          color: #355241;
          border: 1px solid #355241;
        }

        .qr-card-footer button.outline:hover {
          background-color: #e9f0ec;
        }

        /* =========================================================
           RESPONSIVE DISPLAY RULES (ALL DEVICES: DESKTOP, LAPTOP, TABLET, MOBILE)
           ========================================================= */
        @media (max-width: 980px) {
          .toolbar {
            max-width: 100%;
            padding: 12px 14px;
            margin-bottom: 16px;
          }

          .toolbar-row {
            gap: 8px;
          }

          .control-group {
            padding: 5px 8px;
            font-size: 11.5px;
          }
        }

        @media (max-width: 640px) {
          body {
            padding: 10px 8px;
          }

          .toolbar {
            padding: 10px 10px;
            border-radius: 8px;
            gap: 8px;
            margin-bottom: 12px;
          }

          .toolbar-row {
            gap: 6px;
            width: 100%;
          }

          .toolbar button,
          .toolbar label.btn {
            padding: 7px 10px;
            font-size: 11.5px;
            flex: 1 1 calc(50% - 6px);
            text-align: center;
            justify-content: center;
          }

          .toolbar button.accent {
            flex: 1 1 100%;
          }

          .toolbar button.print-btn,
          .toolbar button.save-btn {
            flex: 1 1 calc(50% - 4px);
          }

          /* 2-Column Responsive Grid for Sliders on Mobile */
          .control-group {
            flex: 1 1 calc(50% - 6px);
            min-width: 130px;
            justify-content: space-between;
            font-size: 11px;
            padding: 5px 8px;
            gap: 4px;
          }

          .control-group input[type="range"] {
            width: 70px;
          }

          .control-group input[type="text"] {
            width: 100%;
          }

          /* Modal Editor Responsive */
          .qr-modal-overlay {
            padding: 8px;
          }

          .qr-card {
            width: 96vw;
            max-width: 100%;
            max-height: 94vh;
          }

          .qr-card-header {
            padding: 12px 12px;
            gap: 8px;
          }

          .qr-card-header-left h2 {
            font-size: 14.5px;
          }

          .qr-card-header-left p {
            font-size: 10.5px;
          }

          .bi-header-logo {
            padding: 4px 6px;
            gap: 5px;
          }

          .bi-header-logo svg {
            width: 22px;
            height: 26px;
          }

          .bi-header-logo-text {
            font-size: 8.5px;
          }

          .qr-card-body {
            padding: 12px 12px;
          }

          .form-list {
            gap: 8px;
          }

          .form-row {
            grid-template-columns: 1fr;
            gap: 3px;
            padding-bottom: 8px;
          }

          .form-label {
            padding-top: 0;
            font-size: 12px;
          }

          .form-colon {
            display: none;
          }

          .form-control {
            font-size: 13.5px;
            padding: 8px 10px;
          }

          .verify-badge {
            margin-top: 12px;
            padding: 8px 10px;
          }

          .verify-badge input {
            font-size: 11.5px;
          }

          .qr-card-footer {
            padding: 10px 12px;
            flex-direction: column;
            gap: 8px;
          }

          .qr-footer-group {
            width: 100%;
            display: flex;
            gap: 6px;
          }

          .qr-card-footer button {
            flex: 1;
            padding: 8px 6px;
            font-size: 12px;
            text-align: center;
          }
        }

        @media (max-width: 420px) {
          .toolbar button,
          .toolbar label.btn {
            flex: 1 1 100%;
          }

          .control-group {
            flex: 1 1 100%;
          }

          .control-group input[type="range"] {
            width: 110px;
          }
        }

        @media print {
          html,
          body {
            width: 297mm !important;
            height: 209.8mm !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            display: block !important;
            background: linear-gradient(100deg, #b5c1b3 0%, #aebda9 38%, #a0b892 72%, #8fa97e 100%) !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .toolbar,
          .qr-modal-overlay,
          .no-print {
            display: none !important;
          }

          .canvas-scroll {
            position: relative !important;
            width: 297mm !important;
            height: 209.8mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            display: block !important;
          }

          .sheet-scale-wrapper {
            transform: none !important;
            width: 297mm !important;
            height: 209.8mm !important;
            display: block !important;
          }

          .sbi-sheet {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 960px !important;
            height: 680px !important;
            margin: 0 !important;
            box-shadow: none !important;
            transform-origin: top left !important;
            transform: scale(1.1695, 1.1675) !important;
            page-break-before: avoid !important;
            page-break-after: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .show-guides [contenteditable="true"] {
            outline: none !important;
            background-color: transparent !important;
          }
        }
      `}</style>

      <div className="sbi-container">
        {/* Panel Kontrol / Toolbar */}
        <div className="toolbar no-print">
          {/* Row 1: Direct QR Link & Neon DB Status Indicator */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-900 rounded-xl text-slate-100 border border-slate-700/60">
            <div className="flex items-center gap-2.5 overflow-hidden w-full sm:w-auto">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-400 font-mono uppercase tracking-wider">
                    QR Auto-Link (Read-Only)
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 font-mono">
                    /{slug}/qr
                  </span>
                </div>
                <a
                  href={qrLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:underline truncate font-mono flex items-center gap-1"
                >
                  {qrLink}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
              <button
                type="button"
                onClick={handleCopyLink}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin!" : "Salin Link"}</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateNewSlug}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 transition"
                title="Buat folder/direktori acak baru"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? "animate-spin" : ""}`} />
                <span>Acak URL Baru</span>
              </button>

              <div className="text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-lg font-mono">
                {saveStatusMsg}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="toolbar-row">
            {onBack && (
              <button type="button" className="secondary" onClick={onBack}>
                ← Kembali
              </button>
            )}
            {isCompactScreen && (
              <button
                type="button"
                className="secondary"
                onClick={() => setAutoFitSheet((prev) => !prev)}
                title="Alihkan ukuran tampilan lembar sertifikat"
              >
                {autoFitSheet ? `📱 Pas Layar (${Math.round(responsiveScale * 100)}%)` : "🔍 Skala 100% (Scroll)"}
              </button>
            )}
            <button type="button" className="accent" onClick={() => setIsQrModalOpen(true)}>
              Edit / Lihat Tampilan Barcode
            </button>
            <button type="button" onClick={toggleGuides}>
              Garis Edit
            </button>

            <label className="btn" htmlFor="logoInput">
              Ganti Logo
            </label>
            <input
              ref={logoInputRef}
              type="file"
              id="logoInput"
              accept="image/*"
              onChange={(e) => handleUploadImage(e, "logo")}
            />

            <label className="btn" htmlFor="sigInput">
              Ganti Tanda Tangan
            </label>
            <input
              ref={sigInputRef}
              type="file"
              id="sigInput"
              accept="image/*"
              onChange={(e) => handleUploadImage(e, "sig")}
            />

            <label className="btn" htmlFor="stampInput">
              Ganti Stempel
            </label>
            <input
              ref={stampInputRef}
              type="file"
              id="stampInput"
              accept="image/*"
              onChange={(e) => handleUploadImage(e, "stamp")}
            />

            <label className="btn" htmlFor="qrFileInput">
              Unggah Gambar QR
            </label>
            <input
              ref={qrInputRef}
              type="file"
              id="qrFileInput"
              accept="image/*"
              onChange={(e) => handleUploadImage(e, "qr")}
            />

            <button type="button" className="secondary" onClick={resetAllGraphics}>
              Reset Grafis
            </button>

            <button type="button" className="save-btn" onClick={() => saveToDatabase(slug)}>
              💾 Simpan ke DB
            </button>

            <button type="button" className="print-btn" onClick={handlePrint}>
              Cetak / Simpan PDF
            </button>
          </div>

          {/* Row 4: Sliders */}
          <div className="toolbar-row">
            <div className="control-group">
              <span>Ukuran TTD:</span>
              <input
                type="range"
                id="sigScale"
                min="0.5"
                max="3.0"
                step="0.05"
                value={sigScale}
                onChange={(e) => setSigScale(parseFloat(e.target.value))}
              />
              <span id="sigScaleVal">{Math.round(sigScale * 100)}%</span>
            </div>

            <div className="control-group">
              <span>Geser TTD (↔):</span>
              <input
                type="range"
                id="sigOffsetX"
                min="-60"
                max="60"
                step="1"
                value={sigOffsetX}
                onChange={(e) => setSigOffsetX(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <span>Geser TTD (↕):</span>
              <input
                type="range"
                id="sigOffsetY"
                min="-60"
                max="60"
                step="1"
                value={sigOffsetY}
                onChange={(e) => setSigOffsetY(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <span>Ukuran QR:</span>
              <input
                type="range"
                id="qrSize"
                min="70"
                max="170"
                step="5"
                value={qrSize}
                onChange={(e) => setQrSize(parseInt(e.target.value))}
              />
              <span id="qrSizeVal">{qrSize}px</span>
            </div>
          </div>

          {/* Baris Pengaturan Stempel Bank Indonesia */}
          <div className="toolbar-row">
            <div className="control-group">
              <label style={{ display: "flex", alignItems: "center", gap: "5px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  id="stampToggle"
                  checked={showStamp}
                  onChange={(e) => setShowStamp(e.target.checked)}
                />{" "}
                Stempel BI
              </label>
            </div>

            <div className="control-group">
              <span>Ukuran Stempel:</span>
              <input
                type="range"
                id="stampScale"
                min="0.6"
                max="1.6"
                step="0.05"
                value={stampScale}
                onChange={(e) => setStampScale(parseFloat(e.target.value))}
              />
              <span id="stampScaleVal">{Math.round(stampScale * 100)}%</span>
            </div>

            <div className="control-group">
              <span>Stempel (↔):</span>
              <input
                type="range"
                id="stampOffsetX"
                min="-80"
                max="80"
                step="1"
                value={stampOffsetX}
                onChange={(e) => setStampOffsetX(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <span>Stempel (↕):</span>
              <input
                type="range"
                id="stampOffsetY"
                min="-60"
                max="60"
                step="1"
                value={stampOffsetY}
                onChange={(e) => setStampOffsetY(parseInt(e.target.value))}
              />
            </div>

            <div className="control-group">
              <span>Tebal Stempel:</span>
              <input
                type="range"
                id="stampOpacity"
                min="0.2"
                max="0.95"
                step="0.05"
                value={stampOpacity}
                onChange={(e) => setStampOpacity(parseFloat(e.target.value))}
              />
              <span id="stampOpacityVal">{Math.round(stampOpacity * 100)}%</span>
            </div>
          </div>

          <div className="hint">
            Target scan QR aktif: <b>{qrLink}</b> (otomatis tersimpan di Neon PostgreSQL).
          </div>
        </div>

        {/* Lembar Dokumen Sertifikat */}
        <div
          className="canvas-scroll"
          style={{
            height: isCompactScreen && autoFitSheet ? `${Math.round(680 * responsiveScale + 14)}px` : "auto",
            overflowX: isCompactScreen && autoFitSheet ? "hidden" : "auto",
            overflowY: "hidden",
            width: "100%",
            display: "flex",
            justifyContent: !isCompactScreen || autoFitSheet ? "center" : "flex-start",
          }}
        >
          <div
            className="sheet-scale-wrapper"
            style={{
              transform: isCompactScreen && autoFitSheet ? `scale(${responsiveScale})` : "none",
              transformOrigin: "top center",
              width: "960px",
              height: "680px",
              flexShrink: 0,
              transition: "transform 0.2s ease",
            }}
          >
            <div
              ref={sheetRef}
              id="sheet"
              className={`sbi-sheet ${showGuides ? "show-guides" : ""}`}
              spellCheck="false"
            >
            <div className="content-layer">
              {/* Baris Nomor Atas */}
              <div className="no-seri">
                <span className="label" contentEditable={true} suppressContentEditableWarning={true}>
                  No. Seri :{" "}
                </span>
                <span ref={noSeriRef} contentEditable={true} suppressContentEditableWarning={true}>
                  {qrRegNo || "81/001978"}
                </span>
              </div>

              <div className="no-rekening">
                <span ref={noRekeningRef} contentEditable={true} suppressContentEditableWarning={true}>
                  No. Rekening Khusus : 017001882918901
                </span>
              </div>

              {/* Logo Monogram BI */}
              <div id="logoBox" className="logo-container">
                {customLogo ? (
                  <img src={customLogo} alt="Logo BI" />
                ) : (
                  <svg viewBox="0 0 110 125" width="76" height="86" aria-label="Logo BI">
                    <g fill="#3a4a42">
                      <rect x="18" y="18" width="13" height="86" />
                      <rect x="8" y="18" width="32" height="7" />
                      <rect x="8" y="97" width="32" height="7" />
                      <path d="M28 18 L60 18 C80 18 89 27 89 40 C89 50 82 57 72 59 C86 62 96 70 96 83 C96 97 83 104 62 104 L28 104 L28 96 L58 96 C72 96 80 91 80 82 C80 71 71 65 56 65 L28 65 L28 56 L54 56 C67 56 74 50 74 41 C74 31 67 26 55 26 L28 26 Z" />
                      <rect x="42" y="6" width="11" height="112" />
                      <rect x="31" y="6" width="33" height="6" />
                      <rect x="31" y="112" width="33" height="6" />
                      <rect x="39" y="18" width="3" height="86" fill="#aebda9" />
                      <rect x="53" y="18" width="3" height="86" fill="#aebda9" />
                    </g>
                  </svg>
                )}
              </div>

              {/* Judul & Subjudul */}
              <div className="title-group">
                <h1 ref={mainTitleRef} className="main-title" contentEditable={true} suppressContentEditableWarning={true}>
                  {qrJenis.toUpperCase() || "SERTIFIKAT BANK INDONESIA (SBI)"}
                </h1>
                <div ref={subTitleRef} className="sub-title" contentEditable={true} suppressContentEditableWarning={true}>
                  (Berkedudukan di Jakarta)
                </div>
              </div>

              {/* Isi Dokumen */}
              <div ref={bankNameRef} className="bank-name-left" contentEditable={true} suppressContentEditableWarning={true}>
                Bank Indonesia
              </div>
              <div ref={statementRef} className="statement" contentEditable={true} suppressContentEditableWarning={true}>
                Kami mengikat diri untuk membayar sejumlah
              </div>

              <div ref={amountRef} className="amount" contentEditable={true} suppressContentEditableWarning={true}>
                {qrJumlah || "Rp. **45.000.000.000.000,-**"}
              </div>

              {/* Terbilang */}
              <div className="terbilang-label" contentEditable={true} suppressContentEditableWarning={true}>
                Terbilang
              </div>
              <div
                ref={terbilang1Ref}
                className="terbilang-line1"
                contentEditable={true}
                suppressContentEditableWarning={true}
              >
                (&quot;EMPAT PULUH LIMA TRILYUN********************************************************
              </div>
              <div className="terbilang-line2">
                <div
                  ref={terbilang2Ref}
                  className="terbilang-stars"
                  contentEditable={true}
                  suppressContentEditableWarning={true}
                >
                  ******************************************************************************************************
                </div>
                <div ref={terbilangSuffixRef} className="terbilang-suffix" contentEditable={true} suppressContentEditableWarning={true}>
                  Rupiah) termasuk bunga
                </div>
              </div>

              {/* QR Code Transparan di Kiri Bawah (Klik untuk buka modal barcode) */}
              <div
                id="qrBox"
                className="qr-container"
                title="Klik untuk melihat & mengedit data barcode"
                onClick={() => setIsQrModalOpen(true)}
                style={{ width: `${qrSize}px`, height: `${qrSize}px` }}
              >
                {customQR ? (
                  <img src={customQR} alt="QR Code" />
                ) : (
                  <QRCode
                    value={qrLink}
                    size={256}
                    level="M"
                    fgColor="#2d3d35"
                    bgColor="transparent"
                    style={{ width: "100%", height: "100%" }}
                  />
                )}
              </div>

              {/* Blok Tanda Tangan & Stempel Bank Indonesia */}
              <div className="sig-block">
                {/* Stempel Bulat Bank Indonesia */}
                {showStamp && (
                  <div
                    id="biStamp"
                    className="bi-stamp-layer"
                    aria-label="Stempel Bank Indonesia"
                    style={{
                      transform: `translate(${stampOffsetX}px, ${stampOffsetY}px) scale(${stampScale})`,
                      opacity: stampOpacity,
                    }}
                  >
                    {customStamp ? (
                      <img src={customStamp} alt="Stempel Bank Indonesia" />
                    ) : (
                      <svg viewBox="0 0 220 220">
                        <defs>
                          <path id="stampTopArc" d="M 34,114 A 76,76 0 1,1 186,114" />
                          <path id="stampBottomArc" d="M 27,112 A 83,83 0 1,0 193,112" />
                          <mask id="biStampCutout">
                            <rect x="0" y="0" width="110" height="125" fill="white" />
                            <rect x="39" y="18" width="3" height="86" fill="black" />
                            <rect x="53" y="18" width="3" height="86" fill="black" />
                          </mask>
                        </defs>

                        <g transform="rotate(-7 110 110)">
                          <circle cx="110" cy="110" r="102" fill="none" stroke="#3c5a7a" strokeWidth="3.2" />
                          <circle cx="110" cy="110" r="96.5" fill="none" stroke="#3c5a7a" strokeWidth="1.2" />
                          <circle cx="110" cy="110" r="64" fill="none" stroke="#3c5a7a" strokeWidth="2.1" />
                          <circle cx="110" cy="110" r="60" fill="none" stroke="#3c5a7a" strokeWidth="0.9" strokeDasharray="2 1.5" />

                          <text fill="#3c5a7a" fontFamily="Arial, Helvetica, sans-serif" fontSize="11.2" fontWeight="700" letterSpacing="0.9">
                            <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
                              DEPARTEMEN PENGELOLAAN UANG
                            </textPath>
                          </text>

                          <text fill="#3c5a7a" fontFamily="Georgia, 'Times New Roman', serif" fontSize="13.2" fontWeight="700" letterSpacing="2.6">
                            <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
                              BANK INDONESIA
                            </textPath>
                          </text>

                          <text x="31" y="128" fill="#3c5a7a" fontSize="11" fontWeight="700" textAnchor="middle">&#9733;</text>
                          <text x="189" y="128" fill="#3c5a7a" fontSize="11" fontWeight="700" textAnchor="middle">&#9733;</text>

                          <g transform="translate(73.6, 66.6) scale(0.70)" mask="url(#biStampCutout)" fill="#3c5a7a">
                            <rect x="18" y="18" width="13" height="86" />
                            <rect x="8" y="18" width="32" height="7" />
                            <rect x="8" y="97" width="32" height="7" />
                            <path d="M28 18 L60 18 C80 18 89 27 89 40 C89 50 82 57 72 59 C86 62 96 70 96 83 C96 97 83 104 62 104 L28 104 L28 96 L58 96 C72 96 80 91 80 82 C80 71 71 65 56 65 L28 65 L28 56 L54 56 C67 56 74 50 74 41 C74 31 67 26 55 26 L28 26 Z" />
                            <rect x="42" y="6" width="11" height="112" />
                            <rect x="31" y="6" width="33" height="6" />
                            <rect x="31" y="112" width="33" height="6" />
                          </g>
                        </g>
                      </svg>
                    )}
                  </div>
                )}

                <div ref={sigDateRef} className="sig-date" contentEditable={true} suppressContentEditableWarning={true}>
                  Jakarta, {qrTglKeluar || "01 Agustus 2025"}
                </div>
                <div ref={sigOrgRef} className="sig-org" contentEditable={true} suppressContentEditableWarning={true}>
                  BANK INDONESIA
                </div>
                <div ref={sigDeptRef} className="sig-dept" contentEditable={true} suppressContentEditableWarning={true}>
                  DEPARTEMEN PENGELOLAAN UANG
                </div>
                <div className="sig-drawing">
                  <div
                    id="sigInner"
                    className="sig-inner"
                    style={{
                      transform: `translate(${sigOffsetX}px, ${sigOffsetY}px) scale(${sigScale})`,
                    }}
                  >
                    {customSig ? (
                      <img src={customSig} alt="Tanda Tangan" />
                    ) : (
                      <svg viewBox="0 0 260 160" aria-label="Tanda Tangan Marlison Hakim">
                        <path
                          d="M18 124 C46 90, 86 36, 124 12 C131 8, 134 11, 128 19 C110 44, 86 80, 62 119"
                          fill="none"
                          stroke="#2c3a33"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M150 42 C136 62, 118 86, 102 110 C115 97, 130 90, 136 93 C140 96, 128 112, 124 118 C134 106, 146 94, 152 96 C156 98, 145 113, 148 115 C154 116, 166 99, 174 100 C180 101, 173 114, 166 113 C161 112, 165 103, 175 103 C186 103, 198 104, 210 103"
                          fill="none"
                          stroke="#2c3a33"
                          strokeWidth="3.0"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M196 84 C185 101, 172 124, 158 150"
                          fill="none"
                          stroke="#2c3a33"
                          strokeWidth="2.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {/* Baris Footer */}
              <div ref={footerLeftRef} className="footer-left" contentEditable={true} suppressContentEditableWarning={true}>
                PERURI
              </div>
              <div ref={footerCenterRef} className="footer-center" contentEditable={true} suppressContentEditableWarning={true}>
                DAPAT DIPERDAGANGKAN
              </div>
              <div className="footer-right-name">
                <div ref={signerNameRef} className="signer-name" contentEditable={true} suppressContentEditableWarning={true}>
                  MARLISON HAKIM
                </div>
                <div ref={signerTitleRef} className="signer-title" contentEditable={true} suppressContentEditableWarning={true}>
                  Direktur Eksekutif
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Modal Tampilan & Editor Data Barcode */}
        <div
          id="qrModal"
          className={`qr-modal-overlay ${isQrModalOpen ? "open" : ""}`}
          onClick={(e) => {
            if ((e.target as HTMLElement).id === "qrModal") {
              setIsQrModalOpen(false);
            }
          }}
        >
          <div className="qr-card" spellCheck="false">
            <div className="qr-card-header">
              <div className="qr-card-header-left">
                <h2>DATA SERTIFIKAT (SBI)</h2>
                <p>Verifikasi Sertifikat Bank Indonesia</p>
              </div>

              <div className="qr-card-header-right">
                <div className="bi-header-logo" aria-label="Logo Bank Indonesia">
                  <svg viewBox="0 0 110 125" width="28" height="32">
                    <g fill="#233b2e">
                      <rect x="18" y="18" width="13" height="86" />
                      <rect x="8" y="18" width="32" height="7" />
                      <rect x="8" y="97" width="32" height="7" />
                      <path d="M28 18 L60 18 C80 18 89 27 89 40 C89 50 82 57 72 59 C86 62 96 70 96 83 C96 97 83 104 62 104 L28 104 L28 96 L58 96 C72 96 80 91 80 82 C80 71 71 65 56 65 L28 65 L28 56 L54 56 C67 56 74 50 74 41 C74 31 67 26 55 26 L28 26 Z" />
                      <rect x="42" y="6" width="11" height="112" />
                      <rect x="31" y="6" width="33" height="6" />
                      <rect x="31" y="112" width="33" height="6" />
                      <rect x="39" y="18" width="3" height="86" fill="#ffffff" />
                      <rect x="53" y="18" width="3" height="86" fill="#ffffff" />
                    </g>
                  </svg>
                  <div className="bi-header-logo-text">
                    <span>BANK</span>
                    <span>INDONESIA</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="qr-close-btn"
                  onClick={() => setIsQrModalOpen(false)}
                  title="Tutup"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="qr-card-body">
              {/* Logo Bank Indonesia Tulisan BI Simple Warna Biru */}
              <div className="qr-holo-layer">
                <BIHologramBlue size={260} opacity={0.18} />
              </div>

              <div className="form-list">
                <div className="form-row">
                  <label className="form-label" htmlFor="qrJenis">
                    Jenis Sertifikat
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrJenis"
                    className="form-control"
                    value={qrJenis}
                    onChange={(e) => setQrJenis(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrRegNo">
                    Registrasi Nomer
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrRegNo"
                    className="form-control"
                    value={qrRegNo}
                    onChange={(e) => setQrRegNo(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrNama">
                    Nama
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrNama"
                    className="form-control"
                    value={qrNama}
                    onChange={(e) => setQrNama(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrNik">
                    NIK
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrNik"
                    className="form-control"
                    maxLength={16}
                    value={qrNik}
                    onChange={(e) => setQrNik(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrTtl">
                    Tempat Tanggal Lahir
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrTtl"
                    className="form-control"
                    value={qrTtl}
                    onChange={(e) => setQrTtl(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrAlamat">
                    Alamat
                  </label>
                  <div className="form-colon">:</div>
                  <textarea
                    id="qrAlamat"
                    className="form-control"
                    rows={2}
                    value={qrAlamat}
                    onChange={(e) => setQrAlamat(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrJumlah">
                    Jumlah
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrJumlah"
                    className="form-control"
                    value={qrJumlah}
                    onChange={(e) => setQrJumlah(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrTglKeluar">
                    Tanggal Dikeluarkan
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrTglKeluar"
                    className="form-control"
                    value={qrTglKeluar}
                    onChange={(e) => setQrTglKeluar(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <label className="form-label" htmlFor="qrTglJatuhTempo">
                    Tanggal Jatuh Tempo
                  </label>
                  <div className="form-colon">:</div>
                  <input
                    type="text"
                    id="qrTglJatuhTempo"
                    className="form-control"
                    value={qrTglJatuhTempo}
                    onChange={(e) => setQrTglJatuhTempo(e.target.value)}
                  />
                </div>
              </div>

              {/* Status Validasi di Bagian Bawah */}
              <div className="verify-badge">
                <input
                  type="text"
                  id="qrStatus"
                  value={qrStatus}
                  onChange={(e) => setQrStatus(e.target.value)}
                />
              </div>
            </div>

            <div className="qr-card-footer">
              <div className="qr-footer-group">
                <button type="button" className="outline" onClick={randomizeIdentity}>
                  Acak Nama &amp; NIK
                </button>
                <button type="button" className="outline" onClick={handleCopyLink}>
                  Salin Link Scan
                </button>
                <button type="button" className="outline" onClick={previewScanPage}>
                  Tes Tampilan Scan
                </button>
              </div>
              <div className="qr-footer-group">
                <button
                  type="button"
                  className="outline"
                  onClick={() => saveToDatabase(slug)}
                >
                  Perbarui QR &amp; Simpan
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await saveToDatabase(slug);
                    setIsQrModalOpen(false);
                  }}
                >
                  Selesai &amp; Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
