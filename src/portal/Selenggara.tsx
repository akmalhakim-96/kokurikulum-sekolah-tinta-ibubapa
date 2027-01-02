import { CSSProperties, FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { Tutup } from './tutup';
import { pasangInk, tona } from './selenggara/ink.js';
import './selenggara/selenggara.css';
import { KOKU_API_URL } from '../backendUrl';
import logo from './logo-koko.png';

const KUNCI = 'tinta_admin_selenggara';
const INGAT = 'tinta_selenggara';
const lama = (): { selenggara?: boolean; warna?: string } | null => {
  try { return JSON.parse(localStorage.getItem(INGAT) || 'null'); } catch { return null; }
};

/** Mod penyelenggaraan dihidupkan di web cikgu (Admin). Halaman di bawah disembunyikan, bukan dibuang. */
export function Selenggara({ children }: { children: ReactNode }) {
  // null = belum tahu. Portal menunggu jawapan sebelum dipaparkan, supaya ia tidak terbuka seketika semasa penyelenggaraan.
  const [hidup, setHidup] = useState<boolean | null>(() => (new URLSearchParams(location.search).has('cuba') ? false : lama()?.selenggara ? true : null));
  const [warna, setWarna] = useState<string>(() => lama()?.warna || '');
  // Admin yang sudah memasukkan kata laluan boleh melihat portal walaupun ia ditutup (tab ini sahaja)
  const [admin, setAdmin] = useState(() => sessionStorage.getItem(KUNCI) === '1');
  const tutup = hidup === true && !admin;
  const tunggu = hidup === null && !admin;
  const tandaAdmin = (v: boolean) => {
    if (v) sessionStorage.setItem(KUNCI, '1');
    else sessionStorage.removeItem(KUNCI);
    setAdmin(v);
  };
  useEffect(() => {
    if (new URLSearchParams(location.search).has('cuba')) return;
    const tanya = () =>
      fetch(KOKU_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'status' }) })
        .then((r) => r.json())
        .then((j) => {
          if (!j.ok) return;
          setHidup(!!j.data.selenggara);
          setWarna(j.data.warna || '');
          try { localStorage.setItem(INGAT, JSON.stringify(j.data)); } catch { /* mod peribadi */ }
        })
        .catch(() => setHidup((x) => x ?? false));
    tanya();
    const t = setInterval(tanya, 60000);
    const had = setTimeout(() => setHidup((x) => x ?? false), 6000); // sistem lambat: jangan tahan portal selamanya
    return () => { clearInterval(t); clearTimeout(had); };
  }, []);
  return (
    <>
      {tutup && <Halaman warna={warna} masuk={() => tandaAdmin(true)} />}
      {tunggu && (
        <div className="kk-selenggara" role="status" aria-label="Memuatkan">
          <div className="tengah"><img src={logo} alt="" className="w-28 h-28 rounded-full bg-white animate-pulse" /></div>
        </div>
      )}
      {hidup && admin && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-rose-700 text-white text-xs font-bold text-center px-3 py-2">
          <span>MOD PENYELENGGARAAN HIDUP: anda melihat sebagai admin.</span>
          <a href="?cuba" className="underline underline-offset-2">Lihat contoh portal</a>
          <button type="button" onClick={() => tandaAdmin(false)} className="underline underline-offset-2 cursor-pointer">Keluar</button>
        </div>
      )}
      <Tutup.Provider value={tutup || tunggu}>
        <div hidden={tutup || tunggu}>{children}</div>
      </Tutup.Provider>
    </>
  );
}

const TAJUK = 'Website sedang dikemas kini'.split(' ');
const i = (n: number) => ({ '--i': n }) as CSSProperties;

/** Kata laluan webmaster disemak oleh sistem Kokurikulum; tiada apa disimpan di sini selain tanda "admin". */
function Pintu({ masuk }: { masuk: () => void }) {
  const [pw, setPw] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [ralat, setRalat] = useState('');
  const hantar = async (e: FormEvent) => {
    e.preventDefault();
    setSibuk(true);
    setRalat('');
    try {
      const r = await fetch(KOKU_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'masukAdmin', data: { kataLaluan: pw, semak: true } }) });
      const j = await r.json();
      if (j.ok) return masuk();
      setRalat(j.mesej);
    } catch {
      setRalat('Tidak dapat hubungi sistem. Semak internet dan cuba lagi.');
    }
    setSibuk(false);
  };
  return (
    <div className="pintu">
      <form onSubmit={hantar}>
        <input type="password" autoFocus autoComplete="current-password" aria-label="Password Admin Master" placeholder="Password Admin Master" value={pw} onChange={(e) => { setPw(e.target.value); setRalat(''); }} />
        <button type="submit" className="masuk" disabled={!pw || sibuk}>{sibuk ? 'Menyemak…' : 'Masuk'}</button>
      </form>
      {ralat && <em role="alert">{ralat}</em>}
    </div>
  );
}

/** Sama seperti halaman di web cikgu. */
function Halaman({ warna, masuk }: { warna: string; masuk: () => void }) {
  const [buka, setBuka] = useState(false);
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => pasangInk(kanvas.current!, warna), [warna]);
  return (
    <div data-sedia className="kk-selenggara" role="main" style={{ background: tona(warna).gelap }}>
      <canvas ref={kanvas} aria-hidden="true" />
      <div className="tengah">
        <div className="pentas">
          {[0, 1, 2].map((n) => <i key={n} className="riak" style={i(n)} />)}
          <div className="logo">
            <img src={logo} alt="Logo sekolah" className="gelang" />
            <img src={logo} alt="" className="pusat" />
          </div>
          <b className="titis" />
        </div>
        <h1>
          {TAJUK.flatMap((w, a) => [
            <span key={a} className="w">{[...w].map((c, k) => <span key={k} style={i(TAJUK.slice(0, a).join(' ').length + k)}>{c}</span>)}</span>,
            a < TAJUK.length - 1 ? ' ' : null,
          ])}
        </h1>
        <p>Portal ibu bapa akan kembali sebentar lagi. Biarkan halaman ini terbuka, ia akan bertukar sendiri bila siap.</p>
      </div>
      <div className="bawah">
        {buka ? (
          <Pintu masuk={masuk} />
        ) : (
          <button type="button" onClick={() => setBuka(true)}>
            <Lock size={16} aria-hidden />
            Admin
          </button>
        )}
        <small>Hak terpelihara SIR AKMAL</small>
      </div>
    </div>
  );
}
