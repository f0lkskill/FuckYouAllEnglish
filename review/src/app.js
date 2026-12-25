/* ========== 状态与工具 ========== */
const KEY = "oty-official-v1";
const COOKIE_PREFIX = "oty_official_";
const COOKIE_CHUNK = 3000;
const COOKIE_MAX_CHUNKS = 40;
let cookieInfo = {ok:false, chunks:0, bytes:0, tooBig:false};
let serverInfo = {available:null, state:"checking", savedAt:0, error:""};
let serverTimer = null;

function normalizeStore(obj){
  const s = (obj && typeof obj === "object") ? obj : {};
  s.v = s.v || {};
  s.plan = s.plan || {};
  s.cloze = s.cloze || {};
  s.c2e = s.c2e || {};
  s.e2c = s.e2c || {};
  s.writing = s.writing || {};
  if (typeof s.essay !== "string") s.essay = "";
  return s;
}

function decodeCookieState(){
  try {
    const parts = {};
    document.cookie.split("; ").forEach(s=>{
      const i = s.indexOf("=");
      if (i > 0) parts[s.slice(0, i)] = s.slice(i + 1);
    });
    const n = parseInt(parts[COOKIE_PREFIX + "n"] || "0", 10);
    if (!n) return null;
    let enc = "";
    for (let i = 0; i < n; i++) {
      const c = parts[COOKIE_PREFIX + i];
      if (!c) return null;
      enc += c;
    }
    return JSON.parse(decodeURIComponent(enc));
  } catch(e) { return null; }
}

let storageBlocked = false;
let store = {};
try {
  localStorage.setItem("__oty_test", "1");
  localStorage.removeItem("__oty_test");
  store = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch(e) { storageBlocked = true; store = {}; }
const cookieStore = decodeCookieState();
if (cookieStore && typeof cookieStore === "object" && (!store._savedAt || (cookieStore._savedAt || 0) > (store._savedAt || 0))) {
  store = cookieStore;
}
store = normalizeStore(store);

let cookieTimer = null;
function updateCookieStatus(){
  const el = document.getElementById("cookieStatus");
  if (!el) return;
  if (cookieInfo.ok) {
    el.className = "note green";
    el.innerHTML = `✅ 作答记录已同步到 Cookie：共 <b>${cookieInfo.chunks}</b> 块，约 <b>${(cookieInfo.bytes / 1024).toFixed(1)} KB</b>；同时保留本机 localStorage 备份。`;
  } else if (cookieInfo.tooBig) {
    el.className = "note";
    el.innerHTML = `⚠️ 作答文字较多（约 ${(cookieInfo.bytes / 1024).toFixed(1)} KB），超过 Cookie 分块上限，本次未写入 Cookie；<b>仍已保存在本机 localStorage</b>。可清理部分译文/草稿后再试。`;
  } else if (storageBlocked) {
    el.className = "note";
    el.innerHTML = "⚠️ 当前内嵌预览环境禁止 Cookie 和 localStorage，作答<b>只在本次页面打开期间有效</b>，刷新或重开会丢失。请改用本地 HTTP 地址打开（见下方说明），记录才能持久保存。";
  } else {
    el.className = "note";
    el.textContent = "⚠️ 当前环境不允许写入 Cookie（或 Cookie 被浏览器拦截），作答已仅保存在本机 localStorage。";
  }
}
function fmtTime(ts){
  if (!ts) return "—";
  try { return new Date(ts).toLocaleTimeString("zh-CN", {hour12:false}); } catch(e) { return "—"; }
}
function updateServerStatus(){
  const el = document.getElementById("serverStatus");
  if (!el) return;
  if (serverInfo.state === "checking") {
    el.className = "note blue";
    el.textContent = "⏳ 正在检测本地服务器 JSON 同步...";
  } else if (serverInfo.state === "ok") {
    el.className = "note green";
    el.innerHTML = `✅ 已同步到服务器 JSON：<code>review/data/progress.json</code> · 最后保存 <b>${fmtTime(serverInfo.savedAt)}</b>；换浏览器打开同一地址会自动恢复。`;
  } else if (serverInfo.state === "pending") {
    el.className = "note blue";
    el.textContent = "⏳ 正在保存到服务器 JSON...";
  } else if (serverInfo.state === "offline") {
    el.className = "note";
    el.innerHTML = "⚠️ 未连接本地服务器（请用 <code>python review/server.py</code> 启动，并通过 <code>http://127.0.0.1:8765/review/index.html</code> 打开）。当前作答只保存在这个浏览器里，无法跨浏览器恢复。";
  } else {
    el.className = "note";
    el.textContent = "⚠️ 服务器 JSON 保存失败：" + (serverInfo.error || "未知错误") + "；作答仍保存在当前浏览器。";
  }
}
async function syncFromServer(){
  serverInfo.state = "checking"; updateServerStatus();
  try {
    const res = await fetch("/api/progress", {cache:"no-store"});
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("返回格式不对");
    serverInfo.available = true;
    const remoteAt = Number(data._savedAt) || 0;
    if (remoteAt > (Number(store._savedAt) || 0)) {
      store = normalizeStore(data);
      try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){}
      saveCookiesNow();
      renderAll();
    }
    serverInfo.state = "ok";
    serverInfo.savedAt = remoteAt || serverInfo.savedAt;
    serverInfo.error = "";
  } catch(e) {
    serverInfo.available = false;
    serverInfo.state = "offline";
    serverInfo.error = String((e && e.message) || e);
  }
  updateServerStatus();
}
async function pushToServer(keepalive){
  if (serverInfo.available === false) return;
  serverInfo.state = "pending"; updateServerStatus();
  try {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(store),
      cache: "no-store",
      keepalive: !!keepalive
    });
    const payload = await res.json().catch(()=>null);
    if (res.status === 409 && payload && payload.progress) {
      const remote = payload.progress;
      if ((Number(remote._savedAt) || 0) > (Number(store._savedAt) || 0)) {
        store = normalizeStore(remote);
        try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){}
        saveCookiesNow();
        renderAll();
      }
      serverInfo.available = true;
      serverInfo.state = "ok";
      serverInfo.savedAt = Number(remote._savedAt) || 0;
      serverInfo.error = "";
    } else if (!res.ok) {
      throw new Error((payload && payload.error) || ("HTTP " + res.status));
    } else {
      serverInfo.available = true;
      serverInfo.state = "ok";
      serverInfo.savedAt = Number(payload && payload.savedAt) || Number(store._savedAt) || Date.now();
      serverInfo.error = "";
    }
  } catch(e) {
    serverInfo.state = "error";
    serverInfo.error = String((e && e.message) || e);
  }
  updateServerStatus();
}
function scheduleServerSync(){
  if (serverInfo.available === false) return;
  if (serverTimer) clearTimeout(serverTimer);
  serverTimer = setTimeout(()=>{ serverTimer = null; pushToServer(false); }, 400);
}
function flushServerSync(keepalive){
  if (serverInfo.available === false) return;
  if (serverTimer) { clearTimeout(serverTimer); serverTimer = null; }
  pushToServer(!!keepalive);
}
function saveCookiesNow(){
  try {
    const enc = encodeURIComponent(JSON.stringify(store));
    const chunks = [];
    for (let i = 0; i < enc.length; i += COOKIE_CHUNK) chunks.push(enc.slice(i, i + COOKIE_CHUNK));
    if (chunks.length > COOKIE_MAX_CHUNKS) {
      cookieInfo = {ok:false, chunks:0, bytes:enc.length, tooBig:true};
      updateCookieStatus();
      return;
    }
    const m = document.cookie.match(new RegExp("(?:^|; )" + COOKIE_PREFIX + "n=(\\d+)"));
    const prev = m ? parseInt(m[1], 10) : 0;
    const attrs = "; path=/; max-age=31536000; SameSite=Lax";
    for (let i = 0; i < chunks.length; i++) document.cookie = COOKIE_PREFIX + i + "=" + chunks[i] + attrs;
    document.cookie = COOKIE_PREFIX + "n=" + chunks.length + attrs;
    for (let i = chunks.length; i < prev; i++) document.cookie = COOKIE_PREFIX + i + "=; path=/; max-age=0; SameSite=Lax";
    // 读回校验：有些预览环境（如 file:// / 自定义协议 / 被沙箱的 iframe）设置 document.cookie 不报错但实际不保存
    const readBack = document.cookie.match(new RegExp("(?:^|; )" + COOKIE_PREFIX + "n=(\\d+)"));
    const savedOk = !!(readBack && parseInt(readBack[1], 10) === chunks.length);
    cookieInfo = {ok:savedOk, chunks:savedOk ? chunks.length : 0, bytes:enc.length, tooBig:false};
  } catch(e) {
    cookieInfo = {ok:false, chunks:0, bytes:0, tooBig:false};
  }
  updateCookieStatus();
}
function scheduleCookieSave(){
  if (cookieTimer) clearTimeout(cookieTimer);
  cookieTimer = setTimeout(()=>{ cookieTimer = null; saveCookiesNow(); }, 250);
}
function flushCookieSave(){
  if (cookieTimer) { clearTimeout(cookieTimer); cookieTimer = null; }
  saveCookiesNow();
}
function save(){
  store._savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){}
  scheduleCookieSave();
  scheduleServerSync();
}
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function norm(s){ return String(s).toLowerCase().replace(/[’]/g,"'").replace(/[.,!?;:，。！？；：]/g,"").replace(/\s+/g," ").trim(); }
function countWords(t){ return (String(t).trim().match(/[A-Za-z0-9'’\-]+/g) || []).length; }

/* ========== Tabs ========== */
const TABS = [["overview","总览"],["plan","4 天计划"],["vocab","词汇题"],["cloze","选词填空"],["textA","Text A 原文"],["trans","翻译"],["writing","写作"]];
const nav = document.getElementById("tabs");
TABS.forEach(([id,label],i)=>{
  const b = document.createElement("button");
  b.textContent = label; b.dataset.tab = id; if(i===0) b.classList.add("on");
  b.onclick = ()=>{
    document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("on", x===b));
    document.querySelectorAll("section.tab").forEach(x=>x.classList.toggle("on", x.id==="tab-"+id));
    window.scrollTo({top:0, behavior:"instant"});
  };
  nav.appendChild(b);
});

/* ========== 4 天计划 ========== */
const PLAN_TOTAL = PLAN.reduce((n,d)=>n+d.tasks.length,0);
function renderPlan(){
  const box = document.getElementById("planList"); box.innerHTML = "";
  PLAN.forEach(d=>{
    const done = d.tasks.filter((_,i)=>store.plan[d.day+"-"+i]).length;
    const card = document.createElement("div");
    card.className = "card"; card.style.padding = "16px 18px";
    card.innerHTML = `<div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:15.5px">Day ${d.day} · ${esc(d.theme)}</h3><span class="tag ${done===d.tasks.length?'green':'gray'}">${done} / ${d.tasks.length}</span></div>`;
    d.tasks.forEach((t,i)=>{
      const lab = document.createElement("label");
      lab.className = "check" + (store.plan[d.day+"-"+i] ? " done" : "");
      lab.innerHTML = `<input type="checkbox" ${store.plan[d.day+"-"+i] ? "checked" : ""}><span class="main">${esc(t)}</span>`;
      lab.querySelector("input").onchange = (e)=>{ store.plan[d.day+"-"+i] = e.target.checked; save(); renderPlan(); updateOverall(); };
      card.appendChild(lab);
    });
    box.appendChild(card);
  });
  const done = PLAN.reduce((n,d)=>n+d.tasks.filter((_,i)=>store.plan[d.day+"-"+i]).length,0);
  document.getElementById("planCount").textContent = `已完成 ${done} / ${PLAN_TOTAL} 项`;
  document.getElementById("planBar").style.width = (done / PLAN_TOTAL * 100) + "%";
}
document.getElementById("resetPlan").onclick = ()=>{ if(confirm("重置 4 天计划勾选？")){ store.plan = {}; save(); renderPlan(); updateOverall(); } };

/* ========== 词汇题 ========== */
const VOCAB_TOTAL = VOCAB.reduce((n,g)=>n+g.items.length,0);
let vIndex = 0;
function renderVocab(){
  const box = document.getElementById("vocabList"); box.innerHTML = "";
  vIndex = 0;
  VOCAB.forEach((g,gi)=>{
    const card = document.createElement("div"); card.className = "card";
    let head = `<div class="unit-head"><span class="tag">${esc(g.unit)}</span><span class="tag gray">${esc(g.src)}</span><span class="tag amber">${g.items.length} 题</span><button class="btn sm ghost clear-group" type="button" style="margin-left:auto">清除本组</button></div>`;
    if (g.bank) head += `<div class="bank">${g.bank.map(w=>`<span>${esc(w)}</span>`).join("")}</div>`;
    card.innerHTML = head;
    card.querySelector(".clear-group").onclick = ()=>{
      if (!confirm(`确定清除「${g.unit} · ${g.src}」这 ${g.items.length} 题的作答记录？`)) return;
      g.items.forEach((_,ii)=>delete store.v[gi + "-" + ii]);
      save(); renderVocab(); updateOverall();
    };
    g.items.forEach((it,ii)=>{
      vIndex++;
      const qid = gi + "-" + ii;
      const st = store.v[qid] || {};
      const isRewrite = g.kind === "rewrite";
      const div = document.createElement("div"); div.className = "q";
      div.innerHTML = `<p class="stem"><b>${vIndex}.</b> ${it.q}</p>`;
      if (isRewrite) {
        const ta = document.createElement("textarea"); ta.rows = 2; ta.placeholder = "在这里改写句子..."; ta.value = st.txt || "";
        div.appendChild(ta);
        const row = document.createElement("div"); row.className = "row"; row.style.marginTop = "6px";
        const showBtn = document.createElement("button"); showBtn.className = "btn sm"; showBtn.type = "button"; showBtn.textContent = "显示参考答案";
        const lab = document.createElement("label"); lab.className = "selfcheck";
        lab.innerHTML = `<input type="checkbox" ${st.ok ? "checked" : ""}> 已对照并掌握`;
        row.appendChild(showBtn); row.appendChild(lab); div.appendChild(row);
        const ref = document.createElement("div"); ref.className = "ref" + (st.shown ? " show" : "");
        ref.innerHTML = `<b>参考答案：</b>${esc(it.ans[0])}<small>${esc(it.exp || "")}</small>`;
        div.appendChild(ref);
        ta.oninput = ()=>{ st.txt = ta.value; store.v[qid] = st; save(); };
        showBtn.onclick = ()=>{ st.txt = ta.value; st.shown = !st.shown; store.v[qid] = st; save(); ref.classList.toggle("show", st.shown); };
        lab.querySelector("input").onchange = (e)=>{ st.txt = ta.value; st.ok = e.target.checked; store.v[qid] = st; save(); updateVocabScore(); updateOverall(); };
      } else {
        const row = document.createElement("div"); row.className = "ansline";
        const input = document.createElement("input"); input.className = "fill"; input.type = "text"; input.placeholder = "输入答案"; input.value = st.txt || "";
        if (st.shown) input.classList.add(st.ok ? "ok" : "bad");
        const checkBtn = document.createElement("button"); checkBtn.className = "btn sm primary"; checkBtn.type = "button"; checkBtn.textContent = "检查";
        const showBtn = document.createElement("button"); showBtn.className = "btn sm"; showBtn.type = "button"; showBtn.textContent = "显示答案";
        const fb = document.createElement("span"); fb.className = "fb";
        if (st.shown) { fb.classList.add(st.ok ? "ok" : "bad"); fb.textContent = st.ok ? "✅ 正确" : "❌ 再想想"; }
        row.appendChild(input); row.appendChild(checkBtn); row.appendChild(showBtn); row.appendChild(fb);
        div.appendChild(row);
        const ref = document.createElement("div"); ref.className = "ref" + (st.shown ? " show" : "");
        ref.innerHTML = `<b>参考答案：</b>${esc(it.show)}<small>${esc(it.exp || "")}</small>`;
        div.appendChild(ref);
        input.oninput = ()=>{ st.txt = input.value; store.v[qid] = st; save(); };
        const doCheck = ()=>{
          const val = input.value;
          const ok = it.ans.some(a=>norm(a) === norm(val));
          st.txt = val; st.ok = ok; st.shown = true; store.v[qid] = st; save();
          renderVocab(); updateOverall();
        };
        checkBtn.onclick = doCheck;
        input.onkeydown = (e)=>{ if (e.key === "Enter") doCheck(); };
        showBtn.onclick = ()=>{ st.txt = input.value; st.shown = true; store.v[qid] = st; save(); renderVocab(); updateOverall(); };
      }
      card.appendChild(div);
    });
    box.appendChild(card);
  });
  updateVocabScore();
}
function updateVocabScore(){
  let ok = 0, done = 0;
  VOCAB.forEach((g,gi)=>g.items.forEach((it,ii)=>{
    const st = store.v[gi+"-"+ii];
    if (st && st.shown) done++;
    if (st && st.ok) ok++;
  }));
  document.getElementById("vocabScore").textContent = `已掌握 ${ok} / ${VOCAB_TOTAL} · 已作答/查看 ${done} / ${VOCAB_TOTAL}`;
}
document.getElementById("resetVocab").onclick = ()=>{ if(confirm("清空词汇题的所有作答记录？")){ store.v = {}; save(); renderVocab(); updateOverall(); } };

/* ========== 选词填空 ========== */
function renderCloze(){
  const box = document.getElementById("clozeList"); box.innerHTML = "";
  CLOZE.forEach(p=>{
    const state = store.cloze[p.id] || {sel:{}, graded:false};
    const card = document.createElement("div"); card.className = "card";
    card.innerHTML = `<div class="unit-head"><span class="tag">${esc(p.unit)}</span><span class="tag gray">${esc(p.title)}</span><button class="btn sm ghost clear-cloze" type="button" style="margin-left:auto">清除本篇</button></div><div class="wordbank bank"></div><div class="passage" style="margin-top:10px"></div><div class="row" style="margin-top:12px"><button class="btn primary" type="button">提交批改</button><button class="btn sm ghost" type="button">重做</button><span class="score"></span></div><div class="ref" style="margin-top:10px"></div>`;
    const bank = card.querySelector(".wordbank");
    const used = Object.values(state.sel).filter(Boolean);
    p.bank.forEach(w=>{
      const s = document.createElement("span"); s.textContent = w;
      if (used.includes(w)) s.classList.add("used");
      bank.appendChild(s);
    });
    const pass = card.querySelector(".passage");
    const parts = p.passage.split(/\{\{(\d+)\}\}/);
    parts.forEach(part=>{
      if (/^\d+$/.test(part)) {
        const n = parseInt(part,10), idx = n - 1;
        const sel = document.createElement("select"); sel.className = "blank"; sel.dataset.blank = idx;
        sel.appendChild(new Option("— 选择 —", ""));
        p.bank.forEach(w=>sel.appendChild(new Option(w, w)));
        sel.value = state.sel[idx] || "";
        if (state.graded) { sel.disabled = true; sel.classList.add(sel.value === p.answers[idx] ? "ok" : "bad"); }
        sel.onchange = ()=>{ state.sel[idx] = sel.value; store.cloze[p.id] = state; save(); renderCloze(); };
        pass.appendChild(sel);
      } else if (part) {
        const nodes = part.split(/\n\n+/);
        nodes.forEach((txt, k)=>{
          if (k > 0) pass.appendChild(document.createElement("br"));
          pass.appendChild(document.createTextNode(txt));
        });
      }
    });
    const btns = card.querySelectorAll(".row button");
    const gradeBtn = btns[0], resetBtn = btns[1];
    const score = card.querySelector(".score");
    const ref = card.querySelector(".ref");
    if (state.graded) {
      const right = p.answers.filter((a,i)=>state.sel[i] === a).length;
      score.textContent = `得分 ${right} / ${p.answers.length}`;
      ref.classList.add("show");
      let html = `<b>参考答案：</b>` + p.answers.map((a,i)=>`(${i+1}) ${esc(a)}`).join("　");
      html += `<small><b>词库释义：</b>` + p.bank.map(w=>esc(w)+" "+(p.meaning[w]||"")).join("；") + `</small>`;
      html += `<small><b>逐题：</b>` + p.answers.map((a,i)=>{
        const ok = state.sel[i] === a;
        return `(${i+1}) ` + (ok ? "✅" : `❌ 你选 ${esc(state.sel[i] || "未填")}，应为 ${esc(a)}（${esc(p.meaning[a]||"")}）`);
      }).join("<br>") + `</small>`;
      ref.innerHTML = html;
    }
    gradeBtn.onclick = ()=>{
      const missing = p.answers.map((_,i)=>i).filter(i=>!state.sel[i]);
      if (missing.length && !confirm(`还有 ${missing.length} 个空没填（第 ${missing.map(i=>i+1).join("、")} 空），仍要提交批改吗？`)) return;
      state.graded = true; store.cloze[p.id] = state; save(); renderCloze(); updateOverall();
    };
    resetBtn.onclick = ()=>{ delete store.cloze[p.id]; save(); renderCloze(); updateOverall(); };
    card.querySelector(".clear-cloze").onclick = ()=>{
      if (!confirm(`确定清除「${p.unit} · ${p.title}」的选词填空作答记录？`)) return;
      delete store.cloze[p.id]; save(); renderCloze(); updateOverall();
    };
    box.appendChild(card);
  });
}

/* ========== Text A 原文 ========== */
function renderTexts(){
  const box = document.getElementById("textList"); box.innerHTML = "";
  TEXTS.forEach((t,ti)=>{
    const d = document.createElement("details");
    if (ti === 0) d.open = true;
    d.innerHTML = `<summary><span class="tag" style="margin-right:6px">${esc(t.unit)}</span>${esc(t.title)} <span class="tag gray" style="margin-left:6px">${esc(t.theme)}</span></summary>` +
      t.paras.map((p,i)=>`<div class="passage" style="margin-bottom:8px"><p><span class="pn">${i+1}</span>${esc(p)}</p></div>`).join("");
    box.appendChild(d);
  });
}

/* ========== 翻译：汉译英 ========== */
const C2E_TOTAL = C2E.length;
function renderC2E(){
  const box = document.getElementById("c2eList"); box.innerHTML = "";
  C2E.forEach((it,i)=>{
    const qid = "c" + i;
    const st = store.c2e[qid] || {};
    const div = document.createElement("div"); div.className = "trans-item";
    div.innerHTML = `<div class="src"><span class="meta">${esc(it.unit)} · ${esc(it.src)} ${it.star ? '<span class="tag red">★ 重点</span>' : ''}</span>${esc(it.zh)}</div><textarea rows="2" placeholder="写下你的英文译文..."></textarea><div class="row" style="margin-top:8px"><button class="btn sm" type="button">显示参考译文</button><label class="selfcheck"><input type="checkbox" ${st.ok ? "checked" : ""}> 已掌握（能独立写对）</label></div><div class="ref ${st.shown ? 'show' : ''}"><b>参考译文：</b>${esc(it.ref)}<small>要点：${esc(it.tip || "")}</small></div>`;
    const ta = div.querySelector("textarea"); ta.value = st.txt || "";
    ta.oninput = ()=>{ st.txt = ta.value; store.c2e[qid] = st; save(); };
    const btn = div.querySelector("button"), ref = div.querySelector(".ref"), cb = div.querySelector(".selfcheck input");
    btn.onclick = ()=>{ st.txt = ta.value; st.shown = !st.shown; store.c2e[qid] = st; save(); ref.classList.toggle("show", st.shown); };
    cb.onchange = (e)=>{ st.txt = ta.value; st.ok = e.target.checked; store.c2e[qid] = st; save(); updateC2eCount(); updateOverall(); };
    box.appendChild(div);
  });
  updateC2eCount();
}
function updateC2eCount(){
  const ok = C2E.filter((_,i)=>store.c2e["c"+i] && store.c2e["c"+i].ok).length;
  document.getElementById("c2eCount").textContent = `已掌握 ${ok} / ${C2E_TOTAL} 句`;
}
document.getElementById("resetC2e").onclick = ()=>{ if(confirm("清空汉译英的译文和掌握标记？")){ store.c2e = {}; save(); renderC2E(); updateOverall(); } };

/* ========== 翻译：英译汉 ========== */
const E2C_TOTAL = E2C.length;
function renderE2C(){
  const box = document.getElementById("e2cList"); box.innerHTML = "";
  E2C.forEach((it,i)=>{
    const qid = "e" + i;
    const st = store.e2c[qid] || {};
    const div = document.createElement("div"); div.className = "trans-item";
    div.innerHTML = `<div class="src"><span class="meta">${esc(it.unit)} · ${esc(it.src)}</span>${esc(it.en)}</div><textarea rows="3" placeholder="写下你的中文译文..."></textarea><div class="row" style="margin-top:8px"><button class="btn sm" type="button">显示参考译文</button><label class="selfcheck"><input type="checkbox" ${st.ok ? "checked" : ""}> 已掌握</label></div><div class="ref ${st.shown ? 'show' : ''}"><b>参考译文：</b>${esc(it.zh)}<small>要点：${esc(it.tip || "")}</small></div>`;
    const ta = div.querySelector("textarea"); ta.value = st.txt || "";
    ta.oninput = ()=>{ st.txt = ta.value; store.e2c[qid] = st; save(); };
    const btn = div.querySelector("button"), ref = div.querySelector(".ref"), cb = div.querySelector(".selfcheck input");
    btn.onclick = ()=>{ st.txt = ta.value; st.shown = !st.shown; store.e2c[qid] = st; save(); ref.classList.toggle("show", st.shown); };
    cb.onchange = (e)=>{ st.txt = ta.value; st.ok = e.target.checked; store.e2c[qid] = st; save(); updateE2cCount(); updateOverall(); };
    box.appendChild(div);
  });
  updateE2cCount();
}
function updateE2cCount(){
  const ok = E2C.filter((_,i)=>store.e2c["e"+i] && store.e2c["e"+i].ok).length;
  document.getElementById("e2cCount").textContent = `已掌握 ${ok} / ${E2C_TOTAL} 段`;
}
document.getElementById("resetE2c").onclick = ()=>{ if(confirm("清空英译汉的译文和掌握标记？")){ store.e2c = {}; save(); renderE2C(); updateOverall(); } };

/* ========== 写作 ========== */
function writingWc(text){
  const n = countWords(text);
  return {n, text: n + " words" + (n === 0 ? "（目标 120–180 词）" : n < 120 ? `（还差 ${120-n} 词到 120）` : n > 180 ? `（超出 ${n-180} 词，建议精简）` : "（✅ 在 120–180 词范围内）"), cls: "wc" + (n >= 120 && n <= 180 ? " ok" : n > 180 ? " over" : "")};
}
function renderWriting(){
  const box = document.getElementById("writingList"); box.innerHTML = "";
  WRITING.forEach((w,i)=>{
    const wid = "w" + i;
    const card = document.createElement("div"); card.className = "card";
    const words = countWords(w.sample);
    card.innerHTML = `<div class="unit-head"><span class="tag">${esc(w.unit)}</span><span class="tag ${w.unit==="Unit 2"||w.unit==="Unit 3"||w.unit==="Unit 4"?"red":"gray"}">${esc(w.priority)}</span></div><h2 style="margin-top:8px">${esc(w.title)}</h2><div class="note blue" style="margin:10px 0">${w.prompt}</div><h3 style="margin-bottom:6px">✍️ 写作区（120–180 词）</h3><textarea class="essay-pad" rows="8" placeholder="在这里写你的作文...（自动保存，并同步写入 Cookie）"></textarea><div class="row" style="justify-content:space-between;margin-top:8px;margin-bottom:10px"><span class="wc writing-wc">0 words</span><button class="btn sm ghost clear-writing" type="button">清除本篇草稿</button></div><details><summary>写完再展开：参考范文（原创，非官方，约 ${words} 词）</summary><p style="margin:0 0 8px">${esc(w.sample)}</p><div class="row"><span class="tag gray">开头点题</span><span class="tag gray">主体：观点 + 例子</span><span class="tag gray">结尾回扣</span></div></details>`;
    const ta = card.querySelector(".essay-pad");
    const wcEl = card.querySelector(".writing-wc");
    ta.value = store.writing[wid] || "";
    const refreshWc = ()=>{ const r = writingWc(ta.value); wcEl.textContent = r.text; wcEl.className = r.cls + " writing-wc"; };
    refreshWc();
    ta.oninput = ()=>{ store.writing[wid] = ta.value; save(); refreshWc(); };
    card.querySelector(".clear-writing").onclick = ()=>{
      if (!confirm(`确定清除「${w.unit} · ${w.title}」这篇作文的草稿？`)) return;
      delete store.writing[wid]; ta.value = ""; save(); refreshWc();
    };
    box.appendChild(card);
  });
}

/* ========== 总进度 ========== */
function updateOverall(){
  const planDone = PLAN.reduce((n,d)=>n+d.tasks.filter((_,i)=>store.plan[d.day+"-"+i]).length,0);
  const vDone = VOCAB.reduce((n,g,gi)=>n+g.items.filter((_,ii)=>{const s=store.v[gi+"-"+ii];return s&&s.ok;}).length,0);
  const cDone = C2E.filter((_,i)=>store.c2e["c"+i]&&store.c2e["c"+i].ok).length;
  const eDone = E2C.filter((_,i)=>store.e2c["e"+i]&&store.e2c["e"+i].ok).length;
  const total = PLAN_TOTAL + VOCAB_TOTAL + C2E_TOTAL + E2C_TOTAL;
  const done = planDone + vDone + cDone + eDone;
  document.getElementById("overallBar").style.width = (total ? done/total*100 : 0) + "%";
  document.getElementById("overallTxt").textContent = `总进度 ${done} / ${total}`;
}

/* ========== 快速清除指定区域 ========== */
function renderAll(){
  renderPlan();
  renderVocab();
  renderCloze();
  renderTexts();
  renderC2E();
  renderE2C();
  renderWriting();
  updateOverall();
}
function deleteByUnit(unit){
  VOCAB.forEach((g,gi)=>{
    if (g.unit === unit) g.items.forEach((_,ii)=>delete store.v[gi + "-" + ii]);
  });
  CLOZE.forEach(p=>{ if (p.unit === unit) delete store.cloze[p.id]; });
  C2E.forEach((it,i)=>{ if (it.unit === unit) delete store.c2e["c" + i]; });
  E2C.forEach((it,i)=>{ if (it.unit === unit) delete store.e2c["e" + i]; });
  WRITING.forEach((w,i)=>{ if (w.unit === unit) delete store.writing["w" + i]; });
}
document.querySelectorAll("[data-clear-unit]").forEach(btn=>{
  btn.onclick = ()=>{
    const unit = btn.dataset.clearUnit;
    if (!confirm(`确定清除 ${unit} 的词汇题、选词填空、汉译英、英译汉和作文草稿？\n（不影响其他单元和 4 天计划）`)) return;
    deleteByUnit(unit);
    save(); flushCookieSave(); flushServerSync(false); renderAll();
  };
});
document.querySelectorAll("[data-clear-mod]").forEach(btn=>{
  btn.onclick = ()=>{
    const mod = btn.dataset.clearMod;
    const labels = {
      vocab:"词汇题全部", cloze:"选词填空全部", c2e:"汉译英全部", e2c:"英译汉全部",
      essay:"写作草稿全部（5 篇作文）", plan:"4 天计划勾选", all:"全部作答记录（含计划、译文、草稿）"
    };
    if (!confirm(`确定清除「${labels[mod] || mod}」？\n清除后不可恢复。`)) return;
    if (mod === "vocab") store.v = {};
    else if (mod === "cloze") store.cloze = {};
    else if (mod === "c2e") store.c2e = {};
    else if (mod === "e2c") store.e2c = {};
    else if (mod === "essay") { store.writing = {}; delete store.essay; }
    else if (mod === "plan") store.plan = {};
    else if (mod === "all") { store = {_savedAt: Date.now(), v:{}, plan:{}, cloze:{}, c2e:{}, e2c:{}, writing:{}}; }
    save(); flushCookieSave(); flushServerSync(false); renderAll();
  };
});

/* ========== 启动 ========== */
renderAll();
saveCookiesNow();
updateServerStatus();
syncFromServer();
window.addEventListener("pagehide", ()=>{ flushCookieSave(); flushServerSync(true); });
document.addEventListener("visibilitychange", ()=>{
  if (document.visibilityState === "hidden") { flushCookieSave(); flushServerSync(true); }
});
