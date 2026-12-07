'use strict';

const ATTRIBUTES = {
  lang: 'Language', intel: 'Knowledge', will: 'Willpower', anti_proc: 'Follow-through',
  lit: 'Writing', creative: 'Creativity', speech: 'Communication', life: 'Practical skills',
  health: 'Wellness', sport: 'Fitness', piano: 'Piano', drawing: 'Drawing', grace: 'Technique',
};
const LEVELS = [0, 20, 50, 100, 180, 300, 500];
const TASKS = [
  { id: 'apply_cv', group: 'Applications', name: 'Write a CV', icon: '📄', points: 10, attrs: { anti_proc: 3, intel: 2 } },
  { id: 'motivation_letter', group: 'Applications', name: 'Write a motivation letter', icon: '✍️', points: 20, attrs: { lit: 3, will: 3, anti_proc: 2 } },
  { id: 'de_vocab', group: 'German', name: 'Review 20 German words', icon: '🔤', points: 8, attrs: { lang: 3, will: 1 } },
  { id: 'de_grammar', group: 'German', name: 'Practice German grammar', icon: '📐', points: 10, attrs: { lang: 3, intel: 1, will: 1 } },
  { id: 'de_speak', group: 'German', name: 'Practice speaking German', icon: '🗣️', points: 12, attrs: { lang: 3, speech: 1 } },
  { id: 'de_read', group: 'German', name: 'Read an article in German', icon: '📖', points: 10, attrs: { lang: 4, intel: 3, will: 1 } },
  { id: 'de_write', group: 'German', name: 'Write a short essay in German', icon: '✏️', points: 12, attrs: { lang: 4, intel: 3, will: 2 } },
  { id: 'de_listen', group: 'German', name: 'Complete a German listening exercise', icon: '🎧', points: 14, attrs: { lang: 5, intel: 3, will: 3 } },
  { id: 'de_mock', group: 'German', name: 'Complete a German practice test', icon: '📝', points: 15, attrs: { lang: 5, intel: 4, will: 3 } },
  { id: 'sci_m_learn', group: 'Study and creative practice', name: 'Study a new math topic', icon: '🧮', points: 10, attrs: { intel: 3, will: 1, grace: 1 } },
  { id: 'sci_feyn', group: 'Study and creative practice', name: 'Explain a topic in your own words', icon: '🎓', points: 12, attrs: { intel: 3, speech: 1, grace: 1 } },
  { id: 'reading', group: 'Study and creative practice', name: 'Read a book', icon: '📚', points: 8, attrs: { lit: 2, intel: 2 } },
  { id: 'writing', group: 'Study and creative practice', name: 'Practice writing', icon: '✍️', points: 8, attrs: { lit: 3, creative: 1, speech: 1 } },
  { id: 'piano', group: 'Study and creative practice', name: 'Practice piano', icon: '🎹', points: 5, attrs: { piano: 2, will: 1, grace: 1 } },
  { id: 'drawing', group: 'Study and creative practice', name: 'Practice drawing', icon: '🖌️', points: 5, attrs: { drawing: 2, creative: 2, grace: 1, will: 1 } },
  { id: 'exercise', group: 'Daily routines', name: 'Exercise or walk for 30 minutes', icon: '🏃', points: 10, attrs: { sport: 3, health: 1 } },
  { id: 'tidy', group: 'Daily routines', name: 'Tidy a room', icon: '🏠', points: 5, attrs: { life: 2, anti_proc: 1, will: 1 } },
  { id: 'mop', group: 'Daily routines', name: 'Mop the floor', icon: '🧹', points: 5, attrs: { life: 2, health: 1, will: 1 } },
];
const BY_ID = Object.fromEntries(TASKS.map(task => [task.id, task]));
const MATERIALS = {
  common: ['Copper Coin', 'Spirit Stone Fragment', 'Wooden Pin', 'Jade Clasp', 'Seed Pouch'],
  spirit: ['Green Spirit Stone', 'Silkworm Thread', 'Spirit Tumar', 'Clear Bell', 'Dew Flask', 'Jade Pearl'],
};
const GRADES = { common: 'Common', spirit: 'Spirit' };
const WALLETS = { tumar: 'Unlock Tumar', swap: 'Swap Ticket', recall: 'Recall Ticket' };
const RECIPES = {
  common: { grade: 'common', count: 5, output: 'tumar' },
  spirit: { grade: 'spirit', count: 3, output: 'tumar' },
  swap: { grade: 'spirit', count: 3, input: 'swap', output: 'recall' },
  recall: { grade: 'spirit', count: 3, input: 'recall', output: 'swap' },
};
const HIGHLIGHTS = ['#538465', '#d2a554', '#a8b99a', '#c1865b', '#e7dfb3'];
const GUIDES = ['Trail Guide', 'Archivist', 'Craft Mentor'];
const STORAGE = 'klara-quest-public-demo-v1';
const panel = document.querySelector('#panel');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function dateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function newDay() {
  return { day: dateKey(), plan: ['de_read', 'exercise', 'tidy'], completed: [], gained: 0, sealed: false, unlocked: false };
}

function fresh() {
  return {
    ...newDay(), points: 0, xp: Object.fromEntries(Object.keys(ATTRIBUTES).map(key => [key, 0])),
    bag: Object.entries(MATERIALS).flatMap(([grade, names]) => names.map(name => ({ grade, name }))),
    wallet: { tumar: 0, swap: 1, recall: 1 }, guide: 0, away: 2,
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    if (saved && Number.isFinite(saved.points) && Array.isArray(saved.plan) && Array.isArray(saved.completed)
      && saved.wallet && saved.xp && Array.isArray(saved.bag)) {
      saved.plan = saved.plan.filter(id => Object.hasOwn(BY_ID, id));
      saved.completed = saved.completed.filter(id => Object.hasOwn(BY_ID, id));
      saved.bag = saved.bag.filter(item => Object.hasOwn(MATERIALS, item?.grade) && MATERIALS[item.grade].includes(item.name));
      saved.guide = GUIDES[saved.guide] ? Number(saved.guide) : 0;
      saved.away = GUIDES[saved.away] ? Number(saved.away) : -1;
      saved.gained = Number.isFinite(saved.gained) ? saved.gained : 0;
      for (const id of Object.keys(ATTRIBUTES)) if (!Number.isFinite(saved.xp[id])) saved.xp[id] = 0;
      for (const id of Object.keys(WALLETS)) if (!Number.isFinite(saved.wallet[id])) saved.wallet[id] = 0;
      if (saved.day !== dateKey()) Object.assign(saved, newDay());
      return saved;
    }
  } catch { /* Start with sample data if storage is unavailable or invalid. */ }
  return fresh();
}

let state = load();
let noticeTimer;

function save() {
  try { localStorage.setItem(STORAGE, JSON.stringify(state)); }
  catch { notify('Progress could not be saved in this browser.'); }
}

function notify(message) {
  const notice = document.querySelector('#notice');
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3200);
}

function rewardText(task) {
  return Object.entries(task.attrs).map(([id, gain]) => `${ATTRIBUTES[id]} +${gain}`).join(' · ');
}

function button(label, action, id, { disabled = false, primary = false, icon = false, title = '' } = {}) {
  const style = icon ? 'icon-btn' : `btn${primary ? ' primary' : ''}`;
  return `<button type="button" class="${style}" data-action="${action}" data-id="${id}"
    ${disabled ? 'disabled' : ''}${title ? ` aria-label="${title}" title="${title}"` : ''}>${label}</button>`;
}

function level(xp) {
  return LEVELS.findLastIndex(threshold => xp >= threshold) + 1;
}

function remaining() {
  return state.plan.filter(id => !state.completed.includes(id));
}

function taskRow(task, inPlan) {
  const complete = state.completed.includes(task.id);
  const locked = !complete && planLocked() && state.plan.includes(task.id) && remaining()[0] !== task.id;
  const added = state.plan.includes(task.id);
  const index = state.plan.indexOf(task.id);
  let actions = button(complete ? 'Completed' : (locked ? 'Locked' : 'Complete'), 'complete', task.id,
    { disabled: complete || locked, primary: inPlan && !complete, title: complete ? '' : `${locked ? 'Locked' : 'Complete'}: ${task.name}` });
  if (inPlan && !complete && !planLocked()) {
    actions += button('↑', 'up', task.id, { disabled: index === 0, icon: true, title: `Move up: ${task.name}` });
    actions += button('↓', 'down', task.id, { disabled: index === state.plan.length - 1, icon: true, title: `Move down: ${task.name}` });
    actions += button('×', 'remove', task.id, { icon: true, title: `Remove: ${task.name}` });
  } else if (!inPlan) {
    actions += button(added ? 'In plan' : 'Add to plan', 'add', task.id, { disabled: added || complete });
  }
  return `<div class="task ${complete ? 'done' : ''}" data-task="${task.id}">
    <span class="task-icon" aria-hidden="true">${complete ? '✓' : task.icon}</span>
    <div class="description"><b>${task.name}</b><div class="small">+${task.points} points · ${rewardText(task)}</div></div>
    <div class="actions">${actions}</div></div>`;
}

function planLocked() { return state.sealed && !state.unlocked; }

function planView() {
  const total = state.plan.length;
  const done = total - remaining().length;
  const status = state.unlocked ? 'Unlocked for today' : (state.sealed ? 'Complete tasks in order' : 'Arrange your tasks in any order');
  const seal = !state.sealed && !state.unlocked && total ? button('Seal order', 'seal', '') : '';
  const use = planLocked() && state.wallet.tumar ? button(`Use Unlock Tumar (${state.wallet.tumar})`, 'unlock', '') : '';
  return `<div class="columns">
      <section class="card" aria-labelledby="plan-title">
        <div class="card-heading"><div><h2 id="plan-title">Today's plan</h2><p class="small">${status}</p></div><div class="actions">${seal}${use}</div></div>
        <progress class="meter" value="${done}" max="${Math.max(total, 1)}" aria-label="Today's plan progress"></progress>
        <div class="small meter-caption"><span>${done} of ${total} complete</span><span>${state.gained} points today</span></div>
        <div class="rows">${total ? state.plan.map(id => taskRow(BY_ID[id], true)).join('') : '<p class="small empty">Add a task from the task list to start a plan.</p>'}</div>
        ${total && done === total ? '<div class="dp-done-card"><h3>Plan complete!</h3><p class="small">You finished all the tasks on today’s plan.</p></div>' : ''}
        <a class="link" href="#tasks">Browse the task list →</a>
      </section>
      <aside class="stack">
        <section class="card summary-card" aria-labelledby="inventory-title">
          <h2 id="inventory-title">Inventory</h2>
          <ul class="summary-list"><li><span>Common treasures</span><b>${materials('common').length}</b></li>
          <li><span>Spirit treasures</span><b>${materials('spirit').length}</b></li>
          <li><span>Unlock Tumar</span><b>${state.wallet.tumar}</b></li></ul>
          <a class="link" href="#workshop">Open the workshop →</a>
        </section>
        <section class="card"><h3>Plan rules</h3><p class="small">Sealing makes the tasks run in order. An Unlock Tumar lets you complete and move tasks in any order for the rest of the day.</p></section>
      </aside>
    </div>`;
}

function tasksView() {
  const groups = [...new Set(TASKS.map(task => task.group))];
  return `<section class="card" aria-labelledby="tasks-title">
    <div class="card-heading"><div><h2 id="tasks-title">Task list</h2><p class="small">Complete a task here or add it to your daily plan.</p></div></div>
    ${groups.map(group => `<section class="group"><h3>${group}</h3><div class="rows">${TASKS.filter(task => task.group === group).map(task => taskRow(task, false)).join('')}</div></section>`).join('')}
  </section>`;
}

function skillsView() {
  return `<section class="card" aria-labelledby="skills-title">
    <div class="card-heading"><div><h2 id="skills-title">Attributes</h2><p class="small">Completed tasks grant experience in the attributes they use.</p></div></div>
    <div class="skills">${Object.entries(ATTRIBUTES).map(([id, name]) => {
      const xp = state.xp[id];
      const lv = level(xp);
      const next = LEVELS[lv];
      const base = LEVELS[lv - 1];
      return `<div class="skill"><h3>${name}</h3><p class="small">Level ${lv} · ${xp} XP</p>
        <progress class="meter" value="${next ? xp - base : 1}" max="${next ? next - base : 1}" aria-label="${name} level progress"></progress></div>`;
    }).join('')}</div>
  </section>`;
}

function materials(grade) { return state.bag.filter(item => item.grade === grade); }

function workshopView() {
  const recipes = Object.entries(RECIPES).map(([id, recipe]) => {
    const { grade, count, input, output } = recipe;
    const cost = `${input ? `1 ${WALLETS[input]} + ` : ''}${count} ${GRADES[grade].toLowerCase()} treasures`;
    const available = materials(grade).length >= count && (!input || state.wallet[input] > 0);
    return `<div class="task material"><span class="task-icon" aria-hidden="true">${output === 'tumar' ? '✦' : '🎟'}</span>
      <div class="description"><b>${WALLETS[output]}</b><div class="small">${cost}</div></div>
      <div class="actions">${button(input ? 'Exchange' : 'Craft', 'craft', id, { disabled: !available, title: `Make ${WALLETS[output]} using ${cost}` })}</div></div>`;
  });
  const equipment = Object.entries(WALLETS).map(([id, name]) => `<li><span>${name}</span><b>${state.wallet[id]}</b></li>`).join('');
  const bag = Object.entries(MATERIALS).map(([grade, names]) => {
    const items = materials(grade);
    const list = names.map(name => ({ name, count: items.filter(item => item.name === name).length })).filter(item => item.count);
    return `<h3>${GRADES[grade]} · ${items.length}</h3><p class="small">${list.length ? list.map(item => `${item.name}${item.count > 1 ? ` × ${item.count}` : ''}`).join(' · ') : 'None in inventory'}</p>`;
  }).join('');
  const recall = state.away >= 0 ? button(`Recall ${GUIDES[state.away]}`, 'recall-guide', '', { disabled: !state.wallet.recall }) : '';
  return `<div class="columns">
    <section class="card" aria-labelledby="workshop-title"><div class="card-heading"><div><h2 id="workshop-title">Workshop</h2>
      <p class="small">Craft an Unlock Tumar or exchange tickets. Completing tasks earns treasures.</p></div></div>
      <div class="rows">${recipes.join('')}</div>
      <div class="inset"><h3>Guide: ${GUIDES[state.guide]}</h3><p class="small">Swap your current guide or recall one who is away.</p>
        <div class="actions" style="margin-top:8px">${button('Swap guide', 'swap-guide', '', { disabled: !state.wallet.swap })}${recall}</div></div>
    </section>
    <aside class="stack"><section class="card summary-card"><h2>Items</h2><ul class="summary-list">${equipment}</ul></section>
      <section class="card bag"><h2>Treasures</h2>${bag}</section>
    </aside></div>`;
}

const VIEWS = { plan: planView, tasks: tasksView, skills: skillsView, workshop: workshopView };

function render() {
  const section = location.hash.slice(1);
  const active = Object.hasOwn(VIEWS, section) ? section : 'plan';
  document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  document.querySelector('#stats').innerHTML = `<div class="stat"><b>${state.points}</b><span>Total points</span></div>
    <div class="stat"><b>${state.completed.length}</b><span>Done today</span></div><div class="stat"><b>${level(state.points)}</b><span>Quest level</span></div>`;
  for (const link of document.querySelectorAll('[data-panel]')) {
    if (link.dataset.panel === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  panel.innerHTML = VIEWS[active]();
}

function spawnConfetti(n, colors) {
  const c = document.getElementById('confettiContainer');
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const size = Math.random() * 8 + 4;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}vw;background:${colors[i % colors.length]};border-radius:${Math.random() > .5 ? '50%' : '2px'};animation-duration:${Math.random() * 2 + 2}s;animation-delay:${Math.random() * .5}s`;
    c.appendChild(p);
    setTimeout(() => p.remove(), 4500);
  }
}

function animateCompletion(task, allDone) {
  if (reduceMotion.matches) return;
  const row = panel.querySelector(`[data-task="${task.id}"]`);
  if (row) {
    const counter = document.createElement('span');
    counter.className = 'dp-float-pts';
    counter.textContent = `+${task.points}`;
    counter.setAttribute('aria-hidden', 'true');
    const stars = document.createElement('div');
    stars.className = 'dp-stars';
    stars.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('span');
      const angle = i * Math.PI / 4;
      const distance = 25 + Math.random() * 15;
      spark.className = 'dp-star';
      spark.style.cssText = `left:${Math.cos(angle) * distance}px;top:${Math.sin(angle) * distance}px;animation-delay:${Math.random() * .1}s;`;
      stars.appendChild(spark);
    }
    row.append(counter, stars);
    setTimeout(() => { counter.remove(); stars.remove(); }, 1100);
  }
  if (allDone) spawnConfetti(64, HIGHLIGHTS);
}

function complete(id) {
  const task = BY_ID[id];
  if (!task || state.completed.includes(id)) return;
  if (planLocked() && state.plan.includes(id) && remaining()[0] !== id) return;
  const onPlan = state.plan.includes(id);
  state.completed.push(id);
  state.points += task.points;
  state.gained += task.points;
  for (const [attribute, gain] of Object.entries(task.attrs)) state.xp[attribute] += gain;
  const grade = state.completed.length % 3 === 0 ? 'spirit' : 'common';
  const drop = MATERIALS[grade][(state.completed.length - 1) % MATERIALS[grade].length];
  state.bag.push({ grade, name: drop });
  notify(`${task.name} complete. +${task.points} points and ${drop}.`);
  save();
  render();
  animateCompletion(task, onPlan && remaining().length === 0);
}

function craft(id) {
  if (!Object.hasOwn(RECIPES, id)) return;
  const { grade, count, input, output } = RECIPES[id];
  const selected = materials(grade).slice(0, count);
  if (selected.length !== count || (input && !state.wallet[input])) return;
  const cost = `${input ? `1 ${WALLETS[input]} and ` : ''}${selected.map(item => item.name).join(', ')}`;
  if (!confirm(`Make 1 ${WALLETS[output]} using ${cost}?`)) return;
  const consumed = new Set(selected);
  state.bag = state.bag.filter(item => !consumed.has(item));
  if (input) state.wallet[input]--;
  state.wallet[output]++;
  notify(`Created 1 ${WALLETS[output]}.`);
  save();
  render();
}

function editPlan(action, id) {
  if (!Object.hasOwn(BY_ID, id) || state.completed.includes(id)) return;
  const index = state.plan.indexOf(id);
  if (action === 'add') {
    if (index >= 0) return;
    state.plan.push(id);
    notify(`${BY_ID[id].name} added to today's plan.`);
  } else {
    if (planLocked() || index < 0) return;
    if (action === 'remove') state.plan.splice(index, 1);
    else {
      const target = index + (action === 'up' ? -1 : 1);
      if (target < 0 || target >= state.plan.length) return;
      [state.plan[index], state.plan[target]] = [state.plan[target], state.plan[index]];
    }
  }
  save();
  render();
}

const ACTIONS = {
  complete, craft,
  add: id => editPlan('add', id), remove: id => editPlan('remove', id),
  up: id => editPlan('up', id), down: id => editPlan('down', id),
  seal() {
    if (!confirm('Seal the plan and complete its tasks in order?')) return;
    state.sealed = true;
    save(); render();
  },
  unlock() {
    if (!planLocked() || state.wallet.tumar < 1 || !confirm('Use 1 Unlock Tumar to unlock today’s plan?')) return;
    state.wallet.tumar--;
    state.unlocked = true;
    notify('The plan is unlocked for today.');
    save(); render();
  },
  'swap-guide'() {
    if (!state.wallet.swap) return;
    const next = GUIDES.findIndex((_, id) => id !== state.guide && id !== state.away);
    if (next < 0 || !confirm(`Use 1 Swap Ticket to switch to ${GUIDES[next]}?`)) return;
    state.wallet.swap--;
    state.guide = next;
    notify(`${GUIDES[next]} is now your guide.`);
    save(); render();
  },
  'recall-guide'() {
    if (!state.wallet.recall || state.away < 0 || !confirm(`Use 1 Recall Ticket to recall ${GUIDES[state.away]}?`)) return;
    state.wallet.recall--;
    notify(`${GUIDES[state.away]} is available again.`);
    state.away = -1;
    save(); render();
  },
  reset() {
    if (!confirm('Reset the demo to the example plan and inventory?')) return;
    state = fresh();
    save(); render();
    notify('Demo reset.');
  },
};

document.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (target && Object.hasOwn(ACTIONS, target.dataset.action)) ACTIONS[target.dataset.action](target.dataset.id);
});
window.addEventListener('hashchange', render);
window.addEventListener('focus', () => {
  if (state.day !== dateKey()) { Object.assign(state, newDay()); save(); render(); }
});
render();
