{
const view = document.getElementById("view");
const KEY = "learn-asl-v1";
const fresh = () => ({ done: {}, steps: {}, right: {}, wrong: {}, word: "HELLO" });
let save = fresh();
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

const $ = id => document.getElementById(id);
const isLetter = id => id in LETTERS;
const nameOf = id => id[0] === "#" ? id.slice(1).split("").join("-") : isLetter(id) ? id : WORDS[id].name;
const tipOf = id => isLetter(id) ? TIPS[id] : WORDS[id].tip;
const pic = (l, alt) => `<img src="signs/${l}.png" alt="${alt}">`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byId = id => LESSONS.find(l => l.id === id);
const stageOf = id => STAGES.find(s => s.lessons.includes(id));
/* The alphabet comes in small parts: the letters of the learner's own name, then five new ones every two lessons */
const own = () => [...new Set(save.own || save.name || "")];
function fiveLetters(k) {
  const mine = own(), rest = Object.keys(LETTERS).filter(c => !mine.includes(c)), size = rest.length / 5;
  return rest.slice(Math.ceil((k - 1) * size), Math.ceil(k * size));
}
const itemsOf = l => l.kind === "name" ? [...new Set(save.name || "")] : l.kind === "letter" ? fiveLetters(+l.id.slice(5)) : l.items || [];
const teaches = l => [...itemsOf(l), ...(l.adds || [])];
const titleOf = l => l.title || "New letters: " + itemsOf(l).join(" ");
const learned = () => LESSONS.filter(l => save.done[l.id]).flatMap(teaches);
// Everything the learner has met by the end of a lesson
const metBy = id => { const all = STAGES.flatMap(s => s.lessons), n = all.indexOf(id); return [...new Set([...all.slice(0, n + 1).flatMap(x => teaches(byId(x))), ...learned()])]; };
const like = (id, pool) => { const p = pool.filter(x => isLetter(x) === isLetter(id)); return p.length > 3 ? p : undefined; };
const myName = () => save.name || "SAM";
const pretty = n => n[0] + n.slice(1).toLowerCase();
let timer = 0;

function show(html) {
  clearInterval(timer); clearInterval(speller);
  view.innerHTML = html;
  window.scrollTo(0, 0);
}
const on = (id, f) => $(id).addEventListener("click", f);

/* ---------- Where the learner is on the road map ---------- */
const finished = s => s.lessons.filter(id => save.done[id]).length;
// A step opens when the one before it is passed. Work already started stays open.
const isOpen = s => s.n === 1 || !!save.steps[s.n - 1] || finished(s) > 0;
function nextStep() {
  for (const s of STAGES) {
    if (save.steps[s.n]) continue;
    if (!isOpen(s)) return { n: s.n - 1, href: "#check-" + (s.n - 1), text: `Step ${s.n - 1} check` };
    const id = s.lessons.find(x => !save.done[x]);
    return id ? { n: s.n, href: "#" + id, text: titleOf(byId(id)) } : { n: s.n, href: "#check-" + s.n, text: `Step ${s.n} check` };
  }
  return { n: 11, href: "#practice", text: "Practice" };
}

/* ---------- The moving signer: one canvas, moved to wherever it is needed ---------- */
const canvas = document.createElement("canvas");
canvas.setAttribute("role", "img");
const signer = new Signer(canvas);
let slow = false;
const TONES = ["light", "medium", "deep"];
const stage = label => `<div class="stage"><div class="spot" data-label="${label}"></div><div class="tools">
  <button id="slow">Slow</button><button id="woman">Woman</button><button id="man">Man</button><button id="lefty">Left-handed</button>
  <div class="tones" role="group" aria-label="Skin tone">${TONES.map(t => `<button id="tone-${t}" aria-label="${t[0].toUpperCase() + t.slice(1)} skin tone"></button>`).join("")}</div></div></div>`;
function dress() {
  signer.speed = slow ? 0.45 : 0.85; signer.who = save.who === "man" ? "man" : "woman"; signer.flip = !!save.lefty; signer.tone = TONES.includes(save.tone) ? save.tone : "medium";
  [["slow", slow], ["woman", save.who !== "man"], ["man", save.who === "man"], ["lefty", !!save.lefty], ...TONES.map(t => ["tone-" + t, signer.tone === t])].forEach(([id, x]) => { if ($(id)) $(id).setAttribute("aria-pressed", x); });
}
let speller = 0;
function perform(names, onWord, mood, onEnd) {
  clearInterval(speller);
  const spot = view.querySelector(".spot");
  canvas.setAttribute("aria-label", spot.dataset.label);
  if (signer.ok) spot.append(canvas); else spot.innerHTML = `<p>This browser cannot show the moving signer. Try a newer one.</p>`;
  if ($("slow")) {
    on("slow", () => { slow = !slow; dress(); });
    ["woman", "man"].forEach(w => on(w, () => { save.who = w; store(); dress(); }));
    TONES.forEach(t => on("tone-" + t, () => { save.tone = t; store(); dress(); }));
    on("lefty", () => { save.lefty = !save.lefty; store(); dress(); });
  }
  dress();
  const spells = names.some(n => n[0] === "#");
  let inset;
  if (spells) { inset = document.createElement("div"); inset.className = "inset"; inset.hidden = true; spot.append(inset); }
  signer.play(names, { mood, onEnd, onWord: n => {
    if (onWord) onWord(n);
    if (!spells) return;
    clearInterval(speller);
    const word = (names[n] || "")[0] === "#" ? names[n].slice(1) : "";
    inset.hidden = !word;
    if (!word) return;
    let i = 0;
    const letter = () => { if (i >= word.length) return clearInterval(speller); inset.innerHTML = pic(word[i], "Hand letter") + `<i style="width:${(i + 1) / word.length * 100}%"></i>`; i++; };
    letter(); speller = setInterval(letter, 700 / signer.speed);
  } });
}
const glossRow = words => `<p class="gloss">${words.map(w => `<span>${w}</span>`).join("")}</p>`;
const lightUp = () => { const w = [...view.querySelectorAll(".gloss span")]; return n => w.forEach((x, i) => x.classList.toggle("on", i === n)); };

/* Two versions of a sign, with a button for each. It swaps by itself until a button is pressed. */
const pairBox = pair => `${stage("The signer shows " + pair.map(p => p[1]).join(" and "))}
  <div class="pair">${pair.map((p, i) => `<button data-i="${i}">${p[1]}</button>`).join("")}</div>`;
function performPair(pair) {
  const b = [...view.querySelectorAll(".pair button")];
  perform(pair.map(p => p[0]), n => { if (n >= 0) b.forEach((x, i) => x.setAttribute("aria-pressed", i === n)); });
  b.forEach((x, i) => x.addEventListener("click", () => {
    b.forEach(y => y.setAttribute("aria-pressed", y === x));
    signer.play([pair[i][0]], {});
  }));
}

/* ---------- Drawings ---------- */
const svg = (box, body, cls = "") => `<svg viewBox="${box}" class="${cls}" fill="none" stroke="#2d0f3f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const LOCK = svg("0 0 24 24", `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`, "mini");
const TICK = svg("0 0 24 24", `<path d="M5 13l5 5 9-11"/>`, "mini");
const YEARS = [["Before 1817", "Local signs"], ["1817", "School in Hartford"], ["1880s", "Signing pushed out"], ["1960", "Stokoe's study"]];
const PEOPLE_ICON = (x, y, c) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><path d="M${x - 24} ${y + 46}c0-38 48-38 48 0z" fill="${c}"/>`;
const ART = {
  countries: () => `<div class="lands"><div><b>United States</b><span>speaks English</span><strong>ASL</strong></div><i>is not</i><div><b>United Kingdom</b><span>speaks English</span><strong>BSL</strong></div></div>`,
  accents: () => svg("0 0 360 190", `<path d="M40 150C90 60 150 170 200 90S300 70 325 40" stroke-dasharray="2 10"/>${PEOPLE_ICON(70, 90, "#ffcf2e")}${PEOPLE_ICON(180, 60, "#ff9d7a")}${PEOPLE_ICON(290, 90, "#7fd6ae")}`, "art"),
  parts: () => `<ol class="parts">${PARTS.map((p, i) => `<li><b>${i + 1}</b>${p}</li>`).join("")}</ol>`,
  attention: () => `<ul class="dos"><li class="good">${TICK}Wave</li><li class="good">${TICK}Tap the shoulder</li><li class="good">${TICK}Flick the lights</li><li class="bad">Shout</li><li class="bad">Snap your fingers</li></ul>`,
  eyes: () => svg("0 0 360 170", `${PEOPLE_ICON(80, 70, "#ffcf2e")}${PEOPLE_ICON(280, 70, "#8fbcff")}<path d="M110 62h140" stroke-dasharray="3 11"/><path d="M118 55l-9 7 9 7M242 55l9 7-9 7"/>`, "art"),
  choose: () => `<div class="choose"><button data-left="1">${pic("L", "")}<b>Left hand</b></button><button data-left="">${pic("L", "")}<b>Right hand</b></button></div>`
};
[0, 1, 2, 3].forEach(k => { ART["time" + k] = () => `<ol class="time">${YEARS.map((y, i) => `<li class="${i < k ? "past" : i === k ? "now" : ""}"><b>${y[0]}</b><span>${y[1]}</span></li>`).join("")}</ol>`; });

/* ---------- Home: the road map ---------- */
const pct = v => (v * 100).toFixed(2) + "%";
function trailMap(now) {
  const here = STAGES[Math.min(now, 10) - 1], line = p => p.map(([x, y], i) => (i ? "L" : "M") + (x * 1000).toFixed(1) + " " + (y * 1700).toFixed(1)).join("");
  const walked = TRAIL.filter(p => p[1] <= (now > 10 ? 1 : here.at[1]));
  return `<div class="trailmap"><div class="land">
    <img src="map/trail.webp" srcset="map/trail-small.webp 1500w, map/trail.webp 2400w" sizes="(max-width: 640px) 210vw, 1400px" width="2400" height="4080" alt="">
    <svg viewBox="0 0 1000 1700" aria-hidden="true"><path class="edge" d="${line(walked)}"/><path class="walked" d="${line(walked)}"/></svg>
    <ol>${STAGES.map(s => {
      const passed = save.steps[s.n], open = isOpen(s), cur = s.n === now;
      const state = passed ? "Passed" : cur ? "You are here" : open ? `${finished(s)} of ${s.lessons.length} lessons` : "Locked";
      return `<li class="${passed ? "passed" : cur ? "cur" : open ? "open" : "shut"} ${s.at[0] < 0.5 ? "left" : "right"}" style="left:${pct(s.at[0])};top:${pct(s.at[1])}">
        <a href="#step-${s.n}"><span class="stone">${passed ? TICK : s.n}${!open ? `<i>${LOCK}</i>` : ""}</span><span class="board"><strong>${s.title}</strong><small>${state}</small></span></a></li>`;
    }).join("")}</ol></div></div>`;
}
/* ---------- The signer's greeting: a different one each time, matched to the day ---------- */
function greetings(now) {
  const m = now.getMonth() + 1, d = now.getDate(), h = now.getHours(), list = [...GREETINGS];
  const time = h >= 5 && h < 12 ? "morning" : h >= 12 && h < 17 ? "afternoon" : "evening";
  list.splice(1, 0, BY_TIME[time]);
  if (time !== "evening") list.push(GOOD_DAY);
  // Someone born on 29 February is greeted on the 28th in other years
  const leapless = m === 2 && d === 28 && new Date(now.getFullYear(), 1, 29).getMonth() !== 1;
  const born = save.birthday && (save.birthday === m + "-" + d || (leapless && save.birthday === "2-29"));
  return { special: [born && HAPPY_BIRTHDAY, EVENTS[m + "-" + d]].filter(Boolean), list };
}
function greet() {
  const { special, list } = greetings(new Date());
  save.greet = ((save.greet || 0) + 1) % 1000; store();
  // On a special day that greeting comes first, and again after every two others
  const turns = special.length ? list.flatMap((x, i) => i % 2 ? [x] : [special[i / 2 % special.length], x]) : list;
  let i = special.length ? 0 : save.greet - 1 + turns.length;
  if (special.length > 1) turns.unshift(special[0], special[1]);
  const next = () => {
    const [text, signs = ["happy", "day"]] = turns[i++ % turns.length];
    $("greeting").textContent = text;
    $("greeted").innerHTML = signs.map(s => `<i>${WORDS[s].name}</i>`).join("");
    view.querySelector(".spot").dataset.label = "The signer says: " + text;
    const words = [...$("greeted").children];
    perform(signs, n => words.forEach((w, k) => w.classList.toggle("on", k === n)), signs[0] === "how" ? "raise" : "smile", next);
  };
  next();
}
function birthdayForm(after) {
  const [m, d] = (save.birthday || "0-0").split("-").map(Number);
  const days = n => n ? new Date(2024, n, 0).getDate() : 31;
  $("born").innerHTML = `<div class="speller pick"><label>Day<select id="day"></select></label><label>Month<select id="month"><option value="0">Month</option>${MONTHS.map((x, i) => `<option value="${i + 1}">${x}</option>`).join("")}</select></label><button class="btn" id="keep">Save birthday</button></div><p id="kept" role="status"></p>`;
  const fillDays = pick => { const n = days(+$("month").value); $("day").innerHTML = `<option value="0">Day</option>` + Array.from({ length: n }, (_, i) => `<option>${i + 1}</option>`).join(""); $("day").value = pick <= n ? pick : 0; };
  $("month").value = m; fillDays(d);
  $("month").addEventListener("change", () => fillDays(+$("day").value));
  on("keep", () => {
    const day = +$("day").value, month = +$("month").value;
    if (!day || !month) { $("kept").textContent = "Choose a day and a month."; return; }
    save.birthday = month + "-" + day; store(); after();
  });
}

/* ---------- Words from the Deaf community and its sources, always exact and always linked ---------- */
const said = q => `<figure class="quote"><blockquote cite="${q.url}">“${q.text}”</blockquote><figcaption><b>${q.who}</b>${q.role ? `<span>${q.role}</span>` : ""}<a href="${q.url}" target="_blank" rel="noopener">Read the source</a></figcaption></figure>`;

function home() {
  const total = STAGES.filter(s => save.steps[s.n]).length, next = nextStep(), mine = LESSONS.filter(l => save.done[l.id] && SENTENCES[l.id]), started = Object.keys(save.done).length > 0;
  show(`
  <section class="hero"><div class="wrap split">
    <div class="intro"><h1>Say hello with your hands</h1>
      <p class="lead">Learn American Sign Language one small step at a time. Free, for everyone.</p>
      <div class="next"><p>${total} of ${STAGES.length} steps passed</p>
        <div class="bar"><i style="width:${Math.max(3, total / STAGES.length * 100)}%"></i></div>
        <h2>${next.text}</h2>
        <a class="btn" href="${next.href}">${started ? "Continue" : "Start learning"}</a></div></div>
    <div class="greeter"><div class="spot bare" data-label="The signer greets you"></div>
      <div class="caption"><b id="greeting"></b><span id="greeted"></span></div></div>
  </div></section>
  <section class="voice"><div class="wrap">${said(STAGES[9].quote)}</div></section>
  <section class="wrap roadhead"><h2>Your road map</h2><p>Ten steps, from the mountains to the sea. Pass each one to open the next.</p></section>
  ${trailMap(next.n)}
  ${mine.length ? `<section class="wrap says"><h2>Sentences you can sign</h2><ul>${mine.map(l => `<li><a href="#say-${l.id}">${fill(SENTENCES[l.id].say[1])}</a></li>`).join("")}</ul></section>` : ""}
  ${save.birthday ? "" : `<section class="wrap born"><h2>When is your birthday?</h2><p>The signer will wish you a happy birthday. It stays on this device.</p><div id="born"></div></section>`}
  <section class="band"><div class="wrap">
    <h2>Spell any name</h2>
    <div class="speller"><label for="word">Name or word</label><input id="word" maxlength="12" autocomplete="off" spellcheck="false"><button id="play" class="btn">Play it</button></div>
    <ol id="spelled" class="spelled"></ol>
  </div></section>`);
  greet();
  if ($("born")) birthdayForm(home);

  const input = $("word"), out = $("spelled");
  input.value = save.word;
  const draw = () => {
    const chars = [...input.value.toUpperCase()].filter(c => c in LETTERS);
    out.innerHTML = chars.map(c => `<li>${pic(c, "Hand sign for " + c)}<b>${c}</b></li>`).join("") || `<li class="none">Use the letters A to Z.</li>`;
  };
  input.addEventListener("input", () => { clearInterval(timer); draw(); save.word = input.value; store(); });
  on("play", () => {
    clearInterval(timer);
    const cells = [...out.querySelectorAll("li:not(.none)")];
    let i = 0;
    const step = () => {
      cells.forEach((c, n) => c.classList.toggle("on", n === i));
      if (i >= cells.length) { clearInterval(timer); return; }
      out.scrollTo({ left: cells[i].offsetLeft - out.offsetLeft - out.clientWidth / 2 + cells[i].clientWidth / 2 });
      i++;
    };
    step();
    timer = setInterval(step, 900);
  });
  draw();
}

/* ---------- One step: its place on the map, its lessons, and what comes later ---------- */
const scenery = s => `<div class="view" style="--x:${s.place[0]};--y:${s.place[1]}" role="img" aria-label="A place on the trail"></div>`;
function stepPage(s) {
  const open = isOpen(s), cur = s.lessons.find(id => !save.done[id]);
  const thumb = l => l.kind === "letter" ? pic(itemsOf(l)[0], "") : l.kind === "name" ? pic(myName()[0], "") : l.kind === "alike" ? pic("S", "") : l.kind === "read" ? pic("R", "") : l.kind === "talk" ? pic("N", "") : `<b>${s.lessons.indexOf(l.id) + 1}</b>`;
  const about = l => save.done[l.id] ? "Done" : ({ learn: "Short pages and a quiz", alike: "A quick eye test", talk: "A signed conversation", read: "A reading game", scene: "Watch and answer", name: "Only the letters you need" }[l.kind] || itemsOf(l).length + " signs and a quiz") + (l.kind === "letter" ? ", then a word" : ", then a sentence");
  show(`
  <section class="place">${scenery(s)}
    <div class="wrap"><div class="plaque"><p class="level">Step ${s.n} of ${STAGES.length}</p><h1>${s.title}</h1><p>${s.goal}</p></div></div>
  </section>
  <section class="wrap stagebody">
    ${!open ? `<div class="note"><h2>This step is locked</h2><p>Pass the Step ${s.n - 1} check to open it. If you already know that step, take the check now.</p><div class="row"><a class="btn" href="#check-${s.n - 1}">Take the Step ${s.n - 1} check</a><a class="btn quiet" href="#step-${s.n - 1}">See Step ${s.n - 1}</a></div></div>` : ""}
    <h2>Lessons</h2>
    <ol class="trail">${s.lessons.map(id => { const l = byId(id), d = save.done[id]; return `<li class="${d ? "done" : id === cur ? "cur" : ""}">
      <${open ? `a href="#${id}"` : "div"} class="step"><span class="thumb">${thumb(l)}</span><span><strong>${titleOf(l)}</strong><small>${about(l)}</small></span></${open ? "a" : "div"}></li>`; }).join("")}
      <li class="${save.steps[s.n] ? "done" : !cur ? "cur" : ""}"><a href="#check-${s.n}" class="step flag"><span class="thumb">${svg("0 0 64 64", `<path d="M16 56V10M16 12c12-7 20 7 34 0v24c-14 7-22-7-34 0"/>`)}</span><span><strong>Step ${s.n} check</strong><small>${save.steps[s.n] ? "Passed" : "Get 9 of 10 right to pass"}</small></span></a></li>
    </ol>
    <h2>Still to be added</h2><ul class="topics">${s.later.map(t => `<li>${t}</li>`).join("")}</ul>
    ${said(s.quote)}
    <div class="ending"><div><h2>By the end</h2><p>${s.end}</p></div></div>
    <div class="row"><a class="btn quiet" href="#home">Back to the road map</a></div>
  </section>`);
}

const top_ = (id, right) => { const s = stageOf(id); return `<div class="top"><a href="#step-${s.n}">Leave lesson</a><span>${right}</span></div>`; };
const dots = (i, n) => `<div class="dots" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? "past" : k === i ? "now" : ""}"></i>`).join("")}</div>`;
const finish = id => () => { save.done[id] = 1; store(); };

/* ---------- Idea lessons ---------- */
function learn(l) {
  const { pages, quiz } = LEARN[l.id];
  let i = 0;
  const page = () => {
    const p = pages[i];
    show(`
    <section class="study wrap">
      ${top_(l.id, `${l.title}: ${i + 1} of ${pages.length}`)}${dots(i, pages.length)}
      <article class="card idea">
        <div class="show">${p.signs ? stage("The signer shows an example") + (p.gloss ? glossRow(p.gloss) : "") : p.pair ? pairBox(p.pair) : `<div class="plate2">${ART[p.art]()}</div>`}</div>
        <div class="say">${p.part >= 0 ? `<p class="level">Part ${p.part + 1} of 5</p>` : ""}<h1>${p.title}</h1><p>${p.text}</p></div>
      </article>
      <div class="row"><button class="btn quiet" id="back" ${i ? "" : "disabled"}>Back</button><button class="btn" id="next">${i < pages.length - 1 ? "Next" : "Start the quiz"}</button></div>
    </section>`);
    if (p.signs) perform(p.signs, p.gloss && lightUp());
    if (p.pair) performPair(p.pair);
    if (p.art === "choose") {
      const b = [...view.querySelectorAll(".choose button")], mark = () => b.forEach(x => x.setAttribute("aria-pressed", save.lefty !== undefined && !!x.dataset.left === !!save.lefty));
      b.forEach(x => x.addEventListener("click", () => { save.lefty = !!x.dataset.left; store(); mark(); }));
      mark();
    }
    on("back", () => { i--; page(); });
    on("next", () => { if (i < pages.length - 1) { i++; page(); } else ideaQuiz(); });
    $("next").focus({ preventScroll: true });
  };
  const ideaQuiz = () => quizRun(shuffle(quiz).map(ideaQuestion), { title: titleOf(l), back: "#step-" + stageOf(l.id).n, then: l });
  page();
}

/* ---------- Sign lessons: letters and words ---------- */
const signCard = id => {
  const letter = isLetter(id), tip = tipOf(id);
  return `<article class="card ${letter ? "" : "word"}">
        ${letter ? `<div class="plate">${pic(id, "Hand sign for the letter " + id)}${SEEN(id) ? `<small>${SEEN(id)}</small>` : ""}</div>` : stage("The signer shows " + nameOf(id))}
        <div class="say">
          <h1>${nameOf(id)}</h1>
          ${letter ? `<p>${LETTERS[id]}</p>` : ""}
          ${tip ? `<p class="tip">${tip}</p>` : ""}
          ${letter ? "" : `<p><a href="${WORDS[id].video}" target="_blank" rel="noopener">${/\.com\/$/.test(WORDS[id].video) ? "Look up a real signer" : "Watch a real signer"} on ${{ handspeak: "Handspeak", lifeprint: "Lifeprint", signingtime: "Signing Time", ava: "Ava" }[WORDS[id].video.match(/(\w+)\.(com|me)/)[1]]}</a></p>`}
          <p class="try">${letter ? "Now make it with your own hand." : "Watch it, then sign along."}</p>
        </div>
      </article>`;
};
/* First letters: the learner types their name and learns only those */
function nameLesson(l) {
  show(`
  <section class="study wrap">
    ${top_(l.id, l.title)}
    <h1 class="ask">What's your name?</h1>
    <p>You will learn only the letters in it. The rest of the alphabet comes later, a few letters at a time.</p>
    <div class="speller"><label for="mine">Your first name</label><input id="mine" maxlength="12" autocomplete="off" spellcheck="false"><button id="next" class="btn">Learn my letters</button></div>
    <p id="say" role="status"></p>
  </section>`);
  const box = $("mine"), clean = () => [...box.value.toUpperCase()].filter(c => c in LETTERS).join("");
  box.value = save.name || ""; box.focus({ preventScroll: true });
  const go = () => {
    const n = clean();
    if (!n) { $("say").textContent = "Type your name with the letters A to Z."; return; }
    save.name = save.word = n;
    // Once later letters have been learned, their groups stay as they were
    if (!LESSONS.some(x => x.kind === "letter" && save.done[x.id])) save.own = n;
    store(); lesson(l);
  };
  on("next", go); box.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
}

/* ---------- The sentence at the end of a lesson: learn it, build it, understand it ---------- */
const fill = t => t.replaceAll("{me}", pretty(myName()));
const tokens = a => a.map(x => x === "#ME" ? "#" + myName() : x);
function spellWord(l) {
  const met = metBy(l.id), now = itemsOf(l), fits = SPELL.filter(w => [...w].every(c => met.includes(c)) && [...w].some(c => now.includes(c)));
  return fits.sort((a, b) => b.length - a.length)[Math.floor(Math.random() * Math.min(4, fits.length))];
}
function sentence(l) {
  const word = l.kind === "letter" ? spellWord(l) : "", s = SENTENCES[l.id];
  if (!s && !word) { finish(l.id)(); location.hash = "#step-" + stageOf(l.id).n; return; }
  const signs = word ? ["#" + word] : tokens(s.say[0]), english = word ? pretty(word) : fill(s.say[1]), mood = word ? "smile" : s.mood;
  const parts = word ? [...word] : signs, again = !!save.done[l.id], head = top_(l.id, word ? "Your word" : "Your sentence");
  const fresh = word || again ? [] : s.fresh || [];
  let f = 0;
  const teach = () => {
    if (f >= fresh.length) return watch();
    const id = fresh[f];
    show(`<section class="study wrap">${head}<p class="level">One more sign for your sentence</p>${signCard(id)}<div class="row"><button class="btn" id="next">${f < fresh.length - 1 ? "Next sign" : "See the sentence"}</button></div></section>`);
    perform([id]); on("next", () => { f++; teach(); }); $("next").focus({ preventScroll: true });
  };
  const watch = () => {
    show(`<section class="study wrap talk">${head}
      <h1 class="ask">${word ? "You can spell a new word" : "You can sign a full sentence"}</h1>
      ${stage("The signer says: " + english)}${glossRow(signs.map(nameOf))}<p class="english">${english}</p>
      <p>${mood === "query" ? "It is a question, so the eyebrows go up. " : ""}Sign along until it feels easy.</p>
      <div class="row"><button class="btn" id="next">Now build it yourself</button></div></section>`);
    perform(signs, lightUp(), mood); on("next", build); $("next").focus({ preventScroll: true });
  };
  const build = () => {
    const met = metBy(l.id), extra = shuffle(met.filter(x => isLetter(x) === !!word && !parts.includes(x))).slice(0, word ? 3 : 2);
    const tiles = shuffle([...parts, ...extra]), picked = [];
    show(`<section class="study wrap talk">${head}
      <h1 class="ask">${word ? "Spell" : "Sign"}: ${english}</h1><p>Tap the ${word ? "hands" : "signs"} in the right order.</p>
      <ol class="${word ? "answer" : "line"}" id="line" aria-label="Your answer"></ol>
      <div class="${word ? "hands" : "tiles"}" id="tiles">${tiles.map((t, n) => `<button data-n="${n}"${word ? ` aria-label="Hand ${n + 1}"` : ""}>${word ? pic(t, "") : nameOf(t)}</button>`).join("")}</div>
      <p id="say" class="verdict" role="status"></p>
      <div class="row"><button class="btn" id="check">Check</button><button class="btn quiet" id="undo">Undo</button><button class="btn quiet" id="look">Watch again</button></div></section>`);
    const draw = () => {
      $("line").innerHTML = picked.map(n => `<li>${word ? pic(tiles[n], "Hand you chose") : nameOf(tiles[n])}</li>`).join("") || `<li class="none">Your ${word ? "word" : "sentence"} appears here</li>`;
      view.querySelectorAll("#tiles button").forEach(b => { b.disabled = picked.includes(+b.dataset.n); });
      $("check").disabled = $("undo").disabled = !picked.length;
    };
    $("tiles").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { picked.push(+b.dataset.n); $("say").textContent = ""; draw(); } });
    on("undo", () => { picked.pop(); draw(); }); on("look", watch);
    on("check", () => {
      if (picked.map(n => tiles[n]).join() === parts.join()) return word ? end() : test();
      $("say").textContent = "Not yet. Change the order, or watch it again.";
    });
    draw();
  };
  const test = () => quizRun([sentenceQuestion(l)], { title: "Your sentence", back: "#step-" + stageOf(l.id).n, after: end });
  const end = () => {
    finish(l.id)();
    const next = nextStep();
    show(`<section class="study wrap end talk">${stage("The signer says: " + english)}
      <h1>${word ? "You can spell" : "You can say"}: ${english}</h1>
      <div class="row"><a class="btn" href="${next.href}">Next: ${next.text}</a><a class="btn quiet" href="#step-${stageOf(l.id).n}">Back to the step</a></div></section>`);
    perform(signs, null, mood);
  };
  teach();
}
function sentenceQuestion(l) {
  const [a, right, wrong, face] = SENTENCES[l.id].test, signs = tokens(a), mood = face === "ask" ? "ask" : face || SENTENCES[l.id].mood;
  return {
    ask: "What does this sentence mean?", answer: right, long: true, options: shuffle([right, ...wrong]).map(o => [o, fill(o)]),
    show: stage("The signer shows a sentence"), run: () => perform(signs, null, mood),
    why: `The signs are ${signs.map(x => nameOf(x).toUpperCase()).join(", ")}.`, again: () => sentenceQuestion(l)
  };
}

function lesson(l) {
  const items = itemsOf(l), met = metBy(l.id);
  let i = 0;
  const card = () => {
    const id = items[i];
    show(`
    <section class="study wrap">
      ${top_(l.id, `${titleOf(l)}: ${i + 1} of ${items.length}`)}${dots(i, items.length)}
      ${signCard(id)}
      <div class="row"><button class="btn quiet" id="back" ${i ? "" : "disabled"}>Back</button><button class="btn" id="next">${i < items.length - 1 ? "Next sign" : "Start the quiz"}</button></div>
    </section>`);
    if (!isLetter(id)) perform([id]);
    on("back", () => { i--; card(); });
    on("next", () => {
      if (i < items.length - 1) { i++; card(); }
      else quizRun(shuffle(items).map((id, n) => signQuestion(id, n % 2 === 1, like(id, met))), { title: titleOf(l), back: "#step-" + stageOf(l.id).n, then: l });
    });
    $("next").focus({ preventScroll: true });
  };
  card();
}

/* ---------- Questions ----------
   Each has: ask (the heading), show (the picture), run (starts a movement), options, answer, why, key (for practice), again (another version). */
const others = (id, pool, n = 3) => shuffle(pool.filter(x => x !== id)).slice(0, n);
function signQuestion(id, flip, pool) {
  const letter = isLetter(id), pictures = letter && flip;
  const opts = shuffle([id, ...others(id, pool || Object.keys(letter ? LETTERS : WORDS))]);
  return {
    key: id, answer: id, pictures, options: opts.map(o => [o, pictures ? "" : nameOf(o)]),
    ask: pictures ? `Which hand is ${id}?` : letter ? "Which letter is this?" : "Which sign is this?",
    show: pictures ? "" : letter ? `<div class="plate small">${pic(id, "Hand sign to identify")}</div>` : stage("The signer shows a sign to identify"),
    run: letter ? null : () => perform([id]),
    why: letter ? `This is ${id}. ${LETTERS[id]}` : `This is ${nameOf(id)}.`,
    again: () => signQuestion(id, !flip, pool)
  };
}
function ideaQuestion(q) {
  return {
    ask: q.q, answer: q.a, options: shuffle([q.a, ...q.w]).map(o => [o, o]), long: true,
    show: q.pair ? pairBox(q.pair) : q.signs ? stage("The signer shows an example") : "",
    run: q.pair ? () => performPair(q.pair) : q.signs ? () => perform(q.signs) : null,
    why: q.why, again: () => ideaQuestion(q)
  };
}
function nameQuestion(row) {
  const name = row[0];
  return {
    ask: "Which name is this?", answer: name, options: shuffle(row).map(o => [o, o[0] + o.slice(1).toLowerCase()]),
    show: `<div class="plate small reel"><div id="reel"></div></div><div class="row mid"><button class="btn quiet" id="replay">Play again</button><button class="btn quiet" id="gentle" aria-pressed="${slow}">Slow</button></div>`,
    run: () => {
      const play = () => {
        clearInterval(timer);
        let i = 0;
        const step = () => { const r = $("reel"); if (!r) return clearInterval(timer); r.innerHTML = i % 6 === 5 || i / 6 >= name.length ? "" : pic(name[Math.floor(i / 6)], "A hand letter"); r.className = i === 0 || i % 6 ? "" : "tick"; if (i++ >= name.length * 6) clearInterval(timer); };
        step(); timer = setInterval(step, slow ? 280 : 160);
      };
      on("replay", play); on("gentle", () => { slow = !slow; $("gentle").setAttribute("aria-pressed", slow); play(); });
      play();
    },
    why: `The letters were ${name.split("").join(", ")}.`, again: () => nameQuestion(row)
  };
}

/* ---------- Quiz ----------
   In a lesson, missed questions come back until they are right. In a step check, each is asked once. */
function quizRun(questions, { title, back, then, after, exam }) {
  const queue = [...questions], total = questions.length, missed = [];
  let first = 0, cleared = 0, asked = 0;
  const ask = () => {
    if (!queue.length) return end();
    const q = queue.shift(); asked++;
    show(`
    <section class="study wrap">
      <div class="top"><a href="${back}">${exam ? "Leave check" : "Leave quiz"}</a><span>${title}: ${exam ? `question ${asked} of ${total}` : `${cleared} of ${total} correct`}</span></div>
      <div class="bar" aria-hidden="true"><i style="width:${(exam ? asked - 1 : cleared) / total * 100}%"></i></div>
      <h1 class="ask">${q.ask}</h1>${q.show}
      <div class="opts ${q.pictures ? "pics" : q.long ? "long" : ""}">${q.options.map(([v, t], n) => `<button data-n="${n}">${q.pictures ? pic(v, "Hand " + (n + 1)) : t}</button>`).join("")}</div>
      <p id="say" class="verdict" role="status"></p>
      <div class="row"><button class="btn" id="go" hidden>Continue</button></div>
    </section>`);
    if (q.run) q.run();
    const buttons = [...view.querySelectorAll(".opts button")], val = b => q.options[b.dataset.n][0];
    buttons.forEach(b => b.addEventListener("click", () => {
      const ok = val(b) === q.answer;
      buttons.forEach(x => { x.disabled = true; if (val(x) === q.answer) x.classList.add("yes"); });
      if (!ok) b.classList.add("nope");
      if (ok) { cleared++; if (!q.second) first++; }
      else { missed.push(q); if (!exam) queue.push({ ...q.again(), second: true }); }
      if (q.key) { const box = ok ? save.right : save.wrong; box[q.key] = (box[q.key] || 0) + 1; store(); }
      $("say").textContent = (ok ? "Correct. " : "Not quite. ") + (ok && q.key ? "" : q.why) + (ok || exam ? "" : " You will see this one again.");
      $("go").hidden = false; $("go").focus({ preventScroll: true });
      if ($("go").getBoundingClientRect().bottom > innerHeight) $("go").scrollIntoView({ block: "end" });
    }));
    on("go", ask);
  };
  const end = () => {
    if (exam) return exam(first, total, missed);
    if (after) return after();
    const next = nextStep();
    show(`
    <section class="study wrap end">
      <h1>${first === total ? "All correct the first time" : "Well done"}</h1>
      <p>You got ${first} of ${total} right on the first try.${then ? then.kind === "letter" ? " Now use your letters in a word." : " Now put your signs together in a sentence." : ""}</p>
      <div class="row">${then ? `<button class="btn" id="on">${then.kind === "letter" ? "Spell a word" : "Make a sentence"}</button>` : `<a class="btn" href="${next.href}">Next: ${next.text}</a>`}<a class="btn quiet" href="${back}">${then ? "Stop here" : "Back"}</a></div>
    </section>`);
    if (then) { on("on", () => sentence(then)); $("on").focus({ preventScroll: true }); }
  };
  ask();
}

/* ---------- Step check: 10 questions, 9 right to pass ---------- */
const PASS = 9, TEN = 10;
function checkQuestions(s) {
  const kinds = s.lessons.map(byId), met = metBy(s.lessons[s.lessons.length - 1]), has = k => kinds.some(l => l.kind === k);
  const sign = (id, n) => signQuestion(id, isLetter(id) && n % 2 === 0, like(id, met));
  const list = shuffle(kinds.filter(l => SENTENCES[l.id])).slice(0, 2).map(sentenceQuestion);
  if (has("alike")) list.push(...shuffle(ALIKE).slice(0, 2).map(g => signQuestion(g[Math.floor(Math.random() * g.length)], false, g)));
  if (has("read")) list.push(...shuffle(NAMES).slice(0, 2).map(nameQuestion));
  const ideas = shuffle(kinds.flatMap(l => LEARN[l.id] ? LEARN[l.id].quiz : SCENES[l.id] || [])).map(ideaQuestion), mine = shuffle(kinds.flatMap(teaches));
  if (ideas.length) list.push(...mine.slice(0, 2).map(sign), ...ideas);
  else {
    // Signs and letters of this step, then some from earlier steps, then this step once more
    const before = shuffle(met.filter(x => !mine.includes(x)));
    list.push(...[...mine, ...before, ...shuffle(mine)].map(sign));
  }
  return shuffle(list.slice(0, TEN));
}
function check(s) {
  const run = () => quizRun(checkQuestions(s), {
    title: `Step ${s.n} check`, back: "#step-" + s.n,
    exam: (score, total, missed) => {
      const pass = score >= PASS, next = STAGES[s.n];
      if (pass) { save.steps[s.n] = 1; store(); }
      show(`
      <section class="study wrap end">
        ${pass ? scenery(s) : ""}
        <h1>${pass ? `You passed Step ${s.n}` : "Not yet"}</h1>
        <p>You got ${score} of ${total} right. ${pass ? s.end : `You need ${PASS} to pass. Look at these again, then come back.`}</p>
        ${missed.length ? `<h2>To review</h2><ul class="review">${missed.map(q => `<li><strong>${q.key && q.pictures ? "Letter " + q.key : q.ask}</strong> ${q.why}</li>`).join("")}</ul>` : ""}
        <div class="row">${pass ? `${next ? `<a class="btn" href="#step-${next.n}">Open Step ${next.n}: ${next.title}</a>` : ""}` : `<button class="btn" id="retry">Try the check again</button><a class="btn quiet" href="#step-${s.n}">Review the lessons</a>`}<a class="btn quiet" href="#home">See the road map</a></div>
      </section>`);
      if (!pass) on("retry", run);
    }
  });
  show(`
  <section class="study wrap end">
    ${scenery(s)}
    <h1>Step ${s.n} check: ${s.title}</h1>
    <p>Ten questions, each asked once. Get ${PASS} right to pass${s.n < STAGES.length ? ` and open Step ${s.n + 1}` : ""}.${s.n > 2 && s.n < 8 ? " Some are from earlier steps." : ""} You can try as many times as you like.</p>
    <div class="row"><button class="btn" id="begin">Begin</button><a class="btn quiet" href="#step-${s.n}">Not yet</a></div>
  </section>`);
  on("begin", run);
}

/* ---------- Conversation: the signer asks, you answer in hand letters ---------- */
function talk(l) {
  const known = [...new Set([...(save.name || "")])], rest = shuffle(Object.keys(LETTERS).filter(c => !known.includes(c)));
  // Only the letters of their name, with a few others mixed in
  let name = [], letters = shuffle(known.length ? [...known, ...rest.slice(0, 4)] : rest), hint = false;
  const leave = `<div class="top"><a href="#step-2">Leave conversation</a></div>`;
  const screen = (part, extra, after = "") => {
    const t = TALK[part];
    show(`<section class="study wrap talk">${leave}${stage("The signer says: " + t.say)}${glossRow(t.signs.map(s => s[1]))}<h1 class="ask" id="said"></h1>${extra}</section>`);
    $("said").textContent = t.say + after;
    perform(t.signs.map(s => s[0]), lightUp());
  };
  const spelled = () => name.map(c => `<li>${pic(c, "Hand sign for " + c)}<b>${c}</b></li>`).join("");
  const said = () => pretty(name.join(""));
  const hello = () => { screen("hello", `<p>Sign it back, then go on.</p><div class="row"><button class="btn" id="next">I said hello</button></div>`); on("next", ask); };
  const ask = () => {
    screen("ask", `
      <p>Answer in sign. Tap the hands that spell your name.</p>
      <ol class="answer" id="answer" aria-label="Your answer"></ol>
      <div class="row"><button class="btn" id="next">That's my name</button><button class="btn quiet" id="undo">Undo</button><button class="btn quiet" id="hint">Show the letters</button></div>
      <div class="hands" id="hands">${letters.map(l => `<button data-l="${l}">${pic(l, "")}<b>${l}</b></button>`).join("")}</div>`);
    const hands = $("hands"), draw = () => {
      $("answer").innerHTML = name.map(c => `<li>${pic(c, hint ? c : "Hand sign you chose")}</li>`).join("") || `<li class="none">Your name appears here</li>`;
      $("next").disabled = $("undo").disabled = !name.length;
      hands.classList.toggle("hint", hint); $("hint").textContent = hint ? "Hide the letters" : "Show the letters";
      hands.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-label", hint ? b.dataset.l : "Hand " + (n + 1)));
    };
    hands.addEventListener("click", e => { const b = e.target.closest("button"); if (b && name.length < 12) { name.push(b.dataset.l); draw(); } });
    on("undo", () => { name.pop(); draw(); }); on("hint", () => { hint = !hint; draw(); }); on("next", confirmName);
    draw();
  };
  const confirmName = () => {
    show(`<section class="study wrap talk">${leave}<h1 class="ask">You signed ${said()}</h1><ol class="spelled">${spelled()}</ol><p>Is that your name?</p>
      <div class="row"><button class="btn" id="yes">Yes, that's me</button><button class="btn quiet" id="fix">No, let me fix it</button></div></section>`);
    on("yes", reply); on("fix", ask);
  };
  const reply = () => {
    
    screen("reply", `<ol class="spelled">${spelled()}</ol><div class="row"><button class="btn" id="on">Make a sentence</button></div>`, `, ${said()}!`);
    on("on", () => sentence(l));
  };
  hello();
}

/* ---------- Practice: ten signs, the ones missed most often first ---------- */
function practice() {
  const known = learned();
  if (known.length < 4) {
    const next = nextStep();
    show(`<section class="study wrap end"><h1>Nothing to practice yet</h1><p>Letters and signs show up here after you learn them on the trail.</p><div class="row"><a class="btn" href="${next.href}">Continue: ${next.text}</a></div></section>`);
    return;
  }
  const need = id => (save.wrong[id] || 0) * 2 - (save.right[id] || 0) + Math.random() * 2;
  const picked = known.map(id => [need(id), id]).sort((a, b) => b[0] - a[0]).slice(0, 10).map(x => x[1]);
  quizRun(shuffle(picked).map((id, n) => signQuestion(id, n % 2 === 1, like(id, known))), { title: "Practice", back: "#home" });
}

/* ---------- About ---------- */
function about() {
  const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  show(`
  <section class="wrap about">
    <h1>About this app</h1>
    <p class="lead">A little beginning to a new way of communicating.</p>
    <p>This app is a free introduction to American Sign Language (ASL), designed for anyone starting from absolute zero.</p>
    <p>You don’t need any prior knowledge, just curiosity and a willingness to learn.</p>
    <p>One important thing to remember: an app can introduce you to signs, help you practise, and track your progress, but it cannot see or correct your signing. Learning from Deaf teachers and signers is an important part of your journey. Whenever possible, learn from the community itself.</p>
    <h2>Where the signs come from</h2>
    <p>I want you to know where the learning materials come from and how they were created.</p>
    <ul>
      <li><b>Hand alphabet illustrations:</b> Adapted from drawings available on ${link("https://commons.wikimedia.org/wiki/File:Sign_language_A.svg", "Wikimedia Commons")}.</li>
      <li><b>Animated signers:</b> Adapted from two character rigs by Blender Studio, ${link("https://studio.blender.org/characters/rain/v2/", "Rain")} and ${link("https://studio.blender.org/characters/snow/v3/", "Snow")} (© Blender Foundation | studio.blender.org), shared under the ${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")} license. We gave them new clothes, adjustable skin tones and a lighter format for this app. Their hand shapes are adapted from the ${link("https://github.com/immersive-web/webxr-input-profiles", "WebXR Input Profiles")} hand model, shared by Amazon under the MIT License.</li>
      <li><b>Sign movements and descriptions:</b> Developed with reference to published learning resources, including ${link("https://www.lifeprint.com/", "Lifeprint (ASL University)")}, ${link("https://signingtime.com/blogs/dictionary", "Signing Time")}, ${link("https://www.handspeak.com/", "Handspeak")}, and other sign-language guides.</li>
    </ul>
    <p>ASL signs can vary across regions and communities. The signs presented here are an introduction, not a representation of every variation.</p>
    <h2>Learning about ASL and Deaf culture</h2>
    <p>The educational information about ASL and Deaf culture draws on resources from:</p>
    <ul>
      <li>${link("https://www.nidcd.nih.gov/health/american-sign-language", "National Institute on Deafness and Other Communication Disorders")}</li>
      <li>${link("https://lifeprint.com/asl101/topics/parameters-asl.htm", "Lifeprint – ASL Parameters")}</li>
      <li>${link("https://www.history.com/articles/american-sign-language-origins", "History.com – Origins of American Sign Language")}</li>
      <li>${link("https://www.kent.edu/mcls/translation-ma/blog/evolution-of-ASL", "Kent State University")}</li>
      <li>${link("https://blog.asldeafined.com/2025/04/deaf-culture-etiquette/", "ASLdeafined – Deaf Culture and Etiquette")}</li>
    </ul>
    <p>Every quotation is reproduced word for word from its linked source.</p>
    <p><b>A note on authenticity:</b> This version of the app has not yet been reviewed by a Deaf ASL teacher. I hope to have it reviewed by members of the Deaf community as the project develops.</p>
    <h2>A note about signing hands</h2>
    <p>The illustrated hand alphabet uses a right hand as its reference.</p>
    <p>If you’re left-handed, you can sign with your left hand by mirroring the illustrations.</p>
    <h2>Your birthday 🎂</h2>
    <p>Learning deserves a little celebration, too!</p>
    <p>Tell us your birthday, and your animated signer will wish you a happy birthday when your special day arrives.</p>
    <div id="born"></div>
    <h2>Your learning journey</h2>
    <p>Every sign you learn brings you one step further.</p>
    <p>Your learning progress is saved locally in your browser, on this device. This means your progress stays on your device rather than being stored in an online account.</p>
    <div class="row"><button class="btn quiet" id="reset">Erase my progress</button></div>
    <p>This will clear your locally saved learning progress.</p>
    <p id="said" role="status"></p>
  </section>`);
  birthdayForm(() => { $("kept").textContent = "Saved."; });
  let armed = false;
  on("reset", () => {
    const b = $("reset");
    if (!armed) { armed = true; b.textContent = "Tap again to erase"; return; }
    save = fresh(); store(); armed = false; b.textContent = "Erase my progress"; $("said").textContent = "Your progress is erased.";
  });
}

function route() {
  const h = location.hash.slice(1), l = byId(h), m = h.match(/^(step|check)-(10|[1-9])$/), s = m && STAGES[m[2] - 1];
  document.querySelectorAll("nav a").forEach(a => {
    const here = a.hash === "#" + (h === "practice" || h === "about" ? h : "home");
    here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  const say = h.startsWith("say-") && byId(h.slice(4));
  if (say && save.done[say.id]) sentence(say);
  else if (l) {
    const st = stageOf(l.id);
    if (!isOpen(st)) return stepPage(st);
    ({ learn, letter: lesson, word: lesson, talk, name: nameLesson,
      alike: () => quizRun(shuffle(ALIKE).map(g => signQuestion(g[Math.floor(Math.random() * g.length)], false, g)), { title: l.title, back: "#step-9", then: l }),
      scene: () => quizRun(SCENES[l.id].map(ideaQuestion), { title: l.title, back: "#step-9", then: l }),
      read: () => quizRun(shuffle(NAMES).slice(0, 6).map(nameQuestion), { title: l.title, back: "#step-9", then: l })
    })[l.kind](l);
  }
  else if (m && m[1] === "check") check(s);
  else if (m) stepPage(s);
  else if (h === "practice") practice();
  else if (h === "about") about();
  else home();
}
addEventListener("hashchange", route);
route();
}
