// The Home preloader's count (fahmi, Dec 3): the share of the hero's downloads that is in, by bytes. hero-core tells it
// every file the reveal and the live stone wait for (expect, with a guessed size), streams each download through it
// (wrap: the real size from Content-Length, then the bytes as they arrive), marks the ones that fail or come another
// way (done, track) and drops the files it stops waiting for (drop: the reveal skipped). share() = bytes in / bytes
// waited for, 0 to 1. Nothing here changes what is downloaded or when.
// (fahmi, Dec 3 14:48: "the image still looks like skeleton") the page's other first pictures, the room's wall and the
// covers of the cards it shows first (src/sections/project-detail.js), are handed here as they start (pagePictures.add)
// and counted with the hero's files; done() once they are all in (or failed): the preloader opens only then. Without a
// preloader (another page, a return visit) nothing waits on it.
let sink = null;
const handed = [];
let picsDone = null;
const picsReady = new Promise((r) => { picsDone = r; });
export const pagePictures = {
  add(key, bytes, promise) { handed.push([key, bytes, promise]); if (sink) { sink.expect(key, bytes); sink.track(key, promise); } return promise; },
  done() { picsDone(); },
  ready: picsReady,
};
// (Dec 16) once the Home preloader is gone (or at once without one): what the first screen does not show waits for it,
// so the line is the hero's and the first covers' alone while the count runs
export const preloaderGone = new Promise((r) => {
  const h = document.documentElement;
  if (!h.classList.contains('pre-on')) { r(); return; }
  const mo = new MutationObserver(() => { if (!h.classList.contains('pre-on')) { mo.disconnect(); r(); } });
  mo.observe(h, { attributes: true, attributeFilter: ['class'] });
  setTimeout(r, 15000);                                      // (whatever happens to it)
});
export function createLoadProgress() {
  const items = new Map();                                   // url -> { want, got } (bytes)
  const item = (key, want) => {
    let it = items.get(key);
    if (!it) { it = { want: want > 0 ? want : 1, got: 0 }; items.set(key, it); }
    return it;
  };
  const finish = (it) => { it.got = it.want; };
  const api = {
    expect(key, bytes) { item(key, bytes); },
    done(key) { const it = items.get(key); if (it) finish(it); },
    drop(key) { const it = items.get(key); if (it && it.got < it.want) items.delete(key); },
    // a file that does not come through fetch (the mask: an <img>): in once its promise settles
    track(key, promise) { const it = item(key, 1); return promise.finally(() => finish(it)); },
    // the response again, its body counted as it streams (the same bytes, the same errors: an abort is still an AbortError)
    wrap(key, r) {
      const it = item(key, 0);
      if (!r.ok || !r.body || typeof ReadableStream === 'undefined') { finish(it); return r; }
      const len = Number(r.headers.get('content-length'));
      if (len > 0 && !r.headers.get('content-encoding')) it.want = len;
      const reader = r.body.getReader();
      const body = new ReadableStream({
        pull: (c) => reader.read().then(({ done, value }) => {
          if (done) { finish(it); c.close(); return; }
          it.got = Math.min(it.got + value.byteLength, it.want); c.enqueue(value);
        }),
        cancel: (why) => reader.cancel(why),
      });
      return new Response(body, { status: r.status, statusText: r.statusText, headers: r.headers });
    },
    share() { let got = 0, want = 0; for (const it of items.values()) { got += it.got; want += it.want; } return want ? got / want : 0; },
    // where the count may stop a beat (src/sections/preloader.js), in the order the files were asked for: the end of
    // every big file (BIG of all the bytes or more) and of every run of small ones that adds up to RUN; each as
    // [share of all the bytes up to there, its own share]. None at the very end (100 is the stop there).
    marks() {
      let want = 0; for (const it of items.values()) want += it.want;
      const out = []; let acc = 0, run = 0;
      if (!want) return out;
      for (const it of items.values()) {
        const w = it.want / want; acc += w; run += w;
        if (w >= BIG || run >= RUN) { out.push([acc, run]); run = 0; }
      }
      while (out.length && out[out.length - 1][0] > 0.995) out.pop();
      return out;
    },
  };
  sink = api;
  for (const [k, b, p] of handed) { api.expect(k, b); api.track(k, p); }   // (handed over before the count began)
  return api;
}
const BIG = 0.03, RUN = 0.12;
