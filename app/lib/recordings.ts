"use client";

// 연습 녹음 저장소. 오디오는 용량이 커서 localStorage 대신 브라우저의 IndexedDB에 둔다.
// 서버로는 보내지 않는다.

import { useEffect, useState, useSyncExternalStore } from "react";

export type Recording = {
  id: string;
  songId: string;
  sectionId?: string;
  bpm?: number;
  date: string; // YYYY-MM-DD
  createdAt: number;
  durationSec: number;
  blob: Blob;
};

const DB_NAME = "pianote-audio";
const STORE = "recordings";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb() {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: "id" });
      store.createIndex("songId", "songId");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

async function run<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

// ── 변경 알림 ──
const changeListeners = new Set<() => void>();
const notify = () => changeListeners.forEach((l) => l());

export async function saveRecording(rec: Recording) {
  await run("readwrite", (s) => s.put(rec));
  notify();
}

export async function deleteRecording(id: string) {
  await run("readwrite", (s) => s.delete(id));
  notify();
}

export async function deleteSongRecordings(songId: string) {
  const keys = await run("readonly", (s) => s.index("songId").getAllKeys(songId));
  await Promise.all(keys.map((k) => run("readwrite", (s) => s.delete(k))));
  notify();
}

function listRecordings(songId: string) {
  return run("readonly", (s) => s.index("songId").getAll(songId) as IDBRequest<Recording[]>);
}

/** 곡의 녹음 목록 (오래된 순). 저장·삭제되면 자동으로 다시 읽는다 */
export function useRecordings(songId: string) {
  const [result, setResult] = useState<{
    songId: string;
    list: Recording[];
    error: boolean;
  } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    changeListeners.add(bump);
    return () => {
      changeListeners.delete(bump);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    listRecordings(songId)
      .then((list) => {
        if (alive) {
          list.sort((a, b) => a.createdAt - b.createdAt);
          setResult({ songId, list, error: false });
        }
      })
      .catch(() => {
        if (alive) setResult({ songId, list: [], error: true });
      });
    return () => {
      alive = false;
    };
  }, [songId, version]);

  const current = result?.songId === songId ? result : null;
  return {
    recordings: current?.list ?? [],
    loading: current === null,
    error: current?.error ?? false,
  };
}

// ── 재생 (한 번에 하나, 여러 개를 이어서 재생 가능) ──
let audio: HTMLAudioElement | null = null;
let objectUrl: string | null = null;
let playingId: string | null = null;
const playListeners = new Set<() => void>();

function setPlaying(id: string | null) {
  playingId = id;
  playListeners.forEach((l) => l());
}

export function stopPlayback() {
  if (audio) {
    audio.onended = null;
    audio.pause();
  }
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = null;
  setPlaying(null);
}

/** 녹음을 순서대로 재생한다 (비교 듣기는 [처음, 최근]) */
export function playRecordings(queue: Recording[]) {
  stopPlayback();
  const [first, ...rest] = queue;
  if (!first) return;
  audio ??= new Audio();
  objectUrl = URL.createObjectURL(first.blob);
  audio.src = objectUrl;
  audio.onended = () => (rest.length ? playRecordings(rest) : stopPlayback());
  setPlaying(first.id);
  audio.play().catch(stopPlayback);
}

export function usePlayingId() {
  return useSyncExternalStore(
    (l) => {
      playListeners.add(l);
      return () => playListeners.delete(l);
    },
    () => playingId,
    () => null,
  );
}

export const formatDuration = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
