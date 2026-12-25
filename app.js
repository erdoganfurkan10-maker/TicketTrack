// TicketTrack™ uygulama mantığı. Arşiv: films.json. Kayıtlar yalnızca bu cihazda, localStorage'da durur.
const VERSION = "1.0.1";
(async () => {
const $ = id => document.getElementById(id), root = $("app"), esc = Erdo.esc, KEY = "tickettrack_v1", OLD = "filmtrack_v1"; // OLD: adı değişmeden önceki kayıtlar
let FILMS;
try { FILMS = await (await fetch("films.json")).json(); }
catch (e) { $("home").innerHTML = `<p class="empty">Arşiv yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>`; Erdo.splash(root, 0); return; }
const S = Object.assign({ seen: {}, queue: [], own: [] }, Erdo.store.get(KEY, null) || Erdo.store.get(OLD, {}));
S.own.forEach(f => { if (!Array.isArray(f.g)) f.g = [f.g === "Müzikal" ? "Müzik" : f.g]; }); // 0.1 kayıtları
const save = () => { if (!Erdo.store.set(KEY, S)) Erdo.toast(root, "Bu tarayıcı kayıt tutmuyor"); };
const MAP = new Map(FILMS.concat(S.own).map(f => [f.id, f]));
const all = () => [...MAP.values()], get = id => MAP.get(id), name = f => f.t, tr = f => f.tr || f.e || "", full = f => name(f) + (tr(f) ? ` (${tr(f)})` : "");

// Sıra önemli: arşivde komşu biletler bu dizide 5 adım arayla renk alır, hep farklı görünür
const PAPER = ["#ff7257", "#ff9d45", "#f5a9c0", "#b9a6f2", "#f5ecdf", "#7fd0ea", "#8fdcb4", "#e0ad74", "#b5dc6f", "#55b9ab", "#f6c33c", "#ff93cf"];
const col = f => PAPER[(S.seen[f.id]?.k ?? f.k ?? 4) % 12];
const SUBJ = [["Korku", "moon"], ["Bilimkurgu", "rocket"], ["Suç", "hat"], ["Komedi", "ball"], ["Gerilim", "key"], ["Dram", "house"], ["Romantik", "heart"], ["Aksiyon", "fist"], ["Fantastik", "crown"], ["Animasyon", "star"], ["Western", "cactus"], ["Savaş", "flame"], ["Müzik", "note"], ["Belgesel", "eye"]];
const ERA = [["1940 öncesi", 0, 1939], ["40'lar", 1940, 1949], ["50'ler", 1950, 1959], ["60'lar", 1960, 1969], ["70'ler", 1970, 1979], ["80'ler", 1980, 1989], ["90'lar", 1990, 1999], ["2000'ler", 2000, 2009], ["2010 sonrası", 2010, 9999]];
const LIST = [["Kült", f => (f.l || "").includes("K")], ["MUBI", f => (f.l || "").includes("M")], ["IMDb", f => (f.l || "").includes("I")], ["Yerli", f => f.c === "Türkiye"], ["İzlemediklerim", f => !S.seen[f.id]]];

// ---- bilet çizimi (360 geniş; koparma çizgisi y=330) ----
const Z = Array.from({ length: 30 }, (_, i) => [358 - (i + 1) * 356 / 30, 330 + (i % 2 ? -5 : 5)]); Z[29][1] = 330;
const zig = "L358 330 " + Z.map(p => `L${p[0].toFixed(1)} ${p[1]}`).join(" ");
const gizz = "M2 330 " + Z.slice(0, 29).reverse().map(p => `L${p[0].toFixed(1)} ${p[1]}`).join(" ") + " L358 330";
const WHOLE = `<path class="sh" d="M16 2H344a14 14 0 0 1 14 14V319a11 11 0 0 0 0 22V414a14 14 0 0 1-14 14H16a14 14 0 0 1-14-14V341a11 11 0 0 0 0-22V16A14 14 0 0 1 16 2z"/><path class="pf" d="M20 330H342"/>`;
const lift = (d, dy) => d.replace(/L([\d.]+) (\d+)/g, (m, x, y) => `L${x} ${+y + dy}`); // yırtıkta görünen beyaz kâğıt lifi
const TORN = `<path class="sh" d="M16 2H344a14 14 0 0 1 14 14${zig}V16A14 14 0 0 1 16 2z"/><path class="fb" d="M356 325${lift(Z.slice(0, 29).map(p => `L${p[0].toFixed(1)} ${p[1]}`).join(""), -5)}L4 325"/>`;
const STUB = `<path class="sh" d="${gizz}V414a14 14 0 0 1-14 14H16a14 14 0 0 1-14-14z"/><path class="fb" d="M4 335${lift(Z.slice(0, 29).reverse().map(p => `L${p[0].toFixed(1)} ${p[1]}`).join(""), 5)}L356 335"/>`;
const art = (i, x, y, k) => `<g class="ic" transform="translate(${x} ${y}) scale(${k}) translate(-12 -12)" stroke-width="${(3.4 / k).toFixed(2)}">${ICONS[i] || ICONS.ticket}</g>`;
// iki renk baskı: konunun açık deseni, hafif kaymış koyu gölge, üstte simge
const scene = (f, x, y, k) => `<g class="bd" transform="translate(${x} ${y}) scale(${(k * .325).toFixed(3)})">${BACKS[f.g[0]] || BACKS.Dram}</g><g class="sd" transform="translate(${x + k * 1.15} ${y + k * 1.15}) scale(${k}) translate(-12 -12)" stroke-width="${(3.4 / k).toFixed(2)}">${ICONS[f.i] || ICONS.ticket}</g>` + art(f.i, x, y, k);
const mins = f => f.r ? (f.r >= 60 ? Math.floor(f.r / 60) + " sa " + (f.r % 60 ? f.r % 60 + " dk" : "") : f.r + " dk") : "";
const AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const day = iso => { const [y, m, d] = iso.split("-"); return `${+d} ${AY[m - 1]} ${y}`; };
const stubText = f => { const r = S.seen[f.id]; return `<span class="sb"><span>${esc([f.c, mins(f)].filter(Boolean).join(", ") || f.y)}<br>${esc(f.g[0])}</span><span class="dt${r ? " on" : ""}">${r ? day(r.d) : "Tarih"}</span></span>`; };
// kopan parça: biletin altında, hafif yamuk durur
const scrap = f => `<div class="scrap" aria-hidden="true" style="--c:${tone}"><svg class="bg" viewBox="0 322 360 109">${STUB}</svg><span class="px s"></span>${stubText(f)}</div>`;
const front = (f, torn) => `<svg class="bg" viewBox="0 0 360 ${torn ? 338 : 430}" aria-hidden="true">${torn ? TORN : WHOLE}${scene(f, 180, 208, 6.6)}</svg><span class="px${torn ? " z" : ""}"></span>
  <span class="hd"><span class="n"><b${full(f).length > 48 ? ' class="xl"' : ""}>${esc(name(f))}${tr(f) ? ` <i>(${esc(tr(f))})</i>` : ""}</b><small>${esc(f.d)}</small></span><span class="y">${f.y}</span></span>${torn ? marks(f) : stubText(f)}`;
const marks = f => (S.seen[f.id]?.mark ? `<span class="pr" role="img" aria-label="İz bıraktı"><svg viewBox="0 0 24 24">${ICONS.print}</svg></span>` : "") + ((f.l || "").includes("K") ? `<span class="stamp">Kült</span>` : "");
// arşiv dokuları: 10 doku, her biri filme göre çevrilir ve kayar; yan yana aynı doku gelmez
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
let lastX = -1;
const tex = id => { const h = hash(id); let x = h % 10; if (x === lastX) x = (x + 3) % 10; lastX = x; return [` x${x}`, `;--fx:${h >> 5 & 1 ? 1 : -1};--fy:${h >> 6 & 1 ? 1 : -1};--px:${(h >>> 8) % 100}%;--py:${(h >>> 16) % 100}%`]; };
const strip = (f, end, punch, c = col(f), t = tex(f.id)) => `<button type="button" class="sp${t[0]}${end ? " end" : ""}" data-id="${esc(f.id)}" style="--c:${c}${t[1]}" aria-label="${esc(full(f))}, ${f.y}${S.seen[f.id] ? ", izlendi" : ""}"><span class="n"><b class="t"><span>${esc(name(f))}${tr(f) ? ` <i>(${esc(tr(f))})</i>` : ""}</span></b><small>${esc(f.d)}</small></span>${punch && S.seen[f.id] ? `<span class="hole"></span>` : ""}<span class="y">${f.y}</span></button>`;
// yan yana gelen iki bilet aynı renkse ikincisi bir adım kayar
const tint = L => { let p = ""; return L.map(f => { let c = col(f); if (c === p) c = PAPER[(PAPER.indexOf(c) + 5) % 12]; return p = c; }); };
const stack = (L, { punch = true } = {}) => { const c = tint(L); return `<div class="stack">` + L.map((f, i) => strip(f, i === L.length - 1, punch, c[i])).join("") + `</div>`; };

// ---- biletlerim: yan yana üç dikey bilet, altlarında kopan parçaları (200 geniş, yırtık y=236) ----
const Q = Array.from({ length: 17 }, (_, i) => [(198 - (i + 1) * 196 / 18).toFixed(1), i % 2 ? 231 : 241]);
const gTorn = `<path class="sh" d="M12 2H188a10 10 0 0 1 10 10V236${Q.map(p => "L" + p.join(" ")).join("")}L2 236V12A10 10 0 0 1 12 2z"/><path class="fb" d="M195 231${lift(Q.map(p => "L" + p.join(" ")).join(""), -5)}L5 231"/>`;
const gStub = `<path class="sh" d="M2 236${[...Q].reverse().map(p => "L" + p.join(" ")).join("")}L198 236V280a10 10 0 0 1-10 10H12a10 10 0 0 1-10-10z"/><path class="fb" d="M5 241${lift([...Q].reverse().map(p => "L" + p.join(" ")).join(""), 5)}L195 241"/>`;
const gSize = t => Math.max(9.8, Math.min(13, 84 / (Math.max(...t.split(/[\s-]+/).map(x => x.length)) * .56), Math.sqrt(84 * 37 / (t.length * .68)))).toFixed(1);
function mini(f) {
  const h = [...f.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), R = S.seen[f.id];
  const tilt = ((h % 5) + 2.5) * ((h >>> 9) & 1 ? 1 : -1), dx = (h >>> 4) % 9 - 4; // her parça kendine göre, ama hep aynı açıda düşer
  return `<button type="button" class="gt" data-id="${esc(f.id)}" style="--c:${col(f)};--a:${tilt}deg;--x:${dx}px" aria-label="${esc(full(f))}, ${f.y}, ${day(R.d)} izlendi">
    <span class="gm"><svg viewBox="0 0 200 243" aria-hidden="true">${gTorn}${scene(f, 100, 90, 3.5)}</svg><span class="px z"></span><span class="gy">${f.y}</span>${R.mark ? `<svg class="gp" viewBox="0 0 24 24" aria-hidden="true">${ICONS.print}</svg>` : ""}<b style="font-size:${gSize(name(f))}cqw">${esc(name(f))}</b></span>
    <span class="gs"><svg viewBox="0 229 200 63" aria-hidden="true">${gStub}</svg><span class="px s"></span><span class="gd">${day(R.d)}</span></span></button>`;
}

// ---- adlar: önce küçülür, yine sığmazsa ekrana gelince bir kez kayıp döner ----
const run = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("go", e.isIntersecting)), { threshold: .9 });
function fit(box) {
  const L = [...box.querySelectorAll(".t:not([data-ok])")].map(t => [t, t.clientWidth, t.firstChild.offsetWidth]).filter(x => x[1]);
  L.forEach(([t, w, need]) => {
    t.dataset.ok = 1; if (need <= w) return;
    const k = Math.max(.78, w / need); t.style.fontSize = 1.28 * k + "rem";
    const over = need * k - w; if (over > 2) { t.classList.add("mq"); t.style.setProperty("--dx", -Math.ceil(over + 14) + "px"); t.style.setProperty("--ms", Math.round(2600 + over * 26) + "ms"); run.observe(t); }
  });
}
const fitAll = () => root.querySelectorAll(".e-view:not([hidden])").forEach(fit);
let ww = innerWidth; addEventListener("resize", () => { if (ww === innerWidth) return; ww = innerWidth; root.querySelectorAll(".t").forEach(t => { delete t.dataset.ok; t.style.fontSize = ""; t.classList.remove("mq", "go"); }); fitAll(); });

// ---- arama ----
const low = s => String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ø/g, "o");
const key = new Map(), hay = f => key.get(f.id) || (key.set(f.id, low([f.t, f.tr, f.a, f.d, f.y].filter(Boolean).join(" | "))), key.get(f.id));
function search(L, q) {
  const w = low(q).split(/\s+/).filter(Boolean), q0 = low(q).trim();
  const sc = f => low(f.t) === q0 || low(f.tr || "") === q0 ? -1 : low(f.t).startsWith(q0) || low(f.tr || "").startsWith(q0) ? 0 : hay(f).includes(" " + q0) ? 1 : 2;
  return L.filter(f => w.every(x => hay(f).includes(x))).map(f => [sc(f), f]).sort((a, b) => a[0] - b[0] || !S.seen[a[1].id] - !S.seen[b[1].id] || (b[1].l || "").length - (a[1].l || "").length || b[1].y - a[1].y).map(x => x[1]);
}
const none = q => `<p class="empty">“${esc(q)}” arşivde yok.</p><p><button type="button" class="e-btn ghost" data-add="${esc(q)}">Kendin ekle</button></p>`;
const MAX = 50;
const cut = (L, o) => stack(L.slice(0, MAX), o) + (L.length > MAX ? `<p class="more">${L.length - MAX} sonuç daha var. Aramayı daralt.</p>` : "");

// ---- ana sayfa: biletlerim ----
const mine = () => Object.entries(S.seen).filter(([id]) => get(id)).sort((a, b) => b[1].d.localeCompare(a[1].d) || (b[1].ts || 0) - (a[1].ts || 0)).map(([id]) => get(id));
let qa = "", sub = null, F = { era: new Set(), list: new Set() };
function home() {
  const L = mine();
  L.forEach((f, i) => { // yanındaki ve üstündeki bilet aynı renk olmasın
    const near = [L[i - 1], L[i - 3]].filter(Boolean).map(col); if (!near.includes(col(f))) return;
    let k = Math.max(0, PAPER.indexOf(col(f))); do k = (k + 5) % 12; while (near.includes(PAPER[k])); S.seen[f.id].k = k;
  });
  $("count").innerHTML = `<b>${L.length}</b> film izledin`;
  $("home").innerHTML = L.length ? `<div class="grid">${L.map(mini).join("")}</div>` : `<div class="ghost-t">İzlediğin filmlerin biletleri burada birikir.</div><button type="button" class="e-btn" data-go>Arşivden ilk filmini seç</button>`;
  $("home").insertAdjacentHTML("beforeend", `<button type="button" class="e-link bk" data-bk>Yedek al ya da geri yükle</button>`);
}

// ---- arşiv: konular da bir deste ----
const fOn = () => F.era.size + F.list.size > 0;
const pass = f => (!F.era.size || [...F.era].some(i => f.y >= ERA[i][1] && f.y <= ERA[i][2])) && [...F.list].every(i => LIST[i][1](f));
const inS = (f, s) => s === "Sırada" ? S.queue.includes(f.id) : f.g[0] === s;
const films = s => { const L = all().filter(f => inS(f, s) && pass(f)); return s === "Sırada" ? L.sort((a, b) => S.queue.indexOf(a.id) - S.queue.indexOf(b.id)) : L.sort((a, b) => a.y - b.y); };
const scope = () => sub ? films(sub) : all().filter(pass);
const AV = root.querySelector('[data-page="arsiv"]');
const inner = s => { const L = films(s), c = tint(L); return L.map((f, i) => strip(f, i === L.length - 1, true, c[i])).join(""); };
function arc() {
  $("fBtn").classList.toggle("on", fOn());
  if (qa) { const r = search(all().filter(pass), qa); $("arc").innerHTML = r.length ? cut(r) : none(qa); fitAll(); return; }
  const T = SUBJ.map((s, i) => [...s, PAPER[(i * 5 + 5) % 12]]); T.unshift(["Sırada", "ticket", "#fff"]);
  const on = T.filter(([s]) => all().some(f => inS(f, s) && pass(f)));
  if (sub && !on.some(t => t[0] === sub)) sub = null;
  $("arc").innerHTML = (on.length ? `<div class="subj">` + on.map(([s, ic, c], i) => `<section class="sec${s === sub ? " op" : ""}" data-s="${s}" style="--c:${c}"><button type="button" class="sh x${[4, 6, 2, 8, 3, 5, 7, 1, 9, 3, 4, 6, 2, 8, 5][i]}" style="--fx:${i % 2 ? -1 : 1};--fy:${i % 3 ? 1 : -1};--px:${i * 37 % 100}%;--py:${i * 61 % 100}%" aria-expanded="${s === sub}"><b>${s}</b><svg viewBox="0 0 24 24" aria-hidden="true">${BACKS[s] ? `<g class="bd" transform="translate(12 12) scale(.33)">${BACKS[s]}</g>` : ""}<g class="ic" stroke-width="1.900">${ICONS[ic]}</g></svg></button><div class="body">${s === sub ? `<div class="stack">${inner(s)}</div>` : ""}</div></section>`).join("") + `</div>` : `<p class="empty">Bu filtreyle film kalmadı.</p>`)
    + `<p class="src">Film bilgileri: Wikipedia kült film listeleri, MUBI Top 1000, IMDb Top 1000, TMDB ve Wikidata. Bu uygulama bu kurumlarla bağlantılı değildir.</p>`;
  fitAll(); stuck();
}
// Konuya dokununca: başlık yukarı çıkar, rengi aşağı açılır, biletler desteden yayılır; bitince sıradaki konu gelir
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches, EASE = "cubic-bezier(.2,.8,.2,1)";
const headH = () => root.querySelector(".e-top").offsetHeight + 3, secTop = x => x.getBoundingClientRect().top - AV.getBoundingClientRect().top + AV.scrollTop;
let roll = 0;
function rollTo(get, ms = 460) {
  const id = ++roll, y0 = AV.scrollTop, t0 = performance.now(); if (CALM) { AV.scrollTop = get(); return; }
  const step = t => { if (id !== roll) return; const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; AV.scrollTop = y0 + (get() - y0) * e; p < 1 && requestAnimationFrame(step); }; requestAnimationFrame(step);
}
AV.addEventListener("pointerdown", () => roll++, { passive: true });
function shut(x) { x.classList.remove("op"); x.firstChild.setAttribute("aria-expanded", "false"); x.lastChild.innerHTML = ""; }
function toggle(x) {
  const o = AV.querySelector(".sec.op"), body = x.lastChild;
  if (o === x) { // kapat: destede kaldığın yerde topla
    AV.scrollTop = Math.min(AV.scrollTop, secTop(x) - headH()); sub = null;
    const h = Math.min(body.offsetHeight, innerHeight); if (CALM) return shut(x), stuck();
    body.animate([{ height: h + "px" }, { height: 0 }], { duration: 300, easing: EASE }).onfinish = () => { shut(x); stuck(); }; return;
  }
  const y = x.getBoundingClientRect().top; if (o) { shut(o); AV.scrollTop += x.getBoundingClientRect().top - y; } // üstteki kapanınca dokunduğun başlık yerinden oynamasın
  sub = x.dataset.s; x.classList.add("op"); x.firstChild.setAttribute("aria-expanded", "true"); body.innerHTML = `<div class="stack">${inner(sub)}</div>`; fit(body);
  if (!CALM) {
    const h = body.offsetHeight; body.animate([{ height: 0 }, { height: Math.min(h, innerHeight) + "px" }], { duration: 460, easing: EASE });
    [...body.firstChild.children].slice(0, 12).forEach((c, i) => i && c.animate([{ transform: `translateY(${-i * 60}px)` }, { transform: "none" }], { duration: 420 + i * 28, easing: EASE }));
  }
  rollTo(() => secTop(x) - headH());
}
function stuck() { const o = AV.querySelector(".sec.op"), y = AV.getBoundingClientRect().top + headH(); if (o) { const r = o.getBoundingClientRect(); o.classList.toggle("st", r.top < y - 1 && r.bottom > y); } }
AV.addEventListener("scroll", stuck, { passive: true });
const arcTop = () => { AV.scrollTop = 0; };

// ---- öne çıkan bilet ----
let cur = null, tone = "", back = false, busy = false, from = null, opener = null;
const tkt = () => `<${back ? "div" : 'button type="button"'} class="tk${back ? " bk" : ""}" style="--c:${tone}">${back ? backside() : front(cur, !!S.seen[cur.id])}</${back ? "div" : "button"}>` + (S.seen[cur.id] ? scrap(cur) : "");
function backside() {
  const r = S.seen[cur.id];
  return `<svg class="bg" viewBox="0 0 360 338" aria-hidden="true">${TORN}</svg><div class="backf"><label>İzlediğin gün<input id="bD" type="date" value="${esc(r.d)}"></label><label class="g">Notun<textarea id="bN" maxlength="220" placeholder="Tek cümle yeter">${esc(r.note || "")}</textarea></label><div class="e-row"><button type="button" data-a="mark" aria-pressed="${!!r.mark}">İz bıraktı</button><button type="button" data-a="undo">Bileti sil</button></div></div>`;
}
const LN = { K: "Kült listesi", M: "MUBI Top 1000", I: "IMDb Top 1000", T: "Yerli seçki" };
function info() {
  const f = cur, r = S.seen[f.id], other = f.a && f.a !== f.e ? f.a : "", li = [...(f.l || "")].map(x => LN[x]).join(", ");
  $("info").innerHTML = (r ? `<button type="button" class="e-btn ghost" data-a="flip">${back ? "Ön yüzü" : r.note ? "Notunu gör" : "Not ekle"}</button>`
    : `<div class="e-row"><button type="button" class="e-btn" data-a="seen">İzledim</button><button type="button" class="e-btn ghost" data-a="queue">${S.queue.includes(f.id) ? "Sıradan çıkar" : "Sıraya ekle"}</button></div>`)
    + (f.w ? `<p>${esc(f.w)}</p>` : "") + ([other, li].some(Boolean) ? `<p class="lists">${esc([other, li].filter(Boolean).join(". "))}</p>` : "") + (f.own && !r ? `<button type="button" class="e-link" data-a="drop">Filmi sil</button>` : "");
}
const dropAll = () => root.querySelectorAll("#home>.stack,#home>.grid,#arc>.stack,#arc>.subj").forEach(s => s.classList.add("drop"));
function openT(id, el) {
  cur = get(id); if (!cur) return; back = busy = false; opener = el || document.activeElement;
  tone = el ? el.style.getPropertyValue("--c") : col(cur);
  from = el ? el.getBoundingClientRect().top : innerHeight;
  const kids = el ? [...el.parentElement.children] : [], at = kids.indexOf(el), sibs = kids.slice(at + 1, at + 4).concat(kids.slice(0, at).reverse()).slice(0, 3);
  $("deck").innerHTML = sibs.map((x, i) => `<i style="top:${i * 15}px;--c:${x.style.getPropertyValue("--c")}"></i>`).join(""); $("deck").hidden = !sibs.length;
  $("stage").innerHTML = tkt(); info();
  $("open").hidden = false; $("open").classList.remove("bye"); $("open").scrollTop = 0; root.classList.add("tk-open");
  el && dropAll();
  const st = $("stage"), z = st.getBoundingClientRect(), g = el && el.classList.contains("gt") ? el.getBoundingClientRect() : null;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) st.animate([{ transform: g ? `translate(${g.left - z.left}px,${g.top - z.top}px) scale(${g.width / z.width})` : `translateY(${from - z.top}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  $("done").focus({ preventScroll: true });
}
function closeT() {
  if ($("open").hidden || busy) return;
  root.querySelectorAll(".drop").forEach(s => s.classList.remove("drop"));
  $("open").classList.add("bye"); root.classList.remove("tk-open");
  const id = cur.id; setTimeout(() => { $("open").hidden = true; $("stage").style.transform = ""; cur = null; const b = opener && opener.isConnected ? opener : root.querySelector(`.e-view:not([hidden]) [data-id="${CSS.escape(id)}"]`); b && b.focus && b.focus({ preventScroll: true }); }, 200);
}
$("done").onclick = $("deck").onclick = closeT;
addEventListener("keydown", e => { if (e.key === "Escape") closeT(); });
function refresh() { const v = root.querySelector('[data-page="arsiv"]'), y = v.scrollTop; home(); arc(); v.scrollTop = y; if (!$("open").hidden) dropAll(); }

let ac;
function ripSound() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const n = ac.sampleRate * .34 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const p = i / n; d[i] = (Math.random() * 2 - 1) * (Math.random() < .25 + p * .4 ? 1 : .25) * Math.sin(Math.PI * Math.min(1, p * 1.15)) ** .7 || 0; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = "bandpass"; f.Q.value = .7; f.frequency.setValueAtTime(1800, ac.currentTime); f.frequency.linearRampToValueAtTime(4200, ac.currentTime + .34); g.gain.value = .4;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  } catch (e) {}
}
function flip() {
  const t = $("stage").firstElementChild; t.classList.add("flip");
  setTimeout(() => { back = !back; $("stage").innerHTML = tkt(); info(); const n = $("stage").firstElementChild; n.classList.add("flip"); void n.offsetWidth; n.classList.remove("flip"); }, 160);
}
function act(a) {
  const id = cur.id, f = cur;
  if (a === "flip") return flip();
  if (a === "seen") {
    let k = Math.max(0, PAPER.indexOf(tone)); const last = mine()[0]; if (last && col(last) === PAPER[k]) k = (k + 5) % 12; // yan yana aynı renk gelmesin
    S.seen[id] = { d: Erdo.date.today(), note: "", ts: Date.now(), k }; S.queue = S.queue.filter(x => x !== id); save(); tone = PAPER[k];
    busy = true; ripSound(); navigator.vibrate && navigator.vibrate([12, 30, 18]);
    $("stage").innerHTML = tkt(); info();
    $("stage").firstElementChild.classList.add("nudge");
    const sc = $("stage").querySelector(".scrap"); sc.style.setProperty("--join", -(16 * sc.offsetWidth / 360 + 7) + "px"); sc.classList.add("fall"); // önce bilete bitişik, sonra kopar ve altına düşer
    setTimeout(() => { busy = false; refresh(); }, 1150); return;
  }
  if (a === "queue") { const on = !S.queue.includes(id); S.queue = on ? [...S.queue, id] : S.queue.filter(x => x !== id); save(); refresh(); closeT(); Erdo.toast(root, on ? "Sıraya eklendi" : "Sıradan çıkarıldı"); return; }
  if (a === "mark") { S.seen[id].mark = !S.seen[id].mark; save(); refresh(); return flip(); }
  if (a === "undo") { const old = S.seen[id]; delete S.seen[id]; save(); closeT(); home(); arc(); Erdo.toast(root, "Bilet silindi", { undo: () => { S.seen[id] = old; save(); home(); arc(); } }); return; }
  if (a === "drop") { S.own = S.own.filter(x => x.id !== id); S.queue = S.queue.filter(x => x !== id); MAP.delete(id); save(); closeT(); home(); arc(); Erdo.toast(root, "Film silindi", { undo: () => { S.own.push(f); MAP.set(id, f); save(); home(); arc(); } }); }
}
let dragged = 0;
$("open").addEventListener("click", e => {
  if (busy || Date.now() - dragged < 350) return; const b = e.target.closest("[data-a]"); if (b) return act(b.dataset.a);
  if (e.target.closest("#stage button.tk") && S.seen[cur.id]) flip();
});
$("stage").addEventListener("input", e => { const r = S.seen[cur.id]; if (!r) return; if (e.target.id === "bN") r.note = e.target.value; if (e.target.id === "bD" && e.target.value) { r.d = e.target.value; $("stage").querySelector(".dt").textContent = day(r.d); } save(); home(); dropAll(); });
{ // aşağı çekip bırakınca bilet desteye döner
  let y0 = null, dy = 0; const st = $("stage");
  st.addEventListener("touchstart", e => { y0 = e.target.closest("input,textarea") || $("open").scrollTop > 0 || busy ? null : e.touches[0].clientY; dy = 0; }, { passive: true });
  st.addEventListener("touchmove", e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 6) { e.cancelable && e.preventDefault(); st.style.transform = `translateY(${dy}px)`; } }, { passive: false });
  st.addEventListener("touchend", () => { if (y0 == null) return; if (dy > 6) dragged = Date.now(); if (dy > 90) closeT(); else if (dy > 0) { st.style.transition = "transform .25s"; st.style.transform = ""; setTimeout(() => st.style.transition = "", 260); } y0 = null; });
}

// ---- filtre ----
const filter = Erdo.sheet(root, $("filter")), add = Erdo.sheet(root, $("add"));
function opts() {
  const b = (n, i, set) => `<button type="button" data-i="${i}" aria-pressed="${set.has(i)}">${esc(n)}</button>`;
  $("fEra").innerHTML = ERA.map((e, i) => b(e[0], i, F.era)).join(""); $("fList").innerHTML = LIST.map((e, i) => b(e[0], i, F.list)).join("");
  const n = all().filter(pass).length; $("fGo").textContent = !fOn() ? "Kapat" : n ? "Göster, " + n + " film" : "Film kalmadı";
}
[["fEra", "era"], ["fList", "list"]].forEach(([el, k]) => $(el).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i; F[k].has(i) ? F[k].delete(i) : F[k].add(i); opts(); arc(); arcTop(); }));
$("fClear").onclick = () => { F.era.clear(); F.list.clear(); opts(); arc(); };
$("fBtn").onclick = () => { opts(); filter.open(); };
$("rBtn").onclick = () => { const L = scope().filter(f => !S.seen[f.id]); if (L.length) openT(L[Math.random() * L.length | 0].id); else Erdo.toast(root, "Burada izlemediğin film kalmadı"); };

// ---- yedek: kopyala, dosya olarak kaydet, yapıştırıp geri yükle ----
const backup = Erdo.sheet(root, $("backup")), bErr = t => { $("bErr").textContent = t; };
const dump = () => JSON.stringify({ app: "TicketTrack", v: 1, date: Erdo.date.today(), seen: S.seen, queue: S.queue, own: S.own });
$("bVer").textContent = "TicketTrack " + VERSION;
$("bCopy").onclick = async () => { const n = Object.keys(S.seen).length; try { await navigator.clipboard.writeText(dump()); backup.close(); Erdo.toast(root, n + " bilet panoya kopyalandı"); } catch (e) { $("bIn").value = dump(); $("bIn").select(); bErr("Kendiliğinden kopyalanamadı. Yukarıdaki yazıyı seçip kopyala."); } };
const file = () => new File([dump()], "TicketTrack-yedek-" + Erdo.date.today() + ".json", { type: "application/json" });
let share = false; try { share = window === window.top && !!navigator.canShare && navigator.canShare({ files: [file()] }); } catch (e) {}
$("bFile").hidden = !share; $("bFile").onclick = () => navigator.share({ files: [file()] }).then(() => backup.close()).catch(() => {});
$("bLoad").onclick = () => {
  let d; try { d = JSON.parse($("bIn").value); } catch (e) { return bErr("Bu yazı bir yedek değil. Kopyaladığın yedeğin tamamını yapıştır."); }
  if (!d || typeof d.seen !== "object" || !d.seen) return bErr("Bu yazıda bilet kaydı yok.");
  const iso = x => /^\d{4}-\d{2}-\d{2}$/.test(x);
  (Array.isArray(d.own) ? d.own : []).forEach(f => { if (f && f.id && f.t && !MAP.has(f.id)) { const o = { id: String(f.id), own: true, t: String(f.t), y: +f.y || 0, d: String(f.d || ""), g: [].concat(f.g || "Dram").map(String), i: String(f.i || "ticket"), k: +f.k || 0 }; S.own.push(o); MAP.set(o.id, o); } });
  let n = 0; Object.entries(d.seen).forEach(([id, r]) => { if (!get(id) || S.seen[id] || !r || !iso(r.d)) return; S.seen[id] = { d: r.d, note: String(r.note || "").slice(0, 220), ts: +r.ts || 0, mark: !!r.mark, ...(r.k != null ? { k: +r.k || 0 } : {}) }; n++; });
  (Array.isArray(d.queue) ? d.queue : []).forEach(id => { if (get(id) && !S.queue.includes(id) && !S.seen[id]) S.queue.push(id); });
  save(); home(); arc(); backup.close(); Erdo.toast(root, n ? n + " bilet geri geldi" : "Yedekteki biletlerin hepsi zaten burada");
};

// ---- film ekle (yazılan taslak saklanır) ----
$("aG").innerHTML = SUBJ.map(g => `<option>${g[0]}</option>`).join("");
const I = ["aT", "aY", "aD", "aG"], dr = Erdo.store.get(KEY + "_taslak", null); if (dr) I.forEach(i => dr[i] && ($(i).value = dr[i]));
$("add").addEventListener("input", () => Erdo.store.set(KEY + "_taslak", Object.fromEntries(I.map(i => [i, $(i).value]))));
$("add").addEventListener("submit", e => {
  e.preventDefault(); const t = $("aT").value.trim(); if (!t) return;
  const g = $("aG").value, f = { id: "o" + Date.now(), own: true, t, y: +$("aY").value, d: $("aD").value.trim() || "Yönetmen yazılmadı", g: [g], i: SUBJ.find(s => s[0] === g)[1], k: S.own.length * 5 % 12 };
  S.own.push(f); MAP.set(f.id, f); save(); ["aT", "aY", "aD"].forEach(i => $(i).value = ""); Erdo.store.set(KEY + "_taslak", null);
  qa = $("qArc").value = ""; home(); arc(); add.close(); openT(f.id);
});

// ---- basılı tut: bilet desteden çekilir, resmi görünür; bırakınca geri girer ----
let held = 0, ht, lifted;
const letGo = () => { clearTimeout(ht); if (lifted) { const x = lifted; lifted = null; x.classList.remove("peek", "up"); setTimeout(() => { const a = x.querySelector(".pk"); !x.classList.contains("peek") && a && a.remove(); }, 260); setTimeout(() => { held = 0; }, 60); } };
["home", "arc"].forEach(i => {
  $(i).addEventListener("pointerdown", e => {
    const x = e.target.closest(".sp[data-id]"); if (!x) return; held = 0; clearTimeout(ht);
    ht = setTimeout(() => {
      const f = get(x.dataset.id); if (!f) return; held = 1; lifted = x; navigator.vibrate && navigator.vibrate(12);
      x.querySelector(".pk") || x.insertAdjacentHTML("beforeend", `<svg class="pk" viewBox="-14 -14 28 28" aria-hidden="true">${scene(f, 0, 0, 1)}</svg>`);
      x.classList.toggle("up", x.getBoundingClientRect().top > innerHeight * .5); void x.offsetWidth; x.classList.add("peek");
    }, 280);
  });
  $(i).addEventListener("contextmenu", e => e.preventDefault());
});
["pointerup", "pointercancel", "e-cancelhold"].forEach(t => root.addEventListener(t, letGo));

// ---- olaylar ----
["home", "arc"].forEach(i => $(i).addEventListener("click", e => {
  if (held) { held = 0; return; }
  if (e.target.closest("[data-go]")) return nav.go("arsiv");
  if (e.target.closest("[data-bk]")) { $("bIn").value = ""; bErr(""); return backup.open(); }
  const a = e.target.closest("[data-add]"); if (a) { $("aT").value = a.dataset.add; add.open(); return; }
  const h = e.target.closest(".sh"); if (h) return toggle(h.parentElement);
  const t = e.target.closest("[data-id]"); if (t) { document.activeElement && document.activeElement.blur && document.activeElement.blur(); openT(t.dataset.id, t); }
}));
let tm; const typed = fn => e => { clearTimeout(tm); tm = setTimeout(() => fn(e.target.value.trim()), 110); };
$("qArc").addEventListener("input", typed(v => { qa = v; arc(); }));
$("qArc").addEventListener("keydown", e => e.key === "Enter" && e.target.blur());

home(); arc(); const nav = Erdo.app(root, { onShow: () => { fitAll(); stuck(); } });
// klavye kapanınca iOS sayfayı yukarıda bırakabiliyor: yazma bitince başlık yerine dönsün
root.addEventListener("focusout", () => setTimeout(() => { const a = document.activeElement; if (!(a && a.matches("input,textarea,select"))) window.scrollTo(0, 0); }, 80));
Erdo.splash(root, 700); Erdo.pwa(root);
})();
