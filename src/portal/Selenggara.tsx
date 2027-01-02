import { ReactNode, useEffect, useState } from 'react';
import { KOKU_API_URL } from '../backendUrl';
import logo from './logo-koko.png';

/** Mod penyelenggaraan dihidupkan di web cikgu (Admin). Halaman di bawah disembunyikan, bukan dibuang. */
export function Selenggara({ children }: { children: ReactNode }) {
  const [hidup, setHidup] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).has('cuba')) return;
    const tanya = () =>
      fetch(KOKU_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'status' }) })
        .then((r) => r.json())
        .then((j) => { if (j.ok) setHidup(!!j.data.selenggara); })
        .catch(() => {});
    tanya();
    const t = setInterval(tanya, 60000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      {hidup && (
        <div className="kk-selenggara" role="main">
          <div className="pentas">
            {[0, 1, 2].map((i) => <i key={i} className="riak" style={{ animationDelay: `${1.4 + i * 0.22}s` }} />)}
            <div className="logo">
              <img src={logo} alt="Logo sekolah" className="gelang" />
              <img src={logo} alt="" className="pusat" />
            </div>
            <b className="titis" />
          </div>
          <h1>Website sedang dikemas kini</h1>
          <p>Portal ibu bapa akan kembali sebentar lagi. Biarkan halaman ini terbuka, ia akan bertukar sendiri bila siap.</p>
        </div>
      )}
      <div hidden={hidup}>{children}</div>
    </>
  );
}
