// Mercusoar clickable prototype. Simulates the hub in the page: no network.
// Screens mirror the real app v0.5.2 (app/src/screens and app/src/components):
// same markup, class names and words. Only the session summary is planned.

const LOGO = '<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 7 L3 3 L3 11 Z" fill="#ffc857" opacity=".55"/><path d="M16 7 L29 3 L29 11 Z" fill="#ffc857" opacity=".55"/><rect x="13" y="5" width="6" height="5" rx="1" fill="#ffc857"/><path d="M12 10 H20 L22 28 H10 Z" fill="#f7f9fb"/><path d="M11.4 16 H20.6 L20.9 19 H11.1 Z" fill="#13a89e"/><path d="M4 29 Q8 27 12 29 T20 29 T28 29" stroke="#13a89e" stroke-width="2" fill="none"/></svg>';
const ME = 14;
const MAX_QUESTION = 200;
const MAX_HINT = 300;
const STEPS = [
  { key: "send", label: "1 Send a Flare" },
  { key: "claim", label: "2 “I’ll take it”" },
  { key: "see", label: "3 See screen" },
  { key: "allow", label: "4 Student allows" },
  { key: "hint", label: "5 Send a hint" },
  { key: "control", label: "6 Request control" },
  { key: "allowControl", label: "7 Student allows control" },
  { key: "fix", label: "8 Fix it on their PC" },
  { key: "resolve", label: "9 Resolved" },
  { key: "summary", label: "10 Session summary", planned: true },
];

let S;
function reset() {
  const now = Date.now();
  S = {
    nextId: 3,
    flares: [
      { id: 1, pc: 22, task: 2, question: "Why does my flexbox not center the div?", created: now - 95000, claimedBy: null },
      { id: 2, pc: 6, task: 5, question: "the image path is broken", created: now - 41000, claimedBy: "Back" },
    ],
    student: "form", // form | waiting | helped | resolved
    question: "", task: "", needQuestion: false,
    // Beam, as the assistant sees it: null | asking | viewing | declined | ended
    beam: null, beamReason: null,
    control: "off", controlReason: null, // off | asking | on
    locked: false, // in control, with the keyboard and mouse on the student's PC
    hint: null, // last hint sent
    barCompact: false, // the student minimized the sharing bar
    assistMin: false, // the assistant minimized the Beam view
    zoom: "fit", fixed: false,
    exported: null, // { flares, note }: the last Logbook export (simulated)
    view: "console", projector: null, done: new Set(), log: [],
    confirm: null, // null | "cancel" | { release: id }: asking before an action that can't be undone
  };
  render();
}

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const mine = () => S.flares.find((f) => f.pc === ME);
const position = () => S.flares.findIndex((f) => f.pc === ME) + 1;
const sharing = () => S.beam === "viewing";
const beamOpen = () => S.beam === "asking" || S.beam === "viewing";
const taskTag = (t) => (t ? `<span class="task-tag">Task ${t}</span>` : "");

function currentStep() {
  for (const s of STEPS) if (!S.done.has(s.key)) return s.key;
  return null;
}

/** End the Beam: both sides hear why, like the hub's beam_end. */
function endBeam(reason, state = "ended") {
  if (!beamOpen()) return;
  S.beam = state; S.beamReason = reason; S.control = "off"; S.barCompact = false;
}

// ---------------- actions
const A = {
  send() {
    const q = document.getElementById("question")?.value.trim().slice(0, MAX_QUESTION) ?? "";
    const t = document.getElementById("task")?.value ?? "";
    S.question = document.getElementById("question")?.value ?? ""; S.task = t;
    // A question is required (the hub ignores a Flare without one).
    if (!q) { S.needQuestion = true; render(); document.getElementById("question")?.focus(); return; }
    const n = Number(t);
    const task = t !== "" && Number.isInteger(n) && n >= 1 && n <= 30 ? n : null;
    S.flares.push({ id: S.nextId++, pc: ME, task, question: q, created: Date.now(), claimedBy: null });
    S.needQuestion = false; S.student = "waiting"; S.done.add("send"); render();
  },
  askCancel() { S.confirm = "cancel"; render(); },
  askRelease(id) { S.confirm = { release: id }; render(); },
  keep() { S.confirm = null; render(); },
  cancel() { S.confirm = null; S.flares = S.flares.filter((f) => f.pc !== ME); S.student = "form"; S.done.delete("send"); render(); },
  claim(id) {
    const f = S.flares.find((x) => x.id === id); if (!f || f.claimedBy) return;
    f.claimedBy = "Front";
    if (f.pc === ME) { S.student = "helped"; S.done.add("claim"); if (S.confirm === "cancel") S.confirm = null; }
    render();
  },
  release(id) {
    const f = S.flares.find((x) => x.id === id); if (!f) return;
    S.confirm = null; f.claimedBy = null;
    if (f.pc === ME) { S.student = "waiting"; endBeam("The Flare was released."); S.done.delete("claim"); }
    render();
  },
  resolve(id) {
    const f = S.flares.find((x) => x.id === id); if (!f) return;
    S.log.push({ wait: Date.now() - f.created, question: f.question, task: f.task });
    S.flares = S.flares.filter((x) => x.id !== id);
    if (f.pc === ME) { endBeam("The Flare was resolved."); S.student = "resolved"; S.done.add("resolve"); }
    render();
  },
  project(id) { const f = S.flares.find((x) => x.id === id); if (f?.question) { S.projector = f.question; render(); } },
  closeProjector() { S.projector = null; render(); },

  // Beam, assistant side
  see() {
    if (beamOpen()) return;
    S.beam = "asking"; S.beamReason = null; S.control = "off"; S.controlReason = null;
    S.hint = null; S.assistMin = false; S.done.add("see"); render();
  },
  stopBeam() { endBeam("Stopped."); render(); },
  closeBeam() { S.beam = null; S.assistMin = false; render(); },
  minimize() { S.assistMin = true; render(); },
  expand() { S.assistMin = false; render(); },
  zoom(z) { S.zoom = z; render(); },
  requestControl() {
    if (!sharing() || S.control !== "off") return;
    S.control = "asking"; S.controlReason = null; S.barCompact = false; S.done.add("control"); render();
  },
  giveBack() { S.control = "off"; S.controlReason = "You gave back control."; render(); },
  sendHint() {
    const t = document.getElementById("beam-hint")?.value.trim().slice(0, MAX_HINT);
    if (!t || !sharing()) return;
    S.hint = t; S.barCompact = false; S.done.add("hint");
    document.getElementById("beam-hint").value = "";
    render();
  },
  // keylock.rs: a tap on Alt leaves and enters; a click on the screen only enters.
  tapAlt() { if (S.control !== "on" || S.assistMin) return; S.locked = !S.locked; render(); },
  fix() { if (S.control !== "on") return; if (!S.locked) return A.tapAlt(); S.fixed = true; S.done.add("fix"); render(); },

  // Beam, student side
  allow() { S.beam = "viewing"; S.done.add("allow"); render(); },
  decline() { S.beam = "declined"; S.beamReason = "The student said no."; render(); },
  studentStop() { endBeam("The student stopped sharing."); render(); },
  barMin() { S.barCompact = true; render(); },
  barShow() { S.barCompact = false; render(); },
  allowControl() { S.control = "on"; S.locked = true; S.done.add("allowControl"); render(); },
  denyControl() { S.control = "off"; S.controlReason = "The student said no to control."; render(); },
  stopControl() { S.control = "off"; S.controlReason = "The student took back control."; render(); },

  // Logbook export. A web page can't open Excel or File Explorer, so it says what the app does.
  exportLogbook() { S.exported = { flares: S.nextId - 1, note: "" }; render(); },
  openFile() { S.exported.note = "In the app, the CSV now opens in Excel, or the PC's app for CSV files."; render(); },
  showFolder() { S.exported.note = "In the app, File Explorer now opens with the CSV selected."; render(); },

  view(v) { S.view = v; if (v === "summary") S.done.add("summary"); render(); },
  again() { S.student = "form"; S.question = ""; S.task = ""; S.fixed = false; S.beam = null; render(); },
};

// Error prevention: ask in place before cancelling or releasing a Flare. The safe choice
// gets focus, so a double click or Enter keeps things as they were; Escape also keeps.
function confirmHTML(q, d, keep, yes, action, id, btn) {
  const idAttr = id === "" ? "" : ` data-id="${id}"`;
  return `<div class="confirm-inline ${btn === "btn-small" ? "confirm-small" : ""}" role="alertdialog" aria-labelledby="cq-${action}" aria-describedby="cd-${action}">
    <p class="confirm-q" id="cq-${action}">${q}</p><p class="confirm-d" id="cd-${action}">${d}</p>
    <div class="confirm-actions"><button class="${btn}" data-a="keep" data-safe>${keep}</button><button class="${btn} btn-danger" data-a="${action}"${idAttr}>${yes}</button></div></div>`;
}

// ---------------- the student's own screen (what Beam shows), simulated
function mockScreen(clickable) {
  const href = S.fixed ? "css/style.css" : "style.css";
  const line6 = `&nbsp;&nbsp;<span class="t">&lt;link</span> <span class="a">rel</span>=<span class="s">"stylesheet"</span> <span class="a">href</span>=<span class="s">"${href}"</span><span class="t">&gt;</span>`;
  const six = clickable && !S.fixed
    ? `<button class="m-line m-bad m-click" data-a="fix" title="Click to put the cursor here and type the fix"><span class="ln">6</span>${line6}</button>`
    : `<div class="m-line ${S.fixed ? "m-good" : "m-bad"}"><span class="ln">6</span>${line6}</div>`;
  return `<div class="mock-desktop zoom-${S.zoom}" aria-hidden="${clickable ? "false" : "true"}">
    <div class="m-title">index.html — task-3-portfolio — Visual Studio Code</div>
    <div class="m-main">
      <div class="m-tree"><p class="m-h">EXPLORER</p><p>▾ css</p><p class="m-in">style.css</p><p>▾ img</p><p class="m-in">profile.jpg</p><p class="m-on">index.html</p></div>
      <div class="m-code">
        <div class="m-line"><span class="ln">3</span><span class="t">&lt;head&gt;</span></div>
        <div class="m-line"><span class="ln">4</span>&nbsp;&nbsp;<span class="t">&lt;meta</span> <span class="a">charset</span>=<span class="s">"UTF-8"</span><span class="t">&gt;</span></div>
        <div class="m-line"><span class="ln">5</span>&nbsp;&nbsp;<span class="t">&lt;title&gt;</span>My Portfolio<span class="t">&lt;/title&gt;</span></div>
        ${six}
        <div class="m-line"><span class="ln">7</span><span class="t">&lt;/head&gt;</span></div>
        <div class="m-line"><span class="ln">8</span><span class="t">&lt;body&gt;</span></div>
        <div class="m-line"><span class="ln">9</span>&nbsp;&nbsp;<span class="t">&lt;header</span> <span class="a">class</span>=<span class="s">"hero"</span><span class="t">&gt;</span></div>
        <div class="m-line"><span class="ln">10</span>&nbsp;&nbsp;&nbsp;&nbsp;<span class="t">&lt;h1&gt;</span>Hi, I'm Nadia<span class="t">&lt;/h1&gt;</span></div>
        <div class="m-line"><span class="ln">11</span>&nbsp;&nbsp;<span class="t">&lt;/header&gt;</span></div>
        <div class="m-line"><span class="ln">12</span>&nbsp;&nbsp;<span class="c">&lt;!-- Task 3: style the hero with css/style.css --&gt;</span></div>
      </div>
      <div class="m-page ${S.fixed ? "m-styled" : ""}"><p class="m-addr">127.0.0.1:5500/index.html</p><h3>Hi, I'm Nadia</h3><p>Computer Science, BINUS</p></div>
    </div>
  </div>`;
}

// ---------------- student
/** The sharing bar (BeamBar in StudentScreen.tsx): the student's window while sharing. */
function barHTML() {
  const controlled = S.control === "on";
  if (S.barCompact) {
    return `<div class="beam-bar beam-bar-mini ${controlled ? "beam-bar-control" : ""}" role="status"><div class="beam-bar-row">
      <span class="beam-dot" aria-hidden="true"></span><strong>${controlled ? "Front has control" : "Screen shared"}</strong>
      <button class="btn-small" data-a="barShow">Show</button><button class="btn-stop" data-a="studentStop">Stop</button></div></div>`;
  }
  let middle = "";
  if (S.control === "asking") {
    middle = `<div class="beam-control-ask" role="alertdialog" aria-labelledby="control-ask-title">
      <p id="control-ask-title"><strong>They also want to use your mouse and keyboard.</strong> <span class="muted">Until you press Stop control. You can still use yours.</span></p>
      <div class="beam-actions"><button class="btn-flare btn-compact" data-a="allowControl">Allow control</button><button class="btn-secondary btn-compact" data-a="denyControl">No thanks</button></div></div>`;
  } else if (controlled) {
    middle = `<div class="beam-control-on"><p class="help">They can click and type on this PC.</p><button class="btn-secondary btn-compact" data-a="stopControl">Stop control</button></div>`;
  }
  const foot = S.hint
    ? `<p class="beam-hint" aria-live="polite"><span class="muted">Hint from Front:</span> ${esc(S.hint)}</p>`
    : S.control === "off" ? `<p class="help">They can only look. Scroll or open files to show them what they need.</p>` : "";
  return `<div class="beam-bar ${controlled ? "beam-bar-control" : ""}" role="status">
    <div class="beam-bar-row"><span class="beam-dot" aria-hidden="true"></span>
      <strong>${controlled ? "The Front assistant is controlling your PC" : "The Front assistant is viewing your screen"}</strong>
      <button class="btn-small" data-a="barMin" title="Make this bar smaller. Stop stays on it.">Minimize</button>
      <button class="btn-stop" data-a="studentStop">Stop</button></div>
    ${middle}${foot}</div>`;
}

function studentHTML() {
  // While sharing, the real app's window becomes a bar on top of the student's own screen.
  if (sharing() && mine()) {
    const tip = S.control === "asking" ? "Press “Allow control” on the bar."
      : S.control === "on" && !S.fixed ? "Now click line 6 in the assistant’s view to fix it on this PC."
      : !S.hint ? "Try Minimize on the bar. Then send a hint from the assistant side."
      : S.control === "off" && !S.done.has("control") ? "Now press “Request control” in the assistant’s view." : "";
    return `<div class="student-desktop">${mockScreen(false)}<div class="bar-host">${barHTML()}</div>
      ${tip ? `<p class="tip tip-float">${tip}</p>` : ""}</div>`;
  }
  const f = mine();
  let card = "";
  if (S.beam === "asking" && f) {
    card = `<div class="status-block beam-consent" role="alertdialog" aria-labelledby="beam-ask-title">
      <p class="status-eyebrow wait">Screen request</p>
      <h1 id="beam-ask-title">The Front assistant wants to see your screen</h1>
      <p class="help">To help with your Flare, they would see your screen live until you press Stop. They can't click or type on your PC, and Mercusoar does not save your screen.</p>
      <div class="beam-actions"><button class="btn-flare" data-a="allow">Allow</button><button class="btn-secondary" data-a="decline">No thanks</button></div>
    </div>`;
  } else if (S.student === "form") {
    card = `<form class="flare-form" data-form="send" novalidate>
      <h1>Stuck? Send a Flare.</h1>
      <p class="help">A lab assistant will help you. Your classmates won't know who asked.</p>
      <label for="task" class="field-label">Task number <span class="muted">(optional)</span></label>
      <input id="task" class="task-input" type="number" inputmode="numeric" min="1" max="30" placeholder="e.g. 3" value="${esc(S.task)}">
      <label for="question" class="field-label">What are you stuck on?</label>
      <textarea id="question" rows="3" maxlength="${MAX_QUESTION}" required placeholder="e.g. my CSS file is not loading"
        ${S.needQuestion ? 'aria-invalid="true" aria-describedby="question-help"' : ""}>${esc(S.question)}</textarea>
      ${S.needQuestion ? `<p id="question-help" class="error">Type a few words about what you're stuck on, so the assistant knows before walking over.</p>` : ""}
      <p class="char-count" id="qcount">${S.question.length}/${MAX_QUESTION}</p>
      <button type="submit" class="btn-flare">Send a Flare</button>
      <p class="tip">Try it: press Send a Flare with the question empty first, then type one.</p>
    </form>`;
  } else if (S.student === "waiting" && f) {
    const pos = position(), ahead = pos - 1;
    card = `<div class="status-block">
      <div class="queue-head-student">
        <p class="queue-number wait" aria-label="Queue number ${pos}"><span class="queue-number-label">Queue</span><strong>#${pos}</strong></p>
        <p class="status-eyebrow wait">Flare sent</p>
      </div>
      <h1>${ahead === 0 ? "You're next in line" : `${ahead} ${ahead === 1 ? "Flare" : "Flares"} ahead of you`}</h1>
      ${f.task ? `<p class="task-tag">Task ${f.task}</p>` : ""}
      <p class="your-question">“${esc(f.question)}”</p>
      ${S.confirm === "cancel"
        ? confirmHTML("Cancel your Flare?", `You'll lose your place in line (#${pos}). A new Flare starts at the back.`, "Keep my Flare", "Yes, cancel it", "cancel", "", "btn-secondary")
        : `<button class="btn-secondary" data-a="askCancel">Cancel my Flare</button>`}
      <p class="tip">Now press “I’ll take it” on PC 14 in the assistant’s queue.</p>
    </div>`;
  } else if (S.student === "helped" && f) {
    const pos = position();
    card = `<div class="status-block">
      <div class="queue-head-student">
        <p class="queue-number ok" aria-label="Queue number ${pos}"><span class="queue-number-label">Queue</span><strong>#${pos}</strong></p>
        <p class="status-eyebrow ok">Help is on the way</p>
      </div>
      <h1>The Front assistant is helping you</h1>
      ${f.task ? `<p class="task-tag">Task ${f.task}</p>` : ""}
      <p class="your-question">“${esc(f.question)}”</p>
      ${!S.done.has("see") ? `<p class="tip">Now press “See screen” on PC 14 in the assistant’s queue.</p>` : ""}
    </div>`;
  } else if (S.student === "resolved") {
    card = `<div class="status-block">
      <p class="status-eyebrow ok">Resolved</p>
      <h1>Glad you're unstuck!</h1>
      <p class="help">An assistant marked your Flare as answered.</p>
      <button class="btn-secondary" data-a="again">Ask another question</button>
      <p class="tip">Open “Session summary” on the assistant side to see the planned summary view.</p>
    </div>`;
  }
  return `<main class="screen">
    <header class="topbar"><span class="brand-small">${LOGO} Mercusoar</span>
      <span class="topbar-right"><span class="pc-pill">PC ${ME}</span><span class="conn conn-connected"><span class="conn-dot"></span>Connected</span></span></header>
    <section class="student-center">
      <div class="card student-card" aria-live="polite">${card}</div>
      <p class="privacy-note">Only the lab assistants can see your PC number. Classmates never see who asked.</p>
    </section></main>`;
}

// ---------------- assistant
function chartHTML() {
  const by = new Map(S.flares.map((f, i) => [f.pc, { f, pos: i + 1 }]));
  const online = new Set([2, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 29, 30, 31, 33, 34, 35, 36, 38, 39]);
  let cells = "";
  for (let pc = 1; pc <= 40; pc++) {
    const admin = pc === 1 ? "Front" : pc === 40 ? "Back" : null;
    const e = by.get(pc);
    if (admin) cells += `<div class="seat seat-admin"><span class="seat-number">${pc}</span><span class="seat-tag">${admin}</span></div>`;
    else if (e) {
      const c = e.f.claimedBy;
      cells += `<div class="seat ${c ? "seat-claimed" : "seat-flare"}"><span class="seat-number">${pc}</span><span class="seat-tag">${c ? c : "#" + e.pos}</span></div>`;
    } else cells += `<div class="seat ${online.has(pc) ? "seat-online" : "seat-offline"}"><span class="seat-number">${pc}</span></div>`;
  }
  return `<p class="front-label">Front of the room</p><div class="lab-chart" style="grid-template-columns:repeat(8,minmax(0,1fr))">${cells}</div>
    <div class="legend"><span><i class="dot dot-online"></i>Online</span><span><i class="dot dot-flare"></i>Flare</span><span><i class="dot dot-claimed"></i>Being helped</span><span><i class="dot dot-admin"></i>Admin PC</span></div>`;
}

function queueHTML() {
  if (!S.flares.length) return `<p class="empty">No Flares right now. Calm seas.</p>`;
  const now = Date.now();
  return `<ol class="queue">${S.flares.map((f, i) => {
    const mineF = f.claimedBy === "Front";
    let actions = "";
    if (!f.claimedBy) actions += `<button class="btn-small btn-amber" data-a="claim" data-id="${f.id}">I'll take it</button>`;
    const asking = mineF && S.confirm && S.confirm.release === f.id;
    if (asking) actions += confirmHTML(`Release PC ${f.pc}?`, "It goes back to the queue in the same place, and the student sees they're waiting again.", "Keep helping", "Release", "release", f.id, "btn-small");
    else if (mineF) {
      actions += `<button class="btn-small btn-teal" data-a="resolve" data-id="${f.id}">Resolved</button><button class="btn-small" data-a="askRelease" data-id="${f.id}">Release</button>`;
      // Only PC 14 is a live window in this prototype, like the real rule "only while that PC is online".
      const can = f.pc === ME && !beamOpen();
      actions += `<button class="btn-small" ${f.pc === ME ? `data-a="see"` : ""} ${can ? "" : "disabled"} title="Ask the student to share their screen with you">See screen</button>`;
    }
    if (f.claimedBy && !mineF) actions += `<span class="muted small">Taken by the ${f.claimedBy} assistant</span>`;
    actions += `<button class="btn-small" data-a="project" data-id="${f.id}">Explain at the front</button>`;
    return `<li class="queue-item ${f.claimedBy ? "claimed" : ""}">
      <div class="queue-head"><span class="queue-pos">#${i + 1}</span><span class="queue-pc">PC ${f.pc}</span>${taskTag(f.task)}
      <span class="queue-wait" data-created="${f.created}">${fmt(now - f.created)}</span>${f.claimedBy ? `<span class="queue-claim">${mineF ? "You" : f.claimedBy}</span>` : ""}</div>
      <p class="queue-question">${esc(f.question)}</p>
      <div class="queue-actions">${actions}</div></li>`;
  }).join("")}</ol>`;
}

function statusText() {
  if (S.beam === "asking") return "Waiting for the student";
  if (S.beam === "viewing") return S.control === "on" ? "In control" : S.control === "asking" ? "Waiting for control approval" : "Viewing";
  return S.beam === "declined" ? "Declined" : "Ended";
}
function waitText() {
  if (S.beam === "asking") return `Asked PC ${ME} to share their screen. Nothing is shown until the student presses Allow.`;
  if (S.beam === "declined") return "The student said no. Walk over, or ask again later.";
  return S.beamReason ?? "The Beam ended.";
}

/** BeamPanel.tsx: the student's screen over the whole window, or minimized to a corner. */
function beamHTML() {
  const live = sharing(), controlling = live && S.control === "on", active = controlling && S.locked;
  const picture = live ? mockScreen(controlling) : `<p class="beam-wait">${waitText()}</p>`;
  const f = S.flares.find((x) => x.pc === ME);
  if (S.assistMin) {
    return `<aside class="beam-mini" aria-label="Beam of PC ${ME}, minimized">
      <p class="beam-mini-head"><strong>PC ${ME}</strong><span class="beam-status beam-${S.beam}">${statusText()}</span></p>
      <button class="beam-mini-screen" data-a="expand" aria-label="Show the screen again">${live ? mockScreen(false) : `<span class="beam-wait">${waitText()}</span>`}</button>
      <div class="beam-mini-actions"><button class="btn-small" data-a="expand">Expand</button>
        ${beamOpen() ? `<button class="btn-small btn-danger" data-a="stopBeam">Stop</button>` : `<button class="btn-small" data-a="closeBeam">Close</button>`}</div></aside>`;
  }
  const zoom = live ? `<div class="beam-zoom" role="group" aria-label="Zoom">${["fit", "100", "150"].map((z) =>
    `<button class="btn-small ${S.zoom === z ? "btn-amber" : ""}" aria-pressed="${S.zoom === z}" data-a="zoom" data-v="${z}">${z === "fit" ? "Fit" : z + "%"}</button>`).join("")}</div>` : "";
  const control = !live ? "" : S.control === "on"
    ? `<button class="btn-small btn-teal" data-a="giveBack">Give back control</button>`
    : `<button class="btn-small" data-a="requestControl" ${S.control === "asking" ? "disabled" : ""} title="Ask the student to let you click and type on their PC">${S.control === "asking" ? "Asking for control…" : "Request control"}</button>`;
  return `<div class="beam-panel" role="dialog" aria-modal="true" aria-labelledby="beam-title">
    <header class="beam-head">
      <h2 id="beam-title">PC ${ME}${taskTag(f?.task)}<span class="beam-status beam-${controlling ? "control" : S.beam}">${statusText()}</span></h2>
      ${zoom}${control}
      <button class="btn-small" data-a="minimize" title="Shrink to a corner and use the queue">Minimize</button>
      ${beamOpen() ? `<button class="btn-stop" data-a="stopBeam">Stop</button>` : `<button class="btn-small" data-a="closeBeam">Close</button>`}
    </header>
    ${controlling ? `<p class="beam-control-note">${active
      ? `Your mouse and keyboard are on PC ${ME}, also the Windows key. Tap <kbd>Alt</kbd> to get out.`
      : `Your mouse and keyboard are back on this PC. Tap <kbd>Alt</kbd> or click the screen to control PC ${ME} again.`}</p>` : ""}
    ${live && S.control === "off" && S.controlReason ? `<p class="beam-control-note muted">${S.controlReason}</p>` : ""}
    <div class="beam-screen ${active ? "controlling" : ""}" ${controlling && !active ? `data-a="tapAlt"` : ""}>${picture}</div>
    ${live ? `<form class="beam-hint-form" data-form="hint">
      <label for="beam-hint" class="field-label">Hint for the student <span class="muted">(only PC ${ME} sees it)</span></label>
      <div class="beam-hint-row"><input id="beam-hint" maxlength="${MAX_HINT}" value="Check the href on line 6: style.css is in the css folder">
        <button type="submit" class="btn-small btn-amber">Send hint</button>
        <button type="button" class="btn-small btn-teal" data-a="resolve" data-id="${f?.id ?? ""}">Resolved</button></div>
      ${S.hint ? `<p class="help">Sent: “${esc(S.hint)}”</p>` : ""}
    </form>` : ""}
  </div>`;
}

function summaryHTML() {
  const waits = S.log.map((l) => l.wait).sort((a, b) => a - b);
  const median = waits.length ? waits[Math.floor((waits.length - 1) / 2)] : 0;
  return `<div class="sum-title"><h1>Session summary</h1><span class="planned-tag">Planned: from the Logbook</span></div>
  <div class="stats"><div class="stat"><b>${S.log.length + S.flares.length}</b><span>Flares this session</span></div>
    <div class="stat"><b>${S.log.length}</b><span>Resolved</span></div>
    <div class="stat"><b>${fmt(median)}</b><span>Median wait</span></div>
    <div class="stat"><b>${S.flares.length}</b><span>Still open</span></div></div>
  <div class="sum-layout"><section class="card"><h2 style="margin:0 0 12px;font-size:1.05rem">Resolved questions</h2>
    <ul class="repeat">${S.log.map((l) => `<li><span>${l.task ? `Task ${l.task}: ` : ""}${esc(l.question)}</span><span>waited ${fmt(l.wait)}</span></li>`).join("") || "<li><span>None resolved yet</span><span></span></li>"}</ul>
    <p class="help" style="margin-top:12px">Simulated session in this prototype. The Logbook already records every Flare and exports it as CSV; this summary view is planned.</p></section></div>`;
}

/** The Logbook part of the hub strip (AssistantScreen.tsx). */
function logbookHTML() {
  const x = S.exported;
  return `<div class="hub-strip"><div class="logbook-strip">
    <span class="muted">Logbook on: every Flare is recorded on this PC.</span>
    <button class="btn-small" data-a="exportLogbook">Export Logbook (CSV)</button>
    ${x ? `<span role="status">Saved ${x.flares} Flare${x.flares === 1 ? "" : "s"} in Documents\\Mercusoar</span>
    <button class="btn-small" data-a="openFile">Open file</button><button class="btn-small" data-a="showFolder">Show in folder</button>` : ""}
    ${x?.note ? `<p class="tip" role="status">${x.note}</p>` : ""}</div></div>`;
}

function assistantHTML() {
  let body;
  if (S.view === "summary") body = summaryHTML();
  else body = `${logbookHTML()}<div class="assistant-layout">
      <section class="card"><h2>Lab Chart</h2>${chartHTML()}</section>
      <section class="card queue-card"><h2>Queue <span class="muted">${S.flares.length} open · ${S.flares.filter((f) => !f.claimedBy).length} waiting</span></h2>${queueHTML()}</section></div>`;
  const beam = S.beam !== null && S.view === "console" ? beamHTML() : "";
  return `<main class="screen">
    <header class="topbar"><span class="brand-small">${LOGO} Mercusoar</span>
      <span class="topbar-right"><span class="pc-pill">Front assistant</span>
      <button class="btn-link" data-a="view" data-v="console">Lab Chart</button>
      <button class="btn-link" data-a="view" data-v="summary">Session summary (planned)</button></span></header>${body}${beam}</main>`;
}

// ---------------- render
function render() {
  const keepQ = document.getElementById("question")?.value;
  const keepT = document.getElementById("task")?.value;
  const keepH = document.getElementById("beam-hint")?.value;
  document.getElementById("student").innerHTML = studentHTML();
  document.getElementById("assistant").innerHTML = assistantHTML();
  if (keepQ !== undefined && document.getElementById("question")) document.getElementById("question").value = keepQ;
  if (keepT !== undefined && document.getElementById("task")) document.getElementById("task").value = keepT;
  if (keepH !== undefined && document.getElementById("beam-hint")) document.getElementById("beam-hint").value = keepH;
  const cur = currentStep();
  document.getElementById("steps").innerHTML = STEPS.map((s) =>
    `<li class="${s.planned ? "planned" : ""} ${S.done.has(s.key) ? "done" : ""} ${s.key === cur ? "now" : ""}">${s.label}${s.planned ? " (planned)" : ""}</li>`).join("");
  document.getElementById("overlay").innerHTML = S.projector
    ? `<div class="projector" role="dialog" aria-modal="true" aria-labelledby="pj"><p id="pj" class="projector-label">${LOGO} A question from the class</p>
       <p class="projector-text">${esc(S.projector)}</p><button class="btn-secondary" data-a="closeProjector" autofocus>Close (Esc)</button></div>` : "";
  if (S.confirm) document.querySelector("[data-safe]")?.focus();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === "view") return A.view(b.dataset.v);
  if (a === "zoom") return A.zoom(b.dataset.v);
  if (b.dataset.id) return A[a](Number(b.dataset.id));
  A[a]?.();
});
document.addEventListener("submit", (e) => {
  const form = e.target.dataset.form;
  if (form === "send") { e.preventDefault(); A.send(); }
  if (form === "hint") { e.preventDefault(); A.sendHint(); }
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "question") return;
  const c = document.getElementById("qcount");
  if (c) c.textContent = `${e.target.value.length}/${MAX_QUESTION}`;
  if (S.needQuestion && e.target.value.trim()) { S.needQuestion = false; S.question = e.target.value; render(); document.getElementById("question").focus(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (S.projector) A.closeProjector();
  else if (S.confirm) A.keep();
});
// A tap on Alt, with no other key in between. In a browser the Windows key and
// Alt+Tab stay with this PC; only the real app can lock them.
let altAlone = false;
document.addEventListener("keydown", (e) => {
  if (e.key !== "Alt") altAlone = false;
  else if (S.control === "on") { altAlone = true; e.preventDefault(); }
});
document.addEventListener("keyup", (e) => {
  if (e.key !== "Alt" || !altAlone) return;
  altAlone = false; e.preventDefault(); A.tapAlt();
});
document.getElementById("reset").addEventListener("click", reset);
// Wait timers count up, like the real console. Only the numbers change, so focus stays put.
setInterval(() => {
  document.querySelectorAll(".queue-wait[data-created]").forEach((n) => { n.textContent = fmt(Date.now() - Number(n.dataset.created)); });
}, 1000);
reset();
