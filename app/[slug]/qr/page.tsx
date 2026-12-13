"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import BIHologramBlue from "@/app/components/BIHologramBlue";

export default function DocumentVerificationQRPage() {
  const { slug } = useParams();
  const searchParams = useSearchParams();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Field values
  const [vJenis, setVJenis] = useState("Sertifikat Bank Indonesia (SBI)");
  const [vRegNo, setVRegNo] = useState("81/001978");
  const [vNama, setVNama] = useState("ANDI PRATAMA WIJAYA");
  const [vNik, setVNik] = useState("3200999999999912");
  const [vTtl, setVTtl] = useState("Bandung, 14 Mei 1982");
  const [vAlamat, setVAlamat] = useState("Jl. Asia Afrika No. 88, Bandung, Jawa Barat");
  const [vJumlah, setVJumlah] = useState("Rp. 45.000.000.000.000,-");
  const [vTglKeluar, setVTglKeluar] = useState("01 Agustus 2025");
  const [vTglJatuhTempo, setVTglJatuhTempo] = useState("01 Agustus 2026");
  const [vStatus, setVStatus] = useState("VALID DAN TERCATAT PADA BANK INDONESIA");

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.title = "Deutsche Bank";
    }
  }, []);

  useEffect(() => {
    // 1. Check if query parameters are provided directly (e.g. ?v=1&n=...)
    if (searchParams.get("v") === "1") {
      if (searchParams.get("j")) setVJenis(searchParams.get("j")!);
      if (searchParams.get("r")) setVRegNo(searchParams.get("r")!);
      if (searchParams.get("n")) setVNama(searchParams.get("n")!);
      if (searchParams.get("k")) setVNik(searchParams.get("k")!);
      if (searchParams.get("t")) setVTtl(searchParams.get("t")!);
      if (searchParams.get("a")) setVAlamat(searchParams.get("a")!);
      if (searchParams.get("m")) setVJumlah(searchParams.get("m")!);
      if (searchParams.get("d")) setVTglKeluar(searchParams.get("d")!);
      if (searchParams.get("e")) setVTglJatuhTempo(searchParams.get("e")!);
      if (searchParams.get("s")) setVStatus(searchParams.get("s")!);
    }

    // 2. Fetch from Neon PostgreSQL Database via slug
    if (!slug) {
      setLoading(false);
      return;
    }

    const fetchDoc = async () => {
      try {
        const res = await fetch(`/api/transactions?slug=${encodeURIComponent(slug as string)}`);
        const json = await res.json();
        if (res.ok && json.data) {
          setData(json.data);
          const meta = json.data.qrMetadata || {};
          if (meta.jenis) setVJenis(meta.jenis);
          if (meta.regNo || json.data.noSeri) setVRegNo(meta.regNo || json.data.noSeri);
          if (meta.nama) setVNama(meta.nama);
          if (meta.nik) setVNik(meta.nik);
          if (meta.ttl) setVTtl(meta.ttl);
          if (meta.alamat) setVAlamat(meta.alamat);
          if (meta.jumlah || json.data.amount) setVJumlah(meta.jumlah || json.data.amount);
          if (meta.tglKeluar) setVTglKeluar(meta.tglKeluar);
          if (meta.tglJatuhTempo) setVTglJatuhTempo(meta.tglJatuhTempo);
          if (meta.status) setVStatus(meta.status);
        } else if (searchParams.get("v") !== "1") {
          throw new Error(json.error || "Data arsip dokumen tidak ditemukan di database.");
        }
      } catch (err: any) {
        if (searchParams.get("v") !== "1") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDoc();
  }, [slug, searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#e7eee6] text-slate-800 flex flex-col items-center justify-center p-4 sm:p-6 text-center">
        <div className="w-12 h-12 border-4 border-[#355241]/30 border-t-[#355241] rounded-full animate-spin mb-4" />
        <p className="text-[#233b2e] font-bold tracking-wider text-sm animate-pulse">
          Memverifikasi Sertifikat Bank Indonesia...
        </p>
        <p className="text-slate-500 text-xs mt-1.5 font-mono">Kode Arsip: {slug}</p>
      </div>
    );
  }

  if (error && !data && searchParams.get("v") !== "1") {
    return (
      <div className="min-h-screen bg-[#e7eee6] text-slate-800 flex flex-col items-center justify-center p-4 sm:p-6 text-center">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center mb-4 text-red-600">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Verifikasi Dokumen Gagal</h1>
        <p className="text-slate-600 max-w-md text-sm mb-6">{error}</p>
        <p className="text-slate-400 text-xs font-mono">Direktori/Slug: {slug}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[linear-gradient(155deg,#e7eee6_0%,#d1dfd0_100%)] text-[#1f2e26] py-4 sm:py-8 px-2.5 sm:px-4 md:px-6 flex flex-col items-center justify-center select-text font-sans box-border">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .verify-view {
          width: 100%;
          max-width: 620px;
          margin: 0 auto;
        }

        .verify-card {
          position: relative;
          background: linear-gradient(165deg, #ffffff 0%, #f4f8ff 45%, #e9f2fe 100%);
          border-radius: clamp(10px, 2.5vw, 14px);
          overflow: hidden;
          box-shadow: 0 16px 42px rgba(26, 48, 35, 0.18);
          border: 1.5px solid #2563eb;
          color: #1f2e26;
          width: 100%;
        }

        .verify-header {
          background: linear-gradient(110deg, #274032 0%, #3b5f4a 100%);
          color: #ffffff;
          padding: clamp(12px, 2.5vw, 18px) clamp(14px, 3.5vw, 22px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: clamp(8px, 2vw, 14px);
        }

        .verify-header-text h1 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(14.5px, 3.8vw, 18px);
          letter-spacing: 0.5px;
          line-height: 1.25;
        }

        .verify-header-text p {
          margin: 3px 0 0 0;
          font-size: clamp(10.5px, 2.6vw, 12.5px);
          color: #dbe8df;
          line-height: 1.3;
        }

        .bi-header-logo {
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.96);
          border-radius: 8px;
          padding: clamp(4px, 1.2vw, 6px) clamp(7px, 1.8vw, 10px);
          display: flex;
          align-items: center;
          gap: clamp(4px, 1.2vw, 7px);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
        }

        .bi-header-logo svg {
          width: clamp(24px, 5.5vw, 32px);
          height: clamp(28px, 6.5vw, 36px);
        }

        .bi-header-logo-text {
          display: flex;
          flex-direction: column;
          line-height: 1.05;
          color: #233b2e;
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 700;
          font-size: clamp(8.5px, 2vw, 10px);
          letter-spacing: 0.4px;
        }

        .verify-body {
          position: relative;
          padding: clamp(14px, 3vw, 22px) clamp(12px, 3.5vw, 22px) clamp(16px, 3.5vw, 24px) clamp(12px, 3.5vw, 22px);
          overflow: hidden;
        }

        .verify-holo-layer {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .form-list {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 1.8vw, 10px);
        }

        .form-row {
          display: grid;
          grid-template-columns: 185px 12px 1fr;
          align-items: start;
          padding-bottom: 9px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.85);
          gap: 4px;
        }

        .form-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .form-label {
          font-size: clamp(12.5px, 2.5vw, 13.5px);
          font-weight: 700;
          color: #1e3a5f;
          padding-top: 8px;
          line-height: 1.35;
        }

        .form-colon {
          font-size: clamp(12.5px, 2.5vw, 13.5px);
          font-weight: 700;
          color: #1e3a5f;
          padding-top: 8px;
          text-align: center;
        }

        .form-control-readonly {
          width: 100%;
          border: 1px solid rgba(147, 197, 253, 0.65);
          background: rgba(255, 255, 255, 0.84);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
          border-radius: 6px;
          padding: clamp(7px, 1.8vw, 8px) clamp(8px, 2vw, 10px);
          font-family: Arial, Helvetica, sans-serif;
          font-size: clamp(12.5px, 2.6vw, 13.5px);
          font-weight: 700;
          color: #0f172a;
          line-height: 1.4;
          cursor: default;
          user-select: text;
          box-shadow: 0 1px 3px rgba(37, 99, 235, 0.05);
          overflow-wrap: break-word;
          word-break: break-word;
        }

        .verify-badge {
          position: relative;
          z-index: 1;
          margin-top: clamp(12px, 2.5vw, 18px);
          background: rgba(227, 243, 232, 0.92);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
          border: 1.5px solid #266b44;
          border-radius: 8px;
          padding: clamp(8px, 2vw, 12px) clamp(10px, 2vw, 14px);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(38, 107, 68, 0.1);
        }

        .verify-badge-text {
          width: 100%;
          color: #164b2d;
          font-family: Arial, Helvetica, sans-serif;
          font-size: clamp(10.5px, 2.6vw, 13px);
          font-weight: 800;
          letter-spacing: clamp(0.2px, 0.5vw, 0.5px);
          text-align: center;
          text-transform: uppercase;
          line-height: 1.35;
          white-space: normal;
        }

        .verify-footer {
          background: #f4f8f6;
          border-top: 1px solid #e0e9e3;
          padding: clamp(10px, 2vw, 14px) clamp(12px, 3vw, 20px);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: clamp(10.5px, 2.3vw, 12px);
          font-weight: 600;
          color: #4b6356;
          text-align: center;
        }

        /* BREAKPOINT HP & TABLET COMPACT (<= 640px) */
        @media (max-width: 640px) {
          .form-row {
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding-bottom: 8px;
          }

          .form-label {
            padding-top: 0;
            margin-bottom: 2px;
          }

          .form-colon {
            display: none;
          }

          .form-control-readonly {
            font-size: 13.5px;
            padding: 8px 10px;
          }
        }
      `}</style>

      {/* Main Verification Card with Bank Indonesia Blue Logo */}
      <div className="verify-view mb-4">
        <div className="verify-card" spellCheck="false">
          <div className="verify-header">
            <div className="verify-header-text">
              <h1>DATA SERTIFIKAT (SBI)</h1>
              <p>Verifikasi Sertifikat Bank Indonesia</p>
            </div>

            <div className="bi-header-logo" aria-label="Logo Bank Indonesia">
              <svg viewBox="0 0 110 125">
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
          </div>

          <div className="verify-body">
            {/* Logo Bank Indonesia Tulisan BI Simple Warna Biru */}
            <div className="verify-holo-layer">
              <BIHologramBlue size={280} opacity={0.18} />
            </div>

            <div className="form-list">
              <div className="form-row">
                <div className="form-label">Jenis Sertifikat</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vJenis}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Registrasi Nomer</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vRegNo}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Nama</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vNama}</div>
              </div>

              <div className="form-row">
                <div className="form-label">NIK</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly font-mono">{vNik}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Tempat Tanggal Lahir</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vTtl}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Alamat</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly whitespace-pre-wrap">{vAlamat}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Jumlah</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly font-mono font-bold text-[#1d4ed8]">{vJumlah}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Tanggal Dikeluarkan</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vTglKeluar}</div>
              </div>

              <div className="form-row">
                <div className="form-label">Tanggal Jatuh Tempo</div>
                <div className="form-colon">:</div>
                <div className="form-control-readonly">{vTglJatuhTempo}</div>
              </div>
            </div>

            {/* Banner Status */}
            <div className="verify-badge">
              <div className="verify-badge-text">{vStatus}</div>
            </div>
          </div>

          <div className="verify-footer">
            <span>Departemen Pengelolaan Uang &bull; Bank Indonesia</span>
          </div>
        </div>
      </div>
    </div>
  );
}
