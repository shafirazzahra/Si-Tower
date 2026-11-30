"use client";

import NextImage from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

const storageKey = "si-tower-trouble-tickets";

type ReportForm = {
  siteId: string;
  siteName: string;
  district: string;
  latitude: string;
  longitude: string;
  towerType: string;
  physicalCategory: string;
  technicalNotes: string;
  picName: string;
  photoData: string;
  photoName: string;
};

type TroubleTicket = ReportForm & {
  id: string;
  createdAt: string;
  status: "Baru";
};

const emptyForm: ReportForm = {
  siteId: "",
  siteName: "",
  district: "",
  latitude: "",
  longitude: "",
  towerType: "",
  physicalCategory: "",
  technicalNotes: "",
  picName: "",
  photoData: "",
  photoName: "",
};

const districts = [
  "Kabupaten Bangkalan", "Kabupaten Banyuwangi", "Kabupaten Blitar", "Kabupaten Bojonegoro", "Kabupaten Bondowoso",
  "Kabupaten Gresik", "Kabupaten Jember", "Kabupaten Jombang", "Kabupaten Kediri", "Kabupaten Lamongan",
  "Kabupaten Lumajang", "Kabupaten Madiun", "Kabupaten Magetan", "Kabupaten Malang", "Kabupaten Mojokerto",
  "Kabupaten Nganjuk", "Kabupaten Ngawi", "Kabupaten Pacitan", "Kabupaten Pamekasan", "Kabupaten Pasuruan",
  "Kabupaten Ponorogo", "Kabupaten Probolinggo", "Kabupaten Sampang", "Kabupaten Sidoarjo", "Kabupaten Situbondo",
  "Kabupaten Sumenep", "Kabupaten Trenggalek", "Kabupaten Tuban", "Kabupaten Tulungagung", "Kota Batu",
  "Kota Blitar", "Kota Kediri", "Kota Madiun", "Kota Malang", "Kota Mojokerto", "Kota Pasuruan",
  "Kota Probolinggo", "Kota Surabaya",
];

const towerTypes = ["SST", "Monopole", "Guyed mast", "Rooftop", "Lainnya"];
const physicalCategories = ["Struktur tower", "Antena dan feeder", "Perangkat radio / transmisi", "Catu daya", "Pondasi / grounding", "Lingkungan dan akses", "Lainnya"];

function normalizeStoredTicket(value: unknown, index: number): TroubleTicket {
  const ticket = typeof value === "object" && value !== null ? value as Record<string, unknown> : {};
  const text = (key: string, fallback = "") => typeof ticket[key] === "string" ? ticket[key] as string : fallback;
  return {
    id: text("id", `TT-LAMA-${index + 1}`),
    createdAt: text("createdAt"),
    status: "Baru",
    siteId: text("siteId", text("towerCode")),
    siteName: text("siteName", text("towerName", "Site lama")),
    district: text("district", text("region", "Belum ditentukan")),
    latitude: text("latitude"),
    longitude: text("longitude"),
    towerType: text("towerType", "Belum ditentukan"),
    physicalCategory: text("physicalCategory", text("category", "Belum ditentukan")),
    technicalNotes: text("technicalNotes", text("summary")),
    picName: text("picName", text("reporterName", "Belum dicatat")),
    photoData: text("photoData"),
    photoName: text("photoName"),
  };
}

function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Foto tidak dapat diproses di perangkat ini."));
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.68));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("File foto tidak dapat dibuka."));
    };
    image.src = objectUrl;
  });
}

function Icon({ name }: { name: "tower" | "alert" | "ticket" | "check" }) {
  const paths = {
    tower: <><path d="m12 3-7 18h14L12 3Z" /><path d="M8 13h8M7 16h10M10 8h4M12 3v18M8 13l8 3m0-3-8 3" /></>,
    alert: <><path d="m12 3 10 18H2L12 3Z" /><path d="M12 9v5m0 3h.01" /></>,
    ticket: <><path d="M4 5h16v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6V5Z" /><path d="M13 8v2m0 4v2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Home() {
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const [tickets, setTickets] = useState<TroubleTicket[]>([]);
  const [ready, setReady] = useState(false);
  const [receipt, setReceipt] = useState<TroubleTicket | null>(null);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoProcessing, setPhotoProcessing] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const storedTickets: unknown = JSON.parse(saved);
          setTickets(Array.isArray(storedTickets) ? storedTickets.map(normalizeStoredTicket) : []);
        }
      } catch {
        setError("Data tiket sebelumnya tidak dapat dibaca dari perangkat ini.");
      }
      setReady(true);
    });
  }, []);

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Pilih file gambar seperti JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 10 MB.");
      return;
    }
    setPhotoError("");
    setPhotoProcessing(true);
    try {
      const photoData = await compressPhoto(file);
      setForm((current) => ({ ...current, photoData, photoName: file.name }));
    } catch (photoProcessingError) {
      setPhotoError(photoProcessingError instanceof Error ? photoProcessingError.message : "Foto gagal diproses.");
    } finally {
      setPhotoProcessing(false);
    }
  }

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const now = new Date();
    const ticket: TroubleTicket = {
      ...form,
      id: `TT-${now.toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      createdAt: now.toISOString(),
      status: "Baru",
    };

    try {
      const updatedTickets = [ticket, ...tickets];
      window.localStorage.setItem(storageKey, JSON.stringify(updatedTickets));
      setTickets(updatedTickets);
      setReceipt(ticket);
      setForm(emptyForm);
      setPhotoError("");
    } catch {
      setError("Tiket belum tersimpan. Ruang penyimpanan browser mungkin penuh.");
    }
  }

  return (
    <main className="app-shell">
      <section className="workspace" id="form-crisis">
        <header className="topbar"><div><span className="breadcrumb">SI-TOWER</span><span className="crumb-divider">/</span><strong>Identifikasi lapangan</strong></div><div className="topbar-right"><span className="region-tag"><span className="online-dot" /> JAWA TIMUR</span><span className="today-date">PELAPORAN GANGGUAN</span></div></header>
        <div className="page-content crisis-content">
          <div className="page-heading crisis-heading">
            <div><p className="overline">LAPORAN LAPANGAN</p><h1>Temuan Tower Crisis</h1><p className="page-subtitle">Catat kondisi tower dan buat tiket tindak lanjut untuk tim terkait.</p></div>
            <span className="new-ticket-label"><span className="status-mini" /> TIKET BARU</span>
          </div>

          {receipt && <section className="receipt-banner" role="status" aria-live="polite">
            <span className="receipt-icon"><Icon name="check" /></span>
            <div><strong>Laporan berhasil disimpan</strong><span>Trouble Ticket <b>{receipt.id}</b> dibuat dengan status <b>Baru</b>.</span></div>
            <button type="button" className="receipt-dismiss" onClick={() => setReceipt(null)} aria-label="Tutup konfirmasi">×</button>
          </section>}
          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="crisis-layout">
            <form className="crisis-form" onSubmit={submitReport}>
              <section className="form-section" aria-labelledby="site-title">
                <div className="form-section-heading"><span className="section-index">01</span><div><h2 id="site-title">Identitas dan lokasi site</h2><p>Masukkan identitas site serta titik lokasi tower di Jawa Timur.</p></div></div>
                <div className="field-grid">
                  <label>Site ID <span className="required-mark">*</span><input required value={form.siteId ?? ""} onChange={(event) => setForm({ ...form, siteId: event.target.value.toUpperCase() })} placeholder="Contoh: SBY-014" /></label>
                  <label>Nama site <span className="required-mark">*</span><input required value={form.siteName ?? ""} onChange={(event) => setForm({ ...form, siteName: event.target.value })} placeholder="Nama site atau penanda lokasi" /></label>
                  <label>Kabupaten / kota Jawa Timur <span className="required-mark">*</span><select required value={form.district ?? ""} onChange={(event) => setForm({ ...form, district: event.target.value })}><option value="">Pilih kabupaten / kota</option>{districts.map((district) => <option key={district}>{district}</option>)}</select></label>
                  <label>Tipe tower <span className="required-mark">*</span><select required value={form.towerType ?? ""} onChange={(event) => setForm({ ...form, towerType: event.target.value })}><option value="">Pilih tipe tower</option>{towerTypes.map((towerType) => <option key={towerType}>{towerType}</option>)}</select></label>
                  <label>Latitude <span className="optional-mark">Opsional</span><input type="number" step="any" value={form.latitude ?? ""} onChange={(event) => setForm({ ...form, latitude: event.target.value })} placeholder="-7.2575" /></label>
                  <label>Longitude <span className="optional-mark">Opsional</span><input type="number" step="any" value={form.longitude ?? ""} onChange={(event) => setForm({ ...form, longitude: event.target.value })} placeholder="112.7521" /></label>
                  <label className="wide-field">Kategori fisik <span className="required-mark">*</span><select required value={form.physicalCategory ?? ""} onChange={(event) => setForm({ ...form, physicalCategory: event.target.value })}><option value="">Pilih kategori fisik</option>{physicalCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
                </div>
              </section>

              <section className="form-section" aria-labelledby="technical-title">
                <div className="form-section-heading"><span className="section-index">02</span><div><h2 id="technical-title">Keterangan teknis lapangan</h2><p>Catat kondisi fisik, temuan teknis, dan detail pendukung sebanyak yang diperlukan.</p></div></div>
                <div className="field-grid">
                  <label className="wide-field">Keterangan teknis <span className="required-mark">*</span><textarea className="technical-notes" required minLength={10} rows={8} value={form.technicalNotes ?? ""} onChange={(event) => setForm({ ...form, technicalNotes: event.target.value })} placeholder="Tuliskan detail kondisi tower, bagian yang terdampak, hasil pemeriksaan, potensi risiko, dan tindakan awal yang sudah dilakukan..." /></label>
                  <label className="wide-field">Nama PIC lapangan <span className="required-mark">*</span><input autoComplete="name" required value={form.picName ?? ""} onChange={(event) => setForm({ ...form, picName: event.target.value })} placeholder="Nama penanggung jawab di lokasi" /></label>
                </div>
              </section>

              <section className="form-section" aria-labelledby="photo-title">
                <div className="form-section-heading"><span className="section-index">03</span><div><h2 id="photo-title">Foto lapangan</h2><p>Tambahkan foto sebagai bukti kondisi site. Foto dikompresi untuk penyimpanan di perangkat.</p></div></div>
                <label className={`photo-upload ${form.photoData ? "has-photo" : ""}`}>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} aria-label="Pilih foto lapangan" />
                  {form.photoData ? <NextImage src={form.photoData} alt="Pratinjau foto kondisi tower" width={480} height={270} unoptimized /> : <span className="photo-upload-prompt"><span className="photo-upload-symbol">+</span><strong>{photoProcessing ? "Memproses foto..." : "Pilih atau ambil foto"}</strong><small>JPG, PNG, atau WEBP · Maksimal 10 MB</small></span>}
                </label>
                {form.photoData && <div className="photo-file-row"><span>{form.photoName}</span><button type="button" onClick={() => setForm({ ...form, photoData: "", photoName: "" })}>Hapus foto</button></div>}
                {photoError && <p className="photo-error" role="alert">{photoError}</p>}
              </section>

              <div className="form-submit-row"><span><span className="required-mark">*</span> Wajib diisi · Foto opsional</span><button className="primary-button submit-ticket" type="submit" disabled={!ready || photoProcessing}><Icon name="ticket" /> Simpan sebagai Trouble Ticket</button></div>
            </form>
          </div>
          <footer className="page-footer"><span>SI-TOWER · IDENTIFIKASI LAPANGAN</span><span>Trouble Ticket</span></footer>
        </div>
      </section>
    </main>
  );
}