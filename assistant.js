/* مذكرة التفوق — مساعد محلي (بحث ذكي + حل معادلات الدرجة الأولى)
   ملف إضافي مستقل بيتحمّل بعد app.js. كل الشغل جوّه المتصفح:
   مفيش أي خدمة خارجية، ولا مفاتيح، ولا سؤال بيطلع من جهاز الطالب. */
(function () {
  'use strict';

  /* ================= أدوات نصية ================= */
  function arToLatin(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  function arNorm(s) {
    return arToLatin(s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\w\u0600-\u06FF]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) {
    return String(n).replace(/\d/g, function (d) { return AR_D[+d]; });
  }

  var STOP = ('في من على عن لو مع هو هي ايه اي ايه عايز عاوز محتاج ممكن ابحث ابحثلي ' +
    'عندك عندكو فيه فيها اللي اللي هو ازاي اقول اديني هات وريني ياريت برجاء اكون اكون ' +
    'ابحث دور هاتلي عايزة محتاجة').split(/\s+/);

  function isStop(w) {
    if (w.length < 3) return true;
    return STOP.indexOf(w) >= 0;
  }

  /* ================= الكلمات المفتاحية ================= */
  var KIND_RULES = [
    { re: /(مذكر|ملزم|ملازم|ملزمه|مذكره)/, kind: 'مذكرات وملازم' },
    { re: /(نموذج|نماذج|امتحان|امتحانات|استرشادي|استرشاديه|امتحن)/, kind: 'نماذج امتحانات' },
    { re: /(تقييم|تقييمات)/, kind: 'تقييمات وزاريه' },
    { re: /(حل|حلول|اجاب|اجابه|اجابات)/, kind: 'حل الكتب' },
    { re: /(كتاب|كتب|الوزاره|وزاره)/, kind: 'كتب الوزاره' },
    { re: /(فيديو|فيديوهات|يوتيوب|شرح)/, kind: '__video' }
  ];

  var STAGES = [
    { re: /(ابتدائي|ابتدائى|بتدائي)/, stage: 'ابتدائي' },
    { re: /(اعدادي|اعدادى|اعداديه)/, stage: 'إعدادي' },
    { re: /(ثانوي|ثانوى|ثانويه)/, stage: 'ثانوي' }
  ];

  function gradeList() {
    if (typeof GRADE_ORDER !== 'undefined' && GRADE_ORDER && GRADE_ORDER.length) return GRADE_ORDER;
    return ['أولى ابتدائي', 'تانية ابتدائي', 'تالتة ابتدائي', 'رابعة ابتدائي', 'خامسة ابتدائي', 'سادسة ابتدائي',
      'أولى إعدادي', 'تانية إعدادي', 'تالتة إعدادي', 'أولى ثانوي', 'تانية ثانوي', 'تالتة ثانوي'];
  }

  /* ================= تحليل السؤال ================= */
  function parseQuery(text) {
    var n = ' ' + arNorm(text) + ' ';
    var q = { grade: '', stage: '', term: '', kind: '', rev: false, words: [], phrase: arNorm(text) };

    var grades = gradeList();
    for (var i = 0; i < grades.length; i++) {
      var gn = arNorm(grades[i]);
      if (n.indexOf(' ' + gn + ' ') >= 0) { q.grade = grades[i]; break; }
      var parts = gn.split(' ').filter(function (p) { return p.length > 2; });
      if (parts.length && parts.every(function (p) { return n.indexOf(p) >= 0; })) { q.grade = grades[i]; break; }
    }
    if (!q.grade) {
      for (var s = 0; s < STAGES.length; s++) {
        if (STAGES[s].re.test(n)) { q.stage = STAGES[s].stage; break; }
      }
    }

    if (/(ترم|term)\s*(ال)?(اول|اولي|1)/.test(n) || /(اول|اولي)\s*(ترم|term)/.test(n)) q.term = 'الترم الأول';
    else if (/(ترم|term)\s*(ال)?(تاني|ثاني|2)/.test(n) || /(تاني|ثاني)\s*(ترم|term)/.test(n)) q.term = 'الترم الثاني';

    if (/(مراجع|مراجعه|ليله الامتحان|ليلة الامتحان|مراجعات)/.test(n)) q.rev = true;
    for (var k = 0; k < KIND_RULES.length; k++) {
      if (KIND_RULES[k].re.test(n)) { q.kind = KIND_RULES[k].kind; break; }
    }

    q.words = n.split(' ').filter(function (w) { return w && !isStop(w); });
    return q;
  }

  /* ================= البحث ================= */
  function hayOf(it) {
    return arNorm([it.t, it.g, it.k, it.term, it.ex].join(' '));
  }

  function scoreItem(it, q) {
    var hay = hayOf(it);
    var tn = arNorm(it.t || '');
    var g = arNorm(it.g || '');
    var s = 0, hit = false;

    if (q.grade) {
      var gn = arNorm(q.grade);
      if (g === gn || tn.indexOf(gn) >= 0) { s += 10; hit = true; }
      else return 0;
    }
    if (q.stage) {
      if (g.indexOf(arNorm(q.stage)) >= 0) { s += 4; hit = true; }
      else return 0;
    }
    if (q.kind && q.kind !== '__video') {
      var ik = arNorm(it.k || ''), qk = arNorm(q.kind);
      var sameKind = ik === qk ||
        (qk === arNorm('مذكرات وملازم') && (ik === arNorm('ملازم') || ik === arNorm('مذكرات')));
      if (sameKind) { s += 8; hit = true; }
      else s -= 4;
    }
    if (q.term && it.term) {
      if (arNorm(it.term) === arNorm(q.term)) { s += 6; hit = true; }
      else s -= 5;
    }
    if (q.rev) {
      if (it.rev) { s += 5; hit = true; }
      else s -= 2;
    }

    for (var i = 0; i < q.words.length; i++) {
      var w = q.words[i];
      if (w.length < 3) continue;
      var w2 = w.replace(/^ال/, '');
      if (hay.indexOf(w) >= 0 || (w2.length > 2 && hay.indexOf(w2) >= 0)) { s += 2; hit = true; }
      if (tn.indexOf(w) >= 0 || (w2.length > 2 && tn.indexOf(w2) >= 0)) s += 3;
    }
    if (q.phrase && q.phrase.length > 5 && tn.indexOf(q.phrase) >= 0) s += 6;

    return hit && s > 0 ? s : 0;
  }

  function poolItems() {
    if (typeof GROUPS !== 'undefined' && GROUPS && GROUPS.length) return GROUPS;
    if (typeof DATA !== 'undefined' && DATA && DATA.items) {
      return DATA.items.map(function (it) {
        return { t: it.t, p: it.p || '', g: it.g || '', term: it.term || '', k: it.k || '', d: it.d || '',
          img: it.img || '', ex: it.ex || '', rev: !!it.rev, files: it.fid ? [{ fid: it.fid, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }] : [] };
      });
    }
    return [];
  }

  function searchItems(text, pool) {
    var q = parseQuery(text);
    var items = pool || poolItems();
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var s = scoreItem(it, q);
      if (s > 0) out.push({ it: it, s: s, type: 'item' });
    }
    out.sort(function (a, b) { return b.s - a.s || String(b.it.d || '').localeCompare(String(a.it.d || '')); });
    if (q.kind && q.kind !== '__video') {
      var kn = arNorm(q.kind);
      var anyKind = out.some(function (r) { return arNorm(r.it.k || '') === kn; });
      if (!anyKind) return { q: q, list: [] };
    }
    return { q: q, list: out.slice(0, 6) };
  }

  function nearMatches(text, pool, exceptKeys) {
    var q = parseQuery(text);
    var items = pool || poolItems();
    var words = q.words.filter(function (w) { return w.length > 3; });
    var out = [];
    if (!words.length) return out;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (exceptKeys && exceptKeys[it.key || it.t]) continue;
      var hay = hayOf(it);
      var c = 0;
      for (var j = 0; j < words.length; j++) if (hay.indexOf(words[j]) >= 0) c++;
      if (c > 0) out.push({ it: it, c: c, d: it.d || '' });
    }
    out.sort(function (a, b) { return b.c - a.c || String(b.d).localeCompare(String(a.d)); });
    return out.slice(0, 4);
  }

  function gradePool(grade) {
    var gn = arNorm(grade);
    var items = poolItems();
    var out = [];
    for (var i = 0; i < items.length; i++) if (arNorm(items[i].g || '') === gn) out.push(items[i]);
    out.sort(function (a, b) { return String(b.d || '').localeCompare(String(a.d || '')); });
    return out.slice(0, 4);
  }

  function kindLabel(k) {
    var m = { 'مذكرات وملازم': 'مذكرات وملازم', 'نماذج امتحانات': 'نماذج امتحانات', 'تقييمات وزاريه': 'تقييمات وزارية', 'حل الكتب': 'حل كتب', 'كتب الوزاره': 'كتب الوزارة' };
    return m[k] || '';
  }

  /* ================= المعادلات: أعداد كسرية ================= */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function R(n, d) {
    d = d === undefined ? 1 : d;
    if (!d) throw new Error('div0');
    if (d < 0) { n = -n; d = -d; }
    var k = 0;
    while (!Number.isInteger(n) && k < 6) { n *= 10; d *= 10; k++; }
    while (!Number.isInteger(d) && k < 6) { n *= 10; d *= 10; k++; }
    n = Math.round(n); d = Math.round(d) || 1;
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  var R0 = R(0), R1 = R(1);
  function radd(p, q) { return R(p.n * q.d + q.n * p.d, p.d * q.d); }
  function rsub(p, q) { return R(p.n * q.d - q.n * p.d, p.d * q.d); }
  function rmul(p, q) { return R(p.n * q.n, p.d * q.d); }
  function rdiv(p, q) { if (!q.n) throw new Error('div0'); return R(p.n * q.d, p.d * q.n); }
  function rneg(p) { return R(-p.n, p.d); }
  function rnum(v) { return v.n / v.d; }

  function numText(r) {
    if (r.d === 1) return String(r.n);
    var x = rnum(r);
    var dec = Number.isInteger(x) ? String(x) : (Math.round(x * 1000) / 1000).toString();
    return r.n + '/' + r.d + (Math.abs(x - Math.round(x * 1000) / 1000) < 1e-9 ? ' = ' + dec : ' ≈ ' + dec);
  }

  /* شكل خطي: a*س + b */
  function LF(a, b) { return { a: a || R0, b: b || R0 }; }
  function lfAdd(p, q) { return LF(radd(p.a, q.a), radd(p.b, q.b)); }
  function lfSub(p, q) { return LF(rsub(p.a, q.a), rsub(p.b, q.b)); }
  function lfNeg(p) { return LF(rneg(p.a), rneg(p.b)); }
  function lfMulScalar(p, k) { return LF(rmul(p.a, k), rmul(p.b, k)); }
  function lfMul(p, q) {
    if (p.a.n !== 0 && q.a.n !== 0) throw new Error('quad');
    return LF(radd(rmul(p.a, q.b), rmul(q.a, p.b)), rmul(p.b, q.b));
  }
  function lfDiv(p, q) {
    if (q.a.n !== 0) throw new Error('quad');
    if (q.b.n === 0) throw new Error('div0');
    return LF(rdiv(p.a, q.b), rdiv(p.b, q.b));
  }

  /* ---- قراءة المعادلة ---- */
  function cleanMath(text) {
    return arToLatin(text)
      .replace(/[^0-9\u0660-\u0669\u06F0-\u06F9.+\-*/()=سصxyXY\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(src) {
    var t = [], i = 0, s = src.replace(/\s+/g, '');
    while (i < s.length) {
      var c = s[i];
      if (/[0-9.]/.test(c)) {
        var num = '';
        while (i < s.length && /[0-9.]/.test(s[i])) { num += s[i]; i++; }
        if (!/^[0-9]+(\.[0-9]+)?$/.test(num)) throw new Error('badnum');
        t.push({ k: 'num', v: parseFloat(num) });
        continue;
      }
      if (/[سxX]/.test(c)) { t.push({ k: 'var', v: 'x' }); i++; continue; }
      if (/[صyY]/.test(c)) { t.push({ k: 'var', v: 'y' }); i++; continue; }
      if ('+-*/()'.indexOf(c) >= 0) { t.push({ k: 'op', v: c }); i++; continue; }
      if (c === '=') { t.push({ k: 'eq', v: '=' }); i++; continue; }
      throw new Error('badchar');
    }
    return t;
  }

  function parseSide(tokens) {
    var i = 0;
    function peek() { return tokens[i]; }
    function expr() {
      var v = term();
      while (peek() && peek().k === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = tokens[i++].v;
        var rhs = term();
        v = op === '+' ? lfAdd(v, rhs) : lfSub(v, rhs);
      }
      return v;
    }
    function term() {
      var v = factor();
      while (peek()) {
        var p = peek();
        if (p.k === 'op' && (p.v === '*' || p.v === '/')) {
          var op = tokens[i++].v;
          var rhs = factor();
          v = op === '*' ? lfMul(v, rhs) : lfDiv(v, rhs);
        } else if (p.k === 'num' || p.k === 'var' || (p.k === 'op' && p.v === '(')) {
          var rhs2 = factor();
          v = lfMul(v, rhs2);
        } else break;
      }
      return v;
    }
    function factor() {
      var p = peek();
      if (!p) throw new Error('eof');
      if (p.k === 'op' && (p.v === '-' || p.v === '+')) {
        i++;
        var inner = factor();
        return p.v === '-' ? lfNeg(inner) : inner;
      }
      if (p.k === 'num') { i++; return LF(R0, R(p.v)); }
      if (p.k === 'var') { i++; if (p.v === 'y') throw new Error('twovar'); return LF(R1, R0); }
      if (p.k === 'op' && p.v === '(') {
        i++;
        var v = expr();
        if (!peek() || peek().v !== ')') throw new Error('paren');
        i++;
        return v;
      }
      throw new Error('syntax');
    }
    var out = expr();
    if (i < tokens.length) throw new Error('syntax');
    return out;
  }

  function sideText(lf) {
    var parts = [];
    var a = lf.a, b = lf.b;
    if (a.n !== 0) {
      var coef = (a.d === 1 ? String(Math.abs(a.n)) : Math.abs(a.n) + '/' + a.d);
      parts.push((a.n < 0 ? '-' : '') + (coef === '1' ? '' : coef) + 'س');
    }
    if (b.n !== 0) {
      var bt = (b.d === 1 ? String(Math.abs(b.n)) : Math.abs(b.n) + '/' + b.d);
      parts.push((parts.length ? (b.n < 0 ? '- ' : '+ ') : (b.n < 0 ? '-' : '')) + bt);
    }
    return parts.length ? parts.join(' ') : '0';
  }

  function isEquation(text) {
    return /=|＝/.test(text) && /[0-9\u0660-\u0669]|س|x/i.test(text);
  }

  function looksLikeEquation(text) {
    return /(=|＝)/.test(text);
  }

  function solveLinear(text) {
    var src = cleanMath(text);
    var sqTest = String(text).replace(/[سxX]\s*\/\s*/g, '');
    if (/²|\^/.test(sqTest) || /[سxX]\s*(?:2|٢)\s*(?=[+\-=)]|$)/.test(sqTest)) {
      return { ok: false, reason: 'السؤال ده فيه س أُس 2، وده بره نطاق الحلّال. الحلّال بيحل معادلات الدرجة الأولى بس (زي 2x+5=15).' };
    }
    var parts = src.split('=');
    if (parts.length !== 2) return { ok: false, reason: 'اكتب معادلة واحدة فيها علامة = واحدة، مثال: 2x+5=15.' };
    if (!/[سxX]/.test(src)) {
      return { ok: false, reason: 'المعادلة محتاجة مجهول (س). مثال: 2x+5=15.' };
    }
    var L, Rr;
    try {
      L = parseSide(tokenize(parts[0]));
      Rr = parseSide(tokenize(parts[1]));
    } catch (e) {
      if (e.message === 'twovar') return { ok: false, reason: 'الحلّال بيحل معادلة بمتغير واحد (س) بس. فيه هنا ص أو y كمان.' };
      if (e.message === 'div0') return { ok: false, reason: 'فيه قسمة على صفر في المعادلة، راجع الأرقام.' };
      if (e.message === 'quad') return { ok: false, reason: 'المعادلة دي من الدرجة التانية بعد الفك، وده بره نطاق الحلّال.' };
      return { ok: false, reason: 'مقدرتش أقرا المعادلة. اكتبها بالشكل ده: 2x+5=15 أو 3x+4=2x+9.' };
    }

    var diff = lfSub(L, Rr);           /* diff = 0 */
    var a = diff.a, b = diff.b;
    var steps = [];
    steps.push({ label: 'المعادلة', math: sideText(L) + ' = ' + sideText(Rr) });

    if (a.n === 0) {
      if (b.n === 0) {
        return { ok: true, infinite: true, arabic: true, steps: steps, answer: 'أي قيمة لـ س بتخلي المعادلة صح — عدد لا نهائي من الحلول.' };
      }
      return { ok: true, none: true, arabic: true, steps: steps, answer: 'مفيش حل: المعادلة بتوصل لرقم مش صح، فمفيش قيمة لـ س تحققها.' };
    }

    var moved = LF(a, R0);
    var rhs = rneg(b);
    if (Rr.a.n !== 0 || L.b.n !== 0 || Rr.b.n !== 0) {
      var why = [];
      if (Rr.a.n !== 0) why.push('حدود س في ناحية');
      if (L.b.n !== 0 || Rr.b.n !== 0) why.push('الأرقام في الناحية التانية');
      steps.push({ label: 'ننقل ' + why.join(' و') + ' بإشارة معاكسة', math: sideText(moved) + ' = ' + numText(rhs) });
    } else {
      steps.push({ label: 'نرتّب المعادلة', math: sideText(moved) + ' = ' + numText(rhs) });
    }

    var x = rdiv(rhs, a);
    var aTxt = (a.d === 1 ? String(a.n) : a.n + '/' + a.d);
    steps.push({ label: 'نقسم الطرفين على ' + aTxt, math: 'س = ' + numText(x) });

    var lv = rnum(radd(rmul(L.a, x), L.b));
    var rv = rnum(radd(rmul(Rr.a, x), Rr.b));
    steps.push({ label: 'التحقق بالتعويض', arabic: true, math: 'الطرف الشمال = ' + fmtNum(lv) + ' ، الطرف اليمين = ' + fmtNum(rv) + (Math.abs(lv - rv) < 1e-9 ? ' ✓' : '') });

    return { ok: true, x: x, steps: steps, answer: 'س = ' + numText(x) };
  }

  function fmtNum(v) {
    return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(Math.round(v * 1000) / 1000);
  }

  /* ================= عرض النتائج ================= */
  function log() { return document.getElementById('assistLog'); }
  function botMsg(text) {
    if (typeof assistBot === 'function') return assistBot(text);
    var d = document.createElement('div');
    d.className = 'amsg bot';
    d.textContent = text;
    log().appendChild(d);
  }
  function userMsg(text) {
    if (typeof assistUser === 'function') return assistUser(text);
  }
  function scrollLog() { var l = log(); if (l) l.scrollTop = l.scrollHeight; }

  /* عزل الحروف العربية جوه سطر رياضي عشان الترتيب ما يتلخبطش */
  function ltrSafe(s) {
    return String(s == null ? '' : s).replace(/[\u0600-\u06FF]+/g, function (m) { return '\u200E' + m + '\u200E'; });
  }

  function renderSolve(text) {
    var r = solveLinear(text);
    if (!r.ok) { botMsg(r.reason); scrollLog(); return; }
    var box = document.createElement('div');
    box.className = 'amsg bot asst-solve';
    var html = '';
    r.steps.forEach(function (s, i) {
      var line = s.arabic
        ? '<div class="asst-eq asst-eq-rtl" dir="rtl">' + escHtml(s.math) + '</div>'
        : '<div class="asst-eq" dir="ltr">' + escHtml(ltrSafe(s.math)) + '</div>';
      html += '<div class="asst-step"><span class="asst-sl">' + arNum(i + 1) + '</span><div><small>' +
        escHtml(s.label) + '</small>' + line + '</div></div>';
    });
    var ans = r.arabic
      ? '<div class="asst-answer asst-answer-rtl"><small>النتيجة</small><div dir="rtl">' + escHtml(r.answer) + '</div></div>'
      : '<div class="asst-answer"><small>الحل</small><div dir="ltr">' + escHtml(ltrSafe(r.answer)) + '</div></div>';
    html += ans;
    html += '<p class="asst-tip">الحل ده بالخطوات جوّه التطبيق، من غير إنترنت. لو المعادلة مش زي المكتوبة، اكتبها بالشكل: 2x+5=15</p>';
    box.innerHTML = html;
    log().appendChild(box);
    scrollLog();
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderItems(list) {
    if (typeof assistResults === 'function') {
      assistResults(list.map(function (r) { return { it: r.it, video: !!r.video }; }));
      return;
    }
    var l = log();
    list.forEach(function (r) {
      var b = document.createElement('button');
      b.className = 'acard';
      b.innerHTML = '<img src="' + escHtml(r.it.img || 'icon-192.png') + '" alt="" loading="lazy"><div><strong>' +
        escHtml(r.it.t) + '</strong><small>' + escHtml([r.it.k, r.it.g].filter(Boolean).join(' · ')) + '</small></div>';
      b.addEventListener('click', function () { if (typeof openSheet === 'function') openSheet(r.it); });
      l.appendChild(b);
    });
  }

  function renderArticles(list) {
    var l = log();
    list.forEach(function (a) {
      var el = document.createElement('a');
      el.className = 'acard asst-art';
      el.href = a.u || a.p || '#';
      el.target = '_blank';
      el.rel = 'noopener';
      el.innerHTML = '<img src="' + escHtml(a.img || 'icon-192.png') + '" alt="" loading="lazy"><div><strong>' +
        escHtml(a.t) + '</strong><small>' + escHtml(['مقال على الموقع', a.g, a.k].filter(Boolean).join(' · ')) + '</small></div>';
      l.appendChild(el);
    });
  }

  function gradeChips() {
    var l = log();
    var wrap = document.createElement('div');
    wrap.className = 'assist-chips asst-chips-in';
    gradeList().forEach(function (g) {
      var b = document.createElement('button');
      b.textContent = g;
      b.addEventListener('click', function () { window.assistAsk(g); });
      wrap.appendChild(b);
    });
    l.appendChild(wrap);
  }

  /* ================= محرّك المسائل: عربي/إنجليزي ================= */
  var HAS_AR = /[\u0600-\u06FF]/;
  function langOf(t) { return HAS_AR.test(String(t || '')) ? 'ar' : 'en'; }

  var TXT = {
    ar: { steps: 'الخطوات', answer: 'النتيجة', rule: 'القانون', sub: 'التعويض', res: 'النتيجة',
      eq: 'المعادلة', move: 'ننقل الحدود بإشارة معاكسة', tidy: 'نرتّب المعادلة',
      div: 'نقسم الطرفين على', check: 'التحقق بالتعويض', lft: 'الطرف الشمال', rgt: 'الطرف اليمين',
      sum: 'نجمع الأعداد', cnt: 'نعدّ الأعداد', divn: 'نقسم المجموع على العدد',
      total: 'المجموع', parts: 'مجموع الأجزاء', part: 'قيمة الجزء الواحد',
      share: 'نصيب', simplify: 'نختصر الكسر بالقسمة على', lcd: 'نوحّد المقامات على',
      conv: 'معامل التحويل', mult: 'نضرب في', unit: 'الوحدة' },
    en: { steps: 'Steps', answer: 'Answer', rule: 'Formula', sub: 'Substitute', res: 'Result',
      eq: 'Equation', move: 'Move the terms with opposite signs', tidy: 'Simplify',
      div: 'Divide both sides by', check: 'Check by substitution', lft: 'LHS', rgt: 'RHS',
      sum: 'Add the numbers', cnt: 'Count the numbers', divn: 'Divide the sum by the count',
      total: 'Sum', parts: 'Total parts', part: 'Value of one part',
      share: 'Share', simplify: 'Divide both terms by', lcd: 'Common denominator',
      conv: 'Conversion factor', mult: 'Multiply by', unit: 'Unit' }
  };

  /* توحيد الرموز والأرقام قبل أي حساب */
  function normMath(t) {
    var s = arToLatin(String(t == null ? '' : t));
    s = s.replace(/[×✕✖]/g, '*').replace(/[÷∕]/g, '/').replace(/[−–—]/g, '-')
      .replace(/[＝]/g, '=').replace(/[٫]/g, '.').replace(/[٬,](?=\d{3}\b)/g, '')
      .replace(/يساوي|تساوي|يساوى|تساوى/g, '=').replace(/equals?|is equal to/gi, '=')
      .replace(/في المية|في المائه|بالميه|بالمية/g, '%')
      .replace(/٪/g, '%');
    return s;
  }

  /* أول عدد في نص (بيقبل كسور زي 3/4) */
  function numAt(s, i) {
    var m = /^\s*(-?\d+(?:\.\d+)?)\s*\/\s*(\d+)/.exec(s.slice(i));
    if (m) return { v: parseFloat(m[1]) / parseFloat(m[2]), f: { n: parseFloat(m[1]), d: parseFloat(m[2]) }, len: m[0].length };
    m = /^\s*(-?\d+(?:\.\d+)?)/.exec(s.slice(i));
    if (m) return { v: parseFloat(m[1]), len: m[0].length };
    return null;
  }

  function numsIn(s) {
    var out = [], i = 0, re = /-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g, m;
    while ((m = re.exec(s))) {
      var raw = m[0].replace(/\s+/g, '');
      if (raw.indexOf('/') > 0) {
        var p = raw.split('/');
        out.push({ v: parseFloat(p[0]) / parseFloat(p[1]), raw: raw, f: { n: parseFloat(p[0]), d: parseFloat(p[1]) } });
      } else out.push({ v: parseFloat(raw), raw: raw });
    }
    return out;
  }

  function nf(v, d) {
    if (!isFinite(v)) return String(v);
    d = d === undefined ? 4 : d;
    var r = Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
    return String(r);
  }

  function frText(f) { return f.d === 1 ? String(f.n) : f.n + '/' + f.d; }

  /* ================= النسبة المئوية ================= */
  function solvePercent(text, lang) {
    var s = normMath(text), t = TXT[lang], steps = [];
    var wp = /(?:what|which)\s+(?:percent|percentage)\s+of\s+(\d+(?:\.\d+)?)\s+is\s+(\d+(?:\.\d+)?)/i.exec(s);
    if (wp) {
      var wpart = parseFloat(wp[2]), wwhole = parseFloat(wp[1]);
      var wpv = wpart / wwhole * 100;
      steps.push({ label: t.rule, math: '(' + nf(wpart) + ' / ' + nf(wwhole) + ') × 100' });
      steps.push({ label: t.res, math: nf(wpv, 2) + ' %' });
      return { kind: 'percent', lang: lang, steps: steps, answer: nf(wpv, 2) + ' %' };
    }
    var pm = /(\d+(?:\.\d+)?)\s*%/.exec(s) || /(\d+(?:\.\d+)?)\s*(?:percent|per cent)/i.exec(s);

    if (!pm && /نسبة|نسبه|مئوية|مئويه|الميه|المية|percent|percentage|%/i.test(s)) {
      var two = numsIn(s);
      if (two.length >= 2 && /من|of|الى|to/.test(s)) {
        var part = two[0].v, whole = two[1].v;
        if (!whole) return null;
        var pv = part / whole * 100;
        steps.push({ label: t.rule, math: '(' + nf(part) + ' / ' + nf(whole) + ') × 100' });
        steps.push({ label: t.res, math: nf(pv, 2) + ' %' });
        return { kind: 'percent', lang: lang, steps: steps, answer: nf(pv, 2) + ' %' };
      }
      return null;
    }
    if (!pm) return null;

    var p = parseFloat(pm[1]);
    var rest = s.slice(pm.index + pm[0].length);
    var cand = numsIn(rest);
    if (!cand.length) cand = numsIn(s.slice(0, pm.index));
    if (!cand.length) return null;
    var base = cand[cand.length - 1].v;
    var dec = /خصم|تخفيض|انخفاض|انخفض|نقص|خصمdiscount|discount|off|decrease|reduce/i.test(s);
    var inc = /زياد|زاد|زيد|يزيد|ارتفاع|ارتفع|increase|raised?|raise|markup|profit|gain/i.test(s);

    steps.push({ label: t.rule, math: nf(p) + '% = ' + nf(p) + '/100 = ' + nf(p / 100, 4) });
    var val = p / 100 * base;
    if (dec) {
      steps.push({ label: (lang === 'ar' ? 'قيمة الخصم' : 'Discount value'), math: nf(p / 100, 4) + ' × ' + nf(base) + ' = ' + nf(val) });
      steps.push({ label: (lang === 'ar' ? 'السعر بعد الخصم' : 'Price after discount'), math: nf(base) + ' − ' + nf(val) + ' = ' + nf(base - val) });
      return { kind: 'percent', lang: lang, steps: steps, answer: nf(base - val) };
    }
    if (inc) {
      steps.push({ label: (lang === 'ar' ? 'قيمة الزيادة' : 'Increase value'), math: nf(p / 100, 4) + ' × ' + nf(base) + ' = ' + nf(val) });
      steps.push({ label: (lang === 'ar' ? 'القيمة بعد الزيادة' : 'Value after increase'), math: nf(base) + ' + ' + nf(val) + ' = ' + nf(base + val) });
      return { kind: 'percent', lang: lang, steps: steps, answer: nf(base + val) };
    }
    steps.push({ label: t.sub, math: nf(p / 100, 4) + ' × ' + nf(base) + ' = ' + nf(val) });
    return { kind: 'percent', lang: lang, steps: steps, answer: nf(val) };
  }

  /* ================= النسبة والتناسب ================= */
  function solveRatio(text, lang) {
    var s = normMath(text), t = TXT[lang], steps = [];
    var rm = /(\d+(?:\.\d+)?)\s*[:：]\s*(\d+(?:\.\d+)?)/.exec(s);
    if (!rm && /ratio|نسبة|نسبه|تناسب/i.test(s)) rm = /(\d+(?:\.\d+)?)\s*(?:to|إلى|الى|إلي)\s*(\d+(?:\.\d+)?)/.exec(s);
    if (rm) {
      var a = parseFloat(rm[1]), b = parseFloat(rm[2]);
      var others = numsIn(s.slice(0, rm.index) + ' ' + s.slice(rm.index + rm[0].length));
      var total = others.length ? others[others.length - 1].v : 0;
      if (!total) return null;
      var tp = a + b, one = total / tp;
      steps.push({ label: t.parts, math: nf(a) + ' + ' + nf(b) + ' = ' + nf(tp) });
      steps.push({ label: t.part, math: nf(total) + ' ÷ ' + nf(tp) + ' = ' + nf(one, 4) });
      steps.push({ label: t.share + ' 1', math: nf(a) + ' × ' + nf(one, 4) + ' = ' + nf(a * one) });
      steps.push({ label: t.share + ' 2', math: nf(b) + ' × ' + nf(one, 4) + ' = ' + nf(b * one) });
      return { kind: 'ratio', lang: lang, steps: steps, answer: (lang === 'ar' ? 'الأول ' + nf(a * one) + ' والتاني ' + nf(b * one) : nf(a * one) + ' : ' + nf(b * one)) };
    }
    if (/تناسب|proportion|إذا كان|اذا كان|if\b|فكم|how many|rate|معدل/i.test(s)) {
      var ns = numsIn(s);
      if (ns.length === 3) {
        var x1 = ns[0].v, y1 = ns[1].v, x2 = ns[2].v;
        if (!x1) return null;
        var y2 = y1 * x2 / x1;
        steps.push({ label: t.rule, math: nf(x1) + ' → ' + nf(y1) });
        steps.push({ label: (lang === 'ar' ? 'الوحدة' : 'Unit rate'), math: nf(y1) + ' ÷ ' + nf(x1) + ' = ' + nf(y1 / x1, 4) });
        steps.push({ label: t.sub, math: nf(x2) + ' × ' + nf(y1 / x1, 4) + ' = ' + nf(y2) });
        return { kind: 'ratio', lang: lang, steps: steps, answer: nf(y2) };
      }
    }
    return null;
  }

  /* ================= المتوسط الحسابي ================= */
  function solveMean(text, lang) {
    var s = normMath(text), t = TXT[lang];
    if (!/متوسط|المتوسط|average|mean/i.test(s)) return null;
    var ns = numsIn(s).map(function (x) { return x.v; });
    if (ns.length < 2) return null;
    var sum = ns.reduce(function (a, b) { return a + b; }, 0), m = sum / ns.length;
    var steps = [];
    steps.push({ label: t.sum, math: ns.join(' + ') + ' = ' + nf(sum) });
    steps.push({ label: t.cnt, math: String(ns.length) });
    steps.push({ label: t.divn, math: nf(sum) + ' ÷ ' + ns.length + ' = ' + nf(m, 4) });
    return { kind: 'mean', lang: lang, steps: steps, answer: nf(m, 4) };
  }

  /* ================= تحويل الوحدات ================= */
  var UNITS = [
    { k: 'len', ar: 'سم', en: 'cm', f: 0.01 }, { k: 'len', ar: 'م', en: 'm', f: 1 },
    { k: 'len', ar: 'كم', en: 'km', f: 1000 }, { k: 'len', ar: 'ملم', en: 'mm', f: 0.001 },
    { k: 'mass', ar: 'جم', en: 'g', f: 1 }, { k: 'mass', ar: 'كجم', en: 'kg', f: 1000 },
    { k: 'mass', ar: 'طن', en: 'ton', f: 1000000 },
    { k: 'time', ar: 'ثانية', en: 'second', f: 1 }, { k: 'time', ar: 'دقيقة', en: 'minute', f: 60 },
    { k: 'time', ar: 'ساعة', en: 'hour', f: 3600 }, { k: 'time', ar: 'يوم', en: 'day', f: 86400 }
  ];
  function uLabel(u, lang) {
    if (lang !== 'ar') return u;
    var m = { km: 'كم', m: 'م', cm: 'سم', mm: 'ملم', kg: 'كجم', g: 'جم', ton: 'طن', minute: 'دقيقة', hour: 'ساعة', second: 'ثانية', day: 'يوم' };
    return m[u] || u;
  }
  var UNIT_RE = /((?:^|\s)م(?=\s|$)|كيلومتر|كيلو متر|كم|سنتيمتر|سم|متر|ملم|ملليمتر|كيلوجرام|كجم|جرام|جم|طن|ساعات|ساعه|ساعة|دقائق|دقيقه|دقيقة|ثواني|ثانيه|ثانية|يوم|kilometers?|kilometres?|km|centimeters?|centimetres?|cm|millimeters?|mm|meters?|metres?|\bm\b|kilograms?|kg|grams?|\bg\b|tons?|tonnes?|hours?|hrs?|minutes?|mins?|seconds?|secs?|days?)/gi;

  function unitOf(tok) {
    var x = String(tok).trim().toLowerCase().replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه');
    if (!/^(كم|سم|جم|م)$/.test(x)) x = x.replace(/s$/, '');
    var map = {
      'كيلومتر': 'km', 'كيلو متر': 'km', 'كم': 'km', 'سنتيمتر': 'cm', 'سم': 'cm', 'متر': 'm', 'م': 'm', 'ملم': 'mm', 'ملليمتر': 'mm',
      'كيلوجرام': 'kg', 'كجم': 'kg', 'جرام': 'g', 'جم': 'g', 'طن': 'ton',
      'ساعات': 'hour', 'ساعه': 'hour', 'دقائق': 'minute', 'دقيقه': 'minute', 'ثواني': 'second', 'ثانيه': 'second', 'يوم': 'day',
      'kilometer': 'km', 'kilometre': 'km', 'centimeter': 'cm', 'centimetre': 'cm', 'meter': 'm', 'metre': 'm',
      'millimeter': 'mm', 'millimetre': 'mm', 'kilogram': 'kg', 'gram': 'g', 'tonne': 'ton',
      'hour': 'hour', 'hr': 'hour', 'minute': 'minute', 'min': 'minute', 'second': 'second', 'sec': 'second', 'day': 'day'
    };
    return map[x] || x.replace(/s$/, '');
  }

  function solveUnits(text, lang) {
    var s = normMath(text), t = TXT[lang], hits = [], m;
    UNIT_RE.lastIndex = 0;
    while ((m = UNIT_RE.exec(s))) {
      var u = unitOf(m[0]);
      var def = UNITS.filter(function (z) { return z.en === u; })[0];
      if (def) hits.push({ u: u, kind: def.k, f: def.f, i: m.index, len: m[0].length });
    }
    if (hits.length < 2) return null;
    /* الوحدة اللي جنب الرقم هي "من"، والتانية هي "إلى" */
    var nm = /-?\d+(?:\.\d+)?/.exec(s);
    if (!nm) return null;
    var pos = nm.index + nm[0].length / 2, best = null, bd = 1e9;
    for (var h = 0; h < hits.length; h++) {
      var d0 = Math.min(Math.abs(hits[h].i - pos), Math.abs(hits[h].i + hits[h].len - pos));
      if (d0 < bd) { bd = d0; best = hits[h]; }
    }
    if (!best) return null;
    var A = best, B = null;
    for (var i = 0; i < hits.length; i++) { if (hits[i].kind === A.kind && hits[i].u !== A.u) { B = hits[i]; break; } }
    if (!B) return null;
    var v = parseFloat(nm[0]);
    var factor = A.f / B.f, out = v * factor;
    var steps = [];
    steps.push({ label: t.rule, math: '1 ' + uLabel(A.u, lang) + ' = ' + nf(factor, 6) + ' ' + uLabel(B.u, lang) });
    steps.push({ label: t.mult, math: nf(v) + ' × ' + nf(factor, 6) + ' = ' + nf(out, 6) });
    return { kind: 'units', lang: lang, steps: steps, answer: nf(out, 6) + ' ' + uLabel(B.u, lang) };
  }

  /* ================= الكسور ================= */
  function solveFraction(text, lang) {
    var s = arToLatin(String(text || '')).replace(/[×✕]/g, '×').replace(/÷/g, '÷');
    /* كلمات العمليات (إنجليزي/عربي) تتحول لرموز قبل الحساب */
    s = s.replace(/subtract\s+(\d+\s*\/\s*\d+)\s+from\s+(\d+\s*\/\s*\d+)/i, '$2 - $1');
    s = s.replace(/multiply\s+(\d+\s*\/\s*\d+)\s+by\s+(\d+\s*\/\s*\d+)/i, '$1 × $2');
    s = s.replace(/divide\s+(\d+\s*\/\s*\d+)\s+by\s+(\d+\s*\/\s*\d+)/i, '$1 ÷ $2');
    s = s.replace(/\badd\b|\bplus\b|\band\b/gi, '+').replace(/\bminus\b/gi, '-')
      .replace(/\bmultiply\b|\btimes\b/gi, '×').replace(/\bdivide\b/gi, '÷');
    s = s.replace(/اجمع|زائد|اضف/gi, '+').replace(/اطرح|ناقص/gi, '-').replace(/اضرب/gi, '×').replace(/اقسم/gi, '÷');
    if (/\d\s*\/\s*\d/.test(s)) s = s.replace(/\s+و\s+/g, ' + ');
    s = s.replace(/^[\s+\-×÷]+/, '');
    var hasFrac = /\d\s*\/\s*\d/.test(s);
    var simplifyOnly = /بسّط|بسط|اختصر|simplify|reduce/i.test(s);
    if (!hasFrac) return null;
    if (!simplifyOnly && !/[+\-×÷]/i.test(s)) return null;
    var toks = [], re = /(\d+\s*\/\s*\d+)|(\d+(?:\.\d+)?)|([+\-×÷])/g, m;
    while ((m = re.exec(s))) {
      if (m[1]) { var p = m[1].split('/'); toks.push({ op: 'v', v: R(parseFloat(p[0]), parseFloat(p[1])) }); }
      else if (m[2]) toks.push({ op: 'v', v: R(parseFloat(m[2])) });
      else toks.push({ op: m[3] });
    }
    var vals = toks.filter(function (x) { return x.op === 'v'; });
    if (!vals.length) return null;
    if (vals.length === 1 && toks.length === 1) {
      var f0 = vals[0].v, g = gcd(f0.n, f0.d);
      var steps0 = [{ label: TXT[lang].simplify + ' ' + g, math: f0.n + '/' + f0.d + ' = ' + (f0.n / g) + '/' + (f0.d / g) }];
      return { kind: 'fraction', lang: lang, steps: steps0, answer: (f0.n / g) + '/' + (f0.d / g) };
    }
    if (toks.length < 3) return null;
    var acc = vals[0].v, steps = [], shown = frText(vals[0].v);
    var idx = 0;
    for (var i = 1; i < toks.length; i++) {
      if (toks[i].op === 'v') return null;
      var nxt = toks[i + 1];
      if (!nxt || nxt.op !== 'v') return null;
      var o = toks[i].op, rhs = nxt.v;
      var prev = acc;
      if (o === '+') acc = radd(acc, rhs);
      else if (o === '-') acc = rsub(acc, rhs);
      else if (o === '×') acc = rmul(acc, rhs);
      else acc = rdiv(acc, rhs);
      var name = o === '+' ? '+' : o === '-' ? '-' : o === '×' ? '×' : '÷';
      steps.push({ label: (lang === 'ar' ? 'الحساب' : 'Compute'), math: frText(prev) + ' ' + name + ' ' + frText(rhs) + ' = ' + frText(acc) });
      i++;
    }
    var g2 = gcd(acc.n, acc.d);
    if (g2 > 1) steps.push({ label: TXT[lang].simplify + ' ' + g2, math: frText(acc) + ' = ' + (acc.n / g2) + '/' + (acc.d / g2) });
    var fin = (acc.n / g2) + '/' + (acc.d / g2);
    if (acc.d / g2 === 1) fin = String(acc.n / g2);
    return { kind: 'fraction', lang: lang, steps: steps, answer: fin };
  }

  /* ================= المساحات والمحيطات والحجوم ================= */
  function lenUnit(s) {
    if (/سم|سنتيمتر|cm/i.test(s)) return 'سم';
    if (/ملم|ملليمتر|mm/i.test(s)) return 'ملم';
    if (/كم|كيلومتر|km/i.test(s)) return 'كم';
    if (/(^|\s)م(\s|$)|متر|\bm\b/i.test(s)) return 'م';
    return '';
  }
  function r2(x) { return Math.round(x * 100) / 100; }

  function solveGeometry(text, lang) {
    var s = normMath(text).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'), t = TXT[lang];
    var area = /مساحه|مساحة|area/i.test(s);
    var per = /محيط|perimeter|circumference/i.test(s);
    var vol = /حجم|volume/i.test(s);
    if (!area && !per && !vol) return null;
    var ns = numsIn(s).map(function (x) { return x.v; });
    if (!ns.length) return null;
    var u = lenUnit(s), st = [], ans = '', pi = Math.PI;
    if (lang === 'en') u = ({ 'سم': 'cm', 'م': 'm', 'كم': 'km', 'ملم': 'mm' })[u] || u;

    if (/دائره|دائرة|circle/i.test(s)) {
      var r = ns[0];
      if (/قطر|diameter/i.test(s) && !/نصف|radius/i.test(s)) { st.push({ label: (lang === 'ar' ? 'نصف القطر' : 'Radius'), math: nf(r) + ' ÷ 2 = ' + nf(r / 2) }); r = r / 2; }
      if (per) {
        st.push({ label: t.rule, math: 'C = 2 × π × r' });
        st.push({ label: t.sub, math: '2 × 3.14 × ' + nf(r) });
        ans = nf(r2(2 * pi * r));
      } else {
        st.push({ label: t.rule, math: 'A = π × r²' });
        st.push({ label: t.sub, math: '3.14 × ' + nf(r) + '² = 3.14 × ' + nf(r * r) });
        ans = nf(r2(pi * r * r));
      }
      return { kind: 'geo', lang: lang, steps: st, answer: ans + (u ? ' ' + u + (per ? '' : '²') : '') };
    }

    if (/مكعب|cube/i.test(s) && vol) {
      var a1 = ns[0];
      st.push({ label: t.rule, math: 'V = a³' });
      st.push({ label: t.sub, math: nf(a1) + '³ = ' + nf(a1) + ' × ' + nf(a1) + ' × ' + nf(a1) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(a1 * a1 * a1)) + (u ? ' ' + u + '³' : '') };
    }
    if (/متوازي مستطيلات|متوازى مستطيلات|متوازي|متوازى|cuboid|box/i.test(s) && vol) {
      if (ns.length < 3) return null;
      st.push({ label: t.rule, math: 'V = L × W × H' });
      st.push({ label: t.sub, math: nf(ns[0]) + ' × ' + nf(ns[1]) + ' × ' + nf(ns[2]) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] * ns[1] * ns[2])) + (u ? ' ' + u + '³' : '') };
    }
    if (/مربع|square/i.test(s)) {
      var a2 = ns[0];
      if (per) {
        st.push({ label: t.rule, math: 'P = 4 × a' });
        st.push({ label: t.sub, math: '4 × ' + nf(a2) });
        return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(4 * a2)) + (u ? ' ' + u : '') };
      }
      st.push({ label: t.rule, math: 'A = a²' });
      st.push({ label: t.sub, math: nf(a2) + '² = ' + nf(a2) + ' × ' + nf(a2) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(a2 * a2)) + (u ? ' ' + u + '²' : '') };
    }
    if (/مثلث|triangle/i.test(s)) {
      if (per) {
        if (ns.length < 3) return null;
        st.push({ label: t.rule, math: 'P = a + b + c' });
        st.push({ label: t.sub, math: ns.slice(0, 3).map(nf).join(' + ') });
        return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] + ns[1] + ns[2])) + (u ? ' ' + u : '') };
      }
      if (ns.length < 2) return null;
      st.push({ label: t.rule, math: 'A = (b × h) ÷ 2' });
      st.push({ label: t.sub, math: '(' + nf(ns[0]) + ' × ' + nf(ns[1]) + ') ÷ 2' });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] * ns[1] / 2)) + (u ? ' ' + u + '²' : '') };
    }
    if (/متوازي اضلاع|متوازى اضلاع|parallelogram/i.test(s)) {
      if (ns.length < 2) return null;
      st.push({ label: t.rule, math: 'A = b × h' });
      st.push({ label: t.sub, math: nf(ns[0]) + ' × ' + nf(ns[1]) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] * ns[1])) + (u ? ' ' + u + '²' : '') };
    }
    if (/معين|rhombus/i.test(s)) {
      if (ns.length < 2) return null;
      st.push({ label: t.rule, math: 'A = (d1 × d2) ÷ 2' });
      st.push({ label: t.sub, math: '(' + nf(ns[0]) + ' × ' + nf(ns[1]) + ') ÷ 2' });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] * ns[1] / 2)) + (u ? ' ' + u + '²' : '') };
    }
    if (/شبه منحرف|trapezoid|trapezium/i.test(s)) {
      if (ns.length < 3) return null;
      st.push({ label: t.rule, math: 'A = ((a + b) ÷ 2) × h' });
      st.push({ label: t.sub, math: '((' + nf(ns[0]) + ' + ' + nf(ns[1]) + ') ÷ 2) × ' + nf(ns[2]) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2((ns[0] + ns[1]) / 2 * ns[2])) + (u ? ' ' + u + '²' : '') };
    }
    if (/اسطوانه|اسطوانة|cylinder/i.test(s) && vol) {
      if (ns.length < 2) return null;
      st.push({ label: t.rule, math: 'V = π × r² × h' });
      st.push({ label: t.sub, math: '3.14 × ' + nf(ns[0]) + '² × ' + nf(ns[1]) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(pi * ns[0] * ns[0] * ns[1])) + (u ? ' ' + u + '³' : '') };
    }
    if (/مستطيل|rectangle/i.test(s)) {
      if (ns.length < 2) return null;
      if (per) {
        st.push({ label: t.rule, math: 'P = 2 × (L + W)' });
        st.push({ label: t.sub, math: '2 × (' + nf(ns[0]) + ' + ' + nf(ns[1]) + ') = 2 × ' + nf(ns[0] + ns[1]) });
        return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(2 * (ns[0] + ns[1]))) + (u ? ' ' + u : '') };
      }
      st.push({ label: t.rule, math: 'A = L × W' });
      st.push({ label: t.sub, math: nf(ns[0]) + ' × ' + nf(ns[1]) });
      return { kind: 'geo', lang: lang, steps: st, answer: nf(r2(ns[0] * ns[1])) + (u ? ' ' + u + '²' : '') };
    }
    return null;
  }

  /* ================= معادلة الدرجة الأولى (عربي/إنجليزي) ================= */
  function solveEqM(text, lang) {
    var t = TXT[lang], raw = normMath(text);
    var src = cleanMath(raw);
    if (/²|\^/.test(raw)) return { ok: false, reason: (lang === 'ar' ? 'المعادلة دي فيها أُس 2 (درجة تانية)، والمساعد بيحل معادلات الدرجة الأولى بس.' : 'That equation has a squared term; this assistant solves first-degree equations only.') };
    var parts = src.split('=').map(function (p) { return p.replace(/[\s+\-*\/]+$/, '').replace(/^[\s]+/, ''); });
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: (lang === 'ar' ? 'اكتب معادلة واحدة فيها = واحدة، مثال: 2x+5=15' : 'Write one equation with a single =, e.g. 2x+5=15') };
    if (!/[سxX]/.test(src)) return { ok: false, reason: (lang === 'ar' ? 'المعادلة محتاجة مجهول (س).' : 'The equation needs a variable (x).') };
    var L, Rr;
    try { L = parseSide(tokenize(parts[0])); Rr = parseSide(tokenize(parts[1])); }
    catch (e) {
      if (e.message === 'twovar') return { ok: false, reason: (lang === 'ar' ? 'المساعد بيحل بمتغير واحد (س) بس.' : 'Only one variable (x) is supported.') };
      if (e.message === 'div0') return { ok: false, reason: (lang === 'ar' ? 'فيه قسمة على صفر.' : 'Division by zero.') };
      if (e.message === 'quad') return { ok: false, reason: (lang === 'ar' ? 'المعادلة بتطلع من الدرجة التانية بعد الفك.' : 'It becomes a second-degree equation.') };
      return { ok: false, reason: (lang === 'ar' ? 'مقدرتش أقرا المعادلة. اكتبها زي: 2x+5=15 أو 3(x-2)=x+4' : 'Could not read the equation. Try: 2x+5=15 or 3(x-2)=x+4') };
    }
    var diff = lfSub(L, Rr), a = diff.a, b = diff.b, steps = [];
    steps.push({ label: t.eq, math: sideText(L) + ' = ' + sideText(Rr) });
    if (a.n === 0) {
      if (b.n === 0) return { ok: true, lang: lang, steps: steps, answer: (lang === 'ar' ? 'أي قيمة لـ س تحقق المعادلة (حلول لا نهائية).' : 'Every value of x works (infinitely many solutions).') };
      return { ok: true, lang: lang, steps: steps, answer: (lang === 'ar' ? 'مفيش حل: المعادلة بتوصل لرقم غلط.' : 'No solution: the equation reduces to a false statement.') };
    }
    var rhs = rneg(b);
    if (Rr.a.n !== 0 || L.b.n !== 0 || Rr.b.n !== 0) steps.push({ label: t.move, math: sideText(LF(a, R0)) + ' = ' + numText(rhs) });
    else steps.push({ label: t.tidy, math: sideText(LF(a, R0)) + ' = ' + numText(rhs) });
    var x = rdiv(rhs, a);
    steps.push({ label: t.div + ' ' + (a.d === 1 ? a.n : a.n + '/' + a.d), math: 'x = ' + numText(x) });
    var lv = rnum(radd(rmul(L.a, x), L.b)), rv = rnum(radd(rmul(Rr.a, x), Rr.b));
    steps.push({ label: t.check, arabic: true, math: t.lft + ' = ' + fmtNum(lv) + ' , ' + t.rgt + ' = ' + fmtNum(rv) + (Math.abs(lv - rv) < 1e-9 ? ' ✓' : '') });
    return { ok: true, lang: lang, x: x, steps: steps, answer: 'x = ' + numText(x) };
  }

  /* ================= فهم سؤال إنجليزي للبحث في المكتبة ================= */
  var EN_MAP = [
    [/\b(solve|equation|equations|algebra)\b/gi, 'حل معادلة'],
    [/\b(notes?|memos?|memorandums?|summar(y|ies)|pdfs?)\b/gi, 'مذكرة'],
    [/\b(exams?|models?|mocks?|papers?)\b/gi, 'نماذج امتحانات'],
    [/\b(assessments?|evaluations?)\b/gi, 'تقييمات وزارية'],
    [/\b(solutions?|answers?|key)\b/gi, 'حل الكتب'],
    [/\b(textbooks?|books?)\b/gi, 'كتب الوزارة'],
    [/\b(videos?|lessons?|explained)\b/gi, 'فيديو'],
    [/\b(review|revision|night before)\b/gi, 'مراجعة'],
    [/\b(prep|preparatory|middle)\b/gi, 'إعدادي'],
    [/\b(primary|elementary)\b/gi, 'ابتدائي'],
    [/\b(secondary|sec)\b/gi, 'ثانوي'],
    [/\b(maths?|mathematics|algebra|geometry|statistics|trigonometry)\b/gi, 'رياضيات'],
    [/\b(final|midterm|quiz|test|worksheet|sheet|lesson|unit|chapter|class|grade)\b/gi, ' '],
    [/\b(download|free)\b/gi, ' '],
    [/\bterm\s*1\b|\bfirst term\b/gi, 'ترم أول'],
    [/\bterm\s*2\b|\bsecond term\b/gi, 'ترم تاني']
  ];
  function enSearchText(q) {
    if (HAS_AR.test(q)) return q;
    var s = ' ' + q + ' ';
    var ord = { '1': 'أولى', '2': 'تانية', '3': 'تالتة', 'first': 'أولى', 'second': 'تانية', 'third': 'تالتة' };
    var m = /\b(prep|grade|year|secondary|sec)\s*([123]|first|second|third)\b/i.exec(s) ||
      /\b(first|second|third)\s+(prep|grade|year|secondary|sec)\b/i.exec(s);
    if (m) {
      var numTok = m[2], stageTok = m[1];
      if (/^(first|second|third)$/i.test(m[1])) { numTok = m[1]; stageTok = m[2]; }
      var g = ord[numTok] || ord[String(numTok).toLowerCase()];
      var stage = /secondary|sec/i.test(stageTok) ? 'ثانوي' : 'إعدادي';
      s = s.replace(m[0], g + ' ' + stage);
    }
    EN_MAP.forEach(function (p) { s = s.replace(p[0], ' ' + p[1] + ' '); });
    return s;
  }


  /* ================= معادلة الدرجة التانية ================= */
  function cleanQuad(t) {
    return arToLatin(String(t == null ? '' : t)).replace(/[^0-9.+\-*/()=سxX²^\s]/g, ' ').replace(/\s+/g, '');
  }
  function quadCoef(side) {
    var t = String(side || '').replace(/\s+/g, '');
    if (!t) return null;
    var terms = t.match(/[+-]?[^+-]+/g);
    if (!terms) return null;
    var A = 0, B = 0, C = 0;
    for (var i = 0; i < terms.length; i++) {
      var x = terms[i], sign = 1;
      if (x.charAt(0) === '+') x = x.slice(1);
      else if (x.charAt(0) === '-') { sign = -1; x = x.slice(1); }
      if (!x) return null;
      var sq = /²|\^2/.test(x), hasX = /[xXس]/.test(x);
      var numStr = x.replace(/²|\^2/g, '').replace(/[xXس*]/g, '');
      if (/[^0-9.]/.test(numStr)) return null;
      var v = numStr === '' ? 1 : parseFloat(numStr);
      if (!isFinite(v)) return null;
      if (sq) { if (!hasX) return null; A += sign * v; }
      else if (hasX) B += sign * v;
      else C += sign * v;
    }
    return { a: A, b: B, c: C };
  }
  function solveQuad(text, lang) {
    var src = cleanQuad(text), t = TXT[lang];
    var parts = src.split('=');
    if (parts.length !== 2) return null;
    var L = quadCoef(parts[0]), Rr = quadCoef(parts[1]);
    if (!L || !Rr) return null;
    var a = L.a - Rr.a, b = L.b - Rr.b, c = L.c - Rr.c;
    if (!a) return null;
    var steps = [], disc = b * b - 4 * a * c;
    var std = (a === 1 ? '' : a === -1 ? '-' : a) + 'x\u00B2' +
      (b ? (b > 0 ? ' + ' : ' - ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : '') +
      (c ? (c > 0 ? ' + ' : ' - ') + Math.abs(c) : '');
    steps.push({ label: (lang === 'ar' ? 'نرتّبها على الصورة أس² + بس + ج = 0' : 'Standard form ax² + bx + c = 0'),
      math: std + ' = 0' });
    steps.push({ label: (lang === 'ar' ? 'أ = ' + a + ' ، ب = ' + b + ' ، ج = ' + c : 'a = ' + a + ', b = ' + b + ', c = ' + c), math: '' });
    steps.push({ label: (lang === 'ar' ? 'المميز = ب² − 4أج' : 'Discriminant = b² − 4ac'),
      math: b + '² − 4 × ' + a + ' × ' + c + ' = ' + nf(disc) });
    function fracStr(n, d) {
      if (d < 0) { n = -n; d = -d; }
      var g = gcd(n, d); n /= g; d /= g;
      return d === 1 ? String(n) : n + '/' + d;
    }
    function surdParts(n) {
      var k = 1, m = n, i;
      for (i = 2; i * i <= m; i++) { while (m % (i * i) === 0) { m /= i * i; k *= i; } }
      return { k: k, m: m };
    }
    if (disc === 0) {
      var r0 = fracStr(-b, 2 * a);
      steps.push({ label: (lang === 'ar' ? 'المميز = 0، يبقى حل واحد مكرر' : 'Discriminant = 0, one repeated root'), math: 'x = ' + r0 });
      return { kind: 'quad', lang: lang, steps: steps, answer: 'x = ' + r0 };
    }
    var sp = surdParts(Math.abs(disc));
    var two = 2 * a;
    if (disc < 0) {
      steps.push({ label: (lang === 'ar' ? 'المميز سالب، يبقى الجذور مركبة (فيها i)' : 'Negative discriminant, so the roots are complex'), math: '\u221A(-' + nf(Math.abs(disc)) + ') = ' + (sp.k === 1 ? '' : sp.k) + (sp.m === 1 ? '' : '\u221A' + sp.m) + 'i' });
      var re = fracStr(-b, two);
      var gk = gcd(sp.k, Math.abs(two)) || 1;
      var ik = sp.k / gk, idn = two / gk;
      var imTxt = (sp.m === 1 ? String(ik) : (ik === 1 ? '' : ik) + '\u221A' + sp.m);
      if (idn !== 1) imTxt = imTxt + '/' + idn;
      var a1 = (b === 0 ? '' : re + ' + ') + imTxt + 'i';
      var a2 = (b === 0 ? '-' : re + ' - ') + imTxt + 'i';
      steps.push({ label: (lang === 'ar' ? 'الحلين' : 'The two roots'), math: 'x = ' + a1 + (lang === 'ar' ? '  ،  ' : ' , ') + 'x = ' + a2 });
      return { kind: 'quad', lang: lang, steps: steps, answer: 'x = ' + a1 + (lang === 'ar' ? ' أو ' : ' or ') + 'x = ' + a2 };
    }
    var r1, r2;
    if (sp.m === 1) {
      r1 = fracStr(-b + sp.k, two);
      r2 = fracStr(-b - sp.k, two);
    } else {
      var g2 = gcd(gcd(Math.abs(b), sp.k), Math.abs(two)) || 1;
      var nb = -b / g2, nk = sp.k / g2, nd = two / g2;
      var base = (nk === 1 ? '' : nk) + '\u221A' + sp.m;
      if (nd === 1) {
        r1 = (b === 0 ? '' : nb + ' + ') + base;
        r2 = (b === 0 ? '-' : nb + ' - ') + base;
      } else {
        r1 = '(' + (b === 0 ? '' : nb + ' + ') + base + ')/' + nd;
        r2 = '(' + (b === 0 ? '-' : nb + ' - ') + base + ')/' + nd;
      }
    }
    steps.push({ label: (lang === 'ar' ? 'نختصر الجذر' : 'Simplify the roots'), math: 'x = ' + r1 + (lang === 'ar' ? '  ،  ' : ' , ') + 'x = ' + r2 });
    return { kind: 'quad', lang: lang, steps: steps, answer: 'x = ' + r1 + (lang === 'ar' ? ' أو ' : ' or ') + 'x = ' + r2 };
  }


  /* ================= دردشة قصيرة (محلية بالكامل) ================= */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function isChatty(q) {
    var s = arNorm(q);
    if (!s) return false;
    if (/[0-9]|=|%|:/.test(String(q))) return false;
    if (/(مذكر|ملزم|نماذج|امتحان|تقييم|حل كتاب|كتاب|فيديو|يوتيوب|شرح|مساح|محيط|حجم|نسب|كسر|متوسط|حوّل|حول|معادل|جبر|هندس|احصاء|احصا)/.test(s)) return false;
    if (/\b(notes?|exams?|models?|assessments?|solutions?|book|video|area|perimeter|volume|ratio|fraction|average|convert|equation|algebra|geometry|statistics)\b/i.test(String(q))) return false;
    return true;
  }
  function chitChat(q) {
    if (!isChatty(q)) return null;
    var s = arNorm(q), raw = String(q).toLowerCase();
    var ar = HAS_AR.test(String(q));
    if (/^(السلام عليكم|سلام عليكم|السلام عليكم ورحمه الله|سلام)/.test(s) || /^(hello|hi|hey|salam)\b/.test(raw))
      return ar ? pick(['وعليكم السلام ورحمة الله وبركاته 🌿', 'وعليكم السلام، نورت!']) : 'Hello! How can I help?';
    if (/(صباح الخير|صباح النور)/.test(s)) return 'صباح النور والسرور ☀️';
    if (/(مساء الخير|مساء النور)/.test(s)) return 'مساء النور 🌙';
    if (/(ازيك|إزيك|ازاي حالك|عامل ايه|اخبارك|ايه الاخبار|ازيك يا)/.test(s) || /(how are you|how r u)/.test(raw))
      return pick(['أنا بخير الحمد لله، إنت عامل إيه؟ اسألني عن أي درس أو معادلة وأنا أساعدك.', 'تمام الحمد لله 🙂 إنت أخبارك؟ لو عندك مسألة اكتبها.']);
    if (/(شكرا|متشكر|تسلم|ميرسي|جزاك الله)/.test(s) || /(thanks|thank you|thx)/.test(raw))
      return ar ? pick(['العفو، تحت أمرك في أي وقت 🌟', 'ولا يهمك، أي خدمة.']) : pick(['You are welcome!', 'Anytime.']);
    if (/(مين انت|انت مين|اسمك ايه|انت مين يا)/.test(s) || /(who are you|what are you)/.test(raw))
      return 'أنا مساعد مذكرة التفوق — مساعد رياضيات شغال جوّه التطبيق على جهازك، من غير إنترنت ولا بيانات بتطلع برة. بحل المسائل بالخطوات وببحث في مكتبة المذكرات والنماذج والحلول.';
    if (/(بتعمل ايه|بتعرف تعمل ايه|تقدر تعمل ايه|ساعدني في ايه|بتساعد في ايه)/.test(s) || /(what can you do|what do you do)/.test(raw))
      return 'بساعدك في: حل معادلات (درجة أولى وتانية)، نسبة مئوية، نسبة وتناسب، كسور، مساحات ومحيطات وأحجام، تحويل وحدات، متوسط حسابي، والبحث في المكتبة (مذكرات، نماذج، تقييمات، حلول، فيديوهات).';
    if (/(باي|سلام عليك|مع السلامه|اشوفك بعدين)/.test(s) || /^(bye|goodbye|see you)/.test(raw))
      return 'مع السلامة 👋 أي وقت تحتاجني أنا هنا.';
    if (/(تمام|ماشي|اوك|أوكي|اوكي|حاضر|خلاص)/.test(s) || /^(ok|okay|fine|got it)/.test(raw))
      return ar ? 'تمام 👍 لو عندك مسألة اكتبها وأنا أحلها بالخطوات.' : 'Great! Send me a problem and I will solve it step by step.';
    if (/(عايز اسال|عندي سوال|ممكن اسال|عندي مساله|عايز اسال سوال)/.test(s) || /(can i ask|i have a question)/.test(raw))
      return 'اتفضل، اكتب السؤال أو المسألة وأنا أحلها لك خطوة بخطوة.';
    if (/(ايه|إيه|مين|كام|كم|ليه|ازاي|هل|what|why|who|where|when|how|(^|\s)ما(\s|$))/.test(s)) return null;
    if (s.split(' ').filter(function (w) { return w.length > 2; }).length <= 2)
      return ar ? pick(['أهلاً بيك 🌿 اسألني عن درس أو اكتب مسألة وأنا أحلها لك.', 'أنا معاك — اكتب مسألتك أو اسم المذكرة اللي بتدور عليها.'])
        : 'Hi! Ask me a maths question or search for notes.';
    return null;
  }

  /* ================= توجيه السؤال ================= */
  function solveAny(text) {
    var lang = langOf(text), s = normMath(text);
    if (/[=＝]/.test(s) && /[سxX]/.test(s) && /\d/.test(s)) {
      if (/²|\^2/.test(s)) { var qd = solveQuad(text, lang); if (qd) return qd; }
      return solveEqM(text, lang);
    }
    var r;
    if ((r = solvePercent(text, lang))) return r;
    if ((r = solveRatio(text, lang))) return r;
    if ((r = solveMean(text, lang))) return r;
    if ((r = solveGeometry(text, lang))) return r;
    if ((r = solveUnits(text, lang))) return r;
    if ((r = solveFraction(text, lang))) return r;
    return null;
  }

  /* ================= عرض حل المسألة ================= */
  /* قاعدة سيد: من رابعة ابتدائي لتالتة إعدادي أرقام ورموز إنجليزي، والباقي عربي.
     ولو الطالب كتب بأرقام إنجليزي نتبع صيغته. */
  function toArDigits(s) {
    return String(s == null ? '' : s).replace(/\d/g, function (d) { return AR_D[+d]; })
      .replace(/\./g, '\u066B').replace(/%/g, '\u066A');
  }
  function latinMode(q, lang) {
    if (lang === 'en') return true;
    if (/[0-9]/.test(String(q || ''))) return true;
    var g = parseQuery(q).grade, list = gradeList(), i = list.indexOf(g);
    return i >= 3 && i <= 8;
  }
  function renderMath(res, q) {
    var lang = res.lang || 'ar';
    var t = TXT[lang];
    var latin = latinMode(q, lang);
    function fmtTxt(x) { return latin ? String(x == null ? '' : x) : toArDigits(x); }
    var box = document.createElement('div');
    box.className = 'amsg bot asst-solve';
    var html = '';
    (res.steps || []).forEach(function (st, i) {
      var mm = latin ? String(st.math).replace(/س/g, 'x') : String(st.math).replace(/[xX]/g, 'س');
      mm = fmtTxt(mm);
      var line = st.arabic
        ? '<div class="asst-eq asst-eq-rtl" dir="rtl">' + escHtml(mm) + '</div>'
        : '<div class="asst-eq" dir="ltr">' + escHtml(ltrSafe(mm)) + '</div>';
      html += '<div class="asst-step"><span class="asst-sl">' + (latin ? String(i + 1) : arNum(i + 1)) + '</span><div><small>' +
        escHtml(latin ? st.label : toArDigits(st.label)) + '</small>' + line + '</div></div>';
    });
    html += '<div class="asst-answer' + (lang === 'ar' ? ' asst-answer-rtl' : '') + '"><small>' + escHtml(t.answer) +
      '</small><div dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' + escHtml(ltrSafe(fmtTxt(latin ? String(res.answer).replace(/س/g, 'x') : String(res.answer).replace(/[xX]/g, 'س')))) + '</div></div>';
    html += '<p class="asst-tip">' + escHtml(lang === 'ar'
      ? 'الحل بالخطوات جوّه التطبيق، من غير إنترنت. اكتب السؤال بالعربي أو الإنجليزي.'
      : 'Solved on your device, no internet needed. Ask in English or Arabic.') + '</p>';
    box.innerHTML = html;
    log().appendChild(box);
    scrollLog();
  }

  /* ================= رسالة خارج النطاق ================= */
  function capabilityText(lang) {
    if (lang === 'en') {
      return 'I am the Mozkrat assistant. I help with maths and searching the library, and I cannot answer other topics.\n\nWhat I can do right now:\n' +
        '• Solve first-degree equations (2x+5=15, 3(x-2)=x+4)\n' +
        '• Percentages: 15% of 200, discount and increase\n' +
        '• Ratio and proportion: divide 600 in the ratio 2:3\n' +
        '• Fractions: 1/2 + 1/3, simplify 18/24\n' +
        '• Area and perimeter: square, rectangle, triangle, circle\n' +
        '• Volume: cube and cuboid\n' +
        '• Unit conversion: 5 km to m, 3 kg to g, 90 minutes to hours\n' +
        '• Average of a set of numbers\n' +
        '• Search the library of 404 notes, exams, assessments and solutions';
    }
    return 'أنا مساعد مذكرة التفوق — بساعد في الرياضيات والبحث في المكتبة، ومش بعرف أجاوب في مواضيع تانية.\n\nاللي بعرفه دلوقتي:\n' +
      '• حل معادلات الدرجة الأولى (2س+5=15، 3(س-2)=س+4)\n' +
      '• النسبة المئوية: 15% من 200، والخصم والزيادة\n' +
      '• النسبة والتناسب: قسمة 600 بنسبة 2:3\n' +
      '• الكسور: 1/2 + 1/3، وتبسيط 18/24\n' +
      '• المساحة والمحيط: مربع، مستطيل، مثلث، دائرة\n' +
      '• الحجم: مكعب ومتوازي مستطيلات\n' +
      '• تحويل الوحدات: 5 كم إلى م، 3 كجم إلى جم، 90 دقيقة إلى ساعات\n' +
      '• المتوسط الحسابي لمجموعة أعداد\n' +
      '• البحث في مكتبة 404 مادة (مذكرات، نماذج، تقييمات، حلول)\n\nاسألني عن درس معيّن أو اكتب معادلة زي 2x+5=15 وأنا أحلها لك.';
  }

  function scopeMsg(lang, mathFailed) {
    var cap = document.createElement('div');
    cap.className = 'amsg bot asst-scope';
    cap.textContent = capabilityText(lang);
    log().appendChild(cap);
    var examples = lang === 'en'
      ? ['15% of 200', 'Area of a rectangle 5 by 3', '1/2 + 1/3']
      : ['15% من 200', 'مساحة مستطيل 5 و 3', '1/2 + 1/3'];
    var wrap = document.createElement('div');
    wrap.className = 'assist-chips asst-chips-in';
    examples.forEach(function (ex) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = ex;
      b.addEventListener('click', function () { window.assistAsk(ex); });
      wrap.appendChild(b);
    });
    log().appendChild(wrap);
    botMsg(lang === 'en'
      ? 'Ask the whole question with the numbers and I will solve it step by step.'
      : 'اكتب السؤال كامل بالأرقام وأنا أحله لك خطوة بخطوة.');
  }

  /* ================= نقطة الدخول ================= */
  function ask(text) {
    var q = (text || '').trim();
    if (!q) return;
    userMsg(q);

    var chat = chitChat(q);
    if (chat) { botMsg(chat); scrollLog(); return; }

    var mr = solveAny(q);
    if (mr) {
      if (mr.ok === false) { botMsg(mr.reason); scopeMsg(langOf(q), true); scrollLog(); return; }
      renderMath(mr, q); return;
    }

    if (looksLikeEquation(q)) {
      if (!isEquation(q)) {
        botMsg('اكتب المعادلة كاملة بعلامة =، مثال: 2x+5=15');
        scrollLog();
        return;
      }
      renderSolve(q);
      return;
    }

    var res = searchItems(enSearchText(q));
    var videoMode = res.q.kind === '__video';

    if (videoMode && typeof DATA !== 'undefined' && DATA && DATA.videos && DATA.videos.length) {
      var vids = DATA.videos.map(function (v) {
        var s = 0;
        var tn = arNorm(v.t);
        if (res.q.grade && tn.indexOf(arNorm(res.q.grade)) >= 0) s += 6;
        for (var i = 0; i < res.q.words.length; i++) if (tn.indexOf(res.q.words[i]) >= 0) s += 2;
        return { it: v, s: s, video: true };
      }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 5);
      if (vids.length) {
        botMsg('فيديوهات شرح قريبة من سؤالك:');
        renderItems(vids);
        scrollLog();
        return;
      }
    }

    if (res.list.length) {
      botMsg(res.list.length === 1 ? 'لقيت ده:' : 'أقرب ' + arNum(res.list.length) + ' نتائج:');
      renderItems(res.list);
      scrollLog();
      return;
    }

    if (res.q.grade) {
      var gp = gradePool(res.q.grade);
      if (gp.length) {
        var kl = kindLabel(res.q.kind);
        botMsg(kl ? ('مفيش ' + kl + ' لـ' + res.q.grade + ' لحد دلوقتي، بس دي حاجات ' + res.q.grade + ' المتاحة:')
                  : ('دي حاجات ' + res.q.grade + ':'));
        renderItems(gp.map(function (it) { return { it: it, video: false }; }));
        scrollLog();
        return;
      }
      botMsg('مفيش مواد لـ' + res.q.grade + ' في المكتبة لحد دلوقتي.');
      scrollLog();
      return;
    }

    var seen = {};
    var near = nearMatches(q, null, seen);
    if (near.length) {
      if (!res.q.grade && !res.q.kind && !res.q.stage && !res.q.term && near[0].c <= 1) { scopeMsg(langOf(q), false); scrollLog(); return; }
      if (!res.q.grade && !res.q.kind && !res.q.stage && !res.q.term) botMsg(capabilityText(langOf(q)));
      botMsg('مفيش حاجة بالاسم ده بالظبط، بس دي أقرب حاجات لسؤالك:');
      renderItems(near.map(function (r) { return { it: r.it, video: false }; }));
      scrollLog();
      return;
    }

    scopeMsg(langOf(q), false);
    gradeChips();
    scrollLog();
  }

  /* ================= التركيب في الواجهة ================= */
  function boot() {
    if (typeof window.assistAsk === 'function') window.assistAsk = ask;

    var form = document.getElementById('assistForm');
    var input = document.getElementById('assistInput');
    if (input) {
      input.setAttribute('placeholder', 'اسأل عن مذكرة أو اكتب معادلة زي 2x+5=15');
      input.setAttribute('inputmode', 'text');
    }
    if (form && !document.getElementById('asstNote')) {
      var note = document.createElement('p');
      note.id = 'asstNote';
      note.className = 'asst-note';
      note.textContent = 'المساعد بيشتغل جوّه التطبيق على جهازك — مفيش بيانات بتطلع برة. متكتبش بياناتك الشخصية.';
      form.parentNode.insertBefore(note, form.nextSibling);
    }

    var cta = document.getElementById('asstCta');
    if (cta) {
      cta.addEventListener('click', function () {
        if (typeof window.openAssist === 'function') window.openAssist();
      });
    }

    function addProChips() {
      setTimeout(function () {
        var chips = document.getElementById('assistChips');
        if (!chips || chips.dataset.pro) return;
        chips.dataset.pro = '1';
        var extra = [
          { t: '✍️ حل معادلة', q: '2س+5=15' },
          { t: '📚 مذكرة تالتة إعدادي ترم أول', q: 'مذكرة تالتة إعدادي ترم أول' }
        ];
        extra.forEach(function (x) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = x.t;
          b.addEventListener('click', function () { window.assistAsk(x.q); });
          chips.insertBefore(b, chips.firstChild);
        });
      }, 80);
    }

    var fab = document.getElementById('assistFab');
    if (fab) fab.addEventListener('click', addProChips);
    if (typeof window.openAssist === 'function') {
      var origOpen = window.openAssist;
      window.openAssist = function () { var out = origOpen.apply(window, arguments); addProChips(); return out; };
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  window.MTAssist = {
    norm: arNorm,
    parse: parseQuery,
    search: searchItems,
    near: nearMatches,
    solve: solveLinear,
    isEquation: isEquation,
    solveAny: solveAny,
    ask: ask
  };
})();
