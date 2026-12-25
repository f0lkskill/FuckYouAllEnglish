/* ========== 状态与工具 ========== */
const KEY = "oty-official-v1";
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch(e) { store = {}; }
store.v = store.v || {};
store.plan = store.plan || {};
store.cloze = store.cloze || {};
store.c2e = store.c2e || {};
store.e2c = store.e2c || {};
if (typeof store.essay !== "string") store.essay = "";
function save(){ try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){} }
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
    let head = `<div class="unit-head"><span class="tag">${esc(g.unit)}</span><span class="tag gray">${esc(g.src)}</span><span class="tag amber">${g.items.length} 题</span></div>`;
    if (g.bank) head += `<div class="bank">${g.bank.map(w=>`<span>${esc(w)}</span>`).join("")}</div>`;
    card.innerHTML = head;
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
    card.innerHTML = `<div class="unit-head"><span class="tag">${esc(p.unit)}</span><span class="tag gray">${esc(p.title)}</span></div><div class="wordbank bank"></div><div class="passage" style="margin-top:10px"></div><div class="row" style="margin-top:12px"><button class="btn primary" type="button">提交批改</button><button class="btn sm ghost" type="button">重做</button><span class="score"></span></div><div class="ref" style="margin-top:10px"></div>`;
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
function renderWriting(){
  const box = document.getElementById("writingList"); box.innerHTML = "";
  WRITING.forEach(w=>{
    const card = document.createElement("div"); card.className = "card";
    const words = countWords(w.sample);
    card.innerHTML = `<div class="unit-head"><span class="tag">${esc(w.unit)}</span><span class="tag ${w.unit==="Unit 2"||w.unit==="Unit 3"||w.unit==="Unit 4"?"red":"gray"}">${esc(w.priority)}</span></div><h2 style="margin-top:8px">${esc(w.title)}</h2><div class="note blue" style="margin:10px 0">${w.prompt}</div><details><summary>参考范文（原创，非官方，约 ${words} 词）</summary><p style="margin:0 0 8px">${esc(w.sample)}</p><div class="row"><span class="tag gray">开头点题</span><span class="tag gray">主体：观点 + 例子</span><span class="tag gray">结尾回扣</span></div></details>`;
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

/* ========== 草稿本 ========== */
const pad = document.getElementById("essayPad");
pad.value = store.essay || "";
function updateWc(){
  const n = countWords(pad.value);
  const el = document.getElementById("essayWc");
  el.textContent = n + " words" + (n === 0 ? "（目标 120–180 词）" : n < 120 ? `（还差 ${120-n} 词到 120）` : n > 180 ? `（超出 ${n-180} 词，建议精简）` : "（✅ 在 120–180 词范围内）");
  el.className = "wc" + (n >= 120 && n <= 180 ? " ok" : n > 180 ? " over" : "");
}
pad.oninput = ()=>{ store.essay = pad.value; save(); updateWc(); };
document.getElementById("clearEssay").onclick = ()=>{ if(confirm("清空写作草稿？")){ pad.value = ""; store.essay = ""; save(); updateWc(); } };

/* ========== 启动 ========== */
renderPlan();
renderVocab();
renderCloze();
renderTexts();
renderC2E();
renderE2C();
renderWriting();
updateWc();
updateOverall();
