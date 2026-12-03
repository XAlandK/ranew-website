// The page at /download/<key>, made by api/download.js once the key is
// right: the site's header and footer around a card for each platform,
// with the version and size of what its button gives. Not a page of its
// own in the site's folder, since everything there is served to anyone.

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const digits = (text) => String(text).replace(/[0-9]/g, (digit) => DIGITS[digit]);

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** «وەشانی ١.٠.١٢، ٣١ مێگابایت», or nothing when the feed did not answer. */
function versionLine(latest) {
  if (!latest || !latest.version) return '';
  let text = `وەشانی ${digits(latest.version)}`;
  if (latest.size) {
    text += `، ${digits(Math.max(1, Math.round(latest.size / 1048576)))} مێگابایت`;
  }
  return `<p class="download-card__version">${escape(text)}</p>`;
}

/** The page for [key], with the newest [mac] and [windows] builds. */
function downloadPage({ key, mac, windows }) {
  const k = escape(key);
  return `<!DOCTYPE html>
<html lang="ckb" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>دابەزاندنی Ranew Edit | دامەزراوەی ڕەنێو</title>

<link rel="icon" type="image/png" href="/assets/img/logos/ranew_logo_blue (white_in).png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body data-page="download">

<!-- ===== Top bar ===== -->
<div class="topbar">
  <div class="container topbar__inner">
    <div class="topbar__contact">
      <a href="tel:+9647509923332" dir="ltr"><span class="icon icon-phone"></span>0750 992 3332</a>
      <a href="mailto:Info@ranew.org" dir="ltr"><span class="icon icon-mail"></span>Info@ranew.org</a>
    </div>
    <div class="topbar__right">
      <div class="lang-switch" id="langSwitch" role="group" aria-label="Language / زمان / اللغة">
        <button type="button" class="lang-switch__btn" data-lang="ckb">کوردی</button>
        <button type="button" class="lang-switch__btn" data-lang="en">English</button>
        <button type="button" class="lang-switch__btn" data-lang="ar">العربية</button>
      </div>
      <div class="topbar__social">
        <a href="https://www.facebook.com/Ranewfoundation" target="_blank" rel="noopener" data-i18n-attr="aria-label:aria.facebook">
          <span class="icon icon-facebook"></span>
        </a>
      </div>
    </div>
  </div>
</div>

<!-- ===== Header / Nav ===== -->
<header class="site-header" id="siteHeader">
  <div class="container header__inner">
    <a href="/" class="brand">
      <img src="/assets/img/logos/ranew_logo_blue (white_in).png" data-i18n-attr="alt:brand.logoAlt" alt="لۆگۆی دامەزراوەی ڕەنێو" class="brand__logo">
      <span class="brand__text">
        <strong data-i18n="hero.title1">دامەزراوەی ڕەنێو</strong>
        <small data-i18n="hero.title2">بۆ پەروەردە و ڕۆشنبیری</small>
      </span>
    </a>

    <nav class="nav" id="mainNav">
      <a href="/#top" class="nav__link" data-i18n="nav.home">سەرەکی</a>
      <a href="/#about" class="nav__link" data-i18n="nav.about">لەبارە</a>
      <a href="/#programs" class="nav__link" data-i18n="nav.programs">بوارەکانی کار</a>
      <a href="/publications" class="nav__link" data-i18n="nav.publications">بڵاوکراوەکان</a>
      <a href="/team" class="nav__link" data-i18n="nav.team">تیمەکەمان</a>
      <a href="/helachin" class="nav__link">هەڵەچن</a>
      <a href="/#contact" class="nav__link" data-i18n="nav.contact">پەیوەندی</a>
    </nav>

    <a href="https://www.facebook.com/Ranewfoundation" target="_blank" rel="noopener" class="btn btn--primary btn--nav" data-i18n="header.followBtn">شوێنمان بکەوە</a>

    <button class="nav-toggle" id="navToggle" data-i18n-attr="aria-label:aria.navToggle" aria-label="کردنەوەی لیستە" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>

<main>
  <section class="section">
    <div class="container">
      <div class="section__head reveal">
        <span class="eyebrow eyebrow--dark">Ranew Edit</span>
        <h1 class="section__title">دابەزاندنی Ranew Edit</h1>
        <p class="download-lead">بەرنامەی ئامادەکردنی کتێب و بەڕێوەبردنی کۆگای ڕەنێو بۆ ئەدمینەکان. ئەم لاپەڕەیە هەمیشە نوێترین وەشان دادەبەزێنێت و دوای دامەزراندن بەرنامەکە خۆی نوێ دەکاتەوە.</p>
      </div>

      <div class="download-grid">
        <article class="card download-card reveal">
          <img src="/assets/img/ranew-edit-icon.png" class="download-card__icon" alt="">
          <h2>بۆ Mac</h2>
          ${versionLine(mac)}
          <p>macOS 12 یان نوێتر لەسەر Apple silicon و Intel</p>
          <a class="btn btn--primary download-card__btn" href="/download/${k}/mac">دابەزاندن بۆ Mac</a>
          <ol class="download-card__steps">
            <li>فایلی DMG بکەرەوە.</li>
            <li>Ranew Edit بۆ ناو Applications ڕابکێشە.</li>
          </ol>
        </article>

        <article class="card download-card reveal">
          <img src="/assets/img/ranew-edit-icon.png" class="download-card__icon" alt="">
          <h2>بۆ Windows</h2>
          ${versionLine(windows)}
          <p>Windows 10 یان نوێتر، ٦٤ بیت</p>
          <a class="btn btn--primary download-card__btn" href="/download/${k}/windows">دابەزاندن بۆ Windows</a>
          <ol class="download-card__steps">
            <li>فایلەکە بکەرەوە و بە پێی ڕێنماییەکان Ranew Edit دابمەزرێنە.</li>
            <li>ئەگەر Windows ئاگاداری دا، کرتە لە More info و پاشان Run anyway بکە.</li>
          </ol>
        </article>
      </div>

      <p class="download-share">ئەم بەستەرانە بۆ ناردن هەمیشە نوێترین وەشان دادەبەزێنن:
        <a href="/download/${k}/mac" dir="ltr">ranew.org/download/${k}/mac</a>
        و
        <a href="/download/${k}/windows" dir="ltr">ranew.org/download/${k}/windows</a></p>
    </div>
  </section>
</main>

<!-- ===== Footer ===== -->
<footer class="footer">
  <div class="container footer__inner">
    <div class="footer__brand">
      <img src="/assets/img/logos/ranew_logo_blue (white_in).png" data-i18n-attr="alt:brand.logoAlt" alt="لۆگۆی دامەزراوەی ڕەنێو">
      <div>
        <strong data-i18n="hero.title1">دامەزراوەی ڕەنێو</strong>
        <p data-i18n="footer.tagline">بۆ پەروەردە و ڕۆشنبیری</p>
      </div>
    </div>

    <nav class="footer__links">
      <a href="/#top" data-i18n="nav.home">سەرەکی</a>
      <a href="/#about" data-i18n="nav.about">لەبارە</a>
      <a href="/#programs" data-i18n="nav.programs">بوارەکانی کار</a>
      <a href="/#contact" data-i18n="nav.contact">پەیوەندی</a>
    </nav>

    <div class="footer__social">
      <a href="https://www.facebook.com/Ranewfoundation" target="_blank" rel="noopener" data-i18n-attr="aria-label:aria.facebook"><span class="icon icon-facebook"></span></a>
    </div>
  </div>
  <div class="footer__bottom">
    <div class="container">
      <p>© <span id="year"></span> <span data-i18n="footer.copyright">دامەزراوەی ڕەنێو. هەموو مافێک پارێزراوە.</span></p>
    </div>
  </div>
</footer>

<button id="backToTop" class="back-to-top" data-i18n-attr="aria-label:aria.backToTop" aria-label="گەڕانەوە بۆ سەرەوە">
  <span class="icon icon-up"></span>
</button>

<script src="/assets/js/script.js"></script>
<script src="/assets/js/i18n.js"></script>
</body>
</html>
`;
}

module.exports = { downloadPage };
