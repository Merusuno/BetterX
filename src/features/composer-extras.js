(() => {
  const REPLY_OPTIONS = [
    { key: 'everyone', composer: 'M12 1.75C6.34 1.75', menu: 'M4.65 8.24c', icon: 'icon-lock-unlocked' },
    { key: 'following', composer: 'M14 6c0 2.21-1.791', menu: 'M10 4c-1.105 0-2 .9', icon: 'icon-person-following' },
    { key: 'network', composer: 'M5.73 12.02c', menu: 'M12 5c-.83 0-1.5', icon: 'icon-people' },
    { key: 'mentioned', composer: 'M12 4.25c-4.28 0-7.75', menu: 'M12 3.786c-4.556', icon: 'icon-at' },
    { key: 'verified', composer: 'M20.396 11c-.018-.646', menu: 'M8.52 3.59c', icon: 'icon-checkmark-circle' },
    { key: 'subscribers', composer: '', menu: '', icon: 'icon-superfollow' },
    { key: 'regions', composer: '', menu: '', icon: 'icon-globe' },
  ];
  const REPLY_ICON_KEYS = Object.fromEntries(REPLY_OPTIONS.filter((o) => o.icon).map((o) => [o.icon, o.key]));
  const AI_ICON = 'M12.998 1.94c';
  const PAID_ICON = 'M19.498 3h-15';
  const NEW_PAID_ICONS = ['icon-promoted-square'];
  const NEW_AI_ICONS = ['icon-sparkles'];
  const SCHEDULE_CONFIRM = '[data-testid="scheduledConfirmationPrimaryAction"]';
  const SCHEDULE_CONFIRM_LABEL = /^(schedule|update|schedule post|update post|スケジュール|更新|予約|スケジュールする|更新する|予約する)$/i;
  const SCHEDULE_TRIGGER_LABEL = /^(schedule post|schedule|スケジュール投稿|予約投稿|スケジュール|予約)$/i;
  const DISCLOSURE_LABEL = /content disclosures?|コンテンツ.*開示|開示/i;
  const POLL_LENGTH_IDS = ['selectPollMinutes', 'selectPollHours', 'selectPollDays'];

  let lastSchedule = null;

  const { sleep, waitFor } = window.__BetterXState;

  const isVisible = (el) => {
    if (!el) return false;
    if (el.getClientRects && el.getClientRects().length === 0) return false;
    try {
      const style = getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    } catch {
      return true;
    }
  };

  const isDisabled = (el) => Boolean(el && (el.disabled || el.getAttribute('aria-disabled') === 'true'));

  const normalizeLabel = (value) =>
    String(value || '')
      .replace(/[\u00a0\u202f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const textOf = (el) => (el?.innerText || el?.textContent || '').trim();

  function hasIcon(el, prefix) {
    if (!prefix || !el) return false;
    return Array.from(el.querySelectorAll('svg path')).some((p) =>
      (p.getAttribute('d') || '').startsWith(prefix)
    );
  }

  function setFieldValue(el, value) {
    if (!el) return;
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function getPollInputs(root) {
    if (!root) return [];
    const legacy = Array.from(root.querySelectorAll('input[name^="Choice"]'));
    if (legacy.length > 0) return legacy;
    // 2026 composer poll editor: <input type="text" maxlength="25" aria-label="Choice N">.
    return Array.from(root.querySelectorAll('input[type="text"][maxlength="25"]')).filter(
      (el) => !el.closest('[data-grok-composer], [role="menu"]')
    );
  }

  function getReplyIconForButton(btn) {
    if (!btn) return null;
    const svg = btn.querySelector('svg[data-icon]');
    const name = svg?.getAttribute('data-icon');
    return name && REPLY_ICON_KEYS[name] ? REPLY_ICON_KEYS[name] : null;
  }

  function findReplyButton(root) {
    if (!root) return null;
    for (const btn of root.querySelectorAll('button')) {
      if (!isVisible(btn)) continue;
      const aria = (btn.getAttribute('aria-label') || '').trim();
      if (/^(choose audience|audience|オーディエンス|公開範囲|投稿先)/i.test(aria)) continue;
      const iconKey = getReplyIconForButton(btn);
      if (iconKey) return { btn, key: iconKey };
      const option = REPLY_OPTIONS.find((o) => o.composer && hasIcon(btn, o.composer));
      if (option) return { btn, key: option.key };
    }
    return null;
  }

  function readDisclosure(root) {
    if (!root) return { paid: false, ai: false };
    const ignored = 'article, div[role="link"], [role="menu"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-slot^="xds-menu"], [data-testid="attachments"]';
    const ownPath = (prefix) =>
      Array.from(root.querySelectorAll('svg path')).some(
        (p) => (p.getAttribute('d') || '').startsWith(prefix) && !p.closest(ignored)
      );
    const ownIcon = (names) =>
      Array.from(root.querySelectorAll('svg[data-icon]')).some(
        (svg) => names.includes(svg.getAttribute('data-icon')) && !svg.closest(ignored)
      );
    return {
      paid: ownPath(PAID_ICON) || ownIcon(NEW_PAID_ICONS),
      ai: ownPath(AI_ICON) || ownIcon(NEW_AI_ICONS),
    };
  }

  function visibleMenuItems(predicate) {
    const all = Array.from(
      document.querySelectorAll(
        '[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemradio"], [role="menu"] [role="menuitemcheckbox"], [data-slot="xds-menu-content"] [data-slot="xds-menu-item"], [data-slot="xds-menu-content"] [data-slot="xds-menu-radio-item"], [data-slot="xds-menu-content"] [data-slot="xds-menu-checkbox-item"]'
      )
    );
    return all.filter((el) => isVisible(el) && (!predicate || predicate(el)));
  }

  function getCheckboxes() {
    return Array.from(
      document.querySelectorAll(
        '[role="menu"] [role="menuitemcheckbox"], [role="menuitemcheckbox"], [data-slot="xds-menu-checkbox-item"]'
      )
    ).filter(isVisible);
  }

  function isCheckboxChecked(el) {
    if (!el) return false;
    const aria = el.getAttribute('aria-checked');
    if (aria === 'true' || aria === 'false') return aria === 'true';
    if (el.hasAttribute('data-checked')) return el.getAttribute('data-checked') !== 'false';
    if (el.hasAttribute('data-state')) return el.getAttribute('data-state') === 'checked';
    if (el.hasAttribute('aria-pressed')) return el.getAttribute('aria-pressed') === 'true';
    return false;
  }

  function getDisclosureCheckboxPair() {
    const boxes = getCheckboxes();
    if (boxes.length === 0) return { paid: null, ai: null, boxes };
    const paid =
      boxes.find((b) => /paid partnership|有料パートナーシップ|パートナーシップ/i.test(textOf(b))) ||
      boxes[0];
    const ai =
      boxes.find((b) => /made with ai|ai.*作成|ai.*生成/i.test(textOf(b))) ||
      boxes[boxes.length - 1];
    return { paid, ai, boxes };
  }

  function findMoreButton(root) {
    if (!root) return null;
    const direct = Array.from(root.querySelectorAll('button[aria-label]')).find(
      (b) =>
        isVisible(b) &&
        /^(more|もっと見る|その他)$/i.test((b.getAttribute('aria-label') || '').trim())
    );
    if (direct) return direct;
    return (
      Array.from(root.querySelectorAll('button[aria-label]')).find((b) => {
        if (!isVisible(b)) return false;
        const label = (b.getAttribute('aria-label') || '').trim();
        if (!label) return false;
        return /more|もっと/i.test(label) && !/reply|返信/i.test(label);
      }) || null
    );
  }

  function findDisclosureTrigger(root) {
    if (!root) return null;
    const legacy = root.querySelector('[data-testid="contentDisclosureButton"]');
    if (legacy) return legacy;
    return (
      Array.from(root.querySelectorAll('button')).find((b) => {
        if (!isVisible(b)) return false;
        const label = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''}`;
        return DISCLOSURE_LABEL.test(label);
      }) || null
    );
  }

  async function openDisclosureMenu(getRoot) {
    let trigger = findDisclosureTrigger(getRoot());
    let openedMore = false;
    if (!trigger) {
      const more = findMoreButton(getRoot());
      if (!more) return false;
      more.click();
      openedMore = true;
      await sleep(150);
      const item = await waitFor(
        () =>
          visibleMenuItems(
            (el) =>
              DISCLOSURE_LABEL.test(textOf(el)) ||
              DISCLOSURE_LABEL.test(el.getAttribute('aria-label') || '')
          )[0] || null,
        2000
      );
      if (!item) {
        await closeOpenMenus();
        return false;
      }
      trigger = item;
    }
    // xds submenus can open on hover; fall back to a click.
    try {
      trigger.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      trigger.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      trigger.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    } catch {}
    await sleep(150);
    if (getDisclosureCheckboxPair().boxes.length === 0) {
      trigger.click();
      await sleep(150);
    }
    const opened = Boolean(
      await waitFor(() => getDisclosureCheckboxPair().boxes.length > 0, 2500)
    );
    if (!opened && openedMore) await closeOpenMenus();
    return opened;
  }

  async function closeOpenMenus() {
    for (let i = 0; i < 4; i++) {
      if (getCheckboxes().length === 0 && visibleMenuItems().length === 0) return;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(100);
    }
  }

  async function restoreDisclosureNew(getRoot, wanted) {
    if (!(await openDisclosureMenu(getRoot))) return false;
    const setChecked = async (el, want) => {
      if (!el || isDisabled(el)) return false;
      if (isCheckboxChecked(el) === want) return true;
      el.click();
      await sleep(180);
      return true;
    };

    let pair = getDisclosureCheckboxPair();
    if (wanted.paid != null && pair.paid) {
      await setChecked(pair.paid, wanted.paid);
      if (getDisclosureCheckboxPair().boxes.length === 0) {
        await openDisclosureMenu(getRoot);
      }
      pair = getDisclosureCheckboxPair();
    }
    if (wanted.ai != null && pair.ai) {
      await setChecked(pair.ai, wanted.ai);
    }

    for (let i = 0; i < 4 && (getCheckboxes().length > 0 || visibleMenuItems().length > 0); i++) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(120);
    }

    return Boolean(
      await waitFor(() => {
        const now = readDisclosure(getRoot());
        return (
          (wanted.paid == null || now.paid === wanted.paid) &&
          (wanted.ai == null || now.ai === wanted.ai)
        );
      }, 2000)
    );
  }

  function findNewSchedulePickerRoot() {
    const grids = Array.from(document.querySelectorAll('[role="grid"]')).filter(isVisible);
    for (const grid of grids) {
      let el = grid.parentElement;
      for (let depth = 0; depth < 10 && el && el !== document.body; depth++) {
        if (findScheduleConfirmButton(el)) return el;
        el = el.parentElement;
      }
    }
    return null;
  }

  function findScheduleConfirmButton(container) {
    if (!container) return null;
    const buttons = Array.from(container.querySelectorAll('button')).filter(
      (b) => isVisible(b) && (b.getAttribute('data-slot') === 'xds-button' || !container.querySelector('[data-slot="xds-button"]'))
    );
    const matches = buttons.filter(
      (b) => !isDisabled(b) && SCHEDULE_CONFIRM_LABEL.test(textOf(b))
    );
    return matches[matches.length - 1] || null;
  }

  function findScheduleDialog() {
    const confirm = document.querySelector(SCHEDULE_CONFIRM);
    if (confirm) return confirm.closest('[role="dialog"]') || confirm.parentElement;
    return findNewSchedulePickerRoot();
  }

  function parseTimeLabel(label) {
    if (!label) return null;
    const text = String(label);
    const m = text.match(/(\d{1,2}):(\d{2})/) || text.match(/(\d{1,2})時(\d{2})分/);
    if (!m) return null;
    let hour = Number(m[1]);
    const minute = Number(m[2]);
    if (/pm|午後/i.test(text) && hour < 12) hour += 12;
    if (/am|午前/i.test(text) && hour === 12) hour = 0;
    if (hour > 23 || minute > 59) return null;
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  function captureNewScheduleClick(dialog) {
    if (!dialog) return;
    const grid = dialog.querySelector('[role="grid"]') || (dialog.matches?.('[role="grid"]') ? dialog : null);
    let dateLabel = null;
    if (grid) {
      const dayButtons = Array.from(grid.querySelectorAll('button[aria-label]'));
      const selected =
        dayButtons.find((b) => String(b.className || '').includes('bg-btn-brand')) ||
        dayButtons.find((b) => b.getAttribute('aria-selected') === 'true');
      dateLabel = selected?.getAttribute('aria-label') || null;
    }
    const selectedTime = Array.from(
      dialog.querySelectorAll('[role="listbox"] [role="option"][aria-selected="true"]')
    ).find(isVisible);
    const timeLabel = selectedTime ? textOf(selectedTime) : null;
    const time = parseTimeLabel(timeLabel);
    lastSchedule = {
      date: null,
      time,
      dateLabel,
      timeLabel,
    };
    if (!dateLabel && !timeLabel && !time) lastSchedule = null;
  }

  document.addEventListener(
    'click',
    (e) => {
      const oldConfirm = e.target?.closest?.(SCHEDULE_CONFIRM);
      if (oldConfirm) {
        const dialog = findScheduleDialog();
        const date = dialog?.querySelector('input[type="date"]')?.value;
        const time = dialog?.querySelector('input[type="time"]')?.value;
        lastSchedule = date && time ? { date, time } : null;
        return;
      }
      const clickedButton = e.target?.closest?.('button');
      if (!clickedButton) return;
      const isNewConfirm =
        clickedButton.getAttribute('data-slot') === 'xds-button' &&
        SCHEDULE_CONFIRM_LABEL.test(textOf(clickedButton)) &&
        Boolean(Array.from(document.querySelectorAll('[role="grid"]')).some(isVisible));
      if (!isNewConfirm) return;
      captureNewScheduleClick(findNewSchedulePickerRoot());
    },
    true
  );

  function findScheduledIndicator(root) {
    if (!root) return null;
    const legacy = root.querySelector('[data-testid="scheduledTweetIndicator"]');
    if (legacy) return legacy;
    // 2026 composer: a button chip containing the calendar-schedule icon and
    // the "Will send on ..." text from scheduled-at-text.
    return (
      Array.from(root.querySelectorAll('button')).find((btn) => {
        if (!isVisible(btn)) return false;
        if (btn.closest('[role="menu"], [data-slot^="xds-menu"]')) return false;
        if (!btn.querySelector('svg[data-icon="icon-calendar-schedule"]')) return false;
        const aria = (btn.getAttribute('aria-label') || '').trim();
        const text = textOf(btn);
        return text.length > 0 && (!aria || !SCHEDULE_TRIGGER_LABEL.test(aria));
      }) || null
    );
  }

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

    if (findScheduledIndicator(root)) {
      extras.schedule = lastSchedule || { unknown: true };
    }
    return extras;
  }

  function isAddChoiceButton(btn) {
    if (!btn || isDisabled(btn)) return false;
    const text = textOf(btn);
    const aria = (btn.getAttribute('aria-label') || '').trim();
    if (aria && /remove choice|選択肢.*削除|削除/i.test(aria)) return false;
    if (/add choice|選択肢.*追加|追加.*選択肢|choice.*追加|追加/i.test(text)) return true;
    if (aria && /add choice|選択肢.*追加|追加.*選択肢/i.test(aria)) return true;
    return !aria && text.length > 0 && /choice|選択肢|追加|add/i.test(text);
  }

  function findAddChoiceButton(root) {
    if (!root) return null;
    const legacy = root.querySelector('[data-testid="addPollChoice"]');
    if (legacy) return legacy;
    const choices = getPollInputs(root);
    if (choices.length === 0) return null;
    let el = choices[0].parentElement;
    for (let depth = 0; depth < 8 && el && el !== root.parentElement; depth++) {
      const button = Array.from(el.querySelectorAll('button')).find(
        (b) => isVisible(b) && isAddChoiceButton(b)
      );
      if (button) return button;
      if (el === root) break;
      el = el.parentElement;
    }
    return null;
  }

  async function restorePoll(getRoot, poll) {
    if (getPollInputs(getRoot()).length === 0) {
      const btn = await waitFor(() => {
        const root = getRoot();
        return (
          root?.querySelector('[data-testid="createPollButton"]:not([disabled])') ||
          Array.from(root?.querySelectorAll('button') || []).find(
            (b) =>
              isVisible(b) &&
              !isDisabled(b) &&
              /add poll|poll|投票/i.test(`${textOf(b)} ${b.getAttribute('aria-label') || ''}`)
          )
        );
      });
      if (!btn) return false;
      btn.click();
      if (!(await waitFor(() => getPollInputs(getRoot()).length >= 2))) return false;
    }

    while (getPollInputs(getRoot()).length < poll.choices.length) {
      const count = getPollInputs(getRoot()).length;
      const add = await waitFor(() => findAddChoiceButton(getRoot()), 1500);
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
        const select = getRoot()?.querySelector(`[data-testid="${id}"]`);
        return select && poll.length?.[id] != null && select.value !== poll.length[id];
      });
    for (let pass = 0; pass < 3 && mismatched().length > 0; pass++) {
      for (const id of mismatched()) {
        setFieldValue(getRoot()?.querySelector(`[data-testid="${id}"]`), poll.length[id]);
        await sleep(80);
      }
    }
    return (
      mismatched().length === 0 &&
      poll.choices.every((text, i) => getPollInputs(getRoot())[i]?.value === text)
    );
  }

  async function restoreDisclosureLegacy(getRoot, wanted) {
    const btn = await waitFor(() =>
      getRoot()?.querySelector('[data-testid="contentDisclosureButton"]:not([disabled])')
    );
    if (!btn) return false;
    btn.click();

    const getSwitches = () =>
      Array.from(document.querySelectorAll('#layers [role="dialog"] input[role="switch"]'));
    if (!(await waitFor(() => getSwitches().length === 2))) return false;
    const targets = [wanted.paid, wanted.ai];
    for (let i = 0; i < targets.length; i++) {
      const sw = getSwitches()[i];
      if (!sw) return false;
      if (sw.checked !== targets[i]) {
        sw.click();
        await sleep(120);
      }
    }
    getSwitches()[0]?.closest('[role="dialog"]')?.querySelector('button')?.click();
    if (!(await waitFor(() => getSwitches().length === 0))) return false;

    return Boolean(
      await waitFor(() => {
        const now = readDisclosure(getRoot());
        return now.paid === wanted.paid && now.ai === wanted.ai;
      }, 2000)
    );
  }

  async function restoreDisclosure(getRoot, wanted) {
    const root = getRoot();
    if (root?.querySelector?.('[data-testid="contentDisclosureButton"]')) {
      return restoreDisclosureLegacy(getRoot, wanted);
    }
    return restoreDisclosureNew(getRoot, wanted);
  }

  async function restoreReply(getRoot, key) {
    const option = REPLY_OPTIONS.find((o) => o.key === key);
    const index = REPLY_OPTIONS.findIndex((o) => o.key === key);
    const current = await waitFor(() => findReplyButton(getRoot()), 2000);
    if (index === -1 || !current) return false;
    if (current.key === key) return true;
    current.btn.click();

    const targetIcon = option?.icon;
    const item = await waitFor(() => {
      const items = visibleMenuItems((el) => {
        if (targetIcon && el.querySelector(`svg[data-icon="${targetIcon}"]`)) return true;
        return Boolean(option?.menu && hasIcon(el, option.menu));
      });
      return items[0] || null;
    }, 2500);
    if (!item) {
      const label = await waitFor(() =>
        Array.from(document.querySelectorAll('#layers [role="radiogroup"] label')).find((l) =>
          option?.menu && hasIcon(l, option.menu)
        )
      );
      if (!label) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return false;
      }
      (label.querySelector('input') || label).click();
      return Boolean(await waitFor(() => findReplyButton(getRoot())?.key === key, 2000));
    }
    item.click();
    return Boolean(await waitFor(() => findReplyButton(getRoot())?.key === key, 2000));
  }

  function findScheduleTrigger(root) {
    if (!root) return null;
    const legacy = root.querySelector('[data-testid="scheduleOption"]:not([disabled])');
    if (legacy) return legacy;
    const buttons = Array.from(root.querySelectorAll('button')).filter(isVisible);
    const labeled = buttons.find((b) => {
      const aria = (b.getAttribute('aria-label') || '').trim();
      return SCHEDULE_TRIGGER_LABEL.test(aria);
    });
    if (labeled) return labeled;
    return (
      buttons.find((b) => {
        if (!b.querySelector('svg[data-icon="icon-calendar-schedule"]')) return false;
        return textOf(b).length === 0;
      }) || null
    );
  }

  function dateLabelCandidates(date) {
    if (!date || Number.isNaN(date.getTime())) return [];
    const lang = document.documentElement.lang || undefined;
    const locales = Array.from(new Set([lang, navigator.language, 'en-US', 'en', 'ja-JP'].filter(Boolean)));
    const options = [
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
      { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' },
      { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' },
      { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' },
      { year: 'numeric', month: 'long', day: 'numeric' },
      { year: 'numeric', month: 'short', day: 'numeric' },
      { month: 'long', day: 'numeric', year: 'numeric' },
      { month: 'short', day: 'numeric', year: 'numeric' },
      { dateStyle: 'full' },
      { dateStyle: 'long' },
      { dateStyle: 'medium' },
    ];
    const out = new Set();
    for (const locale of locales) {
      for (const opts of options) {
        try {
          out.add(normalizeLabel(new Intl.DateTimeFormat(locale, opts).format(date)));
        } catch {}
      }
    }
    return Array.from(out);
  }

  function timeLabelCandidates(date) {
    if (!date || Number.isNaN(date.getTime())) return [];
    const lang = document.documentElement.lang || undefined;
    const locales = Array.from(new Set([lang, navigator.language, 'en-US', 'en', 'ja-JP'].filter(Boolean)));
    const out = new Set();
    for (const locale of locales) {
      for (const hour12 of [true, false]) {
        for (const hour of ['numeric', '2-digit']) {
          try {
            out.add(
              normalizeLabel(
                new Intl.DateTimeFormat(locale, { hour, minute: '2-digit', hour12 }).format(date)
              )
            );
          } catch {}
        }
      }
    }
    return Array.from(out);
  }

  function targetDateFromSchedule(schedule) {
    if (schedule.date && schedule.time) {
      const d = new Date(`${schedule.date}T${schedule.time}`);
      if (!Number.isNaN(d.getTime())) return d;
    }
    if (schedule.date) {
      const d = new Date(`${schedule.date}T00:00`);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return null;
  }

  function findNextMonthButton(root, grid) {
    const gridButtons = new Set(grid ? Array.from(grid.querySelectorAll('button')) : []);
    let container = grid?.parentElement || null;
    for (let depth = 0; depth < 7 && container && container !== document.body; depth++) {
      if (root && container === root.parentElement) break;
      const buttons = Array.from(container.querySelectorAll('button')).filter(
        (b) => !gridButtons.has(b) && isVisible(b)
      );
      const candidates = buttons.filter(
        (b) =>
          b.getAttribute('data-slot') === 'xds-button' ||
          (b.getAttribute('aria-label') || '').trim().length > 0
      );
      if (candidates.length > 0) {
        const labeled = candidates.find((b) =>
          /next month|次の月|翌月|来月|次月/i.test(`${b.getAttribute('aria-label') || ''} ${b.title || ''}`)
        );
        if (labeled) return labeled;
        const navButtons = candidates.filter(
          (b) =>
            b.getAttribute('data-slot') === 'xds-button' &&
            (b.getAttribute('aria-label') || '').trim().length > 0
        );
        if (navButtons.length > 0) return navButtons[navButtons.length - 1];
      }
      container = container.parentElement;
    }
    return null;
  }

  async function configureNewSchedulePicker(getRoot, schedule) {
    let root = await waitFor(() => findNewSchedulePickerRoot(), 4000);
    if (!root) return false;

    const targetDate = targetDateFromSchedule(schedule);
    const dateLabels = new Set();
    if (schedule.dateLabel) dateLabels.add(normalizeLabel(schedule.dateLabel));
    for (const label of dateLabelCandidates(targetDate)) dateLabels.add(label);

    let dayButton = null;
    for (let step = 0; step < 24; step++) {
      root = findNewSchedulePickerRoot() || root;
      const grid = root.querySelector('[role="grid"]');
      if (!grid) return false;
      const dayButtons = Array.from(grid.querySelectorAll('button[aria-label]')).filter(isVisible);
      dayButton =
        dayButtons.find((b) => !isDisabled(b) && dateLabels.has(normalizeLabel(b.getAttribute('aria-label')))) ||
        null;
      if (dayButton) break;

      if (targetDate) {
        const year = String(targetDate.getFullYear());
        const dayText = String(targetDate.getDate());
        const monthNames = ['long', 'short'].flatMap((style) => {
          try {
            return [document.documentElement.lang, navigator.language, 'en-US', 'ja-JP']
              .filter(Boolean)
              .map((locale) =>
                normalizeLabel(new Intl.DateTimeFormat(locale, { month: style }).format(targetDate))
              );
          } catch {
            return [];
          }
        });
        dayButton =
          dayButtons.find((b) => {
            if (isDisabled(b) || textOf(b) !== dayText) return false;
            const aria = normalizeLabel(b.getAttribute('aria-label'));
            return aria.includes(year) && monthNames.some((m) => m && aria.includes(m));
          }) || null;
        if (dayButton) break;
      }

      const gridNow = root.querySelector('[role="grid"]');
      const next = findNextMonthButton(root, gridNow);
      if (!next || isDisabled(next)) break;
      next.click();
      await sleep(320);
    }

    if (!dayButton) return false;
    dayButton.click();
    await sleep(220);

    const timeLabels = new Set();
    if (schedule.timeLabel) timeLabels.add(normalizeLabel(schedule.timeLabel));
    for (const label of timeLabelCandidates(targetDate)) timeLabels.add(label);

    const timeOption = await waitFor(() => {
      const rootNow = findNewSchedulePickerRoot() || root;
      const options = Array.from(rootNow.querySelectorAll('[role="listbox"] [role="option"]')).filter(isVisible);
      return options.find((o) => timeLabels.has(normalizeLabel(textOf(o)))) || null;
    }, 2000);
    if (!timeOption) return false;
    timeOption.click();
    await sleep(160);

    const rootNow = findNewSchedulePickerRoot() || root;
    const confirm = findScheduleConfirmButton(rootNow) || findScheduleConfirmButton(document);
    if (!confirm) return false;
    confirm.click();
    const ok = Boolean(
      await waitFor(() => findScheduledIndicator(getRoot()), 4000)
    );
    if (ok) lastSchedule = schedule;
    return ok;
  }

  async function closeScheduleDialog(dialog) {
    try {
      dialog?.querySelector('[data-testid="app-bar-close"]')?.click();
    } catch {}
    await sleep(150);
    for (let i = 0; i < 4; i++) {
      if (!findScheduleDialog()) return;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(120);
    }
  }

  async function restoreSchedule(getRoot, schedule) {
    if (!schedule || schedule.unknown) return false;
    let trigger = findScheduleTrigger(getRoot());
    let openedMore = false;
    if (!trigger) {
      const more = findMoreButton(getRoot());
      if (more) {
        more.click();
        openedMore = true;
        await sleep(150);
        const item = await waitFor(
          () =>
            visibleMenuItems(
              (el) =>
                SCHEDULE_TRIGGER_LABEL.test(textOf(el)) ||
                Boolean(el.querySelector('svg[data-icon="icon-calendar-schedule"]'))
            )[0] || null,
          2000
        );
        if (item) {
          trigger = item;
        }
      }
    }
    if (!trigger) {
      if (openedMore) await closeOpenMenus();
      return false;
    }
    trigger.click();

    const oldDialog = await waitFor(() => {
      const d = document.querySelector(SCHEDULE_CONFIRM)?.closest('[role="dialog"]');
      return d && d.querySelector('input[type="date"]') ? d : null;
    }, 1500);

    if (oldDialog && schedule.date && schedule.time) {
      const at = new Date(`${schedule.date}T${schedule.time}`).getTime();
      if (!(at > Date.now())) {
        await closeScheduleDialog(oldDialog);
        return false;
      }
      const fields = [
        ['input[type="date"]', schedule.date],
        ['input[type="time"]', schedule.time],
      ];
      for (const [selector, value] of fields) {
        const input = await waitFor(() => findScheduleDialog()?.querySelector(selector));
        if (!input) {
          await closeScheduleDialog(oldDialog);
          return false;
        }
        setFieldValue(input, value);
        await sleep(150);
      }
      const dialog = findScheduleDialog();
      if (!dialog || fields.some(([selector, value]) => dialog.querySelector(selector)?.value !== value)) {
        await closeScheduleDialog(dialog || oldDialog);
        return false;
      }
      const confirm = dialog.querySelector(SCHEDULE_CONFIRM);
      if (!confirm) {
        await closeScheduleDialog(dialog);
        return false;
      }
      confirm.click();
      return Boolean(
        await waitFor(() => findScheduledIndicator(getRoot()), 3000)
      );
    }

    let ok = await configureNewSchedulePicker(getRoot, schedule);
    if (!ok) {
      await closeScheduleDialog(oldDialog || findScheduleDialog());
    }
    return ok;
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
