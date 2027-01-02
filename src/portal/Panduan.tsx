import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleHelp } from 'lucide-react';
import { kunciCuba } from './cuba';
import { Tutup } from './tutup';

/**
 * Panduan langkah demi langkah untuk ibu bapa. Setiap langkah menyerlahkan satu elemen (data-tur="...").
 * Keluar sendiri sekali bagi setiap halaman; butang Panduan di atas membukanya semula.
 * Langkah yang elemennya tiada pada skrin dilangkau.
 */
export type Halaman = 'masuk' | 'utama' | 'borang';
type Langkah = [sasaran: string, tajuk: string, ayat: string];

const LANGKAH: Record<Halaman, { nama: string; langkah: Langkah[] }> = {
  masuk: {
    nama: 'Log masuk',
    langkah: [
      ['nama-anak', 'Cari nama anak', 'Taip sekurang-kurangnya 3 huruf, kemudian pilih nama anak daripada senarai yang keluar.'],
      ['sahkan', 'Sahkan dengan No. MyKid', 'Selepas nama dipilih, kotak No. MyKid akan keluar. Isi 12 digit, kemudian tekan Sahkan.'],
      ['panduan', 'Perlukan bantuan?', 'Tekan butang ini pada bila-bila masa untuk melihat panduan semula.'],
    ],
  },
  utama: {
    nama: 'Anak saya',
    langkah: [
      ['hantar-pencapaian', 'Hantar pencapaian', 'Tekan di sini jika anak anda menyertai pertandingan atau program luar sekolah.'],
      ['tambah-anak', 'Ada lebih daripada seorang anak?', 'Tambah anak yang lain di sini. Anda tidak perlu log keluar.'],
      ['senarai-hantar', 'Semak status', 'Setiap hantaran ditunjukkan di sini: menunggu semakan, diluluskan atau ditolak.'],
      ['log-keluar', 'Guna telefon orang lain?', 'Log keluar selepas selesai. Jika ini telefon anda sendiri, tidak perlu.'],
    ],
  },
  borang: {
    nama: 'Hantar pencapaian',
    langkah: [
      ['program', 'Nama program', 'Taip sama seperti yang tertulis pada sijil.'],
      ['peringkat', 'Peringkat', 'Pilih peringkat seperti dalam surat penganjur, contohnya daerah atau negeri.'],
      ['emel', 'Emel anda', 'Keputusan lulus atau ditolak akan dihantar ke emel ini. Pastikan ejaannya betul.'],
      ['sijil', 'Muat naik sijil', 'Ambil gambar yang jelas atau pilih fail PDF.'],
      ['surat', 'Surat penganjur juga wajib', 'Surat PAJSK menunjukkan peringkat program dan sama ada pencapaian itu dikira.'],
      ['hantar', 'Hantar untuk semakan', 'Tunggu sehingga keluar mesej "Terima kasih". Jangan tutup halaman sebelum itu.'],
    ],
  },
};

const KUNCI = kunciCuba('tinta_panduan_ibubapa');
const baca = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(KUNCI) || '{}') || {};
  } catch {
    return {};
  }
};
const cari = (n: string): HTMLElement | undefined =>
  Array.from(document.querySelectorAll<HTMLElement>(`[data-tur="${n}"]`)).find((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  });

interface Kedudukan {
  a: number;
  kiri: number;
  w: number;
  h: number;
  bawah: boolean;
  x: number;
  y: number;
  lebar: number;
  anak: number;
}

const Kad: React.FC<{ halaman: Halaman; tamat: () => void }> = ({ halaman, tamat }) => {
  const { nama, langkah } = LANGKAH[halaman];
  const [senarai] = useState(() => langkah.filter((l) => cari(l[0])));
  const [i, setI] = useState(0);
  const [k, setK] = useState<Kedudukan | null>(null);
  const kad = useRef<HTMLDivElement>(null);
  const utama = useRef<HTMLButtonElement>(null);
  const x = senarai[i];
  const n = senarai.length;

  const lanjut = () => (i + 1 < n ? setI(i + 1) : tamat());

  // Halaman di belakang tidak boleh ditekan semasa panduan
  useLayoutEffect(() => {
    const r = document.getElementById('root')!;
    const dulu = document.activeElement as HTMLElement | null;
    r.inert = true;
    r.style.paddingBottom = '60vh'; // halaman pendek pun boleh ditatal
    return () => {
      r.inert = false;
      r.style.paddingBottom = '';
      dulu?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!n) tamat();
  }, []);

  useLayoutEffect(() => {
    if (!x) return;
    const sasar = cari(x[0]);
    if (sasar) {
      // Di tengah jika kad muat; jika skrin pendek, dekat bahagian atas supaya kad muat di bawahnya
      const muat = (window.innerHeight - sasar.offsetHeight) / 2 >= (kad.current?.offsetHeight || 260) + 36;
      sasar.scrollIntoView({ block: muat ? 'center' : 'start', behavior: 'instant' as ScrollBehavior });
      if (!muat) window.scrollBy({ top: -24, behavior: 'instant' as ScrollBehavior });
    }
    let id = 0;
    let akhir = '';
    const ukur = () => {
      const e = cari(x[0]);
      if (e) {
        const r = e.getBoundingClientRect();
        const W = document.documentElement.clientWidth;
        const H = window.innerHeight;
        const h = kad.current?.offsetHeight || 240;
        const a = Math.max(6, r.top - 8);
        let z = Math.min(H - 6, r.bottom + 8);
        const kiri = Math.max(6, r.left - 8);
        const kanan = Math.min(W - 6, r.right + 8);
        // Sasaran tinggi: serlahkan bahagian atasnya supaya kad masih muat
        if (H - z < h + 26 && a < h + 26) z = Math.max(a + 60, Math.min(z, H - h - 30));
        const bawah = H - z >= h + 26;
        const lebar = Math.min(400, W - 24);
        const cx = (kiri + kanan) / 2;
        const kx = Math.max(12, Math.min(W - lebar - 12, cx - lebar / 2));
        const m: Kedudukan = {
          a, kiri, w: kanan - kiri, h: z - a, bawah, x: kx, lebar,
          y: bawah ? z + 20 : Math.max(8, a - h - 20),
          anak: Math.max(24, Math.min(lebar - 24, cx - kx)),
        };
        const teks = JSON.stringify(m);
        if (teks !== akhir) {
          akhir = teks;
          setK(m);
        }
      }
      id = requestAnimationFrame(ukur);
    };
    ukur();
    return () => cancelAnimationFrame(id);
  }, [x]);

  useEffect(() => {
    utama.current?.focus({ preventScroll: true });
  }, [i, !!k]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tamat();
      else if (e.key === 'ArrowRight') lanjut();
      else if (e.key === 'ArrowLeft' && i) setI(i - 1);
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  if (!x || !k) return null;
  const akhir = i + 1 === n;
  return createPortal(
    <div className="pandu">
      <div className="pandu-lubang" aria-hidden="true" style={{ transform: `translate(${k.kiri}px,${k.a}px)`, width: k.w, height: k.h }}>
        <span className={k.kiri < 20 ? 'dalam' : ''}>{i + 1}</span>
      </div>
      <div
        ref={kad}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pandu-tajuk"
        aria-describedby="pandu-ayat"
        className="pandu-kad"
        style={{ width: k.lebar, transform: `translate(${k.x}px,${k.y}px)` }}
      >
        <i aria-hidden="true" className={`pandu-anak ${k.bawah ? 'atas' : 'bawah'}`} style={{ left: k.anak }} />
        <div className="pandu-kepala">
          <b>{nama}</b>
          <span>
            {i + 1} / {n}
          </span>
        </div>
        <div key={i} className="pandu-isi">
          <h2 id="pandu-tajuk" className="font-extrabold text-xl leading-tight text-slate-900">{x[1]}</h2>
          <p id="pandu-ayat" aria-live="polite" className="text-base leading-relaxed text-slate-700 mt-2">{x[2]}</p>
        </div>
        <div className="px-5 pb-5">
          <div aria-hidden="true" className="flex gap-1.5 mb-4">
            {senarai.map((l, j) => (
              <span key={l[0]} className={`pandu-titik ${j === i ? 'on' : ''}`} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={akhir ? () => setI(Math.max(0, i - 1)) : tamat} className="px-2 py-3 text-sm font-bold text-slate-600">
              {akhir ? (n > 1 ? 'Kembali' : '') : 'Langkau'}
            </button>
            <button ref={utama} type="button" onClick={lanjut} className="pandu-terus">
              {akhir ? 'Faham' : 'Seterusnya'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

/** Letak dalam setiap halaman. siap = data halaman sudah dimuatkan. */
export const Panduan: React.FC<{ halaman: Halaman; siap?: boolean }> = ({ halaman, siap = true }) => {
  const [buka, setBuka] = useState(false);
  const tutup = useContext(Tutup);
  useEffect(() => {
    document.body.dataset.panduan = halaman;
    const f = () => setBuka(true);
    window.addEventListener('panduan', f);
    return () => {
      delete document.body.dataset.panduan;
      window.removeEventListener('panduan', f);
    };
  }, [halaman]);
  useEffect(() => {
    if (!siap || baca()[halaman]) return;
    // Tunggu pembuka logo selesai dahulu
    let t = 0;
    let batal = false;
    const pembuka = (window as unknown as { pembuka?: Promise<void> }).pembuka;
    Promise.resolve(pembuka).then(() => {
      if (!batal) t = window.setTimeout(() => setBuka(true), pembuka ? 1000 : 700);
    });
    return () => {
      batal = true;
      clearTimeout(t);
    };
  }, [halaman, siap]);
  const tamat = () => {
    setBuka(false);
    try {
      localStorage.setItem(KUNCI, JSON.stringify({ ...baca(), [halaman]: 1 }));
    } catch {
      // mod peribadi: panduan akan keluar semula
    }
  };
  return buka && !tutup ? <Kad halaman={halaman} tamat={tamat} /> : null;
};

export const ButangPanduan: React.FC = () => (
  <button
    type="button"
    data-tur="panduan"
    aria-label="Panduan"
    onClick={() => window.dispatchEvent(new Event('panduan'))}
    className="butang-panduan items-center gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl min-h-10"
  >
    <CircleHelp className="w-4 h-4" /> <span className="hidden sm:inline">Panduan</span>
  </button>
);
