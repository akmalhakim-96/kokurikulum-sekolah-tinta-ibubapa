import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { Tutup } from './tutup';
import { pasangInk, tona } from './selenggara/ink.js';
import './selenggara/selenggara.css';
import { KOKU_API_URL } from '../backendUrl';
import logo from './logo-koko.png';

/** Mod penyelenggaraan dihidupkan di web cikgu (Admin). Halaman di bawah disembunyikan, bukan dibuang. */
export function Selenggara({ children }: { children: ReactNode }) {
  const [hidup, setHidup] = useState(false);
  const [warna, setWarna] = useState('');
  useEffect(() => {
    if (new URLSearchParams(location.search).has('cuba')) return;
    const tanya = () =>
      fetch(KOKU_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'status' }) })
        .then((r) => r.json())
        .then((j) => { if (j.ok) { setHidup(!!j.data.selenggara); setWarna(j.data.warna || ''); } })
        .catch(() => {});
    tanya();
    const t = setInterval(tanya, 60000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      {hidup && <Halaman warna={warna} />}
      <Tutup.Provider value={hidup}>
        <div hidden={hidup}>{children}</div>
      </Tutup.Provider>
    </>
  );
}

const TAJUK = 'Website sedang dikemas kini'.split(' ');
const i = (n: number) => ({ '--i': n }) as CSSProperties;

/** Sama seperti halaman di web cikgu. Admin masuk melalui web cikgu, di situ suisnya. */
function Halaman({ warna }: { warna: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => pasangInk(kanvas.current!, warna), [warna]);
  return (
    <div className="kk-selenggara" role="main" style={{ background: tona(warna).gelap }}>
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
        <a href="https://kokurikulum.sekolahtinta.my/">
          <Lock size={16} aria-hidden />
          Admin
        </a>
        <small>Hak terpelihara SIR AKMAL</small>
      </div>
    </div>
  );
}
