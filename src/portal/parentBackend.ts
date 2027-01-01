/**
 * Panggilan Portal Ibu Bapa ke Apps Script (Google Sheet + Drive + semakan AI).
 * Apps Script yang sama dengan app utama kokurikulum-sekolah-tinta (apps-script/README.md bahagian 5).
 */
import { getBackendUrl, KOKU_API_URL } from '../backendUrl';
import type { AchievementRow, DocumentAnalysis } from './types';
import { CUBA, jawabCuba } from './cuba';
import { currentToken, Session, SessionKind, SessionStudent, setSession } from './session';

export type Role = 'admin' | 'guru' | 'ibubapa' | 'open' | 'none';

async function callApi<T = any>(kind: SessionKind, action: string, body: Record<string, unknown> = {}): Promise<T> {
  if (CUBA) return (await jawabCuba(action, body)) as T;
  const url = getBackendUrl();
  if (!url) throw new Error('Sistem belum disambungkan ke Google Sheet. Sila hubungi pihak sekolah.');
  const idToken = currentToken(kind);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, idToken, ...body }),
  });
  if (!res.ok) throw new Error(`Ralat pelayan (${res.status}).`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Ralat tidak diketahui.');
  return json as T;
}

// ---------- Log masuk ----------

/** Ibu bapa: sahkan No. KP / MyKid anak. Jika sudah log masuk, anak ini ditambah ke sesi. */
export async function loginParent(studentId: string, ic: string): Promise<Session> {
  const r = await callApi<{ token: string; exp: number; students: SessionStudent[] }>('parent', 'loginParent', {
    studentId,
    ic,
    token: currentToken('parent'),
  });
  const s: Session = { kind: 'parent', token: r.token, exp: r.exp, students: r.students || [] };
  setSession('parent', s);
  return s;
}

// ---------- Ibu bapa ----------

export type AchievementRowList = AchievementRow[];

export interface ParentData {
  role: Role;
  children: SessionStudent[];
  achievements: AchievementRowList;
}

export async function getParentData(): Promise<ParentData> {
  const r = await callApi<ParentData>('parent', 'getParentData');
  return { ...r, children: r.children || [], achievements: r.achievements || [] };
}

export async function searchStudents(q: string): Promise<{ id: string; name: string; kelas: string }[]> {
  const r = await callApi<{ results: { id: string; name: string; kelas: string }[] }>('parent', 'searchStudents', { q });
  return r.results || [];
}

export interface UploadDoc {
  base64: string;
  fileName: string;
  mimeType: string;
}

/** submittedBy: "Nama (HUBUNGAN, telefon)" untuk lajur DIHANTAR OLEH. */
export async function submitParentAchievement(row: AchievementRow, certificate: UploadDoc, letter: UploadDoc, submittedBy: string) {
  return callApi<{ id: string; certificateUrl: string; letterUrl: string }>('parent', 'submitParentAchievement', {
    row,
    certificate,
    letter,
    submittedBy,
  });
}

/** Minta sistem Kokurikulum menghantar emel "diterima". Hantaran sudah disimpan, jadi kegagalan di sini tidak menghalang apa-apa. */
export async function notifySubmitted(id: string): Promise<boolean> {
  if (CUBA) return true;
  try {
    const res = await fetch(KOKU_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ aksi: 'maklumIbuBapa', data: { id } }),
    });
    return !!(await res.json()).ok;
  } catch {
    return false;
  }
}

/** Minta Apps Script (SemakanAI.gs) membaca sijil + surat dengan Gemini. Kunci API hanya dalam skrip. */
export async function analyseDocuments(p: {
  studentId: string;
  studentName: string;
  activityName: string;
  certificate: UploadDoc;
  letter: UploadDoc;
}): Promise<DocumentAnalysis> {
  const r = await callApi<{ analysis: DocumentAnalysis }>('parent', 'analyseDocuments', {
    studentId: p.studentId,
    studentName: p.studentName,
    activityName: p.activityName,
    certificate: { base64: p.certificate.base64, mimeType: p.certificate.mimeType },
    letter: { base64: p.letter.base64, mimeType: p.letter.mimeType },
  });
  return r.analysis;
}
