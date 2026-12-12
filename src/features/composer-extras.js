(() => {
  const REPLY_OPTIONS = [
    { key: 'everyone', composer: 'M12 1.75C6.34 1.75', menu: 'M4.65 8.24c' },
    { key: 'following', composer: 'M14 6c0 2.21-1.791', menu: 'M10 4c-1.105 0-2 .9' },
    { key: 'network', composer: 'M5.73 12.02c', menu: 'M12 5c-.83 0-1.5' },
    { key: 'mentioned', composer: 'M12 4.25c-4.28 0-7.75', menu: 'M12 3.786c-4.556' },
    { key: 'verified', composer: 'M20.396 11c-.018-.646', menu: 'M8.52 3.59c' },
  ];
  const AI_ICON = 'M12.998 1.94c';
  const PAID_ICON = 'M19.498 3h-15';
  const SCHEDULE_CONFIRM = '[data-testid="scheduledConfirmationPrimaryAction"]';
  const POLL_LENGTH_IDS = ['selectPollMinutes', 'selectPollHours', 'selectPollDays'];

  let lastSchedule = null;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(fn, timeout = 4000) {
    const end = Date.now() + timeout;
    for (;;) {
      const found = fn();
      if (found) return found;
      if (Date.now() > end) return null;
      await sleep(60);
    }
  }

  function hasIcon(el, prefix) {
    return Array.from(el.querySelectorAll('svg path')).some((p) =>
      (p.getAttribute('d') || '').startsWith(prefix)
    );
  }

  function setFieldValue(el, value) {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function getPollInputs(root) {
    return Array.from(root.querySelectorAll('input[name^="Choice"]'));
  }

  function findReplyButton(root) {
    for (const btn of root.querySelectorAll('button:not([data-testid])')) {
      const option = REPLY_OPTIONS.find((o) => hasIcon(btn, o.composer));
      if (option) return { btn, key: option.key };
    }
    return null;
  }

  function readDisclosure(root) {
    const own = (prefix) =>
      Array.from(root.querySelectorAll('svg path')).some(
        (p) =>
          (p.getAttribute('d') || '').startsWith(prefix) &&
          !p.closest('article, div[role="link"], [data-testid="attachments"]')
      );
    return { paid: own(PAID_ICON), ai: own(AI_ICON) };
  }

  function findScheduleDialog() {
    const confirm = document.querySelector(SCHEDULE_CONFIRM);
    return confirm?.closest('[role="dialog"]') || null;
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!e.target?.closest?.(SCHEDULE_CONFIRM)) return;
      const dialog = findScheduleDialog();
      const date = dialog?.querySelector('input[type="date"]')?.value;
      const time = dialog?.querySelector('input[type="time"]')?.value;
      lastSchedule = date && time ? { date, time } : null;
    },
    true
  );

  function capture(root) {
    const extras = { poll: null, disclosure: null, reply: null, schedule: null };
    if (!root) return extras;

    const choices = getPollInputs(root);
    if (choices.length > 0) {
      extras.poll = { choices: choices.map((i) => i.value), length: {} };
      for (const id of POLL_LENGTH_IDS) {
        const select = root.querySelector(`[data-testid="${id}"]`);
        if (select) extras.poll.length[id] = select.value;
      }
    }

    const disclosure = readDisclosure(root);
    if (disclosure.paid || disclosure.ai) extras.disclosure = disclosure;

    const reply = findReplyButton(root);
    if (reply && reply.key !== 'everyone') extras.reply = reply.key;

    if (root.querySelector('[data-testid="scheduledTweetIndicator"]')) {
      extras.schedule = lastSchedule || { unknown: true };
    }
    return extras;
  }

  async function restorePoll(getRoot, poll) {
    if (getPollInputs(getRoot()).length === 0) {
      const btn = await waitFor(() => getRoot().querySelector('[data-testid="createPollButton"]:not([disabled])'));
      if (!btn) return false;
      btn.click();
      if (!(await waitFor(() => getPollInputs(getRoot()).length >= 2))) return false;
    }

    while (getPollInputs(getRoot()).length < poll.choices.length) {
      const count = getPollInputs(getRoot()).length;
      const add = getRoot().querySelector('[data-testid="addPollChoice"]');
      if (!add) return false;
      add.click();
      if (!(await waitFor(() => getPollInputs(getRoot()).length > count))) return false;
    }

    for (let i = 0; i < poll.choices.length; i++) {
      setFieldValue(getPollInputs(getRoot())[i], poll.choices[i]);
      await sleep(40);
    }

    const mismatched = () =>
      POLL_LENGTH_IDS.filter((id) => {
        const select = getRoot().querySelector(`[data-testid="${id}"]`);
        return select && poll.length[id] != null && select.value !== poll.length[id];
      });
    for (let pass = 0; pass < 3 && mismatched().length > 0; pass++) {
      for (const id of mismatched()) {
        setFieldValue(getRoot().querySelector(`[data-testid="${id}"]`), poll.length[id]);
        await sleep(80);
      }
    }
    return (
      mismatched().length === 0 &&
      poll.choices.every((text, i) => getPollInputs(getRoot())[i]?.value === text)
    );
  }

  async function restoreDisclosure(getRoot, wanted) {
    const btn = await waitFor(() =>
      getRoot().querySelector('[data-testid="contentDisclosureButton"]:not([disabled])')
    );
    if (!btn) return false;
    btn.click();

    const getSwitches = () =>
      Array.from(document.querySelectorAll('#layers [role="dialog"] input[role="switch"]'));
    if (!(await waitFor(() => getSwitches().length === 2))) return false;
    const targets = [wanted.paid, wanted.ai];
    for (let i = 0; i < targets.length; i++) {
      if (getSwitches()[i].checked !== targets[i]) {
        getSwitches()[i].click();
        await sleep(120);
      }
    }
    getSwitches()[0].closest('[role="dialog"]').querySelector('button')?.click();
    if (!(await waitFor(() => getSwitches().length === 0))) return false;

    return Boolean(
      await waitFor(() => {
        const now = readDisclosure(getRoot());
        return now.paid === wanted.paid && now.ai === wanted.ai;
      }, 2000)
    );
  }

  async function restoreReply(getRoot, key) {
    const index = REPLY_OPTIONS.findIndex((o) => o.key === key);
    const current = await waitFor(() => findReplyButton(getRoot()), 2000);
    if (index === -1 || !current) return false;
    if (current.key === key) return true;
    current.btn.click();

    const label = await waitFor(() =>
      Array.from(document.querySelectorAll('#layers [role="radiogroup"] label')).find((l) =>
        hasIcon(l, REPLY_OPTIONS[index].menu)
      )
    );
    if (!label) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return false;
    }
    (label.querySelector('input') || label).click();
    return Boolean(await waitFor(() => findReplyButton(getRoot())?.key === key, 2000));
  }

  async function restoreSchedule(getRoot, schedule) {
    if (schedule.unknown) return false;
    const at = new Date(`${schedule.date}T${schedule.time}`).getTime();
    if (!(at > Date.now())) return false;

    const btn = await waitFor(() =>
      getRoot().querySelector('[data-testid="scheduleOption"]:not([disabled])')
    );
    if (!btn) return false;
    btn.click();
    const fields = [
      ['input[type="date"]', schedule.date],
      ['input[type="time"]', schedule.time],
    ];
    for (const [selector, value] of fields) {
      const input = await waitFor(() => findScheduleDialog()?.querySelector(selector));
      if (!input) return false;
      setFieldValue(input, value);
      await sleep(150);
    }
    const dialog = findScheduleDialog();
    if (!dialog || fields.some(([selector, value]) => dialog.querySelector(selector)?.value !== value)) {
      dialog?.querySelector('[data-testid="app-bar-close"]')?.click();
      return false;
    }
    dialog.querySelector(SCHEDULE_CONFIRM).click();
    return Boolean(
      await waitFor(() => getRoot().querySelector('[data-testid="scheduledTweetIndicator"]'), 3000)
    );
  }

  async function restore(getRoot, extras) {
    const failed = [];
    const steps = [
      ['poll', restorePoll],
      ['disclosure', restoreDisclosure],
      ['reply', restoreReply],
      ['schedule', restoreSchedule],
    ];
    for (const [key, run] of steps) {
      if (!extras?.[key]) continue;
      let ok = false;
      try {
        ok = await run(getRoot, extras[key]);
      } catch {}
      if (!ok) failed.push(key);
      await sleep(150);
    }
    return failed;
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.composerExtras = { capture, restore };
})();
