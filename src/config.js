(() => {
  const UI_ICONS = {
    sidebar_customize: [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['line', { x1: '9', y1: '3', x2: '9', y2: '21', stroke: 'currentColor', 'stroke-width': '1.8' }],
    ],
    right_panel: [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['line', { x1: '15', y1: '3', x2: '15', y2: '21', stroke: 'currentColor', 'stroke-width': '1.8' }],
    ],
    accounts_switch: [
      ['circle', { cx: '9', cy: '8', r: '3.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['circle', { cx: '16.5', cy: '9', r: '2.3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }],
      ['path', { d: 'M16.5 14c2 0 3.6 1.2 4 3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
    ],
    profile_clean: [
      ['circle', { cx: '12', cy: '8', r: '3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
    ],
    more: [
      ['circle', { cx: '12', cy: '12', r: '9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['circle', { cx: '8', cy: '12', r: '1.2', fill: 'currentColor' }],
      ['circle', { cx: '12', cy: '12', r: '1.2', fill: 'currentColor' }],
      ['circle', { cx: '16', cy: '12', r: '1.2', fill: 'currentColor' }],
    ],
    eye_open: [
      ['path', { d: 'M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['circle', { cx: '12', cy: '12', r: '2.8', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
    ],
    eye_off: [
      ['path', { d: 'M3 3l18 18', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['path', { d: 'M10.6 5.6A10.6 10.6 0 0 1 12 5.5c6.2 0 10 6.5 10 6.5a18 18 0 0 1-3.4 4.1', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['path', { d: 'M6.6 6.8C4 8.5 2 12 2 12s3.8 6.5 10 6.5c1.5 0 2.9-.3 4.1-.9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
    ],
    grip: [
      ['circle', { cx: '9', cy: '6.5', r: '1.3', fill: 'currentColor' }],
      ['circle', { cx: '15', cy: '6.5', r: '1.3', fill: 'currentColor' }],
      ['circle', { cx: '9', cy: '12', r: '1.3', fill: 'currentColor' }],
      ['circle', { cx: '15', cy: '12', r: '1.3', fill: 'currentColor' }],
      ['circle', { cx: '9', cy: '17.5', r: '1.3', fill: 'currentColor' }],
      ['circle', { cx: '15', cy: '17.5', r: '1.3', fill: 'currentColor' }],
    ],
    chevron_right: [
      ['polyline', { points: '9,6 15,12 9,18', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    back: [
      ['line', { x1: '19', y1: '12', x2: '5', y2: '12', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }],
      ['polyline', { points: '11,6 5,12 11,18', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    lock: [
      ['rect', { x: '5', y: '11', width: '14', height: '9', rx: '2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M8 11V7.5a4 4 0 0 1 8 0V11', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
    ],
    check: [
      ['polyline', { points: '5,12.5 10,17.5 19,7', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    reload: [
      ['path', { d: 'M20 12a8 8 0 1 1-2.3-5.7', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['polyline', { points: '20,4 20,9 15,9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    close: [
      ['line', { x1: '6', y1: '6', x2: '18', y2: '18', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }],
      ['line', { x1: '18', y1: '6', x2: '6', y2: '18', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }],
    ],
    dot: [
      ['circle', { cx: '12', cy: '12', r: '4', fill: 'currentColor' }],
    ],
  };

  const I18N = {
    ja: {
      back: '戻る',
      resetDefault: 'デフォルトに戻す',
      homeIntro: 'Xのサイドバー、タイムライン、プロフィール、投稿時の一時アカウント切替をカスタマイズできます。',
      pivotSidebarTitle: 'サイドバーをカスタマイズ',
      pivotSidebarDesc: '左サイドバーと「もっと見る」の並び替え・移動・表示/非表示をドラッグ＆ドロップで編集します。',
      pivotRightTitle: 'タイムラインと右サイドバー',
      pivotRightDesc: '右サイドバーや右下ドロワーの非表示、タイムライン拡張、おすすめ/フォロー中などの2カラム表示、新規アカウントのポスト半透明化を設定します。',
      pivotProfileTitle: 'プロフィールと投稿',
      pivotProfileDesc: 'プロフィール上の不要なバッジ・バナー・X Moneyボタンの非表示や、投稿ボックス内での一時アカウント切替を設定します。',
      sidebarIntro: '項目をドラッグ＆ドロップで並び替えたり、「サイドバーに表示」と「もっと見る」の間で移動できます。目のアイコンで表示・非表示を切り替えられます。',
      sectionSidebar: 'サイドバーに表示',
      sectionMore: 'もっと見る',
      visibleCount: (v, total) => `表示 ${v} / ${total}`,
      dropHint: 'ここにドラッグして項目を移動できます',
      settingsLockedToast: '設定とプライバシーは常に表示されます',
      sidebarResetToast: 'サイドバー設定をデフォルトに戻しました',
      rightResetToast: 'タイムライン・右サイドバー設定をデフォルトに戻しました',
      profileResetToast: 'プロフィール・投稿設定をデフォルトに戻しました',
      rightIntro: '右サイドバーやドロワーの非表示、空いたスペースの使い方、新規アカウントのポスト表示を設定します。',
      rightSectionTitle: '右サイドバー',
      rightSectionDesc: '画面右側のサイドバーに表示されるカードやウィジェットを制御します。',
      floatingSectionTitle: '画面右下のフローティング要素',
      floatingSectionDesc: '画面右下に固定表示されるドロワーやボタンを非表示にします。',
      rightLayoutTitle: '右サイドバー全体が非表示のときの動作',
      rightLayoutDesc: '「右サイドバー全体を非表示」がオンのとき、空いたスペースをどう使うか選択します。',
      layoutDefault: '標準（そのまま非表示）',
      layoutExpand: 'タイムラインを広げて埋める',
      layoutSecond: '別のタイムラインを右側に表示（2カラム）',
      secondTimelineLabel: '右側に表示するタイムラインタブ',
      newAccSectionTitle: '新規アカウントのポストを半透明にする',
      newAccSectionDesc: 'アカウント作成日時から指定期間が経過していない投稿者のポストを半透明にします（追加通信は一切行いません）。',
      newAccOff: 'オフ',
      newAccDays: (d) => `${d}日未満`,
      newAccCustomPlaceholder: '日数を入力（0でオフ）',
      applyBtn: '適用',
      profileIntro: 'プロフィール画面の不要な表示の整理と、投稿時の一時アカウント切替を設定します。',
      profileSectionTitle: 'プロフィール画面',
      profileSectionDesc: '自分のプロフィールやX Money対応プロフィール上の不要な表示を非表示にします。',
      composerSectionTitle: '投稿と返信',
      composerSectionDesc: 'メインのログインアカウントを維持したまま、投稿ボックス内だけ別アカウントに切り替えて投稿できます。',
      composerSwitchLabel: 'アイコンクリックで一時的にアカウントを切り替えて投稿',
      composerSwitchDesc: '投稿・返信ボックスのアイコンをクリックしてアカウントを選ぶと、リロードなしでそのアカウントから投稿します。',
      switchAccountTitle: 'このポストの投稿アカウント',
      loadingAccounts: 'アカウントを読み込み中...',
      noOtherAccounts: '他のアカウントが見つかりません',
      switchAccountTooltip: 'クリックして投稿アカウントを一時切替',
      tempPostingAs: (h) => `@${h} として投稿`,
      onlyWhenRequestsHint: 'リクエストがある時のみ表示',
      hideRightPremium: ['プレミアムにサブスクライブ', 'プレミアム登録を促すバナーカードを非表示にします。'],
      hideRightWhoToFollow: ['おすすめユーザー', '「おすすめユーザー」カードを非表示にします。'],
      hideRightFooter: ['フッター（利用規約・著作権など）', '右サイドバー下部の利用規約やコピーライト表示を非表示にします。'],
      hideRightNews: ['本日のニュース', '「本日のニュース」カードを非表示にします。'],
      hideRightTrends: ['速報・トレンド', '「速報」や「いまどうしてる？」のトレンドカードを非表示にします。'],
      hideRightSearch: ['検索ボックス', '右サイドバー上部の検索ボックスを非表示にします。'],
      hideRightSidebarAll: ['右サイドバー全体を非表示', '右サイドバーを丸ごと非表示にします。'],
      hideGrokDrawer: ['Grok フローティングボタン / ドロワー', '画面右下に表示される Grok のドロワーを非表示にします。'],
      hideDmDrawer: ['メッセージ / チャットドロワー', '画面右下に表示されるチャット・メッセージドロワーを非表示にします。'],
      hideProfileGetVerified: ['「認証される / Get verified」バッジを非表示', '自分のプロフィール名の横に表示される認証ボタンを非表示にします。'],
      hideProfileNotVerifiedBanner: ['「You aren\'t verified yet」バナーを非表示', 'プロフィール上に表示される未認証バナーを非表示にします。'],
      hideProfileXMoney: ['プロフィール上の X Money ボタンを非表示', 'X Money 対応アカウントのプロフィールに表示されるボタンを非表示にします。'],
    },
    en: {
      back: 'Back',
      resetDefault: 'Reset to defaults',
      homeIntro: 'Customize X sidebars, dual timelines, profile clutter, and temporary composer account switching.',
      pivotSidebarTitle: 'Customize sidebar',
      pivotSidebarDesc: 'Drag and drop to reorder, move items between Sidebar and More, and toggle visibility.',
      pivotRightTitle: 'Timeline & right sidebar',
      pivotRightDesc: 'Hide right sidebar or drawers, expand timeline, show a second Home timeline tab, and dim posts from new accounts.',
      pivotProfileTitle: 'Profile & composer',
      pivotProfileDesc: 'Hide profile verification prompts or X Money buttons, and temporarily switch posting account from the composer avatar.',
      sidebarIntro: 'Drag and drop items to reorder or move them between Sidebar and More. Click the eye icon to show or hide an item.',
      sectionSidebar: 'Sidebar',
      sectionMore: 'More',
      visibleCount: (v, total) => `${v} / ${total} visible`,
      dropHint: 'Drag items here to move them',
      settingsLockedToast: 'Settings and privacy is always visible',
      sidebarResetToast: 'Sidebar settings reset to defaults',
      rightResetToast: 'Timeline & right sidebar settings reset to defaults',
      profileResetToast: 'Profile & composer settings reset to defaults',
      rightIntro: 'Hide right sidebar cards or drawers, choose how to use freed space, and dim posts from newly created accounts.',
      rightSectionTitle: 'Right sidebar',
      rightSectionDesc: 'Control cards and widgets shown in the right sidebar.',
      floatingSectionTitle: 'Bottom-right floating widgets',
      floatingSectionDesc: 'Hide floating drawers and buttons pinned to the bottom-right corner.',
      rightLayoutTitle: 'When right sidebar is completely hidden',
      rightLayoutDesc: 'Choose how to use the freed space when "Hide entire right sidebar" is enabled.',
      layoutDefault: 'Default (leave empty)',
      layoutExpand: 'Expand timeline to fill space',
      layoutSecond: 'Show a second timeline (2-column)',
      secondTimelineLabel: 'Timeline tab for second column',
      newAccSectionTitle: 'Dim posts from newly created accounts',
      newAccSectionDesc: 'Make posts semi-transparent when the author account is younger than the selected age (zero extra network requests).',
      newAccOff: 'Off',
      newAccDays: (d) => `< ${d} days`,
      newAccCustomPlaceholder: 'Days (0 = off)',
      applyBtn: 'Apply',
      profileIntro: 'Clean up profile prompts and configure temporary account switching in the composer.',
      profileSectionTitle: 'Profile page',
      profileSectionDesc: 'Hide verification prompts and X Money buttons on profile pages.',
      composerSectionTitle: 'Posts & replies',
      composerSectionDesc: 'Switch only the posting account inside the composer while keeping your main logged-in account unchanged.',
      composerSwitchLabel: 'Temporarily switch posting account via avatar click',
      composerSwitchDesc: 'Click your avatar in the post or reply composer to pick another account and post as them without reloading.',
      switchAccountTitle: 'Post as account',
      loadingAccounts: 'Loading accounts...',
      noOtherAccounts: 'No other accounts found',
      switchAccountTooltip: 'Click to temporarily switch posting account',
      tempPostingAs: (h) => `Posting as @${h}`,
      onlyWhenRequestsHint: 'Shown only when requests exist',
      hideRightPremium: ['Subscribe to Premium', 'Hide the Premium subscription card.'],
      hideRightWhoToFollow: ['Who to follow', 'Hide the "Who to follow" card.'],
      hideRightFooter: ['Footer (Terms, Copyright, etc.)', 'Hide the terms and copyright links at the bottom.'],
      hideRightNews: ["Today's News", 'Hide the "Today\'s News" card.'],
      hideRightTrends: ["What's happening / Trends", 'Hide the trends and breaking news card.'],
      hideRightSearch: ['Search box', 'Hide the search input at the top of the right sidebar.'],
      hideRightSidebarAll: ['Hide entire right sidebar', 'Completely hide the right sidebar column.'],
      hideGrokDrawer: ['Grok floating button / drawer', 'Hide the Grok drawer in the bottom-right corner.'],
      hideDmDrawer: ['Messages / Chat drawer', 'Hide the chat and messages drawer in the bottom-right corner.'],
      hideProfileGetVerified: ['Hide "Get verified" badge', 'Hide the Get verified button next to your profile name.'],
      hideProfileNotVerifiedBanner: ['Hide "You aren\'t verified yet" banner', 'Hide the unverified status banner on your profile.'],
      hideProfileXMoney: ['Hide X Money button on profiles', 'Hide the X Money button shown on X Money-enabled profiles.'],
    },
  };

  function getLang() {
    const lang = (document.documentElement?.lang || navigator.language || 'en').toLowerCase();
    return lang.startsWith('ja') ? 'ja' : 'en';
  }

  function t(key, ...args) {
    const dict = I18N[getLang()] || I18N.en;
    const val = dict[key] ?? I18N.en[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  const NAV_ITEMS = [
    {
      id: 'home',
      labelJa: 'ホーム',
      labelEn: 'Home',
      href: '/home',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Home_Link' ||
        el.getAttribute('href') === '/home',
    },
    {
      id: 'explore',
      labelJa: '話題を検索',
      labelEn: 'Explore',
      href: '/explore',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Explore_Link' ||
        el.getAttribute('href') === '/explore',
    },
    {
      id: 'notifications',
      labelJa: '通知',
      labelEn: 'Notifications',
      href: '/notifications',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Notifications_Link' ||
        el.getAttribute('href') === '/notifications',
    },
    {
      id: 'follow',
      labelJa: 'フォローする',
      labelEn: 'Follow',
      href: '/i/connect_people',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Follow_Link' ||
        el.getAttribute('href') === '/i/connect_people',
    },
    {
      id: 'chat',
      labelJa: 'チャット',
      labelEn: 'Chat',
      href: '/i/chat',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_DirectMessage_Link' ||
        el.getAttribute('href') === '/i/chat' ||
        el.getAttribute('href') === '/messages',
    },
    {
      id: 'calls',
      labelJa: '通話',
      labelEn: 'Calls',
      href: '/i/calls',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Calls_Link' ||
        el.getAttribute('href') === '/i/calls',
    },
    {
      id: 'grok',
      labelJa: 'Grok',
      labelEn: 'Grok',
      href: '/i/grok',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) =>
        el.getAttribute('href') === '/i/grok' || el.getAttribute('aria-label') === 'Grok',
    },
    {
      id: 'money',
      labelJa: 'X Money',
      labelEn: 'Money',
      href: '/i/money',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) => {
        const href = el.getAttribute('href') || '';
        return href === '/i/money' || href.startsWith('/i/money?');
      },
    },
    {
      id: 'history',
      labelJa: '履歴',
      labelEn: 'History',
      href: '/i/history',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) => el.getAttribute('href') === '/i/history',
    },
    {
      id: 'bookmarks',
      labelJa: 'ブックマーク',
      labelEn: 'Bookmarks',
      href: '/i/bookmarks',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Bookmarks_Link' ||
        el.getAttribute('href') === '/i/bookmarks',
    },
    {
      id: 'follower_requests',
      labelJa: 'フォローリクエスト',
      labelEn: 'Follower requests',
      href: '/follower_requests',
      defaultZone: 'sidebar',
      defaultHidden: false,
      onlyWhenNativePresent: true,
      match: (el) => el.getAttribute('href') === '/follower_requests',
    },
    {
      id: 'profile',
      labelJa: 'プロフィール',
      labelEn: 'Profile',
      href: '/{username}',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) => el.getAttribute('data-testid') === 'AppTabBar_Profile_Link',
    },
    {
      id: 'lists',
      labelJa: 'リスト',
      labelEn: 'Lists',
      href: '/{username}/lists',
      defaultZone: 'more',
      defaultHidden: false,
      match: (el) => {
        const href = el.getAttribute('href') || '';
        return el.getAttribute('data-testid') === 'AppTabBar_Lists_Link' || href.endsWith('/lists');
      },
    },
    {
      id: 'communities',
      labelJa: 'コミュニティ',
      labelEn: 'Communities',
      href: '/{username}/communities',
      defaultZone: 'more',
      defaultHidden: false,
      match: (el) => {
        const href = el.getAttribute('href') || '';
        return (
          el.getAttribute('data-testid') === 'AppTabBar_Communities_Link' ||
          href.endsWith('/communities')
        );
      },
    },
    {
      id: 'premium',
      labelJa: 'プレミアム',
      labelEn: 'Premium',
      href: '/i/premium_sign_up',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => {
        const href = el.getAttribute('href') || '';
        return (
          el.getAttribute('data-testid') === 'premium-signup-tab' ||
          href.startsWith('/i/premium_sign_up')
        );
      },
    },
    {
      id: 'creator_studio',
      labelJa: 'クリエイタースタジオ',
      labelEn: 'Creator Studio',
      href: '/i/jf/creators/studio',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/i/jf/creators'),
    },
    {
      id: 'articles',
      labelJa: '記事',
      labelEn: 'Articles',
      href: '/compose/articles',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/compose/articles'),
    },
    {
      id: 'business',
      labelJa: 'ビジネス',
      labelEn: 'Business',
      href: '/i/verified-orgs-signup',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/i/verified-orgs-signup'),
    },
    {
      id: 'ads',
      labelJa: '広告',
      labelEn: 'Ads',
      href: 'https://ads.x.com/?ref=gl-tw-tw-twitter-ads-rweb',
      external: true,
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('https://ads.x.com'),
    },
    {
      id: 'spaces',
      labelJa: 'スペースを作成',
      labelEn: 'Create your Space',
      href: '/i/spaces/start',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/i/spaces/start'),
    },
    {
      id: 'settings',
      labelJa: '設定とプライバシー',
      labelEn: 'Settings and privacy',
      href: '/settings',
      defaultZone: 'more',
      defaultHidden: false,
      lockedVisible: true,
      match: (el) =>
        el.getAttribute('data-testid') === 'settings' || el.getAttribute('href') === '/settings',
    },
  ];

  const RIGHT_ITEMS = [
    { key: 'hideRightPremium', attr: 'data-bx-hide-right-premium', section: 'right', defaultValue: true },
    { key: 'hideRightWhoToFollow', attr: 'data-bx-hide-right-who-to-follow', section: 'right', defaultValue: true },
    { key: 'hideRightFooter', attr: 'data-bx-hide-right-footer', section: 'right', defaultValue: true },
    { key: 'hideRightNews', attr: 'data-bx-hide-right-news', section: 'right', defaultValue: false },
    { key: 'hideRightTrends', attr: 'data-bx-hide-right-trends', section: 'right', defaultValue: false },
    { key: 'hideRightSearch', attr: 'data-bx-hide-right-search', section: 'right', defaultValue: false },
    { key: 'hideRightSidebarAll', attr: 'data-bx-hide-right-sidebar-all', section: 'right', defaultValue: false },
    { key: 'hideGrokDrawer', attr: 'data-bx-hide-grok-drawer', section: 'floating', defaultValue: true },
    { key: 'hideDmDrawer', attr: 'data-bx-hide-dm-drawer', section: 'floating', defaultValue: false },
  ];

  const PROFILE_ITEMS = [
    { key: 'hideProfileGetVerified', attr: 'data-bx-hide-profile-get-verified', defaultValue: true },
    { key: 'hideProfileNotVerifiedBanner', attr: 'data-bx-hide-profile-not-verified', defaultValue: true },
    { key: 'hideProfileXMoney', attr: 'data-bx-hide-profile-xmoney', defaultValue: true },
  ];

  const NAV_ITEM_MAP = {};
  const DEFAULT_SIDEBAR_ORDER = [];
  const DEFAULT_MORE_ORDER = [];
  const DEFAULT_HIDDEN_NAV = {};

  for (const item of NAV_ITEMS) {
    NAV_ITEM_MAP[item.id] = item;
    if (item.defaultZone === 'sidebar') DEFAULT_SIDEBAR_ORDER.push(item.id);
    else DEFAULT_MORE_ORDER.push(item.id);
    if (item.defaultHidden) DEFAULT_HIDDEN_NAV[item.id] = true;
  }

  const DEFAULT_RIGHT_SETTINGS = {};
  for (const item of RIGHT_ITEMS) DEFAULT_RIGHT_SETTINGS[item.key] = item.defaultValue;

  const DEFAULT_PROFILE_SETTINGS = {};
  for (const item of PROFILE_ITEMS) DEFAULT_PROFILE_SETTINGS[item.key] = item.defaultValue;

  function createDefaultSettings() {
    return {
      sidebarOrder: [...DEFAULT_SIDEBAR_ORDER],
      moreOrder: [...DEFAULT_MORE_ORDER],
      hiddenNav: { ...DEFAULT_HIDDEN_NAV },
      right: { ...DEFAULT_RIGHT_SETTINGS },
      profile: { ...DEFAULT_PROFILE_SETTINGS },
      rightHiddenMode: 'default',
      secondTimelineTabIndex: 1,
      newAccountDimDays: 0,
      composerAccountSwitcher: true,
    };
  }

  function normalizeSettings(raw) {
    const base = createDefaultSettings();
    if (!raw || typeof raw !== 'object') return base;

    const seen = new Set();
    const sidebarOrder = [];
    const moreOrder = [];

    if (Array.isArray(raw.sidebarOrder)) {
      for (const id of raw.sidebarOrder) {
        if (NAV_ITEM_MAP[id] && !seen.has(id)) {
          seen.add(id);
          sidebarOrder.push(id);
        }
      }
    }
    if (Array.isArray(raw.moreOrder)) {
      for (const id of raw.moreOrder) {
        if (NAV_ITEM_MAP[id] && !seen.has(id)) {
          seen.add(id);
          moreOrder.push(id);
        }
      }
    }
    for (const item of NAV_ITEMS) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        if (item.defaultZone === 'sidebar') sidebarOrder.push(item.id);
        else moreOrder.push(item.id);
      }
    }

    const hiddenNav = { ...base.hiddenNav };
    if (raw.hiddenNav && typeof raw.hiddenNav === 'object') {
      for (const item of NAV_ITEMS) {
        if (item.lockedVisible) hiddenNav[item.id] = false;
        else if (typeof raw.hiddenNav[item.id] === 'boolean') hiddenNav[item.id] = raw.hiddenNav[item.id];
      }
    }

    const right = { ...base.right };
    if (raw.right && typeof raw.right === 'object') {
      for (const item of RIGHT_ITEMS) {
        if (typeof raw.right[item.key] === 'boolean') right[item.key] = raw.right[item.key];
      }
    }

    const profile = { ...base.profile };
    if (raw.profile && typeof raw.profile === 'object') {
      for (const item of PROFILE_ITEMS) {
        if (typeof raw.profile[item.key] === 'boolean') profile[item.key] = raw.profile[item.key];
      }
    }

    const validModes = ['default', 'expand', 'second_timeline'];
    const rightHiddenMode = validModes.includes(raw.rightHiddenMode)
      ? raw.rightHiddenMode
      : base.rightHiddenMode;

    const secondTimelineTabIndex =
      typeof raw.secondTimelineTabIndex === 'number' && raw.secondTimelineTabIndex >= 0
        ? Math.floor(raw.secondTimelineTabIndex)
        : base.secondTimelineTabIndex;

    const newAccountDimDays =
      typeof raw.newAccountDimDays === 'number' && raw.newAccountDimDays >= 0
        ? Math.floor(raw.newAccountDimDays)
        : base.newAccountDimDays;

    return {
      sidebarOrder,
      moreOrder,
      hiddenNav,
      right,
      profile,
      rightHiddenMode,
      secondTimelineTabIndex,
      newAccountDimDays,
      composerAccountSwitcher:
        typeof raw.composerAccountSwitcher === 'boolean'
          ? raw.composerAccountSwitcher
          : base.composerAccountSwitcher,
    };
  }

  function createUiIcon(iconKey, className) {
    const shapes = UI_ICONS[iconKey] || UI_ICONS.dot;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);
    for (const [tag, attrs] of shapes) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.appendChild(el);
    }
    return svg;
  }

  function getDefaultItemLabel(item) {
    return getLang() === 'ja' ? item.labelJa : item.labelEn;
  }

  window.__BetterXConfig = {
    STORAGE_KEY: 'betterx_settings_v2',
    DISCOVERY_KEY: 'betterx_account_discovery_v2',
    ACCOUNTS_CACHE_KEY: 'betterx_accounts_cache_v2',
    TABS_CACHE_KEY: 'betterx_home_tabs_v1',
    NAV_ITEMS,
    NAV_ITEM_MAP,
    RIGHT_ITEMS,
    PROFILE_ITEMS,
    getLang,
    t,
    getDefaultItemLabel,
    createDefaultSettings,
    normalizeSettings,
    createUiIcon,
  };
})();
