/**
 * Mod cubaan: buka portal dengan ?cuba pada hujung alamat.
 * Semua permintaan dijawab di sini dengan data rekaan. Tiada apa-apa dihantar ke Apps Script, Sheet, Drive atau emel.
 */
import type { AchievementRow } from './types';

export const CUBA = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('cuba');
/** Storan pelayar mod cubaan diasingkan daripada yang sebenar. */
export const kunciCuba = (k: string) => (CUBA ? `${k}__cuba` : k);
export const KP_CUBA = '150101-10-1234';

const MURID = [
  { id: 'CONTOH1', name: 'ALI BIN CONTOH', kelas: '4 AUTHOR' },
  { id: 'CONTOH2', name: 'AISYAH BINTI CONTOH', kelas: '1 SCHOLAR' },
  { id: 'CONTOH3', name: 'ADAM BIN CONTOH', kelas: '6 PIONEER' },
];
const SESI = 'tinta_sesi_ibubapa__cuba';
let hantaran: AchievementRow[] = [
  {
    'ID BUKTI': 'C0', SUMBER: 'IBU BAPA', 'NAMA MURID': 'ALI BIN CONTOH', 'NAMA PROGRAM': 'Kejohanan Catur Contoh', 'TARIKH ACARA': '2026-11-14',
    'PERINGKAT PENGLIBATAN': 'DAERAH / ZON', 'STATUS SEMAKAN': 'DITOLAK', 'CATATAN PENYELARAS': 'Gambar sijil kabur. Sila hantar semula.', 'MASA HANTAR': '2026-11-15',
  },
];

const anakSesi = (): typeof MURID => {
  try {
    return JSON.parse(localStorage.getItem(SESI) || '{}').students || [];
  } catch {
    return [];
  }
};

export async function jawabCuba(action: string, body: Record<string, any>): Promise<any> {
  await new Promise((r) => setTimeout(r, 500));
  if (action === 'searchStudents') {
    const q = String(body.q || '').toUpperCase();
    return { results: MURID.filter((m) => m.name.includes(q)) };
  }
  if (action === 'loginParent') {
    if (String(body.ic).replace(/\D/g, '') !== KP_CUBA.replace(/\D/g, '')) throw new Error(`No. MyKid tidak sepadan. Dalam versi cubaan, guna ${KP_CUBA}.`);
    const m = MURID.find((x) => x.id === body.studentId)!;
    return { token: 'cuba', exp: Date.now() + 6 * 3600_000, students: [...anakSesi().filter((x) => x.id !== m.id), m] };
  }
  if (action === 'getParentData') {
    const nama = anakSesi().map((x) => x.name);
    return { role: 'ibubapa', children: anakSesi(), achievements: hantaran.filter((h) => nama.includes(String(h['NAMA MURID']))) };
  }
  if (action === 'submitParentAchievement') {
    const id = `C${hantaran.length}`;
    hantaran = [...hantaran, { ...body.row, 'ID BUKTI': id, SUMBER: 'IBU BAPA', 'STATUS SEMAKAN': 'MENUNGGU', 'MASA HANTAR': new Date().toISOString() }];
    return { id };
  }
  throw new Error('Tiada dalam versi cubaan.');
}

/** Meniru koordinator meluluskan semua yang menunggu. */
export function luluskanCuba() {
  hantaran = hantaran.map((h) => (h['STATUS SEMAKAN'] === 'MENUNGGU' ? { ...h, 'STATUS SEMAKAN': 'LULUS', KATEGORI: 'KELAB & PERSATUAN', 'CATATAN PENYELARAS': '' } : h));
  window.dispatchEvent(new Event('cuba-segar'));
}
export function ulangCuba() {
  Object.keys(localStorage).filter((k) => k.endsWith('__cuba')).forEach((k) => localStorage.removeItem(k));
  window.location.reload();
}
