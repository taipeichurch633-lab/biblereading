/**
 * 2027 全召會一年讀經一遍：每日打卡
 * 第一次使用：在上方選單選「setup」按「執行」，完成後再「部署 > 新增部署作業 > 網頁應用程式」。
 * 更新程式後：再執行一次 setup，然後「部署 > 管理部署作業 > 編輯 > 版本選新版本」，網址才不會變。
 *
 * 社群登入：到「專案設定 > 指令碼屬性」新增下列屬性。有填的平台，登入按鈕才會出現。
 *   SITE_URL         部署後的網站網址（/exec 結尾），也就是各平台要填的回呼網址
 *   GOOGLE_ID        GOOGLE_SECRET
 *   FACEBOOK_ID      FACEBOOK_SECRET
 *   LINE_ID          LINE_SECRET
 */
var CONFIG = {
  SHEET_NAME: '2027一年讀經一遍 打卡資料庫',
  TITLE: '2027 一年讀經一遍',
  YEAR: 2027,
  TZ: 'Asia/Taipei',
  // 登記通關碼。留空 = 任何拿到網址的人都能登記並看到「彼此激勵」（姓名已遮住）。
  JOIN_CODE: ''
};

var STATUS = ['完成', '部分完成', '補進度中', '今日休息', '其他'];
var READ = ['完成', '部分完成', '補進度中'];  // 有讀經的狀況
var CARE_NONE = '不需要，感謝主';
var CARE = [CARE_NONE, '需要同伴為我代禱', '希望有人陪我一起讀經', '其他'];
var HOURS = [5, 6, 7, 8, 12, 18, 20, 21, 22];

var T_USER = '聖徒', T_LOG = '打卡紀錄', T_PLAN = '讀經進度表', T_CARE = '代禱關心', T_LOGIN = '社群帳號', T_AWARD = '獎勵名單';
var H_USER = ['聖徒ID', '姓名', 'Email', '每日提醒', '提醒時間(時)', '登記時間', '最後提醒日', '性別', '角色'];
var H_LOG = ['聖徒ID', '日期', '完成狀況', '舊約天數', '新約天數', '姓名', 'Email', '舊約進度', '新約進度',
  '狀況說明', '代禱與關心', '關心說明', '經節或亮光', '首次打卡時間', '最後更新時間', '分享的亮光', '分享的需要'];

/** 可以選的角色。網頁的 WHO 要用同樣的名稱。 */
var ROLES = {
  '男': ['摩西', '亞伯拉罕', '以撒', '雅各', '約瑟', '大衛', '但以理', '撒母耳', '以斯拉', '彼得', '保羅'],
  '女': ['約基別', '撒拉', '利百加', '底波拉', '路得', '哈拿', '以斯帖', '亞拿', '抹大拉的馬利亞', '伯大尼的馬利亞', '百基拉']
};
/** 會在「彼此激勵」顯示成圖示的需要。 */
var NEEDS = { '需要同伴為我代禱': '代禱', '希望有人陪我一起讀經': '陪讀' };

var H_LOGIN = ['帳號識別碼', '聖徒ID', '平台', '綁定時間'];

/** 各社群平台的登入設定。LINE 的 Email 需另外申請，核准後把 LINE_EMAIL 屬性設為 1。 */
var SOCIAL = {
  LINE: {
    label: 'LINE', auth: 'https://access.line.me/oauth2/v2.1/authorize', token: 'https://api.line.me/oauth2/v2.1/token',
    scope: 'openid profile'
  },
  GOOGLE: {
    label: 'Google', auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile'
  },
  FACEBOOK: {
    label: 'Facebook', auth: 'https://www.facebook.com/v27.0/dialog/oauth', token: 'https://graph.facebook.com/v27.0/oauth/access_token',
    scope: 'public_profile,email'
  }
};

var H_AWARD = ['獲得日期', '姓名', 'Email', '獎勵', '聖徒ID'];

/** 每天、每週圖卡的經節。經文放在「獎勵經文」分頁，同工可以修改；留空的會補上這裡的經文。 */
var T_VERSE = '獎勵經文', H_VERSE = ['圖卡', '經節', '恢復本經文', '到官網查看'];
var VERSES = [
  ['詩篇 119:105', '19/119', '你的話是我腳前的燈，是我路上的光。'], ['馬太福音 4:4', '40/4', '耶穌卻回答說，經上記著，“人活著不是單靠食物，乃是靠神口裏所出的一切話。”'], ['詩篇 119:103', '19/119', '你的言語在我上膛何等甘美！在我口中比蜜更甜！'],
  ['約翰福音 6:63', '43/6', '賜人生命的乃是靈，肉是無益的；我對你們所說的話，就是靈，就是生命。'], ['詩篇 119:18', '19/119', '求你開我的眼睛，使我看出你律法中的奇妙。'], ['耶利米書 15:16', '24/15', '耶和華萬軍之神阿，我得著你的言語，就當食物喫了；你的言語成了我心中的歡喜快樂；因我是稱為你名下的人。'], ['詩篇 119:130', '19/119', '你的言語一解開，就發出亮光，使愚蒙人通達。'], ['詩篇 119:11', '19/119', '我將你的話珍藏在心裏，免得我得罪你。'],
  ['路加福音 24:32', '42/24', '他們彼此說，在路上祂和我們說話，給我們解開聖經的時候，我們心裏豈不是火熱的麼？'], ['詩篇 119:97', '19/119', '我何等愛你的律法，終日不住的默想。'], ['希伯來書 4:12', '58/4', '因為神的話是活的，是有功效的，比一切兩刃的劍更鋒利，能以刺入、甚至剖開魂與靈，骨節與骨髓，連心中的思念和主意都能辨明。'],
  ['詩篇 1:2', '19/1', '惟喜愛耶和華的律法，晝夜默想，這人便為有福。'], ['約翰福音 15:7', '43/15', '你們若住在我裏面，我的話也住在你們裏面，凡你們所願意的，祈求就給你們成就。'], ['詩篇 19:8', '19/19', '耶和華的訓辭正直，能快活人心；耶和華的命令清明，能明亮人眼；'], ['彼得前書 2:2', '60/2', '像纔生的嬰孩一樣，切慕那純淨的話奶，叫你們靠此長大，以致得救；'], ['腓立比書 1:6', '50/1', '我深信那在你們裏面開始了善工的，必完成這工，直到基督耶穌的日子。']
];

/** 里程碑：累計讀完的天數（當天舊約、新約都完成才算一天）。網頁的 MILE 要用同樣的天數。 */
var MILESTONES = [[30, '滿 1 個月'], [91, '滿 3 個月'], [182, '滿 6 個月'], [364, '全部完成']];

/* ───────── 第一次安裝 ───────── */

/** 建立試算表與提醒排程。可以重複執行，不會清掉資料。 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());

  if (!props.getProperty('SHEET_ID')) {
    // 新試算表會建在「我的雲端硬碟」，預設只有自己看得到。
    var ss = SpreadsheetApp.create(CONFIG.SHEET_NAME);
    ss.setSpreadsheetTimeZone(CONFIG.TZ);

    var u = ss.getSheets()[0].setName(T_USER);
    header_(u, H_USER, [110, 110, 230, 80, 100, 150, 110, 60, 130]);
    var g = ss.insertSheet(T_LOG);
    header_(g, H_LOG, [110, 100, 90, 90, 90, 110, 220, 220, 220, 160, 220, 200, 360, 150, 150]);
    var c = ss.insertSheet(T_CARE);
    header_(c, ['日期', '姓名', 'Email', '代禱與關心', '關心說明'], [100, 110, 230, 260, 360]);
    c.getRange('A2').setFormula("=IFERROR(QUERY('" + T_LOG + "'!A2:O,\"select B,F,G,K,L where K <> '' and K <> '" +
      CARE_NONE + "' order by B desc\",0),\"目前沒有代禱或關心的需要\")");
    var p = ss.insertSheet(T_PLAN);
    header_(p, ['天數', '日期', '舊約', '新約'], [80, 110, 200, 200]);
    p.getRange(2, 1, PLAN.length, 4).setValues(PLAN.map(function (r, i) {
      return [i + 1, text_(dateOfDay_(i + 1)), r[0], r[1]];
    }));
    props.setProperty('SHEET_ID', ss.getId());
  }

  var book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  if (!book.getSheetByName(T_LOGIN)) header_(book.insertSheet(T_LOGIN), H_LOGIN, [260, 130, 100, 150]);

  var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'sendReminders'; });
  if (!has) ScriptApp.newTrigger('sendReminders').timeBased().everyHours(1).create();
  Logger.log('完成。試算表：https://docs.google.com/spreadsheets/d/' + props.getProperty('SHEET_ID'));
}

function header_(sh, titles, widths) {
  sh.getRange(1, 1, 1, titles.length).setValues([titles])
    .setFontWeight('bold').setBackground('#12443f').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  widths.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
}

/* ───────── 網頁 ───────── */

function doGet(e) {
  var boot = boot_((e && e.parameter) || {});
  boot.title = CONFIG.TITLE; boot.year = CONFIG.YEAR; boot.plan = PLAN;
  boot.status = STATUS; boot.care = CARE; boot.careNone = CARE_NONE; boot.hours = HOURS;
  boot.url = siteUrl_();
  var t = HtmlService.createTemplateFromFile('Index');
  t.boot = JSON.stringify(boot).replace(/</g, '\\u003c');
  return t.evaluate().setTitle(CONFIG.TITLE + '｜每日打卡')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 每次開啟頁面時才會變動的資料：日期、登入連結、專屬連結與社群登入的結果。 */
function boot_(q) {
  q = q || {};
  var k = String(q.k || '');
  var boot = {
    today: today_(), needCode: !!CONFIG.JOIN_CODE, login: socialLinks_(''), social: null, socialError: '',
    key: /^[\w-]+\.[0-9a-f]{32}$/.test(k) ? k : '',
    page: String(q.p || '') === 'remind' ? 'remind' : ''
  };
  if (q.state && (q.code || q.error)) {
    try {
      var r = callback_(q);
      if (r.key) boot.key = r.key; else boot.social = r;
      // 綁定連結只發給已登入的本人，導回後接續同一位聖徒（部分瀏覽器不保存登入狀態）
      if (r.mode === 'bind') { boot.key = r.me; delete r.me; }
    } catch (err) {
      console.warn('社群登入失敗：' + err);
      boot.socialError = err && err.friendly ? err.message : '社群登入沒有完成，請再試一次，或改用 Email 登入。';
    }
  }
  return boot;
}

/**
 * 給放在 GitHub Pages 的打卡頁（docs/app.html）使用。
 * 網頁放在外面，瀏覽器同時登入多個 Google 帳號時才不會打不開。只開放下列功能。
 */
function doPost(e) {
  var api = {
    boot: boot_, register: register, load: load, getRecord: getRecord, myNotes: myNotes,
    login: login, sendLink: sendLink,
    saveRecord: saveRecord, setRemind: setRemind, setRole: setRole, dashboard: dashboard, bindAccount: bindAccount
  };
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    if (!Object.prototype.hasOwnProperty.call(api, req.fn)) throw new Error('不支援的功能。');
    out = { ok: true, data: api[req.fn].apply(null, Array.isArray(req.args) ? req.args : []) };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ───────── 社群登入（OAuth 授權碼流程） ───────── */

function prop_(k) { return String(PropertiesService.getScriptProperties().getProperty(k) || '').trim(); }
function siteUrl_() { return prop_('SITE_URL') || ScriptApp.getService().getUrl(); }
function enabled_() { return Object.keys(SOCIAL).filter(function (p) { return prop_(p + '_ID') && prop_(p + '_SECRET'); }); }
function oops_(msg) { var e = new Error(msg); e.friendly = true; return e; }

/** 產生各平台的登入網址。uid 有值時代表要綁定到這位聖徒。 */
function socialLinks_(uid) {
  return enabled_().map(function (p) {
    var s = SOCIAL[p], scope = s.scope + (p === 'LINE' && prop_('LINE_EMAIL') === '1' ? ' email' : '');
    var body = [p, uid, Date.now(), Utilities.getUuid().slice(0, 8)].join('.');
    var q = { response_type: 'code', client_id: prop_(p + '_ID'), redirect_uri: siteUrl_(), state: body + '.' + sign_('state:' + body), scope: scope };
    if (p === 'GOOGLE') q.prompt = 'select_account';
    return { p: p, label: s.label, url: s.auth + '?' + form_(q) };
  });
}

/** 平台導回網站後：已綁定就直接登入；第一次使用則交給網頁顯示登記表單。 */
function callback_(q) {
  var m = String(q.state).split('.'), sig = m.pop(), p = m[0], uid = m[1];
  if (m.length !== 4 || !SOCIAL[p] || enabled_().indexOf(p) < 0 || sign_('state:' + m.join('.')) !== sig) throw new Error('state 不正確');
  if (Date.now() - Number(m[2]) > 6 * 3600e3) throw oops_('登入頁面停留太久，請再按一次登入按鈕。');
  if (q.error) throw oops_('您取消了 ' + SOCIAL[p].label + ' 登入。可以再試一次，或改用 Email。');

  var who = profile_(p, String(q.code));
  if (!who.sub) throw new Error('沒有取得帳號識別碼');
  who.account = p + ':' + who.sub;
  var owner = accountOwner_(who.account);
  if (uid) {
    var me = findUser_(function (u) { return u.id === uid; });
    if (!me) throw new Error('找不到聖徒');
    if (owner && owner.id !== me.id) throw oops_('這個 ' + SOCIAL[p].label + ' 帳號已經綁定在另一位聖徒名下。');
    if (owner) return { key: key_(owner.id) };
    return ticket_(p, who, 'bind', me);
  }
  if (owner) return { key: key_(owner.id) };
  return ticket_(p, who, 'new', null);
}

function ticket_(p, who, mode, me) {
  var id = Utilities.getUuid();
  CacheService.getScriptCache().put('ticket_' + id, JSON.stringify({ p: p, account: who.account, email: who.email, verified: who.verified, mode: mode, uid: me ? me.id : '' }), 3600);
  return { ticket: id, label: SOCIAL[p].label, mode: mode, name: who.name, email: who.email, me: me ? key_(me.id) : '' };
}
function readTicket_(id, mode) {
  var raw = /^[\w-]{10,60}$/.test(String(id || '')) && CacheService.getScriptCache().get('ticket_' + id);
  var t = raw ? JSON.parse(raw) : null;
  if (!t || t.mode !== mode) throw new Error('社群登入已逾時，請重新整理後再登入一次。');
  return t;
}

/** 用授權碼向平台換取身分資料。全程在伺服器端進行，密鑰不會出現在網頁。 */
function profile_(p, code) {
  var tok = http_(SOCIAL[p].token, {
    grant_type: 'authorization_code', code: code, redirect_uri: siteUrl_(), client_id: prop_(p + '_ID'), client_secret: prop_(p + '_SECRET')
  });
  var d;
  if (p === 'GOOGLE') {
    d = http_('https://openidconnect.googleapis.com/v1/userinfo', null, tok.access_token);
    return { sub: d.sub, name: clip_(d.name, 30), email: clip_(d.email, 120).toLowerCase(), verified: d.email_verified === true };
  }
  if (p === 'LINE') {
    d = http_('https://api.line.me/oauth2/v2.1/verify', { id_token: tok.id_token, client_id: prop_('LINE_ID') });
    return { sub: d.sub, name: clip_(d.name, 30), email: clip_(d.email, 120).toLowerCase(), verified: false };
  }
  d = http_('https://graph.facebook.com/v27.0/me?fields=id,name,email', null, tok.access_token);
  return { sub: d.id, name: clip_(d.name, 30), email: clip_(d.email, 120).toLowerCase(), verified: false };
}
function http_(url, form, bearer) {
  var opt = { muteHttpExceptions: true };
  if (form) { opt.method = 'post'; opt.contentType = 'application/x-www-form-urlencoded'; opt.payload = form_(form); }
  if (bearer) opt.headers = { Authorization: 'Bearer ' + bearer };
  var r = UrlFetchApp.fetch(url, opt), code = r.getResponseCode(), d = {};
  try { d = JSON.parse(r.getContentText()); } catch (err) { /* 下面統一處理 */ }
  // 只記錄錯誤代碼，不記錄金鑰或個人資料
  if (code !== 200 || d.error) throw new Error(url.split('?')[0] + ' HTTP ' + code + ' ' + (d.error_description || (d.error && d.error.message) || d.error || ''));
  return d;
}
function form_(o) { return Object.keys(o).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); }

function accounts_() {
  return rows_(T_LOGIN, 3).map(function (r) { return { account: String(r[0]), id: String(r[1]), p: String(r[2]) }; });
}
function accountOwner_(account) {
  var hit = accounts_().filter(function (a) { return a.account === account; })[0];
  return hit ? findUser_(function (u) { return u.id === hit.id; }) : null;
}
/** 需在 locked_ 內呼叫。 */
function bind_(t, uid) {
  var owner = accountOwner_(t.account);
  if (owner && owner.id !== uid) throw new Error('這個 ' + SOCIAL[t.p].label + ' 帳號已經綁定在另一位聖徒名下。');
  if (!owner) sheet_(T_LOGIN).appendRow([text_(t.account), text_(uid), text_(SOCIAL[t.p].label), new Date()]);
}

/** 已登入的聖徒確認綁定社群帳號。 */
function bindAccount(key, ticket) {
  var u = auth_(key);
  if (u.lite) throw new Error('請先從信箱裡的專屬連結進入，再綁定帳號。');
  var t = readTicket_(ticket, 'bind');
  if (t.uid !== u.id) throw new Error('登入的聖徒不同，請重新綁定一次。');
  locked_(function () { bind_(t, u.id); });
  CacheService.getScriptCache().remove('ticket_' + ticket);
  return load_(u);
}

/* ───────── 給網頁呼叫的功能 ───────── */

/**
 * 用姓名或 Email 直接進入。同名的人要再輸入 Email 才分得出是誰。
 * 知道姓名就能這樣進入，所以不顯示代禱、亮光和完整 Email，也不能綁定帳號；
 * 從信箱的專屬連結或社群帳號進入才看得到。
 */
function login(who, email) {
  who = clip_(who, 120);
  email = clip_(email, 120).toLowerCase();
  if (!who) throw new Error('請輸入姓名或 Email。');
  var byEmail = who.indexOf('@') >= 0;
  var hit = users_().filter(function (u) { return byEmail ? u.email === who.toLowerCase() : norm_(u.name) === norm_(who); });
  if (hit.length > 1) {
    // 同名的用 Email 分辨；家人共用 Email 的用姓名分辨。
    if (!email) return byEmail ? { needName: true } : { needEmail: true };
    hit = hit.filter(function (u) { return byEmail ? norm_(u.name) === norm_(email) : u.email === email; });
    if (!hit.length) throw new Error('姓名和 Email 對不上，請再檢查一次。');
  }
  return hit.length ? enter_(hit[0]) : { none: true };
}
function enter_(u) {
  u.lite = true;
  var out = load_(u);
  out.key = liteKey_(u.id);
  return out;
}

/** 把專屬連結寄到本人登記的信箱。 */
function sendLink(key) {
  var u = auth_(key);
  linkMail_(u);
  return { email: mask_(u.email) };
}
function linkMail_(u) {
  var cache = CacheService.getScriptCache(), ck = 'login_' + u.id;
  if (cache.get(ck)) return;
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('今天的寄信額度已用完，請明天再試，或使用先前信件裡的專屬連結。');
  mail_(u, '您的讀經打卡專屬連結', '<p>請用下面的按鈕回到您的打卡頁。</p>' + button_('開啟我的打卡頁', link_(u)));
  cache.put(ck, '1', 300);
}

function register(name, email, remind, hour, code, ticket, share, gender, role) {
  name = clip_(name, 30);
  email = clip_(email, 120).toLowerCase();
  if (!name) throw new Error('請填寫姓名。');
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(email)) throw new Error('Email 格式不正確，請再檢查一次。');
  var soc = ticket ? readTicket_(ticket, 'new') : null;
  if (CONFIG.JOIN_CODE && String(code || '').trim() !== CONFIG.JOIN_CODE) throw new Error('通關碼不正確，請向召會同工確認。');

  var made = locked_(function () {
    // 兒童版可以和家人共用 Email：姓名不同就另外登記一位。
    var old = findUser_(function (u) { return u.email === email && norm_(u.name) === norm_(name); }) ||
      (share ? null : findUser_(function (u) { return u.email === email; }));
    if (old) {
      // Google 已驗證這個 Email 屬於本人，可以直接接回原來的紀錄。
      var same = !!(soc && soc.verified && soc.email === email);
      if (same) bind_(soc, old.id);
      return { user: old, isNew: false, same: same };
    }
    var id = 'U' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    sheet_(T_USER).appendRow([text_(id), text_(name), text_(email), remind ? '是' : '否', hour_(hour), new Date(), ''].concat(role_(gender, role)));
    titles_(T_USER, H_USER, 8);
    if (soc) bind_(soc, id);
    return { user: findUser_(function (u) { return u.id === id; }), isNew: true };
  });
  var u = made.user;

  if (soc && (made.isNew || made.same)) CacheService.getScriptCache().remove('ticket_' + ticket);
  if (made.same) {
    var back = load_(u);
    back.key = key_(u.id);
    return back;
  }
  if (!made.isNew) {
    if (!soc) return enter_(u);
    // 社群帳號要綁到既有的登記，必須先從信箱確認是本人。
    linkMail_(u);
    return { sent: true };
  }
  try {
    if (MailApp.getRemainingDailyQuota() > 0) {
      mail_(u, '登記完成：' + CONFIG.TITLE, '<p>登記完成。請保留這封信，換手機或電腦時，用下面的按鈕就能回到您的打卡頁。</p>' +
        button_('開啟我的打卡頁', link_(u)));
    }
  } catch (err) { console.warn('登記信未寄出：' + err); }
  clearBoard_();
  var out = load_(u);
  out.key = key_(u.id);
  return out;
}

/** 讀「獎勵經文」分頁，沒有就建立。修改後最多 5 分鐘會出現在網站。讀不到時不影響打卡。 */
function verses_() {
  try {
    var cache = CacheService.getScriptCache(), hit = cache.get('verses2');
    if (hit) return JSON.parse(hit);
    if (!sheet_(T_VERSE)) locked_(function () {
      if (sheet_(T_VERSE)) return;
      var sh = ss_.insertSheet(T_VERSE);
      header_(sh, H_VERSE, [70, 130, 620, 330]);
      sh.getRange(2, 1, VERSES.length, 4).setValues(VERSES.map(function (v, i) {
        return [i < 11 ? '每天' : '每週', v[0], v[2] || '', 'https://www.recoveryversion.com.tw/verse/' + v[1]].map(text_);
      }));
    });
    var list = rows_(T_VERSE, 3);
    // 把 19:10 換成 19:8，並補上還沒貼的經文
    var todo = list.map(function (r, i) {
      var k = String(r[1]).trim(), old = k === '詩篇 19:10', v = VERSES.filter(function (v) { return v[0] === (old ? '詩篇 19:8' : k); })[0];
      return v && (old || !String(r[2]).trim()) ? [i, v] : null;
    }).filter(Boolean);
    if (todo.length) locked_(function () {
      todo.forEach(function (x) {
        sheet_(T_VERSE).getRange(x[0] + 2, 2, 1, 2).setValues([[text_(x[1][0]), text_(x[1][2])]]);
        list[x[0]][1] = x[1][0]; list[x[0]][2] = x[1][2];
      });
    });
    var out = {};
    list.forEach(function (r) { var t = clip_(r[2], 200); if (t) out[String(r[1]).trim()] = t; });
    cache.put('verses2', JSON.stringify(out), 300);
    return out;
  } catch (err) { console.warn('獎勵經文未讀取：' + err); return {}; }
}

function load(key) { return load_(auth_(key)); }

function load_(u) {
  return {
    today: today_(),
    verses: verses_(),
    me: { name: u.name, email: u.lite ? mask_(u.email) : u.email, lite: !!u.lite, remind: u.remind, hour: u.hour, gender: u.gender, role: u.role },
    linked: accounts_().filter(function (a) { return a.id === u.id; }).map(function (a) { return a.p; }),
    bind: u.lite ? [] : socialLinks_(u.id),
    records: scan_().filter(function (r) { return r.id === u.id; })
      .map(function (r) { return { d: r.d, s: r.s, ot: r.ot, nt: r.nt }; })
  };
}

/** 取一天的完整紀錄，供修改。 */
function getRecord(key, date) {
  var u = auth_(key);
  var hit = scan_().filter(function (r) { return r.id === u.id && r.d === String(date); })[0];
  if (!hit) return null;
  var r = detail_(hit.row);
  delete r.shared;
  delete r.needs;
  if (u.lite) {
    r.kept = !!(r.note || r.cNote || r.sNote || r.care.some(function (c) { return c !== CARE_NONE; }));
    if (r.kept) { r.note = r.cNote = r.sNote = ''; r.care = []; }
  }
  return r;
}

/** 最近的亮光。 */
function myNotes(key) {
  var u = auth_(key);
  if (u.lite) return [];
  return scan_().filter(function (r) { return r.id === u.id; })
    .sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 14)
    .map(function (r) { return detail_(r.row); }).filter(function (r) { return r.note; });
}

function saveRecord(key, rec) {
  var u = auth_(key);
  rec = rec || {};
  var date = String(rec.d || ''), today = today_();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.slice(0, 4) !== String(CONFIG.YEAR) ||
    Utilities.formatDate(new Date(date + 'T12:00:00Z'), 'UTC', 'yyyy-MM-dd') !== date) throw new Error('日期不正確。');
  if (date > today) throw new Error('還沒到這一天，請選今天或之前的日期。');
  if (STATUS.indexOf(rec.s) < 0) throw new Error('請選擇完成狀況。');
  // 簡易進入時看不到原有的代禱與亮光，留空就保留，新寫的亮光接在後面。
  var was = u.lite ? scan_().filter(function (r) { return r.id === u.id && r.d === date; })[0] : null;
  var old = was ? detail_(was.row) : null;
  var sNote = rec.s === '其他' ? clip_(rec.sNote, 200) || (old ? old.sNote : '') : '';
  if (rec.s === '其他' && !sNote) throw new Error('請填寫完成狀況的「其他」說明。');

  var ot = days_(rec.ot), nt = days_(rec.nt);
  if (rec.s === '今日休息') { ot = []; nt = []; }
  if (READ.indexOf(rec.s) >= 0 && !ot.length && !nt.length) throw new Error('請至少選一段讀經進度。');

  var care = (rec.care || []).filter(function (c, i, a) { return CARE.indexOf(c) >= 0 && a.indexOf(c) === i; });
  if (care.length > 1) care = care.filter(function (c) { return c !== CARE_NONE; });
  if (!care.length) care = old && old.care.length ? old.care : [CARE_NONE];
  var cNote = clip_(rec.cNote, 500) || (old ? old.cNote : '');
  var note = [old ? old.note : '', clip_(rec.note, 3000)].filter(String).join('\n').slice(0, 9000);
  if (care.indexOf('其他') >= 0 && !cNote) throw new Error('請填寫代禱或關心的「其他」說明。');
  if (care[0] === CARE_NONE) cNote = '';

  // 只有新版打卡頁會送出 share（頁面上已說明會公開）；舊的紀錄沒有，就不會出現在「彼此激勵」。
  var told = typeof rec.share === 'boolean';
  var shared = !told ? (old ? old.shared : '') : !rec.share ? '' :
    [old ? old.shared : '', clip_(rec.note, 3000)].filter(String).join('\n').slice(0, 9000);
  var needs = (!told || !(rec.care || []).length) && old ? old.needs :
    told ? care.map(function (c) { return NEEDS[c]; }).filter(Boolean).join('、') : '';

  locked_(function () {
    var sh = sheet_(T_LOG), now = new Date();
    var hit = scan_().filter(function (r) { return r.id === u.id && r.d === date; })[0];
    var first = hit ? sh.getRange(hit.row, 14).getValue() : now;
    var verses = function (list, k) { return list.map(function (n) { return PLAN[n - 1][k]; }).join('；'); };
    var row = [u.id, date, rec.s, ot.join(','), nt.join(','), u.name, u.email, verses(ot, 0), verses(nt, 1),
      sNote, care.join('、'), cNote, note].map(text_).concat([first, now, text_(shared), text_(needs)]);
    titles_(T_LOG, H_LOG, 16);
    sh.getRange(hit ? hit.row : sh.getLastRow() + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    try { award_(u); } catch (err) { console.warn('獎勵名單未更新：' + err); }
  });
  clearBoard_();
  return load_(u);
}

/** 達到里程碑時記到「獎勵名單」，方便同工準備勉勵的禮物。每人每項只記一次。 */
function award_(u) {
  var ot = {}, nt = {}, days = 0;
  scan_().forEach(function (r) {
    if (r.id !== u.id) return;
    if (READ.indexOf(r.s) >= 0 && r.ot.length + r.nt.length) days++;
    if (r.s !== '完成') return;
    r.ot.forEach(function (n) { ot[n] = 1; });
    r.nt.forEach(function (n) { nt[n] = 1; });
  });
  var all = Object.keys(ot).length === PLAN.length && Object.keys(nt).length === PLAN.length;
  // 前三項看累計打卡天數，「全部完成」看新舊約是否每一段都讀完。
  var got = MILESTONES.filter(function (m) { return m[0] === PLAN.length ? all : days >= m[0]; });
  if (!got.length) return;
  if (!sheet_(T_AWARD)) header_(ss_.insertSheet(T_AWARD), H_AWARD, [110, 110, 230, 120, 130]);
  var have = {};
  rows_(T_AWARD, 5).forEach(function (r) { if (String(r[4]) === u.id) have[String(r[3])] = 1; });
  got.forEach(function (m) {
    if (!have[m[1]]) sheet_(T_AWARD).appendRow([today_(), u.name, u.email, m[1], u.id].map(text_));
  });
}

function setRemind(key, on, hour) {
  var u = auth_(key);
  sheet_(T_USER).getRange(u.row, 4, 1, 2).setValues([[on ? '是' : '否', hour_(hour)]]);
  return { remind: !!on, hour: hour_(hour) };
}

/** 選擇或更換角色。 */
function setRole(key, gender, role) {
  var u = auth_(key), v = role_(gender, role);
  if (!v[1]) throw new Error('請選一個角色。');
  titles_(T_USER, H_USER, 8);
  sheet_(T_USER).getRange(u.row, 8, 1, 2).setValues([v]);
  clearBoard_();
  return { gender: gender, role: role };
}
function role_(gender, role) {
  var ok = ROLES.hasOwnProperty(gender);
  return [text_(ok ? gender : ''), text_(ok && ROLES[gender].indexOf(role) >= 0 ? role : '')];
}
/** 舊的試算表沒有後來新增的欄位，第一次寫入時補上標題。 */
function titles_(name, titles, from) {
  var sh = sheet_(name);
  if (!sh.getRange(1, from).getValue()) sh.getRange(1, from, 1, titles.length - from + 1).setValues([titles.slice(from - 1)]).setFontWeight('bold');
}

/** 姓名只留頭尾：陳○穎、王○。 */
function maskName_(s) {
  var a = Array.from(String(s).trim()), n = a.length;
  return n < 2 ? '○' : n === 2 ? a[0] + '○' : a[0] + '○○○'.slice(0, Math.min(3, n - 2)) + a[n - 1];
}

/**
 * 「彼此激勵」。姓名在這裡就先遮住，完整姓名、Email、關心說明都不會傳到網頁。
 * 亮光只傳本人選擇分享的；代禱、陪讀只傳有沒有需要，不傳說明。
 */
function dashboard(key) {
  var me = auth_(key), cache = CacheService.getScriptCache(), ck = 'board2_' + today_(), hit = cache.get(ck);
  var out = hit ? JSON.parse(hit) : board_();
  if (!hit) try { cache.put(ck, JSON.stringify(out), 300); } catch (err) { /* 人數太多超過快取上限時略過 */ }
  out.people.forEach(function (p) { if (p.id === me.id) p.me = 1; delete p.id; });
  return out;
}
function board_() {
  var today = today_(), people = {}, order = [], daily = {}, statusToday = {}, logs = scan_(), sh = sheet_(T_LOG);
  var open = logs.length ? sh.getRange(2, 16, sh.getLastRow() - 1, 2).getValues() : [];
  var week = new Date(Date.parse(today + 'T00:00:00Z') - 6 * 864e5).toISOString().slice(0, 10);
  users_().forEach(function (u) {
    people[u.id] = { id: u.id, name: maskName_(u.name), role: u.role, ot: {}, nt: {}, days: 0, last: '', today: '', r: null, note: '', noteDay: '' };
    order.push(u.id);
  });
  logs.forEach(function (r) {
    var p = people[r.id], x = open[r.row - 2] || ['', ''];
    if (!p) return;
    daily[r.d] = (daily[r.d] || 0) + 1;
    if (r.d > p.last) { p.last = r.d; p.r = r; p.needs = String(x[1]); }
    if (r.d === today) { p.today = r.s; statusToday[r.s] = (statusToday[r.s] || 0) + 1; }
    if (x[0] && r.d >= week && r.d > p.noteDay) { p.note = String(x[0]); p.noteDay = r.d; }
    if (READ.indexOf(r.s) >= 0 && r.ot.length + r.nt.length) p.days++;
    if (r.s === '完成') {
      r.ot.forEach(function (n) { p.ot[n] = 1; });
      r.nt.forEach(function (n) { p.nt[n] = 1; });
    }
  });
  return {
    today: today, daily: daily, statusToday: statusToday,
    people: order.map(function (id) {
      var p = people[id], r = p.r || { s: '', ot: [], nt: [] }, few = function (l) { return l.slice(0, 3); };
      return {
        id: id, name: p.name, role: p.role, ot: Object.keys(p.ot).length, nt: Object.keys(p.nt).length, days: p.days,
        last: p.last, today: p.today, s: r.s, lot: few(r.ot), lnt: few(r.nt), more: Math.max(0, r.ot.length - 3) + Math.max(0, r.nt.length - 3),
        needs: p.needs ? p.needs.split('、') : [], note: p.note.length > 300 ? p.note.slice(0, 300) + '…' : p.note, noteDay: p.noteDay
      };
    })
  };
}

/* ───────── 每日提醒信（每小時自動執行） ───────── */

function sendReminders() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    var today = today_(), hour = Number(Utilities.formatDate(new Date(), CONFIG.TZ, 'H'));
    if (today.slice(0, 4) !== String(CONFIG.YEAR)) return;
    var done = {}, mine = {};
    scan_().forEach(function (r) { if (r.d === today) done[r.id] = 1; (mine[r.id] = mine[r.id] || []).push(r); });
    var due = users_().filter(function (u) {
      // 排程偶爾延遲，因此設定時間後兩小時內都會補寄；已打卡的不寄。
      return u.remind && !done[u.id] && u.lastSent !== today && hour >= u.hour && hour - u.hour <= 2;
    });
    var left = MailApp.getRemainingDailyQuota(), sh = sheet_(T_USER);
    due.forEach(function (u, i) {
      if (i >= left) return;
      try {
        // 接續各人讀到的地方，不提醒漏掉的日期。
        var nx = ['ot', 'nt'].map(function (f, k) { var n = next_(mine[u.id] || [], f); return n ? PLAN[n - 1][k] : ''; });
        if (!nx[0] && !nx[1]) return;
        mail_(u, '今日讀經：' + nx.filter(String).join('、'),
          '<p>今天是 ' + Number(today.slice(5, 7)) + ' 月 ' + Number(today.slice(8)) + ' 日，從您上次讀完的地方接著讀：</p>' +
          '<p style="font-size:20px;line-height:1.8;margin:16px 0">舊約　<b>' + (nx[0] || '讀完了') + '</b><br>新約　<b>' + (nx[1] || '讀完了') + '</b></p>' +
          '<p>想讀別的經文也可以，打卡時再選。</p>' +
          button_('讀完了，去打卡', link_(u)), true);
        sh.getRange(u.row, 7).setValue(text_(today));
      } catch (err) { console.warn(u.email + ' 未寄出：' + err); }
    });
    if (due.length > left) console.warn('寄信額度不足，有 ' + (due.length - left) + ' 人今天沒收到提醒。');
  } finally { lock.releaseLock(); }
}

/** 個人的下一段：從最近一次讀完的地方往後找，跳過已讀完的。全部讀完傳回 0。規則與網頁的 next() 相同。 */
function next_(recs, f) {
  var done = {}, last = null;
  recs.forEach(function (r) {
    if (r.s !== '完成' || !r[f].length) return;
    r[f].forEach(function (n) { done[n] = 1; });
    if (!last || r.d > last.d) last = r;
  });
  var a = last ? Math.max.apply(null, last[f]) : 0;
  for (var i = 0; i < PLAN.length; i++) { var q = (a + i) % PLAN.length + 1; if (!done[q]) return q; }
  return 0;
}

function mail_(u, subject, html, isReminder) {
  var foot = '這是您的專屬連結，請勿轉傳。' +
    (isReminder ? '<br><a href="' + link_(u) + '&p=remind" style="color:#56706c">更改提醒時間或停止提醒</a>' : '');
  MailApp.sendEmail({
    to: u.email, subject: subject, name: CONFIG.TITLE,
    htmlBody: '<div style="max-width:480px;font-family:sans-serif;font-size:16px;line-height:1.7;color:#182624"><p>' +
      esc_(u.name) + '，平安：</p>' + html + '<p style="font-size:13px;color:#56706c;margin-top:28px">' + foot + '</p></div>'
  });
}
function button_(label, url) {
  return '<p><a href="' + url + '" style="display:inline-block;background:#12443f;color:#fff;padding:12px 22px;text-decoration:none;border-radius:4px">' + label + '</a></p>';
}
function link_(u) { return siteUrl_() + '?k=' + key_(u.id) + '&openExternalBrowser=1'; }

/* ───────── 內部工具（名稱結尾有底線，網頁無法直接呼叫） ───────── */

function key_(id) { return id + '.' + sign_(id); }
function liteKey_(id) { return id + '.' + sign_('lite:' + id); }
function norm_(s) { return String(s).normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
function mask_(e) { var p = e.split('@'); return p[0].slice(0, p[0].length > 3 ? 2 : 1) + '***@' + p[1]; }
function sign_(s) {
  var raw = Utilities.computeHmacSha256Signature(s, PropertiesService.getScriptProperties().getProperty('SECRET'));
  return raw.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 32);
}
function auth_(key) {
  var id = String(key || '').split('.')[0];
  var lite = !!id && liteKey_(id) === String(key);
  var u = id && (lite || key_(id) === String(key)) ? findUser_(function (x) { return x.id === id; }) : null;
  if (!u) throw new Error('LOGIN');
  u.lite = lite;
  return u;
}
var ss_;
function sheet_(name) {
  if (!ss_) {
    var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    if (!id) throw new Error('網站還沒安裝完成，請管理者先執行 setup。');
    ss_ = SpreadsheetApp.openById(id);
  }
  return ss_.getSheetByName(name) || (name === T_USER ? renameUserSheet_() : null);
}
/** 舊版試算表的分頁名稱不同，第一次用到時自動改名，資料不變。 */
function renameUserSheet_() {
  var old = ss_.getSheetByName('會' + '友');
  if (!old) return null;
  old.setName(T_USER);
  old.getRange(1, 1).setValue(H_USER[0]);
  ss_.getSheetByName(T_LOG).getRange(1, 1).setValue(H_LOG[0]);
  var login = ss_.getSheetByName(T_LOGIN);
  if (login) login.getRange(1, 2).setValue(H_LOGIN[1]);
  return old;
}
function rows_(name, cols) {
  var sh = sheet_(name);
  if (!sh) throw new Error('程式已更新，請管理者再執行一次 setup。');
  var n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, cols).getValues() : [];
}
function users_() {
  return rows_(T_USER, 9).map(function (r, i) {
    return { row: i + 2, id: String(r[0]), name: String(r[1]), email: String(r[2]).toLowerCase(), remind: r[3] === '是', hour: hour_(r[4]), lastSent: ymd_(r[6]), gender: String(r[7]), role: String(r[8]) };
  }).filter(function (u) { return u.id; });
}
function findUser_(fn) { return users_().filter(fn)[0] || null; }
function scan_() {
  return rows_(T_LOG, 5).map(function (r, i) {
    return { row: i + 2, id: String(r[0]), d: ymd_(r[1]), s: String(r[2]), ot: days_(r[3]), nt: days_(r[4]) };
  }).filter(function (r) { return r.id; });
}
function detail_(row) {
  var r = sheet_(T_LOG).getRange(row, 1, 1, H_LOG.length).getValues()[0];
  return {
    d: ymd_(r[1]), s: String(r[2]), ot: days_(r[3]), nt: days_(r[4]), otText: String(r[7]), ntText: String(r[8]),
    sNote: String(r[9]), care: String(r[10]).split('、').filter(String), cNote: String(r[11]), note: String(r[12]), share: !!r[15], shared: String(r[15]), needs: String(r[16])
  };
}
function days_(v) {
  var seen = {};
  return (Array.isArray(v) ? v : String(v == null ? '' : v).split(',')).map(Number).filter(function (n) {
    return n >= 1 && n <= PLAN.length && n % 1 === 0 && !seen[n] && (seen[n] = 1);
  }).sort(function (a, b) { return a - b; });
}
function locked_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('現在打卡的人較多，請稍候再按一次。');
  try { var out = fn(); SpreadsheetApp.flush(); return out; } finally { lock.releaseLock(); }
}
function clearBoard_() { CacheService.getScriptCache().remove('board2_' + today_()); }
function today_() { return Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy-MM-dd'); }
function ymd_(v) { return v instanceof Date ? Utilities.formatDate(v, CONFIG.TZ, 'yyyy-MM-dd') : String(v || ''); }
function dateOfDay_(n) { return new Date(Date.UTC(CONFIG.YEAR, 0, n)).toISOString().slice(0, 10); }
function dayOf_(date) {
  var n = Math.round((Date.parse(date + 'T00:00:00Z') - Date.UTC(CONFIG.YEAR, 0, 1)) / 864e5) + 1;
  return n >= 1 && n <= PLAN.length ? n : 0;
}
function hour_(h) { h = Number(h); return HOURS.indexOf(h) >= 0 ? h : 7; }
function clip_(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
/** 前面加單引號，讓試算表一律當文字，不會變成公式或日期。 */
function text_(s) { s = String(s == null ? '' : s); return s ? "'" + s : ''; }
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* ───────── 讀經進度（第 1 天到第 364 天：[舊約, 新約]） ───────── */
var PLAN = [
  ["創一1～23", "太一1～6"], ["創一24～二6", "太一7～25"], ["創二7～25", "太二1～三6"], ["創三1～21", "太三7～四11"],
  ["創三22～四26", "太四12～五3"], ["創五1～六22", "太五4～20"], ["創七1～八22", "太五21～48"], ["創九1～十32", "太六1～18"],
  ["創十一1～十二20", "太六19～七12"], ["創十三1～十四24", "太七13～29"], ["創十五1～十六16", "太八1～34"], ["創十七1～十八33", "太九1～17"],
  ["創十九1～二十18", "太九18～十15"], ["創二一1～二二24", "太十16～十一1"], ["創二三1～二四67", "太十一2～30"], ["創二五1～二六35", "太十二1～37"],
  ["創二七1～二八22", "太十二38～50"], ["創二九1～三十43", "太十三1～23"], ["創三一1～55", "太十三24～52"], ["創三二1～三四31", "太十三53～十四21"],
  ["創三五1～三六43", "太十四22～36"], ["創三七1～三九23", "太十五1～39"], ["創四十1～四一57", "太十六1～12"], ["創四二1～四三34", "太十六13～27"],
  ["創四四1～四五28", "太十六28～十七27"], ["創四六1～四七31", "太十八1～35"], ["創四八1～四九15", "太十九1～26"], ["創四九16～五十26", "太十九27～二十16"],
  ["出一1～二25", "太二十17～二一11"], ["出三1～四31", "太二一12～46"], ["出五1～六30", "太二二1～22"], ["出七1～八32", "太二二23～二三12"],
  ["出九1～十29", "太二三13～39"], ["出十一1～十二14", "太二四1～26"], ["出十二15～51", "太二四27～51"], ["出十三1～十四31", "太二五1～13"],
  ["出十五1～27", "太二五14～30"], ["出十六1～36", "太二五31～二六13"], ["出十七1～十八27", "太二六14～56"], ["出十九1～二十26", "太二六57～二七26"],
  ["出二一1～二二31", "太二七27～66"], ["出二三1～二四18", "太二八1～20"], ["出二五1～22", "可一1～8"], ["出二五23～40", "可一9～20"],
  ["出二六1～30", "可一21～45"], ["出二六31～二七19", "可二1～28"], ["出二七20～二八21", "可三1～35"], ["出二八22～43", "可四1～34"],
  ["出二九1～21", "可四35～五43"], ["出二九22～46", "可六1～44"], ["出三十1～21", "可六45～七30"], ["出三十22～三一18", "可七31～八26"],
  ["出三二1～三三23", "可八27～九32"], ["出三四1～三五35", "可九33～十12"], ["出三六1～三八31", "可十13～52"], ["出三九1～四十38", "可十一1～26"],
  ["利一1～17", "可十一27～十二37"], ["利二1～三17", "可十二38～十三37"], ["利四1～35", "可十四1～26"], ["利五1～六23", "可十四27～52"],
  ["利六24～七38", "可十四53～十五15"], ["利八1～九24", "可十五16～47"], ["利十1～20", "可十六1～20"], ["利十一1～十二8", "路一1～25"],
  ["利十三1～59", "路一26～56"], ["利十四1～20", "路一57～80"], ["利十四21～57", "路二1～39"], ["利十五1～33", "路二40～三20"],
  ["利十六1～34", "路三21～四13"], ["利十七1～十八30", "路四14～44"], ["利十九1～二十27", "路五1～六11"], ["利二一1～二二33", "路六12～49"],
  ["利二三1～32", "路七1～35"], ["利二三33～二四23", "路七36～八21"], ["利二五1～55", "路八22～56"], ["利二六1～46", "路九1～36"],
  ["利二七1～34", "路九37～62"], ["民一1～二34", "路十1～24"], ["民三1～四49", "路十25～42"], ["民五1～六27", "路十一1～36"],
  ["民七1～八26", "路十一37～十二12"], ["民九1～十36", "路十二13～48"], ["民十一1～十四45", "路十二49～十三9"], ["民十五1～十六50", "路十三10～十四14"],
  ["民十七1～十九22", "路十四15～十五7"], ["民二十1～二一35", "路十五8～32"], ["民二二1～二四25", "路十六1～18"], ["民二五1～二七23", "路十六19～十七19"],
  ["民二八1～三十16", "路十七20～十八8"], ["民三一1～三三56", "路十八9～43"], ["民三四1～三六13", "路十九1～27"], ["申一1～二37", "路十九28～二十19"],
  ["申三1～四49", "路二十20～二一4"], ["申五1～七26", "路二一5～二二6"], ["申八1～九29", "路二二7～46"], ["申十1～十一32", "路二二47～二三25"],
  ["申十二1～十四21", "路二三26～二四12"], ["申十四22～十六17", "路二四13～53"], ["申十六18～十九21", "約一1～18"], ["申二十1～二二30", "約一19～51"],
  ["申二三1～二五19", "約二1～22"], ["申二六1～二七26", "約二23～三13"], ["申二八1～二九29", "約三14～36"], ["申三十1～三二52", "約四1～26"],
  ["申三三1～三四12", "約四27～54"], ["書一1～二24", "約五1～30"], ["書三1～五15", "約五31～六15"], ["書六1～八35", "約六16～51"],
  ["書九1～十二24", "約六52～71"], ["書十三1～十七18", "約七1～24"], ["書十八1～二一45", "約七25～52"], ["書二二1～二四33", "約七53～八27"],
  ["士一1～二23", "約八28～59"], ["士三1～五31", "約九1～41"], ["士六1～八32", "約十1～30"], ["士八33～十二15", "約十31～十一16"],
  ["士十三1～十六31", "約十一17～57"], ["士十七1～十九30", "約十二1～24"], ["士二十1～二一25", "約十二25～50"], ["得一1～二23", "約十三1～38"],
  ["得三1～四22", "約十四1～6"], ["撒上一1～三21", "約十四7～31"], ["撒上四1～六21", "約十五1～十六4"], ["撒上七1～九27", "約十六5～33"],
  ["撒上十1～十三23", "約十七1～13"], ["撒上十四1～十五35", "約十七14～24"], ["撒上十六1～十七58", "約十七25～十八27"], ["撒上十八1～二十42", "約十八28～十九22"],
  ["撒上二一1～二四22", "約十九23～37"], ["撒上二五1～二八25", "約十九38～二十13"], ["撒上二九1～三一13", "約二十14～25"], ["撒下一1～二32", "約二十26～二一14"],
  ["撒下三1～五25", "約二一15～25"], ["撒下六1～七29", "徒一1～26"], ["撒下八1～十一27", "徒二1～21"], ["撒下十二1～十三39", "徒二22～41"],
  ["撒下十四1～十六23", "徒二42～三18"], ["撒下十七1～十九43", "徒三19～四31"], ["撒下二十1～二二51", "徒四32～五32"], ["撒下二三1～二四25", "徒五33～七1"],
  ["王上一1～53", "徒七2～八3"], ["王上二1～三46", "徒八4～40"], ["王上四1～六38", "徒九1～43"], ["王上七1～51", "徒十1～43"],
  ["王上八1～66", "徒十44～十一30"], ["王上九1～十29", "徒十二1～十三4"], ["王上十一1～43", "徒十三5～52"], ["王上十二1～十三34", "徒十四1～十五11"],
  ["王上十四1～十五34", "徒十五12～十六5"], ["王上十六1～十八46", "徒十六6～40"], ["王上十九1～二十43", "徒十七1～34"], ["王上二一1～王下一18", "徒十八1～28"],
  ["王下二1～四44", "徒十九1～41"], ["王下五1～七20", "徒二十1～38"], ["王下八1～九37", "徒二一1～26"], ["王下十1～十二21", "徒二一27～二二21"],
  ["王下十三1～十五38", "徒二二22～二三15"], ["王下十六1～十七41", "徒二三16～二四27"], ["王下十八1～十九37", "徒二五1～二六32"], ["王下二十1～二二20", "徒二七1～44"],
  ["王下二三1～二五30", "徒二八1～31"], ["代上一1～三24", "羅一1～7"], ["代上四1～六81", "羅一8～32"], ["代上七1～九44", "羅二1～29"],
  ["代上十1～十二40", "羅三1～31"], ["代上十三1～十六43", "羅四1～25"], ["代上十七1～二十8", "羅五1～11"], ["代上二一1～二三32", "羅五12～21"],
  ["代上二四1～二六32", "羅六1～23"], ["代上二七1～二九30", "羅七1～25"], ["代下一1～三17", "羅八1～6"], ["代下四1～六42", "羅八7～27"],
  ["代下七1～八18", "羅八28～39"], ["代下九1～31", "羅九1～十3"], ["代下十1～十一23", "羅十4～21"], ["代下十二1～十五19", "羅十一1～36"],
  ["代下十六1～十九11", "羅十二1～8"], ["代下二十1～二二12", "羅十二9～十三14"], ["代下二三1～二六23", "羅十四1～23"], ["代下二七1～二九36", "羅十五1～24"],
  ["代下三十1～三二33", "羅十五25～十六16"], ["代下三三1～三六23", "羅十六17～27"], ["拉一1～二70", "林前一1～9"], ["拉三1～六22", "林前一10～31"],
  ["拉七1～八36", "林前二1～16"], ["拉九1～十44", "林前三1～13"], ["尼一1～二20", "林前三14～四9"], ["尼三1～四23", "林前四10～五13"],
  ["尼五1～六14", "林前六1～16"], ["尼六15～八18", "林前六17～七24"], ["尼九1～十39", "林前七25～八13"], ["尼十一1～十二47", "林前九1～27"],
  ["尼十三1～31", "林前十1～13"], ["斯一1～三15", "林前十14～十一6"], ["斯四1～七10", "林前十一7～26"], ["斯八1～十3", "林前十一27～十二11"],
  ["伯一1～三26", "林前十二12～31"], ["伯四1～九35", "林前十三1～十四12"], ["伯十1～十七16", "林前十四13～33"], ["伯十八1～二三17", "林前十四34～十五19"],
  ["伯二四1～三一40", "林前十五20～34"], ["伯三二1～三七24", "林前十五35～58"], ["伯三八1～四二17", "林前十六1～24"], ["詩一1～二12", "林後一1～14"],
  ["詩三1～七17", "林後一15～二11"], ["詩八1～十18", "林後二12～三6"], ["詩十一1～十六11", "林後三7～18"], ["詩十七1～十九14", "林後四1～12"],
  ["詩二十1～二二31", "林後四13～五8"], ["詩二三1～二五22", "林後五9～21"], ["詩二六1～三一24", "林後六1～七7"], ["詩三二1～三五28", "林後七8～八15"],
  ["詩三六1～三八22", "林後八16～九15"], ["詩三九1～四一13", "林後十1～18"], ["詩四二1～四四26", "林後十一1～33"], ["詩四五1～17", "林後十二1～21"],
  ["詩四六1～四九20", "林後十三1～14"], ["詩五十1～五二9", "加一1～14"], ["詩五三1～五八11", "加一15～二13"], ["詩五九1～六四10", "加二14～21"],
  ["詩六五1～六八35", "加三1～14"], ["詩六九1～七二20", "加三15～四7"], ["詩七三1～七七20", "加四8～31"], ["詩七八1～八一16", "加五1～23"],
  ["詩八二1～八七7", "加五24～六10"], ["詩八八1～九一16", "加六11～18"], ["詩九二1～九七12", "弗一1～6"], ["詩九八1～一○三22", "弗一7～14"],
  ["詩一○四1～一○六48", "弗一15～23"], ["詩一○七1～一○九31", "弗二1～10"], ["詩一一○1～一一五18", "弗二11～19"], ["詩一一六1～一一九32", "弗二20～三8"],
  ["詩一一九33～120", "弗三9～19"], ["詩一一九121～一二四8", "弗三20～四3"], ["詩一二五1～一三二18", "弗四4～16"], ["詩一三三1～一三八8", "弗四17～32"],
  ["詩一三九1～一四四15", "弗五1～21"], ["詩一四五1～一五○6", "弗五22～33"], ["箴一1～四27", "弗六1～13"], ["箴五1～十二28", "弗六14～24"],
  ["箴十三1～十八24", "腓一1～19"], ["箴十九1～二四34", "腓一20～二4"], ["箴二五1～三一31", "腓二5～16"], ["傳一1～五20", "腓二17～三6"],
  ["傳六1～十二14", "腓三7～16"], ["歌一1～17", "腓三17～四9"], ["歌二1～17", "腓四10～23"], ["歌三1～四6", "西一1～14"],
  ["歌四7～五1", "西一15～29"], ["歌五2～六3", "西二1～17"], ["歌六4～13", "西二18～三11"], ["歌七1～八14", "西三12～四18"],
  ["賽一1～31", "帖前一1～10"], ["賽二1～四6", "帖前二1～20"], ["賽五1～六13", "帖前三1～四12"], ["賽七1～八22", "帖前四13～五11"],
  ["賽九1～十34", "帖前五12～28"], ["賽十一1～十三22", "帖後一1～二12"], ["賽十四1～32", "帖後二13～三18"], ["賽十五1～十九25", "提前一1～4"],
  ["賽二十1～二二25", "提前一5～20"], ["賽二三1～二六21", "提前二1～15"], ["賽二七1～二八29", "提前三1～13"], ["賽二九1～三十33", "提前三14～四5"],
  ["賽三一1～三五10", "提前四6～五25"], ["賽三六1～三七38", "提前六1～21"], ["賽三八1～四十31", "提後一1～18"], ["賽四一1～四二25", "提後二1～三13"],
  ["賽四三1～四四28", "提後三14～四22"], ["賽四五1～四六13", "多一1～16"], ["賽四七1～四八22", "多二1～15"], ["賽四九1～26", "多三1～15"],
  ["賽五十1～五二15", "門1～25"], ["賽五三1～五四17", "來一1～3"], ["賽五五1～五六12", "來一4～14"], ["賽五七1～五八14", "來二1～18"],
  ["賽五九1～六十22", "來三1～19"], ["賽六一1～六二12", "來四1～13"], ["賽六三1～六四12", "來四14～五10"], ["賽六五1～六六24", "來五11～六3"],
  ["耶一1～二19", "來六4～20"], ["耶二20～三25", "來七1～28"], ["耶四1～五31", "來八1～13"], ["耶六1～七34", "來九1～14"],
  ["耶八1～九26", "來九15～28"], ["耶十1～十二17", "來十1～25"], ["耶十三1～十四22", "來十26～39"], ["耶十五1～十六9", "來十一1～19"],
  ["耶十六10～十七27", "來十一20～40"], ["耶十八1～十九15", "來十二1～14"], ["耶二十1～二二30", "來十二15～24"], ["耶二三1～40", "來十二25～十三7"],
  ["耶二四1～二七22", "來十三8～15"], ["耶二八1～三十24", "來十三16～25"], ["耶三一1～40", "雅一1～18"], ["耶三二1～三三26", "雅一19～二13"],
  ["耶三四1～三五19", "雅二14～三18"], ["耶三六1～三七21", "雅四1～17"], ["耶三八1～四十16", "雅五1～20"], ["耶四一1～四四30", "彼前一1～5"],
  ["耶四五1～四八10", "彼前一6～12"], ["耶四八11～四九22", "彼前一13～25"], ["耶四九23～五十28", "彼前二1～10"], ["耶五十29～五一32", "彼前二11～三7"],
  ["耶五一33～五二34", "彼前三8～22"], ["哀一1～二22", "彼前四1～14"], ["哀三1～66", "彼前四15～五4"], ["哀四1～五22", "彼前五5～14"],
  ["結一1～28", "彼後一1～4"], ["結二1～五17", "彼後一5～18"], ["結六1～九11", "彼後一19～二3"], ["結十1～十二28", "彼後二4～22"],
  ["結十三1～十五8", "彼後三1～9"], ["結十六1～十七24", "彼後三10～14"], ["結十八1～二十44", "彼後三15～18"], ["結二十45～二二31", "約壹一1～4"],
  ["結二三1～二四27", "約壹一5～7"], ["結二五1～二七36", "約壹一8～二11"], ["結二八1～三十26", "約壹二12～24"], ["結三一1～三三33", "約壹二25～三5"],
  ["結三四1～三五15", "約壹三6～18"], ["結三六1～38", "約壹三19～四6"], ["結三七1～三八13", "約壹四7～21"], ["結三八14～四十3", "約壹五1～13"],
  ["結四十4～27", "約壹五14～21"], ["結四十28～四一26", "約貳1～13"], ["結四二1～四四31", "約參1～14"], ["結四五1～四六24", "猶1～10"],
  ["結四七1～四八35", "猶11～25"], ["但一1～二30", "啟一1～6"], ["但二31～三30", "啟一7～13"], ["但四1～五31", "啟一14～20"],
  ["但六1～七28", "啟二1～7"], ["但八1～九27", "啟二8～11"], ["但十1～十一19", "啟二12～17"], ["但十一20～十二13", "啟二18～29"],
  ["何一1～二1", "啟三1～6"], ["何二2～三5", "啟三7～13"], ["何四1～五15", "啟三14～22"], ["何六1～七16", "啟四1～11"],
  ["何八1～九17", "啟五1～14"], ["何十1～十一12", "啟六1～17"], ["何十二1～十四9", "啟七1～17"], ["珥一1～二17", "啟八1～12"],
  ["珥二18～三21", "啟八13～九21"], ["摩一1～二16", "啟十1～11"], ["摩三1～五27", "啟十一1～15"], ["摩六1～九15", "啟十一16～十二4"],
  ["俄1～21", "啟十二5～18"], ["拿一1～四11", "啟十三1～18"], ["彌一1～三12", "啟十四1～12"], ["彌四1～七20", "啟十四13～十五8"],
  ["鴻一1～三19", "啟十六1～21"], ["哈一1～二20", "啟十七1～18"], ["哈三1～番一18", "啟十八1～十九4"], ["番二1～三20", "啟十九5～16"],
  ["該一1～二23", "啟十九17～二十6"], ["亞一1～二13", "啟二十7～15"], ["亞三1～四14", "啟二一1～2"], ["亞五1～八23", "啟二一3～13"],
  ["亞九1～十一17", "啟二一14～21"], ["亞十二1～十四21", "啟二一22～二二2"], ["瑪一1～二17", "啟二二3～15"], ["瑪三1～四6", "啟二二16～21"]
];
