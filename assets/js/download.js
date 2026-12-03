// The download page for Ranew Edit (/download). Nothing on it works without
// the download key admins are given with the page's address: the key goes to
// the ranew-edit-download function in Ranews' Supabase as a bearer token, and
// what comes back is the newest version for each platform, with a link to
// its installer that works for fifteen minutes. The installers themselves
// are in a private bucket, so without the key there is nothing to find.
//
// The key is kept in this browser (localStorage) so it is asked for once,
// and "کلیلەکە لەم ئامێرەدا لابە" forgets it. It is never put in an address.
//
// The function: supabase/functions/ranew-edit-download in the ranew_edit
// repository.

(function () {
  'use strict';

  var ENDPOINT =
    'https://craqrtknoezssyiqxgsf.supabase.co/functions/v1/ranew-edit-download';
  var STORE = 'ranewEditDownloadKey';
  var PLATFORMS = ['mac', 'windows'];

  var form = document.getElementById('downloadKeyForm');
  var input = document.getElementById('downloadKey');
  var keyMessage = document.getElementById('downloadKeyMessage');
  var wait = document.getElementById('downloadWait');
  var builds = document.getElementById('downloadBuilds');
  var message = document.getElementById('downloadMessage');
  var forget = document.getElementById('downloadForget');
  if (!form || !builds) return;

  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function digits(text) {
    return String(text).replace(/[0-9]/g, function (d) { return DIGITS[d]; });
  }

  function storedKey() {
    try { return localStorage.getItem(STORE) || ''; } catch (e) { return ''; }
  }
  function storeKey(key) {
    try { localStorage.setItem(STORE, key); } catch (e) { /* kept for this visit only */ }
  }
  function forgetKey() {
    try { localStorage.removeItem(STORE); } catch (e) { /* nothing kept */ }
  }

  // The key typed this visit, also when the browser keeps nothing, and
  // what the function last said for it.
  var currentKey = '';
  var lastAnswer = null;

  /** What the function says for [key]: the builds, or 'wrong', or throws:
   *  with `blocked` set when this address has sent too many wrong keys in
   *  the last hour (ten), which the function refuses for the rest of it. */
  function ask(key) {
    return fetch(ENDPOINT, {
      headers: { Authorization: 'Bearer ' + key },
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    }).then(function (response) {
      if (response.status === 401) return 'wrong';
      if (response.status === 429) {
        var blocked = new Error('blocked');
        blocked.blocked = true;
        throw blocked;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    });
  }

  /** «وەشانی ١.٠.١٤، ٣١ مێگابایت». */
  function versionLine(build) {
    if (!build || !build.version) return 'هێشتا بڵاو نەکراوەتەوە';
    var text = 'وەشانی ' + digits(build.version);
    if (build.size) {
      text += '، ' + digits(Math.max(1, Math.round(build.size / 1048576))) + ' مێگابایت';
    }
    return text;
  }

  function showForm(text) {
    wait.hidden = true;
    builds.hidden = true;
    form.hidden = false;
    keyMessage.textContent = text || '';
    input.value = '';
    input.focus();
  }

  function canDownload(platform) {
    var build = lastAnswer && lastAnswer[platform];
    return Boolean(build && build.url);
  }

  function showBuilds(answer) {
    lastAnswer = answer;
    wait.hidden = true;
    form.hidden = true;
    builds.hidden = false;
    message.textContent = '';
    PLATFORMS.forEach(function (platform) {
      var build = answer[platform];
      var line = builds.querySelector('[data-version="' + platform + '"]');
      var button = builds.querySelector('[data-download="' + platform + '"]');
      if (line) line.textContent = versionLine(build);
      if (button) button.disabled = !canDownload(platform);
    });
  }

  function failure(error) {
    if (error && error.blocked) {
      return 'کلیلی هەڵە زۆر جار لێرەوە نووسراوە. دوای کاتژمێرێک هەوڵ بدەرەوە.';
    }
    return 'پەیوەندی بە ڕاژەکارەوە نەکرا. دواتر هەوڵ بدەرەوە.';
  }

  function openWith(key, onWrong) {
    return ask(key).then(function (answer) {
      if (answer === 'wrong') {
        onWrong();
        return;
      }
      currentKey = key;
      showBuilds(answer);
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var key = input.value.trim();
    if (!key) return;
    keyMessage.textContent = '';
    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    openWith(key, function () {
      keyMessage.textContent = 'ئەم کلیلە دروست نییە.';
      input.select();
    }).then(function () {
      if (currentKey === key) storeKey(key);
    }).catch(function (error) {
      keyMessage.textContent = failure(error);
    }).then(function () {
      button.disabled = false;
    });
  });

  // A fresh link each time, as one lasts only fifteen minutes.
  builds.addEventListener('click', function (event) {
    var button = event.target.closest('[data-download]');
    if (!button) return;
    var platform = button.getAttribute('data-download');
    button.disabled = true;
    message.textContent = '';
    ask(currentKey).then(function (answer) {
      if (answer === 'wrong') {
        forgetKey();
        showForm('کلیلەکە گۆڕاوە. کلیلە نوێیەکە بنووسە.');
        return;
      }
      showBuilds(answer);
      var build = answer[platform];
      if (build && build.url) window.location.href = build.url;
    }).catch(function (error) {
      message.textContent = failure(error);
    }).then(function () {
      button.disabled = !canDownload(platform);
    });
  });

  forget.addEventListener('click', function () {
    forgetKey();
    currentKey = '';
    showForm('');
  });

  var saved = storedKey();
  if (!saved) {
    showForm('');
    return;
  }
  openWith(saved, function () {
    forgetKey();
    showForm('کلیلەکە گۆڕاوە. کلیلە نوێیەکە بنووسە.');
  }).catch(function (error) {
    // The key is kept: it may well be right, and this only says not now.
    showForm(failure(error));
  });
})();
