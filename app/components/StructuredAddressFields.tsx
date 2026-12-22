"use client";

import React from "react";

interface StructuredAddressFieldsProps {
  title?: string;
  data: {
    streetName?: string;
    buildingNumber?: string;
    postCode?: string;
    townName?: string;
    countrySubDivision?: string;
    country?: string;
  };
  onChange: (field: string, value: string) => void;
  inputClass: string;
  labelClass: string;
}

export default function StructuredAddressFields({
  title = "Structured Address (ISO 20022 pacs.008 / PstlAdr)",
  data,
  onChange,
  inputClass,
  labelClass,
}: StructuredAddressFieldsProps) {
  return (
    <div className="md:col-span-2 border border-cyan-500/20 bg-slate-900/40 rounded-xl p-4 mt-1">
      <div className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3">
        {title}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <label className={labelClass}>Alamat Jalan (StrtNm)</label>
          <input
            type="text"
            className={inputClass}
            value={data.streetName || ""}
            onChange={(e) => onChange("streetName", e.target.value)}
            placeholder="e.g. Industriestr / Jl. Raya Semplak"
          />
        </div>
        <div>
          <label className={labelClass}>No. Gedung (BldgNb)</label>
          <input
            type="text"
            className={inputClass}
            value={data.buildingNumber || ""}
            onChange={(e) => onChange("buildingNumber", e.target.value)}
            placeholder="e.g. 12 / 36"
          />
        </div>
        <div>
          <label className={labelClass}>Kode Pos (PstCd)</label>
          <input
            type="text"
            className={inputClass}
            value={data.postCode || ""}
            onChange={(e) => onChange("postCode", e.target.value)}
            placeholder="e.g. 80331 / 16114"
          />
        </div>
        <div>
          <label className={labelClass}>Kota (TwnNm)</label>
          <input
            type="text"
            className={inputClass}
            value={data.townName || ""}
            onChange={(e) => onChange("townName", e.target.value)}
            placeholder="e.g. Munich / Bogor"
          />
        </div>
        <div>
          <label className={labelClass}>Provinsi (CtrySubDvsn)</label>
          <input
            type="text"
            className={inputClass}
            value={data.countrySubDivision || ""}
            onChange={(e) => onChange("countrySubDivision", e.target.value)}
            placeholder="e.g. Jawa Barat"
          />
        </div>
        <div className="md:col-span-3">
          <label className={labelClass}>Negara (Ctry - ISO 2 Huruf)</label>
          <input
            type="text"
            className={inputClass}
            value={data.country || ""}
            onChange={(e) => onChange("country", e.target.value)}
            placeholder="e.g. Germany (DE) / Indonesia (ID)"
          />
        </div>
      </div>
    </div>
  );
}

