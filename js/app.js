/* Router, rendering, quizzes, progress, calculators, hero chart. */
{
/* ================= HELPERS ================= */
const $ = s => document.querySelector(s);
const main = $("#main");
const heroHTML = main.innerHTML;
const ALL = TRACKS.flatMap(t => t.lessons.map(l => ({...l, track:t})));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => Math.round(n).toLocaleString("he-IL");
let prog = {};
try { prog = JSON.parse(localStorage.getItem("bursa:progress") || "{}") || {}; } catch(e) { prog = {}; }
const save = () => { try { localStorage.setItem("bursa:progress", JSON.stringify(prog)); } catch(e) {} };
const doneCount = t => t.lessons.filter(l => prog[l.id] != null).length;
const pbar = (t, light) => { const d = doneCount(t), n = t.lessons.length; return `<div class="prow"><div class="bar"><i style="width:${Math.round(d/n*100)}%"></i></div><span>${d} מתוך ${n} הושלמו</span></div>`; };
const toast = m => { const el = $("#toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200); };
const phead = (crumb, title, sub, extra) => `<section class="phead"><div class="wrap"><div class="crumbs"><a href="#home">בית</a> / ${crumb}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}${extra || ""}</div></section>`;
const ytIcon = '<svg width="34" height="24" viewBox="0 0 34 24" aria-hidden="true"><rect width="34" height="24" rx="6" fill="#d9372b"/><path d="M14 7l8 5-8 5z" fill="#fff"/></svg>';

/* ================= VIEWS ================= */
function home(){
  main.innerHTML = heroHTML + `
  <section class="band"><div class="wrap">
    <h2 class="h2">שלוש רמות, מסלול אחד</h2>
    <p class="sub">כל רמה בנויה על הקודמת. כל שיעור נגמר בבוחן קצר, ושיעור נחשב הושלם כשעונים נכון על לפחות 2 מתוך 3 שאלות. ההתקדמות נשמרת בדפדפן שלכם.</p>
    <div class="tracks">${TRACKS.map(t => `<a class="tcard" href="#${t.id}"><span class="lvl">${t.lvl}</span><h3>${t.title}</h3><p>${t.blurb}</p><ul>${t.lessons.slice(0,4).map(l => `<li>${l.title}</li>`).join("")}<li>ועוד ${t.lessons.length-4}</li></ul>${pbar(t)}<span class="go">לשיעורים ←</span></a>`).join("")}</div>
  </div></section>
  <section class="band soft"><div class="wrap">
    <h2 class="h2">המסלול ממתחיל למומחה</h2>
    <p class="sub">סדר מומלץ, עם נקודות עצירה שבהן כדאי לתרגל לפני שממשיכים.</p>
    <div class="road">
      <div><h4>מבינים את השוק</h4><p>מושגי יסוד, מניות, אג״ח וקרנות, ומה מזיז מחירים. שיעורים 1–3.</p></div>
      <div><h4>עסקה ראשונה</h4><p>כרית ביטחון, פתיחת חשבון, וקנייה ומכירה בסכום קטן או בדמו. שיעורים 4–6.</p></div>
      <div><h4>משקיעים בשיטה</h4><p>פקודות, דוחות, תיק מפוזר, מס ועלויות. רמת הבינוניים.</p></div>
      <div><h4>סוחרים עם כללים</h4><p>ניתוח טכני, ניהול סיכונים, אופציות, בדיקה לאחור ויומן. רמת המתקדמים.</p></div>
    </div>
  </div></section>
  <section class="band"><div class="wrap">
    <div class="quick">
      <a class="qcard" href="#glossary"><h3>מילון מושגים</h3><p>80 מונחים בעברית ובאנגלית, עם חיפוש וסינון לפי רמה.</p></a>
      <a class="qcard" href="#brokers"><h3>איפה מתחילים לסחור</h3><p>בנק, ברוקר ישראלי או ברוקר זר: יתרונות, חסרונות וכלי ״מה מתאים לי״.</p></a>
      <a class="qcard" href="#tools"><h3>מחשבונים</h3><p>ריבית דריבית עם דמי ניהול, וגודל פוזיציה לפי אחוז סיכון.</p></a>
    </div>
    <p class="disc" style="margin-top:24px">התוכן כאן הוא לימודי וכללי. הוא לא מתחשב במצב האישי שלכם ואינו ייעוץ השקעות. לפני החלטה משמעותית שקלו פנייה ליועץ השקעות מורשה.</p>
  </div></section>`;
  drawHero();
}

function track(t){
  main.innerHTML = phead(t.title, `${t.lvl}: ${t.title}`, t.blurb, pbar(t)) + `
  <section class="band"><div class="wrap"><ol class="llist">${t.lessons.map((l,i) => {
    const sc = prog[l.id];
    return `<li class="${sc != null ? "done" : ""}"><a href="#lesson-${l.id}"><span class="lnum">${sc != null ? "✓" : i+1}</span><div><h3>${l.title}</h3><p>${l.sum}</p></div><span class="meta">${l.min} דק׳ קריאה${sc != null ? `<br><span class="badge">${sc}/3 בבוחן</span>` : ""}</span></a></li>`;
  }).join("")}</ol></div></section>`;
}

function lesson(l){
  const t = l.track, idx = ALL.findIndex(x => x.id === l.id), prev = ALL[idx-1], next = ALL[idx+1];
  main.innerHTML = `<div class="wrap lay">
    <nav class="side" aria-label="שיעורים ברמה"><h4>${t.lvl}: ${t.title}</h4><ol>${t.lessons.map((x,i) => `<li class="${prog[x.id] != null ? "done" : ""}"><a href="#lesson-${x.id}" class="${x.id === l.id ? "cur" : ""}"><span class="dot">${prog[x.id] != null ? "✓" : i+1}</span>${x.title}</a></li>`).join("")}</ol><div style="padding:10px 8px 4px">${pbar(t)}</div></nav>
    <article>
      <div class="crumbs" style="color:var(--ink2);font-size:14px"><a href="#home">בית</a> / <a href="#${t.id}">${t.title}</a></div>
      <header class="lhead"><h1>${l.title}</h1><div class="m"><span>שיעור ${t.lessons.indexOf(t.lessons.find(x => x.id === l.id))+1} מתוך ${t.lessons.length}</span><span>·</span><span>${l.min} דק׳ קריאה</span>${prog[l.id] != null ? `<span class="badge">הושלם</span>` : ""}</div></header>
      <div class="prose">${l.html}</div>
      <a class="yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent(l.yt)}" target="_blank" rel="noopener">${ytIcon}<div><strong>סרטונים בנושא ביוטיוב</strong><span>חיפוש: ״${esc(l.yt)}״ (נפתח בלשונית חדשה)</span></div></a>
      <form class="quiz" id="quiz"><h2>בוחן קצר</h2><p>3 שאלות. ענו נכון על 2 לפחות כדי לסמן את השיעור כהושלם.</p><div id="qres"></div>
      ${l.quiz.map((q,qi) => `<fieldset class="q"><legend>${qi+1}. ${q.q}</legend>${q.o.map((o,oi) => `<label class="opt"><input type="radio" name="q${qi}" id="q-${l.id}-${qi}-${oi}" value="${oi}"><span>${o}</span></label>`).join("")}<p class="why" hidden>${q.e}</p></fieldset>`).join("")}
      <div class="btns"><button class="btn main" type="submit">בדיקת תשובות</button><button class="btn out" type="button" id="qreset">ניסיון חוזר</button></div></form>
      <div class="pager">${prev ? `<a class="btn out" href="#lesson-${prev.id}">→ ${prev.title}</a>` : "<span></span>"}${next ? `<a class="btn main" href="#lesson-${next.id}">${next.title} ←</a>` : `<a class="btn main" href="#tools">למחשבונים ←</a>`}</div>
    </article></div>`;
  const f = $("#quiz");
  f.addEventListener("submit", e => {
    e.preventDefault();
    let score = 0, answered = 0;
    l.quiz.forEach((q,qi) => {
      const fs = f.querySelectorAll("fieldset")[qi], sel = f.querySelector(`input[name=q${qi}]:checked`);
      fs.querySelectorAll(".opt").forEach((o,oi) => { o.classList.remove("ok","bad"); if (sel && oi === q.a) o.classList.add("ok"); });
      if (sel) { answered++; const v = +sel.value; if (v === q.a) score++; else sel.closest(".opt").classList.add("bad"); fs.querySelector(".why").hidden = false; }
    });
    const r = $("#qres");
    if (answered < l.quiz.length) { r.innerHTML = `<div class="res fail">ענו על כל ${l.quiz.length} השאלות כדי לבדוק.</div>`; return; }
    const pass = score >= 2;
    r.innerHTML = `<div class="res ${pass ? "pass" : "fail"}">${score} מתוך ${l.quiz.length} נכונות. ${pass ? "השיעור סומן כהושלם." : "קראו שוב את ההסברים ונסו שוב."}</div>`;
    if (pass) { prog[l.id] = Math.max(score, prog[l.id] || 0); save(); toast("השיעור סומן כהושלם"); const a = document.querySelector(`.side a[href="#lesson-${l.id}"]`); if (a) { a.parentElement.classList.add("done"); a.querySelector(".dot").textContent = "✓"; } const pr = document.querySelector(".side .prow"); if (pr) pr.outerHTML = pbar(t); }
    r.scrollIntoView({block:"nearest", behavior:"smooth"});
  });
  $("#qreset").addEventListener("click", () => { f.reset(); f.querySelectorAll(".opt").forEach(o => o.classList.remove("ok","bad")); f.querySelectorAll(".why").forEach(w => w.hidden = true); $("#qres").innerHTML = ""; });
  main.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
    const pre = document.getElementById(b.dataset.copy);
    const sel = () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("הטקסט סומן; העתיקו עם Ctrl+C"); };
    try { navigator.clipboard.writeText(pre.textContent).then(() => toast("התבנית הועתקה"), sel); } catch(e) { sel(); }
  }));
}

function glossary(){
  main.innerHTML = phead("מושגים", "מילון מושגים", `${G.length} מונחים שתפגשו בשיעורים ובמסכי המסחר, בעברית ובאנגלית.`) + `
  <section class="band"><div class="wrap">
    <div class="gtools"><input id="gq" type="search" placeholder="חיפוש מונח, בעברית או באנגלית" aria-label="חיפוש מונח" autocomplete="off">
    ${[["0","הכול"],["1","מתחילים"],["2","בינוניים"],["3","מתקדמים"]].map(([v,n]) => `<button class="chip" type="button" data-l="${v}" aria-pressed="${v==="0"}">${n}</button>`).join("")}</div>
    <div class="gl" id="gl"></div>
  </div></section>`;
  let lv = "0";
  const names = ["","מתחילים","בינוניים","מתקדמים"];
  const render = () => {
    const q = $("#gq").value.trim().toLowerCase();
    const list = G.filter(g => (lv === "0" || String(g[3]) === lv) && (!q || (g[0]+" "+g[1]+" "+g[2]).toLowerCase().includes(q)));
    $("#gl").innerHTML = list.length ? list.map(g => `<div class="term"><h3>${esc(g[0])}<span class="en">${esc(g[1])}</span><span class="tag">${names[g[3]]}</span></h3><p>${esc(g[2])}</p></div>`).join("") : `<p class="empty">לא נמצא מונח שמתאים לחיפוש. נסו מילה אחרת או בחרו ״הכול״.</p>`;
  };
  $("#gq").addEventListener("input", render);
  main.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { lv = c.dataset.l; main.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === c)); render(); }));
  render();
}

function brokers(){
  main.innerHTML = phead("איפה מתחילים", "איפה מתחילים לסחור", "שלוש דרכים לפתוח חשבון מסחר מישראל, מה לבדוק בכל אחת, וכלי קצר שעוזר לבחור.") + `
  <section class="band"><div class="wrap">
    <div class="cols3">
      <div class="bk"><h3>חשבון ניירות ערך בבנק</h3><p>מתאים למי שרוצה הכול במקום אחד ומבצע מעט עסקאות.</p>
        <h4>יתרונות</h4><ul class="pros"><li>פתיחה מהירה לבעלי חשבון</li><li>מס מנוכה במקור</li><li>שירות סניף ומוקד בעברית</li></ul>
        <h4>חסרונות</h4><ul class="cons"><li>עמלות ודמי משמרת לרוב גבוהים יותר</li><li>פלטפורמת מסחר בסיסית יחסית</li><li>המרת מט״ח יקרה למניות בחו״ל</li></ul>
        <p class="ex">דוגמאות: לאומי, הפועלים, דיסקונט, מזרחי טפחות, הבינלאומי. רוב הבנקים מאפשרים לנהל משא ומתן על העמלות.</p></div>
      <div class="bk"><h3>ברוקר או בית השקעות ישראלי</h3><p>מתאים למי שסוחר באופן קבוע בתל אביב ובחו״ל ורוצה שהמס יטופל עבורו.</p>
        <h4>יתרונות</h4><ul class="pros"><li>עמלות נמוכות יותר מהבנקים</li><li>ניכוי מס ומגן מס אוטומטיים</li><li>גישה לתל אביב ולבורסות בחו״ל</li><li>פיקוח של רשות ניירות ערך</li></ul>
        <h4>חסרונות</h4><ul class="cons"><li>עמלות מינימום שמכבידות על חשבון קטן</li><li>מגוון מוצרים בחו״ל לעיתים מצומצם יותר</li></ul>
        <p class="ex">דוגמאות לגופים: IBI, מיטב, אקסלנס, אינטראקטיב ישראל. השמות, המסלולים והעמלות משתנים: השוו בתעריפון העדכני.</p></div>
      <div class="bk"><h3>ברוקר זר</h3><p>מתאים לסוחרים פעילים בשווקים בחו״ל, שמוכנים לטפל בדיווח המס בעצמם.</p>
        <h4>יתרונות</h4><ul class="pros"><li>עמלות נמוכות מאוד</li><li>גישה לבורסות רבות, אופציות וכלים מתקדמים</li><li>המרת מט״ח זולה</li><li>בארה״ב, הגנת SIPC עד 500 אלף $ (כולל עד 250 אלף $ במזומן) מפני קריסת הברוקר, לא מפני הפסדי שוק</li></ul>
        <h4>חסרונות</h4><ul class="cons"><li>אין ניכוי מס ישראלי: חובת דוח שנתי</li><li>שירות באנגלית</li><li>העברת כסף לחו״ל וחזרה</li></ul>
        <p class="ex">הדוגמה המוכרת: Interactive Brokers. לפני שבוחרים אפליקציה אחרת, ודאו שהיא מקבלת תושבי ישראל, מפוקחת, ומוכרת מניות אמיתיות ולא CFD.</p></div>
    </div>
  </div></section>
  <section class="band soft"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:28px">
    <div><h2 class="h2">מה מתאים לי?</h2><p class="sub">שלוש שאלות, תשובה כללית. זו נקודת פתיחה להשוואה, לא המלצה על גוף מסוים.</p>
      <form class="fit form" id="fit">
        <div class="field"><label for="f1">איפה תרצו לסחור בעיקר?</label><select id="f1"><option value="il">בעיקר בתל אביב</option><option value="mix">גם בתל אביב וגם בחו״ל</option><option value="us">בעיקר בארה״ב ובעולם</option></select></div>
        <div class="field"><label for="f2">כמה עסקאות בחודש?</label><select id="f2"><option value="low">עד 2</option><option value="mid">3 עד 10</option><option value="high">יותר מ-10</option></select></div>
        <div class="field"><label for="f3">מוכנים להגיש דוח שנתי למס הכנסה?</label><select id="f3"><option value="no">מעדיפים שלא</option><option value="yes">כן, או עם רואה חשבון</option></select></div>
      </form>
      <div class="box tip fitres" id="fitres" aria-live="polite"></div></div>
    <div><h2 class="h2">רשימת בדיקה לפני פתיחה</h2>
      <ul style="margin:0;padding-inline-start:20px;line-height:2">
        <li>הגוף מפוקח (רשות ניירות ערך או רגולטור מוכר בחו״ל)</li>
        <li>עמלת קנייה ומכירה, ועמלת מינימום</li>
        <li>דמי משמרת או דמי ניהול חשבון</li>
        <li>עלות המרת מט״ח ועמלות העברה</li>
        <li>ניכוי מס במקור, וקבלת טופס 867</li>
        <li>אילו בורסות, קרנות ואופציות זמינות</li>
        <li>ציטוטים בזמן אמת בלי תשלום נוסף</li>
        <li>אפליקציה ואתר נוחים, ואימות דו-שלבי</li>
        <li>זמינות שירות, ושפה</li>
        <li>אפשרות לחשבון דמו לתרגול</li>
      </ul></div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2 class="h2">חלופות למי שלא רוצה לבחור מניות</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>חלופה</th><th>איך זה עובד</th><th>מתאים ל</th></tr></thead><tbody>
      <tr><td>קרן מחקה או קרן סל על מדד</td><td>קונים פעם אחת, או בהוראת קבע, וממשיכים בחיים</td><td>משקיעים לטווח ארוך</td></tr>
      <tr><td>קופת גמל להשקעה</td><td>חיסכון נזיל במסלול לבחירה, כולל מסלול מחקה מדד, עם הטבת מס אם מושכים כקצבה</td><td>חיסכון ארוך בלי לנהל</td></tr>
      <tr><td>קרן השתלמות בניהול אישי (IRA)</td><td>בוחרים בעצמכם ניירות בתוך קרן פטורה ממס רווחי הון</td><td>מי שרוצה לסחור בהטבת מס ומוכן לנעילת הכסף</td></tr>
      <tr><td>תיק מנוהל</td><td>מנהל תיקים מורשה מנהל עבורכם, תמורת דמי ניהול</td><td>סכומים גדולים יותר</td></tr>
    </tbody></table></div>
  </div></section>`;
  const fit = () => {
    const a = $("#f1").value, b = $("#f2").value, c = $("#f3").value;
    let h, p;
    if (a === "il") { h = "ברוקר ישראלי, או הבנק אם אתם מבצעים מעט עסקאות"; p = "למסחר בתל אביב ברוקר ישראלי נותן עמלות נמוכות וניכוי מס אוטומטי. אם יש לכם רק עסקה או שתיים בחודש, בדקו אם הבנק מוכן להוריד עמלות לפני שעוברים."; }
    else if (a === "us" && c === "yes" && b !== "low") { h = "ברוקר זר"; p = "סוחרים פעילים בחו״ל שמוכנים להגיש דוח שנתי נהנים בדרך כלל מעמלות והמרת מט״ח זולות יותר אצל ברוקר זר. שימו לב לחובת הדיווח והתשלום."; }
    else if (c === "no") { h = "ברוקר ישראלי עם גישה לחו״ל"; p = "אם אתם לא רוצים לטפל בדוח שנתי, ברוקר ישראלי מנכה את המס עבורכם, גם על מניות בחו״ל. השוו את עלות המרת המט״ח."; }
    else { h = "ברוקר ישראלי או ברוקר זר: השוו"; p = "במצב שלכם שתי האפשרויות סבירות. חשבו את העלות השנתית לפי מספר העסקאות שלכם, והוסיפו לברוקר זר את עלות הדוח השנתי."; }
    if (b === "low") p += " במעט עסקאות בחודש, שקלו גם קרן מחקה בהוראת קבע.";
    $("#fitres").innerHTML = `<b>${h}</b>${p}`;
  };
  $("#fit").addEventListener("change", fit);
  $("#fit").addEventListener("submit", e => e.preventDefault());
  fit();
}

function tools(){
  main.innerHTML = phead("מחשבונים", "מחשבונים", "שני כלים שחוזרים בשיעורים: כמה החיסכון יכול לצמוח וכמה עולים דמי הניהול, וכמה יחידות לקנות לפי הסיכון שהגדרתם.") + `
  <section class="band"><div class="wrap">
    <div class="tool">
      <div><h2>ריבית דריבית ודמי ניהול</h2><p class="sub">התשואה כאן היא הנחה שאתם בוחרים, לא תחזית. ברירת המחדל היא דוגמה.</p>
        <form class="form" id="cc">
          <div class="field"><label for="c1">סכום התחלתי (₪)</label><input id="c1" type="number" inputmode="decimal" min="0" step="1000" value="20000"></div>
          <div class="field"><label for="c2">הפקדה חודשית (₪)</label><input id="c2" type="number" inputmode="decimal" min="0" step="100" value="1000"></div>
          <div class="field"><label for="c3">תשואה שנתית משוערת (%)</label><input id="c3" type="number" inputmode="decimal" step="0.5" value="7"></div>
          <div class="field"><label for="c4">דמי ניהול שנתיים (%)</label><input id="c4" type="number" inputmode="decimal" min="0" step="0.1" value="1"><small>נסו 0.1 מול 1 כדי לראות את ההבדל</small></div>
          <div class="field"><label for="c5">מספר שנים</label><input id="c5" type="number" inputmode="numeric" min="1" max="60" value="25"></div>
        </form></div>
      <div class="out" aria-live="polite">
        <div class="big" id="cbig"><small>שווי בסוף התקופה, אחרי דמי ניהול</small>—</div>
        <div class="kv"><div>סך ההפקדות<b id="cdep">—</b></div><div>רווח<b id="cgain">—</b></div><div>שווי בלי דמי ניהול<b id="cnofee">—</b></div><div>עלות דמי הניהול<b id="cfee">—</b></div></div>
        <div class="hbars" id="cbars"></div>
        <small style="color:var(--ink2)">לפני מס ואינפלציה. חישוב חודשי.</small>
      </div>
    </div>
    <div class="tool">
      <div><h2>גודל פוזיציה</h2><p class="sub">כמה יחידות לקנות כדי שהפסד עד הסטופ יהיה בדיוק אחוז הסיכון שבחרתם.</p>
        <form class="form" id="ps">
          <div class="field"><label for="p1">גודל החשבון (₪)</label><input id="p1" type="number" inputmode="decimal" min="0" value="50000"></div>
          <div class="field"><label for="p2">סיכון לעסקה (%)</label><input id="p2" type="number" inputmode="decimal" min="0" step="0.25" value="1"></div>
          <div class="field"><label for="p3">מחיר כניסה (₪)</label><input id="p3" type="number" inputmode="decimal" min="0" step="0.01" value="40"></div>
          <div class="field"><label for="p4">מחיר סטופ (₪)</label><input id="p4" type="number" inputmode="decimal" min="0" step="0.01" value="37"></div>
          <div class="field"><label for="p5">יעד (₪), לא חובה</label><input id="p5" type="number" inputmode="decimal" min="0" step="0.01" value="46"></div>
        </form></div>
      <div class="out" aria-live="polite">
        <div class="big" id="pbig"><small>כמות לקנייה</small>—</div>
        <div class="kv"><div>סכום בסיכון<b id="prisk">—</b></div><div>שווי הפוזיציה<b id="pval">—</b></div><div>אחוז מהחשבון<b id="ppct">—</b></div><div>יחס סיכוי-סיכון<b id="prr">—</b></div></div>
        <p id="pmsg" style="margin:0;font-size:15px;color:var(--ink2)"></p>
      </div>
    </div>
  </div></section>`;
  const v = id => parseFloat($(id).value) || 0;
  const cc = () => {
    const P = v("#c1"), M = v("#c2"), r = v("#c3")/100, f = v("#c4")/100, Y = Math.min(60, Math.max(1, Math.round(v("#c5"))));
    const run = rate => { let b = P; const m = Math.pow(1+rate, 1/12) - 1; for (let i = 0; i < Y*12; i++) b = b*(1+m) + M; return b; };
    const withFee = run((1+r)*(1-f) - 1), noFee = run(r), dep = P + M*12*Y;
    $("#cbig").innerHTML = `<small>שווי בסוף התקופה, אחרי דמי ניהול</small>${fmt(withFee)} ₪`;
    $("#cdep").textContent = fmt(dep) + " ₪"; $("#cgain").textContent = fmt(withFee - dep) + " ₪";
    $("#cnofee").textContent = fmt(noFee) + " ₪"; $("#cfee").textContent = fmt(noFee - withFee) + " ₪";
    const mx = Math.max(noFee, dep, 1);
    $("#cbars").innerHTML = [["הפקדות", dep, "var(--ink2)"], ["אחרי דמי ניהול", withFee, "var(--accent)"], ["בלי דמי ניהול", noFee, "var(--up)"]].map(([n,x,c]) => `<div class="hb"><span>${n}</span><div class="t"><i style="width:${Math.max(0, x/mx*100).toFixed(1)}%;background:${c}"></i></div></div>`).join("");
  };
  const ps = () => {
    const A = v("#p1"), R = v("#p2")/100, E = v("#p3"), S = v("#p4"), Tg = v("#p5"), per = E - S;
    const out = (q, r, val, pct, rr, msg) => { $("#pbig").innerHTML = `<small>כמות לקנייה</small>${q}`; $("#prisk").textContent = r; $("#pval").textContent = val; $("#ppct").textContent = pct; $("#prr").textContent = rr; $("#pmsg").textContent = msg; };
    if (A <= 0 || R <= 0 || E <= 0) return out("—","—","—","—","—","מלאו גודל חשבון, אחוז סיכון ומחיר כניסה.");
    if (per <= 0) return out("—","—","—","—","—","בעסקת קנייה הסטופ צריך להיות מתחת למחיר הכניסה.");
    let q = Math.floor(A*R/per), msg = "";
    if (q*E > A) { q = Math.floor(A/E); msg = "הכמות הוגבלה לגודל החשבון: הסטופ קרוב מאוד לכניסה, ולכן הסיכון בפועל נמוך מהאחוז שבחרתם."; }
    const rr = Tg > E ? "1 : " + ((Tg - E)/per).toFixed(1) : "—";
    if (!msg && Tg > E && (Tg - E)/per < 1.5) msg = "היחס בין הרווח הצפוי לסיכון נמוך מ-1.5. סוחרים רבים מוותרים על עסקאות כאלה.";
    out(fmt(q) + " יח׳", fmt(q*per) + " ₪", fmt(q*E) + " ₪", (q*E/A*100).toFixed(1) + "%", rr, msg);
  };
  $("#cc").addEventListener("input", cc); $("#ps").addEventListener("input", ps);
  $("#cc").addEventListener("submit", e => e.preventDefault()); $("#ps").addEventListener("submit", e => e.preventDefault());
  cc(); ps();
}

/* ================= HERO CHART ================= */
let ro = null;
function drawHero(){
  const s = $("#hsvg"); if (!s) return;
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
    let seed = 11; const rnd = () => (seed = seed*16807 % 2147483647) / 2147483647;
    const N = Math.max(22, Math.min(60, Math.floor((W-70)/11)));
    const c = []; let p = 1700;
    for (let i = 0; i < N + 19; i++) { const o = p, cl = o*(1 + (rnd() - .44)*.035), h = Math.max(o,cl)*(1 + rnd()*.012), l = Math.min(o,cl)*(1 - rnd()*.012); c.push({o, c:cl, h, l, v: 40 + rnd()*100}); p = cl; }
    const ma = c.map((x,i) => i < 19 ? null : c.slice(i-19, i+1).reduce((a,b) => a + b.c, 0)/20).slice(19);
    const d = c.slice(19);
    const padL = 48, padR = 62, top = 18, volH = H*.16, bot = H - volH - 18;
    const lo = Math.min(...d.map(x => x.l)), hi = Math.max(...d.map(x => x.h));
    const y = v => top + (hi - v)/(hi - lo)*(bot - top);
    const step = (W - padL - padR)/N, bw = Math.max(3, step*.62);
    const x = i => padL + step*i + step/2;
    let g = "";
    const ticks = 4;
    for (let k = 0; k <= ticks; k++) { const val = lo + (hi - lo)*k/ticks, yy = y(val); g += `<line x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,.08)"/>`; if (W > 360) g += `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#a9d3c3" font-family="Heebo,sans-serif">${Math.round(val).toLocaleString("he-IL")}</text>`; }
    const vmax = Math.max(...d.map(q => q.v));
    d.forEach((q,i) => { const up = q.c >= q.o, col = up ? "#4fd18f" : "#ff7b68"; const vh = q.v/vmax*volH*.9;
      g += `<rect x="${x(i) - bw/2}" y="${H - 10 - vh}" width="${bw}" height="${vh}" fill="${col}" opacity=".28"/>`;
      g += `<line x1="${x(i)}" x2="${x(i)}" y1="${y(q.h)}" y2="${y(q.l)}" stroke="${col}" stroke-width="1.3"/>`;
      g += `<rect x="${x(i) - bw/2}" y="${y(Math.max(q.o,q.c))}" width="${bw}" height="${Math.max(1.5, Math.abs(y(q.o) - y(q.c)))}" fill="${col}" rx="1"/>`; });
    g += `<polyline points="${ma.map((m,i) => `${x(i)},${y(m)}`).join(" ")}" fill="none" stroke="#e6f5c8" stroke-width="2" stroke-linejoin="round" opacity=".9"/>`;
    const last = d[N-1].c, ly = y(last);
    g += `<line x1="${padL}" x2="${W - padR}" y1="${ly}" y2="${ly}" stroke="#e6f5c8" stroke-dasharray="3 4" opacity=".5"/>`;
    g += `<rect x="${W - padR + 6}" y="${ly - 11}" width="${padR - 10}" height="22" rx="5" fill="#e6f5c8"/><text x="${W - padR/2 + 1}" y="${ly + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#00463c" font-family="Heebo,sans-serif">${Math.round(last).toLocaleString("he-IL")}</text>`;
    if (W > 420) g += `<text x="${padL}" y="${top - 4}" font-size="11" fill="#e6f5c8" font-family="Heebo,sans-serif" opacity=".85">ממוצע נע 20</text>`;
    s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.innerHTML = g;
    const first = d[0].o, ch = (last/first - 1)*100;
    $("#hchg").textContent = (ch >= 0 ? "+" : "") + ch.toFixed(1) + "%"; $("#hchg").style.color = ch >= 0 ? "#7ee2a8" : "#ff9d8c";
    const b = Math.round(last) - 1, a = Math.round(last) + 1;
    $("#tb").textContent = b.toLocaleString("he-IL"); $("#ta").textContent = a.toLocaleString("he-IL"); $("#ts").textContent = "2 אג׳"; $("#tv").textContent = "18,420";
  };
  if (ro) ro.disconnect();
  ro = new ResizeObserver(draw); ro.observe(s); draw();
}

/* ================= ROUTER ================= */
function route(){
  const h = (location.hash || "#home").slice(1);
  let view = "home";
  const t = TRACKS.find(x => x.id === h);
  if (t) { track(t); view = t.id; }
  else if (h.startsWith("lesson-")) { const l = ALL.find(x => x.id === h.slice(7)); if (l) { lesson(l); view = l.track.id; } else home(); }
  else if (h === "glossary") { glossary(); view = h; }
  else if (h === "brokers") { brokers(); view = h; }
  else if (h === "tools") { tools(); view = h; }
  else home();
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.dataset.n === view));
  if (view !== "home" && ro) { ro.disconnect(); }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
$("#reset").addEventListener("click", () => { prog = {}; save(); toast("ההתקדמות אופסה"); route(); });
route();
}
