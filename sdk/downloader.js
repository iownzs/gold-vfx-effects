export class EffectLibrary {
  constructor(baseURL) { this.base = new URL(baseURL); }
  async catalog() { const r = await fetch(new URL('manifest.json',this.base),{cache:'no-cache'}); if(!r.ok) throw Error('Catalog unavailable'); return r.json(); }
  async download(effect) {
    if(!/^[a-f0-9]{64}$/i.test(effect.sha256)) throw Error('Missing integrity metadata');
    const url = new URL(effect.path,this.base);
    if(url.origin !== this.base.origin || !url.pathname.startsWith(this.base.pathname)) throw Error('Unsafe asset path');
    const cache = await caches.open('gold-vfx-v2');
    const key = new URL(url); key.searchParams.set('sha256',effect.sha256);
    const hit = await cache.match(key);
    const r = hit || await fetch(url);
    if(!r.ok) throw Error('Download failed');
    const bytes = await r.arrayBuffer();
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash !== effect.sha256.toLowerCase()) { await cache.delete(key); throw Error('Integrity check failed'); }
    if(!hit) await cache.put(key,new Response(bytes));
    return bytes;
  }
}
