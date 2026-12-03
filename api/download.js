// Ranew Edit for the admins who are given the link, and for no one else.
// Everything here takes the key set in Vercel as RANEW_EDIT_DOWNLOAD_KEY
// (Project → Settings → Environment Variables), which is never in the
// repository:
//
//   /download/<key>           the download page
//   /download/<key>/mac       the newest notarized DMG
//   /download/<key>/windows   the newest installer
//
// vercel.json routes those here. A wrong key, or none, is answered as a
// page that is not there; with no key set in Vercel, every request is.
//
// The newest build is read from the update feed the installed apps already
// check (the public app-updates bucket in Ranews' Supabase Storage), so
// every release moves the links on with it and nothing here changes.

const crypto = require('crypto');
const { downloadPage } = require('./_download_page');

const BUCKET =
  'https://craqrtknoezssyiqxgsf.supabase.co/storage/v1/object/public/app-updates';

const PLATFORMS = {
  // The Mac feed names the zip Sparkle installs; the DMG for a new user is
  // published beside it under the same name.
  mac: {
    feed: `${BUCKET}/macos/appcast.xml`,
    file: (url) => url.replace(/\.zip$/, '.dmg'),
  },
  windows: {
    feed: `${BUCKET}/windows/appcast.xml`,
    file: (url) => url,
  },
};

/** Whether [given] is the key set in Vercel. With none set, nothing is. */
function keyMatches(given) {
  const key = process.env.RANEW_EDIT_DOWNLOAD_KEY || '';
  if (!key || !given) return false;
  // Hashed first so both sides are the same length, as timingSafeEqual
  // needs, and the time taken says nothing about the key.
  const hash = (text) => crypto.createHash('sha256').update(text).digest();
  return crypto.timingSafeEqual(hash(given), hash(key));
}

/** The feed's newest build: its version, build number and file. */
function newest(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(([, item]) => ({
      build: Number(item.match(/<sparkle:version>\s*(\d+)\s*</)?.[1]),
      version: item.match(/<sparkle:shortVersionString>\s*([^<\s]+)\s*</)?.[1],
      url: item.match(/<enclosure\b[^>]*\burl="([^"]+)"/)?.[1],
    }))
    .filter((item) => item.url && Number.isFinite(item.build));
  items.sort((a, b) => b.build - a.build);
  return items[0] ?? null;
}

/** The file's size, or null when it is not there. */
async function sizeOf(url) {
  try {
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok) return null;
    return Number(head.headers.get('content-length')) || 0;
  } catch {
    return null;
  }
}

/** The newest build for [platform], and the file a new user is given. */
async function latestFor(platform) {
  const feed = await fetch(platform.feed, { cache: 'no-store' });
  if (!feed.ok) throw new Error(`the feed answered ${feed.status}`);
  const latest = newest(await feed.text());
  if (!latest) throw new Error('the feed names no build');
  // The file for a new user, or what the feed itself names if that is
  // missing: an unzipped Mac app runs as well.
  let url = platform.file(latest.url);
  let size = await sizeOf(url);
  if (size === null && url !== latest.url) {
    url = latest.url;
    size = await sizeOf(url);
  }
  return { version: latest.version ?? null, build: latest.build, url, size };
}

function send(res, status, type, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

const notFound = (res) => send(res, 404, 'text/plain; charset=utf-8', 'Not found');

/** Kept a minute at Vercel's edge, so a release reaches the links within
 * one, and not at all by the browser, which would otherwise show an older
 * version while it asks again. */
function cacheBriefly(res) {
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Vercel-CDN-Cache-Control', 'max-age=60');
}

module.exports = async function handler(req, res) {
  // Not for search engines, and the key is not passed on to the sites the
  // page or the download goes to.
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');

  const query = new URL(req.url, 'http://localhost').searchParams;
  const key = query.get('key');
  if (!keyMatches(key)) return notFound(res);

  const name = query.get('platform');
  if (!name) {
    const [mac, windows] = await Promise.all(
      [PLATFORMS.mac, PLATFORMS.windows].map((platform) =>
        latestFor(platform).catch(() => null)),
    );
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    cacheBriefly(res);
    return res.end(downloadPage({ key, mac, windows }));
  }

  const platform = Object.hasOwn(PLATFORMS, name) ? PLATFORMS[name] : null;
  if (!platform) return notFound(res);
  let latest;
  try {
    latest = await latestFor(platform);
  } catch (error) {
    return send(res, 502, 'text/plain; charset=utf-8',
      `The newest Ranew Edit could not be found just now (${error.message}). Try again in a minute.`);
  }
  res.statusCode = 302;
  res.setHeader('Location', latest.url);
  cacheBriefly(res);
  res.end();
};
