const DEFAULT_PACKAGE = document.querySelector("#app").dataset.packageUrl || "";
const state = { package: null, activityIndex: 0, locale: "en", response: null, checked: false, hint: false, loading: false };
let loadGeneration = 0;

const copy = {
  en: { activity: "Activity", of: "of", check: "Check answer", next: "Next activity", tryAgain: "Try again", restart: "Start again", hint: "Show a hint", complete: "Journey complete", correct: "That reasoning fits.", retry: "Answer not correct yet. Change your answer, then check again.", moveUp: "Move up", moveDown: "Move down", position: "Position", skip: "Skip" },
  ms: { activity: "Aktiviti", of: "daripada", check: "Semak jawapan", next: "Aktiviti seterusnya", tryAgain: "Cuba lagi", restart: "Mula semula", hint: "Tunjukkan petunjuk", complete: "Perjalanan selesai", correct: "Penaakulan itu sesuai.", retry: "Pertimbangkan semula hubungan itu dan cuba lagi.", moveUp: "Alih ke atas", moveDown: "Alih ke bawah", position: "Kedudukan", skip: "Langkau" },
  zh: { activity: "活动", of: "/", check: "检查答案", next: "下一个活动", tryAgain: "再试一次", restart: "重新开始", hint: "显示提示", complete: "学习旅程完成", correct: "这个推理是恰当的。", retry: "重新思考其中的关系，然后再试一次。", moveUp: "上移", moveDown: "下移", position: "位置", skip: "跳过" },
};

const localized = (value) => typeof value === "string" ? value : value?.[state.locale] ?? value?.en ?? "";

let attemptStarted = Date.now();
let visitFailed = false;
const manaSessionChecked = new Set();
function recordAttempt(activity, result) {
  if (typeof HahaLearning === "undefined") return;
  try { HahaLearning.record(localStorage, state.package, activity, {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    result, hint: state.hint, retry: visitFailed, timestamp: new Date().toISOString(),
    durationMs: Date.now() - attemptStarted, locale: state.locale,
  }); } catch (_) { /* Device storage is optional. */ }
  if (result !== "skip") {
    manaSessionChecked.add(activity.id);
    if(typeof HahaMana!=="undefined")HahaMana.answer("physics",state.package.packageId+"/"+activity.id,result==="correct",state.hint||visitFailed);
  }
  if (result === "incorrect") visitFailed = true;
}
function studyActivities() {
  const all = state.package?.activities || [];
  try {
    const ids = [...new Set((new URL(window.location.href).searchParams.get("practice") || "").split(","))].filter(Boolean).slice(0, 5);
    const selected = ids.map(id => all.find(activity => activity.id === id)).filter(Boolean);
    return selected.length ? selected : all;
  } catch (_) { return all; }
}
function addStudyLink(card) {
  const destination = document.querySelector("#app").dataset.catalogUrl;
  if (!destination) return;
  const text = { en: "Back to study space", ms: "Kembali ke ruang belajar", zh: "返回学习空间" };
  card.append(element("a", { className: "study-back", text: text[state.locale], attributes: { href: destination } }));
}
const ACTIVITY_QUERY_KEY = "activity";

function activityIdFromLocation() {
  if (typeof window === "undefined" || !window.location) return "";
  try {
    return new URL(window.location.href).searchParams.get(ACTIVITY_QUERY_KEY) || "";
  } catch (_error) {
    return "";
  }
}

function applyActivityDeepLink(activities) {
  visitFailed = false;
  const requestedId = activityIdFromLocation();
  const requestedIndex = requestedId ? activities.findIndex((activity) => activity.id === requestedId) : -1;
  state.activityIndex = requestedIndex >= 0 ? requestedIndex : 0;
  resetActivity();
}

function syncActivityUrl(activity) {
  if (typeof window === "undefined" || !window.location || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    if (activity?.id) url.searchParams.set(ACTIVITY_QUERY_KEY, activity.id);
    else url.searchParams.delete(ACTIVITY_QUERY_KEY);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  } catch (_error) {
    // Rendering must remain usable even when a host blocks History API access.
  }
}

function element(tag, { className, text, attributes } = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const [name, value] of Object.entries(attributes ?? {})) node.setAttribute(name, value);
  return node;
}

function resetActivity() {
  attemptStarted = Date.now();
  state.response = null;
  state.checked = false;
  state.hint = false;
}

function ensureResponse(activity) {
  if (state.response !== null) return;
  if (activity.type !== "interactive") state.response = null;
  else if (activity.interactionMode === "ordering") state.response = activity.interaction.items.map((item) => item.id).reverse();
  else if (activity.interactionMode === "selection") state.response = [];
  else state.response = {};
}

function sameMembers(actual, expected) {
  return actual.length === expected.length && actual.every((value) => expected.includes(value));
}

function responseComplete(activity) {
  if (activity.type !== "interactive") return state.response !== null;
  if (activity.interactionMode === "selection") return state.response.length > 0;
  if (activity.interactionMode === "ordering") return state.response.length === activity.interaction.items.length;
  return activity.interaction.items.every((item) => state.response[item.id]);
}

function responseCorrect(activity) {
  if (activity.type !== "interactive") return state.response === activity.answerKey.correct;
  const interaction = activity.interaction;
  if (activity.interactionMode === "ordering") {
    return interaction.correctOrder.every((itemId, index) => state.response[index] === itemId);
  }
  if (activity.interactionMode === "selection") return sameMembers(state.response, interaction.correctSelections);
  return interaction.placements.every((placement) => state.response[placement.itemId] === placement.targetId);
}

function renderMcq(card, activity) {
  const choices = element("div", { className: "choices", attributes: { role: "radiogroup", "aria-label": localized(activity.prompt) } });
  for (const option of activity.answerKey.options) {
    const button = element("button", {
      className: "choice",
      text: localized(option.label),
      attributes: { role: "radio", "aria-checked": String(state.response === option.id), tabindex: state.response === option.id || (!state.response && option === activity.answerKey.options[0]) ? "0" : "-1" },
    });
    button.dataset.value = option.id;
    button.addEventListener("click", () => { state.response = option.id; state.checked = false; render(); document.querySelector('.choices [aria-checked="true"]')?.focus?.({preventScroll:true}); });
    button.addEventListener("keydown", event => { const keys=["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"]; if(!keys.includes(event.key))return; event.preventDefault(); const options=activity.answerKey.options,index=options.indexOf(option),step=keys.indexOf(event.key)<2?1:-1; state.response=options[(index+step+options.length)%options.length].id;state.checked=false;render();document.querySelector('.choices [aria-checked="true"]')?.focus?.({preventScroll:true}); });
    choices.append(button);
  }
  card.append(choices);
}

function focusUpdatedChoice(selector, matches) {
  const controls = document.querySelectorAll?.(selector) ?? [];
  for (const control of controls) {
    if (matches(control) && !control.disabled) {
      control.focus?.({ preventScroll: true });
      return true;
    }
  }
  return false;
}

function renderPlacements(card, activity) {
  const interaction = activity.interaction;
  const groups = element("div", { className: "interaction-groups" });
  for (const item of interaction.items) {
    const group = element("div", { className: "interaction-group", attributes: { role: "group", "aria-label": localized(item.label) } });
    group.append(element("p", { className: "interaction-item", text: localized(item.label) }));
    const targets = element("div", { className: "target-choices" });
    for (const target of interaction.targets) {
      const button = element("button", {
        className: "choice target-choice",
        text: localized(target.label),
        attributes: { "aria-pressed": String(state.response[item.id] === target.id), "data-item-id": item.id, "data-target-id": target.id },
      });
      button.addEventListener("click", () => {
        state.response = { ...state.response, [item.id]: target.id };
        state.checked = false;
        render();
        focusUpdatedChoice("#app .target-choice", control => control.dataset.itemId === item.id && control.dataset.targetId === target.id);
      });
      targets.append(button);
    }
    group.append(targets);
    groups.append(group);
  }
  card.append(groups);
}

function renderSelection(card, activity) {
  const choices = element("div", { className: "choices" });
  for (const item of activity.interaction.items) {
    const selected = state.response.includes(item.id);
    const button = element("button", {
      className: "choice",
      text: localized(item.label),
      attributes: { "aria-pressed": String(selected), "data-value": item.id },
    });
    button.addEventListener("click", () => {
      state.response = selected ? state.response.filter((id) => id !== item.id) : [...state.response, item.id];
      state.checked = false;
      render();
      focusUpdatedChoice("#app .choice", control => control.dataset.value === item.id);
    });
    choices.append(button);
  }
  card.append(choices);
}

function renderOrdering(card, activity) {
  const labels = copy[state.locale];
  const byId = Object.fromEntries(activity.interaction.items.map((item) => [item.id, item]));
  const list = element("div", { className: "ordering", attributes: { role: "list", "aria-label": localized(activity.prompt) } });
  state.response.forEach((itemId, index) => {
    const row = element("div", { className: "order-row", attributes: { role: "listitem" } });
    row.append(element("p", { className: "interaction-item", text: `${labels.position} ${index + 1}: ${localized(byId[itemId].label)}` }));
    const controls = element("div", { className: "order-controls" });
    for (const [text, delta] of [[labels.moveUp, -1], [labels.moveDown, 1]]) {
      const button = element("button", { className: "secondary order-control", text, attributes: { "aria-label": `${text}: ${localized(byId[itemId].label)}`, "data-item-id": itemId, "data-delta": String(delta) } });
      button.disabled = index + delta < 0 || index + delta >= state.response.length;
      button.addEventListener("click", () => {
        const reordered = [...state.response];
        [reordered[index], reordered[index + delta]] = [reordered[index + delta], reordered[index]];
        state.response = reordered;
        state.checked = false;
        render();
        const same = direction => control => control.dataset.itemId === itemId && control.dataset.delta === String(direction);
        if (!focusUpdatedChoice("#app .order-control", same(delta))) {
          focusUpdatedChoice("#app .order-control", same(-delta));
        }
      });
      controls.append(button);
    }
    row.append(controls);
    list.append(row);
  });
  card.append(list);
}

function renderResponse(card, activity) {
  ensureResponse(activity);
  if (activity.type !== "interactive") renderMcq(card, activity);
  else if (["classification", "matching"].includes(activity.interactionMode)) renderPlacements(card, activity);
  else if (activity.interactionMode === "ordering") renderOrdering(card, activity);
  else renderSelection(card, activity);
}

function renderVisual(card, activity) {
  if (!activity.visualSpec) return;
  const renderer = globalThis.LearningVisuals ?? globalThis.PhysicsVisuals;
  if (renderer?.renderVisualSpec) {
    card.append(renderer.renderVisualSpec(activity.visualSpec, {
      locale: state.locale,
      plan: activity.visualPlan,
    }));
    return;
  }
  const fallback = element("div", { className: "learning-visual learning-visual--fallback" });
  fallback.setAttribute("role", "img");
  fallback.setAttribute("aria-label", localized(activity.visualSpec.accessibility?.description) || "Learning visual");
  fallback.append(element("p", {
    className: "learning-visual__fallback-text",
    text: localized(activity.visualSpec.accessibility?.description) || "Learning visual",
  }));
  card.append(fallback);
}

function physicsMascot(pose="welcome",extra=""){return element("span",{className:"mascot mascot-phyphy mascot-"+pose+" "+extra,attributes:{"aria-hidden":"true"}});}
function renderComplete(root) {
  try { if(typeof HahaMana!=="undefined" && new URL(window.location.href).searchParams.has("practice"))HahaMana.completeSet("physics",studyActivities().length>0&&studyActivities().every(a=>manaSessionChecked.has(a.id))); }catch(_){}

  syncActivityUrl(null);
  const card = element("section", { className: "card" });
  card.append(
    element("p", { className: "eyebrow", text: localized(state.package.subchapter) }),
    element("h1", { text: studyActivities().length < state.package.activities.length ? { en: "Practice set complete", ms: "Set latihan selesai", zh: "本组练习完成" }[state.locale] : copy[state.locale].complete }),
  );
  card.prepend(physicsMascot("celebrate","mascot-completion"));
  const restart = element("button", { className: "action", text: copy[state.locale].restart, attributes: { id: "restart" } });
  restart.addEventListener("click", () => { visitFailed = false; state.activityIndex = 0; manaSessionChecked.clear(); resetActivity(); render(); });
  card.append(restart);
  if (typeof HahaLearning !== "undefined") {
    let saved = {};
    try { saved = HahaLearning.read(localStorage, state.package.packageId); } catch (_) { /* optional */ }
    const rows = HahaLearning.evidence(saved, studyActivities());
    const labels = { en: ["Saved evidence for these activities", "Completed independently", "Completed with support", "Not yet completed"], ms: ["Bukti tersimpan untuk aktiviti ini", "Selesai secara kendiri", "Selesai dengan bantuan", "Belum selesai"], zh: ["这些活动的已保存学习记录", "独立完成", "获得帮助后完成", "尚未完成"] }[state.locale];
    const review = element("section", { className: "session-review" });
    review.append(element("h2", { text: labels[0] }));
    for (const row of rows) {
      const item = element("p", { text: row.activity.objective + " · " + labels[row.independent ? 1 : row.completed ? 2 : 3] });
      review.append(item);
    }
    card.append(review);
  }
  addStudyLink(card);
  root.replaceChildren(card);
}

function render() {
  const root = document.querySelector("#app");
  const activities = studyActivities();
  if (state.activityIndex >= activities.length) {
    renderComplete(root);
    return;
  }

  const activity = activities[state.activityIndex];
  syncActivityUrl(activity);
  ensureResponse(activity);
  const labels = copy[state.locale];
  const card = element("section", { className: state.checked ? `card answer-${responseCorrect(activity) ? "correct" : "incorrect"}` : "card" });
  card.append(element("p", {
    className: "eyebrow",
    text: `${labels.activity} ${state.activityIndex + 1} ${labels.of} ${activities.length} · ${activity.difficulty}`,
  }));

  const progress = element("div", { className: "progress", attributes: { role: "progressbar", "aria-label": "Activity progress", "aria-valuemin": "0", "aria-valuemax": String(activities.length), "aria-valuenow": String(state.activityIndex) } });
  const progressBar = element("span");
  progressBar.style.width = `${(state.activityIndex / activities.length) * 100}%`;
  progress.append(progressBar);
  card.append(physicsMascot(state.checked?(responseCorrect(activity)?"celebrate":"retry"):state.hint?"thinking":"welcome","mascot-feedback"));
  card.append(progress, element("h1", { className: "question", text: localized(activity.prompt) }));

  renderVisual(card, activity);
  renderResponse(card, activity);

  if (state.hint) card.append(element("div", { className: "feedback", text: localized(activity.hints[0]) }));
  if (state.checked) {
    const result = responseCorrect(activity) ? labels.correct : labels.retry;
    card.append(element("div", {
      className: `feedback feedback--${responseCorrect(activity) ? "correct" : "incorrect"}`,
      text: `${result} ${localized(activity.feedback)}`,
      attributes: { role: "status" },
    }));
  }

  if (state.checked && activity.explanation) {
    const details = element("details", { className: "reasoning-review" });
    details.append(element("summary", { text: { en: "Explore the reasoning", ms: "Terokai penaakulan", zh: "探索推理过程" }[state.locale] }), element("p", { text: localized(activity.explanation) }));
    if (activity.answerLogic) details.append(element("p", { text: localized(activity.answerLogic) }));
    card.append(details);
  }
  const actions = element("div", { className: "action-row" });
  const checkLabel = state.checked
    ? (responseCorrect(activity) ? labels.next : labels.tryAgain)
    : labels.check;
  const check = element("button", { className: "action", text: checkLabel, attributes: { id: "check" } });
  check.disabled = !responseComplete(activity);
  check.addEventListener("click", () => {
    if (!state.checked) { recordAttempt(activity, responseCorrect(activity) ? "correct" : "incorrect"); state.checked = true; }
    else if (responseCorrect(activity)) { state.activityIndex += 1; visitFailed = false; resetActivity(); }
    else resetActivity();
    render();
  });
  const hint = element("button", { className: "action secondary", text: labels.hint, attributes: { id: "hint" } });
  hint.addEventListener("click", () => { state.hint = true; render(); });
  actions.append(check, hint);
  const skip = element("button", { className: "action secondary skip-action", text: labels.skip, attributes: { id: "skip" } });
  skip.addEventListener("click", () => {
    recordAttempt(activity, "skip");
    state.activityIndex += 1;
    visitFailed = false;
    resetActivity();
    render();
  });
  card.append(actions, skip);
  addStudyLink(card);
  root.replaceChildren(card);
}

const localeSelector = document.querySelector("#locale");
if (typeof HahaStudy !== "undefined") {
  let preferences;
  try { preferences = HahaStudy.preferences(localStorage); } catch (_) { preferences = HahaStudy.preferences({ getItem: () => null }); }
  state.locale = preferences.locale;
  localeSelector.value = state.locale;
  if (typeof document.body !== "undefined") { document.body.dataset.theme = preferences.theme; document.body.dataset.size = preferences.size; }
}

async function loadPackage(packageUrl = DEFAULT_PACKAGE) {
  const generation = ++loadGeneration;
  state.loading = true;
  localeSelector.disabled = true;
  if (!packageUrl) {
    state.package = null;
    state.loading = false;
    localeSelector.disabled = false;
    const message = "No learning package was selected. Supply data-package-url in the host page or call loadPackage(packageUrl).";
    document.querySelector("#app").replaceChildren(element("p", { className: "error", text: message }));
    return;
  }
  try {
    const response = await fetch(packageUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const loadedPackage = await response.json();
    if (generation !== loadGeneration) return;
    state.package = loadedPackage;
    applyActivityDeepLink(studyActivities());
    state.loading = false;
    localeSelector.disabled = false;
    render();
  } catch (error) {
    if (generation !== loadGeneration) return;
    state.package = null;
    state.loading = false;
    localeSelector.disabled = false;
    const message = `Could not load the selected learning package. Start the app through the documented local server. (${error.message})`;
    document.querySelector("#app").replaceChildren(element("p", { className: "error", text: message }));
  }
}

if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("popstate", () => {
    if (!state.package) return;
    applyActivityDeepLink(studyActivities());
    render();
  });
}

localeSelector.addEventListener("change", (event) => {
  state.locale = event.target.value;
  if (typeof HahaStudy !== "undefined") {
    try { const p = HahaStudy.preferences(localStorage); p.locale = state.locale; HahaStudy.save(localStorage, p); } catch (_) { /* optional */ }
  }
  if (!state.loading && state.package) render();
});
loadPackage();
