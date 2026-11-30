/* See It and Say It 登入畫面（SIS_LOGIN）。每個頁面在 <head> 最前面載入這個檔。
   帳號預先填好、密碼不預填；可切換顯示／隱藏密碼；可勾選記住帳號密碼 180 天（存在這台裝置的瀏覽器裡）。
   登入一次後，這台裝置 12 小時內換頁、開新分頁都不用再登入。
   注意：登入只在裝置上比對，沒有伺服器，擋得住一般使用者，擋不住會看原始碼的人。
   要改帳號密碼：改下面 ACCOUNTS 的雜湊值（在瀏覽器主控台執行 SIS_HASH('帳號','密碼') 取得）。 */
(function () {
  var DAYS = 180, KEY = 'sis_login', SES = 'sis_auth', DEF_USER = 'jordan105';
  var ACCOUNTS = ['345fbc9a607b06'];                        // 由 SIS_HASH(帳號, 密碼) 算出
  function hash(str) {
    var h1 = 0xdeadbeef ^ 29, h2 = 0x41c6ce57 ^ 29, i, ch;
    for (i = 0; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ('00000000' + (h2 >>> 0).toString(16)).slice(-8) + ('000000' + ((h1 >>> 0) & 0xffffff).toString(16)).slice(-6);
  }
  var H = function (u, p) { return hash('sis|' + String(u).trim().toLowerCase() + '|' + p); };
  window.SIS_HASH = H;
  var ok = function (u, p) { return ACCOUNTS.indexOf(H(u, p)) >= 0; };
  var enc = function (s) { try { return btoa(unescape(encodeURIComponent(s)).split('').map(function (c, i) { return String.fromCharCode(c.charCodeAt(0) ^ (7 + i % 13)); }).join('')); } catch (e) { return ''; } };
  var dec = function (s) { try { return decodeURIComponent(escape(atob(s).split('').map(function (c, i) { return String.fromCharCode(c.charCodeAt(0) ^ (7 + i % 13)); }).join(''))); } catch (e) { return ''; } };
  var saved = function () { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.exp > Date.now()) return { u: dec(o.u), p: dec(o.p) }; localStorage.removeItem(KEY); } catch (e) {} return null; };
  var save = function (u, p, keep) { try { if (keep) localStorage.setItem(KEY, JSON.stringify({ u: enc(u), p: enc(p), exp: Date.now() + DAYS * 864e5 })); else localStorage.removeItem(KEY); } catch (e) {} };
  /* 登入狀態記三個地方，任何一個有效就算已登入：這個分頁（sessionStorage）、這台裝置 12 小時內（localStorage）、這個視窗（window.name）。
     用本機檔案開啟時，有些瀏覽器把每個 HTML 檔當成不同網站，只記一處會換頁就要重登。 */
  var HOURS = 12, TOK = 'sis_auth_ok';
  var mark = function () { try { sessionStorage.setItem(SES, '1'); } catch (e) {} try { localStorage.setItem(SES, String(Date.now() + HOURS * 36e5)); } catch (e) {} try { if (String(window.name).indexOf(TOK) < 0) window.name = (window.name ? window.name + ' ' : '') + TOK; } catch (e) {} };
  var authed = false; try { authed = sessionStorage.getItem(SES) === '1'; } catch (e) {}
  if (!authed) try { authed = +localStorage.getItem(SES) > Date.now(); } catch (e) {}
  if (!authed) try { authed = String(window.name).indexOf(TOK) >= 0; } catch (e) {}
  if (!authed && window.top !== window) try { authed = String(window.top.name).indexOf(TOK) >= 0; } catch (e) {}
  if (authed) mark();
  if (authed) return;
  if (window.top !== window) { try { if (window.top.sessionStorage.getItem(SES) === '1') return; } catch (e) {} }
  var root = document.documentElement, st = document.createElement('style');
  st.textContent = 'html.sis-lock>body>*:not(#sisLogin){visibility:hidden!important}html.sis-lock,html.sis-lock body{overflow:hidden!important}' +
    '#sisLogin{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:linear-gradient(160deg,#00a383,#006d6a);font-family:system-ui,"Microsoft JhengHei","PingFang TC",sans-serif;overflow:auto}' +
    '#sisLogin *{box-sizing:border-box}#sisLogin .card{width:min(420px,100%);background:#fff;border-radius:24px;padding:26px 24px 22px;box-shadow:0 14px 40px rgba(0,0,0,.3);color:#22313a}' +
    '#sisLogin h1{margin:0 0 4px;font-size:26px;text-align:center;color:#0f7f6f}#sisLogin .sub{text-align:center;color:#6b7c86;font-size:14px;margin-bottom:18px}' +
    '#sisLogin label.f{display:block;font-weight:700;font-size:15px;margin:12px 0 6px;color:#22313a}#sisLogin .in{position:relative;display:flex}' +
    '#sisLogin input[type=text],#sisLogin input[type=password]{width:100%;height:48px;border:2px solid #dbe7e3;border-radius:14px;padding:0 14px;font-size:18px;font-family:inherit;color:#22313a;background:#fff;outline:none}' +
    '#sisLogin input:focus{border-color:#00a387}#sisLogin .pw input{padding-right:56px}' +
    '#sisLogin .eye{position:absolute;right:6px;top:6px;width:44px;height:36px;border:0;border-radius:10px;background:#eef7f3;color:#0f7f6f;cursor:pointer;display:grid;place-items:center;padding:0}#sisLogin .eye svg{width:22px;height:22px}' +
    '#sisLogin .rem{display:flex;align-items:center;gap:8px;margin:14px 0 4px;font-size:15px;cursor:pointer;user-select:none}#sisLogin .rem input{width:20px;height:20px;accent-color:#00a387}' +
    '#sisLogin .err{min-height:22px;color:#e5484d;font-size:14px;font-weight:700;margin:6px 0 2px}' +
    '#sisLogin .go{width:100%;height:50px;border:0;border-radius:14px;background:#00a387;color:#fff;font-size:19px;font-weight:800;font-family:inherit;cursor:pointer}#sisLogin .go:active{transform:translateY(1px)}' +
    '#sisLogin .card.shake{animation:sisShake .35s}@keyframes sisShake{20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
  (document.head || root).appendChild(st); root.classList.add('sis-lock');
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10.5 7 10.5 7a17 17 0 0 1-3.3 4M6.5 6.6A17 17 0 0 0 1.5 12S5.5 19 12 19a10 10 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function build() {
    if (document.getElementById('sisLogin')) return;
    var sv = saved(), d = document.createElement('div'); d.id = 'sisLogin'; d.setAttribute('data-nosay', '1');
    d.innerHTML = '<form class="card" autocomplete="off" novalidate><h1>See It and Say It</h1><div class="sub">請登入 · Please log in</div>' +
      '<label class="f" for="sisU">帳號 Account</label><div class="in"><input id="sisU" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></div>' +
      '<label class="f" for="sisP">密碼 Password</label><div class="in pw"><input id="sisP" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" enterkeyhint="go"><button type="button" class="eye" id="sisEye"></button></div>' +
      '<label class="rem"><input id="sisR" type="checkbox"><span>記住帳號密碼（180 天）</span></label><div class="err" id="sisE" role="alert"></div><button type="submit" class="go">登入 Log in</button></form>';
    (document.body || root).appendChild(d);
    var U = d.querySelector('#sisU'), P = d.querySelector('#sisP'), Rm = d.querySelector('#sisR'), E = d.querySelector('#sisE'), eye = d.querySelector('#sisEye'), card = d.querySelector('.card');
    U.value = sv ? sv.u : DEF_USER; P.value = sv ? sv.p : ''; Rm.checked = !!sv;
    var setEye = function (show) { P.type = show ? 'text' : 'password'; eye.innerHTML = show ? EYE_OFF : EYE; var t = show ? '隱藏密碼' : '顯示密碼'; eye.title = t; eye.setAttribute('aria-label', t); eye.setAttribute('aria-pressed', show ? 'true' : 'false'); };
    setEye(false); eye.onclick = function (e) { e.preventDefault(); setEye(P.type === 'password'); P.focus(); };
    ['pointerdown', 'touchend', 'click', 'keydown', 'keyup', 'keypress'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    card.onsubmit = function (e) {
      e.preventDefault(); var u = U.value.trim(), p = P.value;
      if (!u || !p) { E.textContent = '請輸入帳號和密碼'; return; }
      if (!ok(u, p)) { E.textContent = '帳號或密碼不對，請再試一次'; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); P.select(); return; }
      save(u, p, Rm.checked); mark();
      d.remove(); root.classList.remove('sis-lock');
    };
    setTimeout(function () { try { (sv ? card.querySelector('.go') : P).focus(); } catch (x) {} }, 50);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
