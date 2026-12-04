// Keep pointer focus from scrolling or moving a button before its click arrives.
// Keyboard focus, native pickers, checkboxes and tabs retain their own behavior.
export function journalActionButton(target) {
  const button = target?.closest?.('button');
  if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return null;
  if (!button.closest('.workspace, dialog, [role="dialog"]')) return null;
  if (['checkbox', 'radio', 'switch', 'combobox', 'tab'].includes(button.getAttribute('role'))) return null;
  return button;
}

// The action row whose button the user pressed last; validation messages appear under it.
let lastActionRow = null;
const ACTION_ROWS = '.journal-review-actions, .daily-work-actions';
if (typeof document !== 'undefined') {
  document.addEventListener('click', event => {
    const row = event.target?.closest?.(ACTION_ROWS);
    if (row) lastActionRow = row;
  }, true);
}

// A large warning in the empty space under the original journal, readable without zooming.
function goToValidationTarget(target) {
  if (!target?.isConnected) return;
  target.scrollIntoView({ block: 'center', behavior: 'auto' });
  // A time input seeds a default on focus, so it is only scrolled to, never focused.
  if (target.type !== 'time') target.focus({ preventScroll: true });
}

function showSourceColumnWarning(messages, target, doc) {
  for (const old of doc.querySelectorAll('.journal-big-validation')) old.remove();
  const column = doc.querySelector('.detail-pane .journal-source-column');
  if (!column || !messages.length) return null;
  const box = doc.createElement('section');
  box.className = 'journal-big-validation';
  box.setAttribute('role', 'alert');
  const title = doc.createElement('h3');
  title.textContent = '⚠ 확인이 필요해요';
  const list = doc.createElement('ol');
  for (const message of messages) {
    const item = doc.createElement('li');
    const text = doc.createElement('span');
    text.textContent = message;
    item.append(text);
    // Every listed item can be reached directly, not only the first one.
    if (findValidationTarget(message, doc)) {
      const go = doc.createElement('button');
      go.type = 'button';
      go.className = 'journal-validation-item-go';
      go.textContent = '이 칸으로 이동';
      go.addEventListener('click', () => {
        const itemTarget = findValidationTarget(message, doc);
        for (const old of doc.querySelectorAll('.journal-validation-target')) old.classList.remove('journal-validation-target');
        itemTarget?.classList.add('journal-validation-target');
        goToValidationTarget(itemTarget);
      });
      item.append(go);
    }
    list.append(item);
  }
  box.append(title, list);
  if (target) {
    const go = doc.createElement('button');
    go.type = 'button';
    go.textContent = '빠진 항목으로 이동';
    go.addEventListener('click', () => goToValidationTarget(target));
    box.append(go);
  }
  column.append(box);
  return box;
}

function showInlineValidation(message, target, doc, messages = [message]) {
  const row = lastActionRow?.isConnected ? lastActionRow : null;
  const bigBox = showSourceColumnWarning(messages, target, doc);
  for (const old of doc.querySelectorAll('.journal-inline-validation')) old.remove();
  for (const old of doc.querySelectorAll('.journal-validation-target')) old.classList.remove('journal-validation-target');
  if (target) target.classList.add('journal-validation-target');
  if (!row) return Boolean(bigBox);
  const box = doc.createElement('div');
  box.className = 'journal-inline-validation';
  box.setAttribute('role', 'alert');
  // List every item that needs checking, each with its own move button.
  for (const itemMessage of [...new Set(messages.length ? messages : [message])]) {
    const line = doc.createElement('div');
    line.className = 'journal-inline-validation-item';
    const text = doc.createElement('p');
    text.textContent = itemMessage;
    line.append(text);
    if (findValidationTarget(itemMessage, doc)) {
      const go = doc.createElement('button');
      go.type = 'button';
      go.textContent = '이 칸으로 이동';
      go.addEventListener('click', () => {
        const itemTarget = findValidationTarget(itemMessage, doc);
        for (const old of doc.querySelectorAll('.journal-validation-target')) old.classList.remove('journal-validation-target');
        itemTarget?.classList.add('journal-validation-target');
        goToValidationTarget(itemTarget);
      });
      line.append(go);
    }
    box.append(line);
  }
  // Float the notice under the buttons instead of inserting it into the page, so nothing
  // below is pushed down when it appears.
  row.classList.add('journal-actions-with-notice');
  row.append(box);
  // Remove the notice once the user edits the journal again.
  const pane = doc.querySelector('.detail-pane');
  const clear = () => { box.remove(); row.classList.remove('journal-actions-with-notice'); bigBox?.remove(); target?.classList.remove('journal-validation-target'); pane?.removeEventListener('input', clear, true); pane?.removeEventListener('change', clear, true); pane?.removeEventListener('click', clickClear, true); };
  pane?.addEventListener('input', clear, true);
  pane?.addEventListener('change', clear, true);
  // Checkboxes such as the activity types are buttons and send no input event; a click on one
  // is also an edit.
  const clickClear = event => { if (event.target?.closest?.('[role="checkbox"], [role="radio"], input[type="checkbox"], input[type="radio"]')) clear(); };
  pane?.addEventListener('click', clickClear, true);
  return true;
}

// Validation keeps the page where the user pressed the button and explains what is missing there.
// Moving to the missing item is offered as a button instead of jumping automatically.
// Remove every validation notice and highlight, e.g. once the date has been confirmed.
export function clearJournalValidation(doc = document) {
  for (const box of doc.querySelectorAll('.journal-inline-validation, .journal-big-validation')) box.remove();
  for (const row of doc.querySelectorAll('.journal-actions-with-notice')) row.classList.remove('journal-actions-with-notice');
  for (const target of doc.querySelectorAll('.journal-validation-target')) target.classList.remove('journal-validation-target');
}

// The field or button a validation message is about, or undefined when there is none.
function findValidationTarget(message, doc = document) {
  const pane = doc.querySelector('.detail-pane');
  if (!pane) return undefined;
  const field = name => [...pane.querySelectorAll('label.field')].find(label =>
    label.querySelector('span')?.textContent.trim().startsWith(name))?.querySelector('input, textarea, select, button');
  const button = text => [...pane.querySelectorAll('button')].find(node => node.textContent.includes(text));
  let target;
  if (message.includes('활동유형을 하나 이상')) target = pane.querySelector('.activity-types [role="checkbox"]');
  else if (message.includes('세부활동 구분')) target = pane.querySelector('.journal-detail-categories input[type="checkbox"]');
  else if (message.includes('활동일자')) target = pane.querySelector('.recognized-date input');
  else if (message.includes('활동가 이름을 확인')) target = pane.querySelector('[role="checkbox"]');
  else if (message.includes('활동가 이름')) target = field('활동가 성명');
  else if (message.includes('활동 내용 또는 출장 목적')) target = field('활동내용');
  else if (message.includes('출장 내역을 한 줄')) target = button('출장 추가');
  else if (message.includes('출장 내역이 남아')) target = pane.querySelector('.trip-edit button') || pane.querySelector('.trip-edit textarea');
  else if (message.includes('출장 장소와 목적')) target = [...pane.querySelectorAll('.trip-edit textarea')].find(input => !input.value.trim());
  else if (message.includes('출장 시간') || message.includes('출장시간')) target = [...pane.querySelectorAll('.trip-edit input[type="time"]')].find(input => !input.value) || pane.querySelector('.trip-edit input[type="time"]');
  else if (message.includes('활동유형 기타')) target = pane.querySelector('.activity-type-other-input');
  else if (message.includes('확인 항목')) target = pane.querySelector('.declarations [role="checkbox"][aria-checked="false"]');
  else if (message.includes('봉사시간을 확인해주세요')) {
    target = [...pane.querySelectorAll('input[type="time"]')].find(input =>
      !input.closest('.trip-edit') && input.value.startsWith('00:') &&
      input.closest('label')?.querySelector('span')?.textContent.includes('종료시간'));
  }
  else if (/^(.+?) 칸에 (?:수량|인원|건수)/.test(message)) {
    // Activity count notices, e.g. "상담 인원 칸에 수량(명)을 입력해 주세요."
    const name = message.match(/^(.+?) 칸에/)[1].trim();
    target = [...pane.querySelectorAll('label.field')].find(label => label.querySelector('span')?.textContent.trim().startsWith(name))?.querySelector('input');
  }
  else if (message.includes('활동시간') || message.includes('시작·종료 시간')) target = [...pane.querySelectorAll('input[type="time"]')].find(input => !input.closest('.trip-edit') && !input.value) || field('시작시간');
  return target;
}

export function focusJournalValidation(message, doc = document, messages = [message]) {
  if (!doc.querySelector('.detail-pane')) return false;
  const target = findValidationTarget(message, doc);
  // A time input seeds a default on focus, so validation never focuses it here.
  return showInlineValidation(message, target, doc, messages) || Boolean(target);
}

export function installJournalActionStability(doc = document) {
  let pending;
  const floors = new Map();
  const preserveBottom = event => {
    if (event.button !== 0 || !event.target?.closest?.('button, input, textarea, select, summary, a, label')) return;
    const root = event.target.closest('.workspace');
    if (!root || !doc.defaultView) return;
    if (!floors.has(root)) floors.set(root, root.style.minHeight);
    // A disappearing notice or signature can otherwise shorten the document
    // below the viewport and force the browser to clamp its scroll position.
    const floor = Math.ceil(doc.defaultView.innerHeight - root.getBoundingClientRect().top);
    root.style.minHeight = `${Math.max(floor, parseFloat(root.style.minHeight) || 0)}px`;
  };
  const releaseBottom = () => {
    for (const [root, original] of floors) root.style.minHeight = original;
    floors.clear();
  };
  const releaseOnKey = event => {
    if (event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) releaseBottom();
  };
  const down = event => {
    pending = null;
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const button = journalActionButton(event.target);
    if (!button) return;
    pending = { button, active: doc.activeElement };
    event.preventDefault();
  };
  const click = event => {
    const saved = pending;
    pending = null;
    if (!saved || saved.button !== journalActionButton(event.target)) return;
    // A newly opened dialog or picker may have deliberately moved focus.
    if (saved.button.isConnected && doc.activeElement === saved.active) {
      saved.button.focus({ preventScroll: true });
    }
  };
  // When a click inserts or removes content above the pressed control (for example a new
  // trip row above "출장 추가"), keep that control where the user pressed it instead of
  // letting the page appear to jump.
  let activeHold = null;
  const holdTarget = target => {
    // Typing fields are never held: clicking into them must not move anything.
    if (!target?.closest || target.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]')) return null;
    const control = target.closest('button, [role="checkbox"], [role="radio"], [role="switch"]');
    if (control) return control;
    // A label toggles its checkbox; hold the label only for that case.
    const label = target.closest('label');
    return label && label.querySelector('[role="checkbox"], [role="radio"], input[type="checkbox"], input[type="radio"]') ? label : null;
  };
  const keepInPlace = event => {
    const view = doc.defaultView;
    // Any new click ends the previous hold, so it never pulls against a later navigation.
    activeHold?.();
    const control = holdTarget(event.target);
    if (!view || !control || !control.closest('.workspace, .detail-pane')) return;
    // The calendar deliberately scrolls to its tools; validation boxes offer their own navigation.
    if (control.closest('[role="dialog"], [role="alertdialog"], dialog, .journal-big-validation, .journal-inline-validation, .month-pane')) return;
    let stopped = false;
    // Track the control's position in the document, not on screen. Content inserted or removed
    // above it changes that position; the user's own scrolling (including a finger's tiny drag
    // on a tap or a trackpad's leftover momentum) does not, so the two never fight.
    const docTop = () => control.getBoundingClientRect().top + view.scrollY;
    let anchorTop = docTop();
    const root = control.closest('.workspace') || doc.body;
    // The browser's own scroll anchoring may pick a different element and move the page by a
    // different amount; switch it off while the pressed control is held in place.
    const html = doc.documentElement;
    const previousAnchor = html.style.overflowAnchor;
    html.style.overflowAnchor = 'none';
    // Everything else that is on screen: remember where it is so that, when a click pushes it
    // down or pulls it up (a new trip, a validation notice), it glides there instead of snapping.
    const reduceMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const blocks = () => [...doc.querySelectorAll('.detail-pane .record-fields > :not(.field-grid), .detail-pane .record-fields > .field-grid > *, .detail-pane .journal-source-column > *, .detail-pane .journal-source-column > * > *, .detail-pane .journal-review-heading, .detail-pane .source-picker')];
    const onScreen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < view.innerHeight; };
    // Current (possibly mid-animation) vertical offset applied by a glide.
    const shiftOf = el => { const m = view.getComputedStyle(el).transform; return m && m !== 'none' ? new view.DOMMatrixReadOnly(m).m42 : 0; };
    // Where each block sits relative to the pressed control, without any glide offset. Measured
    // from the control, so scrolling and the hold that keeps the control still never count as
    // content moving; only real pushes and pulls below it do.
    const layoutTop = el => el.getBoundingClientRect().top - control.getBoundingClientRect().top - shiftOf(el);
    // Only what lies below the pressed control is moved by these clicks; leave the rest alone.
    const controlTop = control.getBoundingClientRect().top;
    const below = el => el.getBoundingClientRect().top > controlTop;
    const placed = new Map(blocks().filter(el => onScreen(el) && below(el)).map(el => [el, layoutTop(el)]));
    const known = new Set(blocks());
    const glide = () => {
      if (reduceMotion) return;
      const moved = [];
      for (const [el, before] of placed) {
        if (!el.isConnected || el.contains(control)) continue;
        // A block inside one that is already gliding moves with it; don't double the motion.
        if (moved.some(parent => parent.contains(el))) { placed.set(el, layoutTop(el)); continue; }
        const now = layoutTop(el);
        const jump = now - before;
        placed.set(el, now);
        if (Math.abs(jump) < 3) continue;
        // Start from where the block was just painted and slide to its new place.
        el.style.transition = 'none';
        el.style.transform = `translateY(${shiftOf(el) - jump}px)`;
        moved.push(el);
      }
      for (const el of blocks()) {
        if (known.has(el)) continue;
        known.add(el);
        if (!onScreen(el) || el.classList.contains('journal-inline-validation')) continue;
        el.style.transition = 'none';
        el.style.opacity = '0';
        moved.push(el);
        placed.set(el, layoutTop(el));
      }
      if (!moved.length) return;
      view.requestAnimationFrame(() => view.requestAnimationFrame(() => {
        for (const el of moved) {
          el.style.transition = 'transform 220ms ease-out, opacity 220ms ease-out';
          el.style.transform = '';
          el.style.opacity = '';
          el.addEventListener('transitionend', () => { el.style.transition = ''; }, { once: true });
        }
      }));
    };
    const settle = () => {
      if (stopped || !control.isConnected || !control.getClientRects().length) return;
      if (doc.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], dialog[open]')) return;
      const shift = docTop() - anchorTop;
      if (Math.abs(shift) <= 1) { glide(); return; }
      const before = view.scrollY;
      view.scrollBy(0, shift);
      const missing = shift - (view.scrollY - before);
      // Near the end of the page there may be no room left to scroll down; add the missing room.
      if (missing > 1) {
        root.style.paddingBottom = `${(parseFloat(root.style.paddingBottom) || 0) + Math.ceil(missing)}px`;
        view.scrollBy(0, missing);
      }
      anchorTop = docTop();
      glide();
    };
    // ResizeObserver callbacks run after layout and before paint, so the correction lands in the
    // same frame as the change and the control never visibly jumps. Timers remain as a fallback.
    let observer = null;
    if (view.ResizeObserver) {
      observer = new view.ResizeObserver(settle);
      observer.observe(root);
      const pane = control.closest('.detail-pane');
      if (pane) observer.observe(pane);
    }
    view.requestAnimationFrame(() => view.requestAnimationFrame(settle));
    view.setTimeout(settle, 350);
    const finish = () => {
      if (activeHold !== finish) return;
      activeHold = null;
      stopped = true;
      observer?.disconnect();
      html.style.overflowAnchor = previousAnchor;
    };
    activeHold = finish;
    view.setTimeout(() => { settle(); finish(); }, 1500);
  };

  // After adding a row below its add button, gently bring the new row into view if it landed
  // below the screen (for example the second trip under the first one).
  const revealNewRow = event => {
    const view = doc.defaultView;
    const add = event.target?.closest?.('.trip-add-button, .activity-time-toggle');
    if (!view || !add) return;
    const rows = add.classList.contains('trip-add-button') ? '.trip-edit' : '.activity-extra-time-row';
    const before = add.closest('.record-fields, .field-grid')?.querySelectorAll(rows).length ?? 0;
    view.setTimeout(() => {
      const all = add.closest('.record-fields, .field-grid')?.querySelectorAll(rows) || [];
      if (all.length <= before) return;
      const row = all[all.length - 1];
      const rect = row.getBoundingClientRect();
      // Move the page only when the new row would be invisible; if its top already shows,
      // leave the page still so nothing appears to jump.
      if (rect.top > view.innerHeight - 60) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 120);
  };

  // Opening another date from the calendar: if the user is far down the previous (longer)
  // journal, the new date's journal would be drawn above the screen and look like nothing
  // opened. Bring the top of the newly opened journal into view.
  const showOpenedDate = event => {
    const view = doc.defaultView;
    const day = event.target?.closest?.('.calendar button');
    if (!view || !day) return;
    const heading = () => doc.querySelector('.detail-pane h2, .detail-pane h1')?.textContent || '';
    const before = heading();
    let tries = 0;
    const check = () => {
      const pane = doc.querySelector('.detail-pane');
      if (!pane) return;
      if (heading() === before) { if (++tries < 15) view.setTimeout(check, 40); return; }
      releaseBottom();
      const rect = pane.getBoundingClientRect();
      if (rect.top < 0 || rect.top > view.innerHeight * 0.6) {
        const notice = doc.querySelector('.journal-sticky-notice');
        const offset = (notice ? notice.getBoundingClientRect().height : 0) + 16;
        view.scrollTo({ top: Math.max(0, rect.top + view.scrollY - offset), behavior: 'auto' });
      }
    };
    view.setTimeout(check, 0);
  };

  // Deleting a trip or an extra activity time removes a tall row, and everything below used to
  // snap up in one frame. Slide the following content up over a moment instead (FLIP).
  const slideAfterRemoval = event => {
    const view = doc.defaultView;
    const remove = event.target?.closest?.('button');
    const row = remove?.closest?.('.trip-edit, .activity-extra-time-row');
    if (!view || !row || !/삭제/.test(remove.textContent || '')) return;
    const parent = row.parentElement;
    if (!parent) return;
    const followers = [];
    for (let el = row.nextElementSibling; el; el = el.nextElementSibling) followers.push(el);
    const before = new Map(followers.map(el => [el, el.getBoundingClientRect().top]));
    const reduce = view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const observer = new view.MutationObserver(() => {
      if (row.isConnected) return;
      observer.disconnect();
      if (reduce) return;
      for (const [el, top] of before) {
        if (!el.isConnected) continue;
        const delta = top - el.getBoundingClientRect().top;
        if (Math.abs(delta) < 2) continue;
        el.style.transition = 'none';
        el.style.transform = `translateY(${delta}px)`;
      }
      view.requestAnimationFrame(() => {
        for (const [el] of before) {
          if (!el.style.transform) continue;
          el.style.transition = 'transform 250ms ease-out';
          el.style.transform = '';
          el.addEventListener('transitionend', () => { el.style.transition = ''; }, { once: true });
        }
      });
    });
    observer.observe(parent, { childList: true });
    view.setTimeout(() => observer.disconnect(), 3000);
  };

  // On phones the keyboard closes when a button is tapped while typing, the page shifts, and
  // the browser then drops the tap because the finger is no longer over the button. Remember
  // the button that was pressed and press it if no click arrives after the finger lifts.
  let pressed = null;
  let synthesized = null;
  const pressStart = event => {
    const button = journalActionButton(event.target);
    pressed = button && event.isPrimary !== false ? { button, x: event.clientX, y: event.clientY, at: Date.now(), clicked: false } : null;
  };
  const pressCancel = () => { pressed = null; };
  const pressClicked = event => {
    // A late real tap right after we pressed the button for it must not press it twice.
    if (event.isTrusted && synthesized && synthesized.button.contains(event.target) && Date.now() - synthesized.at < 700) {
      event.preventDefault();
      event.stopImmediatePropagation();
      synthesized = null;
      return;
    }
    if (pressed && pressed.button.contains(event.target)) pressed.clicked = true;
  };
  const pressEnd = event => {
    const saved = pressed;
    if (!saved || event.isPrimary === false) return;
    const moved = Math.hypot(event.clientX - saved.x, event.clientY - saved.y);
    // A drag is a scroll, and a long hold is not a tap.
    if (moved > 12 || Date.now() - saved.at > 800) { pressed = null; return; }
    doc.defaultView?.setTimeout(() => {
      if (pressed !== saved) return;
      pressed = null;
      if (!saved.clicked && saved.button.isConnected && !saved.button.disabled) {
        synthesized = { button: saved.button, at: Date.now() };
        saved.button.click();
      }
    }, 120);
  };

  doc.addEventListener('pointerdown', pressStart, true);
  doc.addEventListener('pointercancel', pressCancel, true);
  doc.addEventListener('click', pressClicked, true);
  doc.addEventListener('pointerup', pressEnd, true);
  doc.addEventListener('mousedown', down, true);
  doc.addEventListener('click', slideAfterRemoval, true);
  doc.addEventListener('click', click);
  doc.addEventListener('click', keepInPlace, true);
  doc.addEventListener('click', revealNewRow, true);
  doc.addEventListener('click', showOpenedDate, true);
  doc.addEventListener('pointerdown', preserveBottom, true);
  doc.addEventListener('wheel', releaseBottom, {passive:true});
  doc.addEventListener('touchmove', releaseBottom, {passive:true});
  doc.addEventListener('keydown', releaseOnKey);
  return () => {
    doc.removeEventListener('mousedown', down, true);
    doc.removeEventListener('click', click);
    doc.removeEventListener('click', slideAfterRemoval, true);
    doc.removeEventListener('pointerdown', pressStart, true);
    doc.removeEventListener('pointercancel', pressCancel, true);
    doc.removeEventListener('click', pressClicked, true);
    doc.removeEventListener('pointerup', pressEnd, true);
    doc.removeEventListener('click', keepInPlace, true);
    doc.removeEventListener('click', revealNewRow, true);
    doc.removeEventListener('click', showOpenedDate, true);
    doc.removeEventListener('pointerdown', preserveBottom, true);
    doc.removeEventListener('wheel', releaseBottom);
    doc.removeEventListener('touchmove', releaseBottom);
    doc.removeEventListener('keydown', releaseOnKey);
    releaseBottom();
  };
}

if (typeof document !== 'undefined') installJournalActionStability();
