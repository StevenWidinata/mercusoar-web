import { useEffect, useState } from 'react';
import { DOWNLOAD_URL, RELEASE_API } from './strings';

export type Release =
  | { state: 'loading' }
  | { state: 'ready'; version: string; sizeMB: number | null; published: Date }
  | { state: 'none' } // the repo has no published release yet
  | { state: 'error' };

const ASSET = 'Mercusoar-Setup-x64.exe';
const CACHE_KEY = 'mercusoar-release';
const CACHE_MS = 10 * 60 * 1000; // the API allows 60 calls an hour per visitor, so cache it

let pending: Promise<Release> | null = null;

async function fetchRelease(): Promise<Release> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return revive(cached.value);
  } catch {
    /* ignore a broken cache */
  }

  try {
    const res = await fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return { state: 'error' };
    type GhRelease = { draft?: boolean; prerelease?: boolean; tag_name?: unknown; published_at?: unknown; assets?: { name?: unknown; size?: unknown }[] };
    const list: unknown = await res.json();
    const data = Array.isArray(list) ? (list as GhRelease[]).find((r) => !r.draft && !r.prerelease) : undefined;
    let value: Release;
    if (!data) value = { state: 'none' };
    else {
      const asset = Array.isArray(data.assets) ? data.assets.find((a) => a.name === ASSET) : undefined;
      if (!asset) value = { state: 'none' };
      else
        value = {
          state: 'ready',
          version: String(data.tag_name ?? '').replace(/^v/, ''),
          sizeMB: typeof asset.size === 'number' ? asset.size / (1024 * 1024) : null,
          published: new Date(String(data.published_at)),
        };
    }
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), value }));
    } catch {
      /* ignore */
    }
    return value;
  } catch {
    return { state: 'error' };
  }
}

function revive(v: Release): Release {
  return v.state === 'ready' ? { ...v, published: new Date(v.published) } : v;
}

export function useRelease(): Release {
  const [release, setRelease] = useState<Release>({ state: 'loading' });
  useEffect(() => {
    let alive = true;
    pending ??= fetchRelease();
    pending.then((r) => alive && setRelease(r));
    return () => {
      alive = false;
    };
  }, []);
  return release;
}

/**
 * Where the hero and nav Download buttons point: the installer, or, while nothing
 * is published yet, the download section that explains how to run it from source.
 */
export function downloadHref(r: Release) {
  return r.state === 'none' ? '#download' : DOWNLOAD_URL;
}
