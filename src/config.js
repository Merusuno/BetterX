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
    profile_clean: [
      ['circle', { cx: '12', cy: '8', r: '3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
    ],
    notifications_filter: [
      ['path', { d: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
      ['path', { d: 'M13.7 21a2 2 0 0 1-3.4 0', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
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
      ['polyline', { points: '5,12.5 10,17.5 19,7', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    reload: [
      ['path', { d: 'M20 12a8 8 0 1 1-2.3-5.7', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['polyline', { points: '20,4 20,9 15,9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    bird: [
      ['path', { d: 'M22 5.8c-.7.3-1.5.5-2.3.6.8-.5 1.5-1.3 1.8-2.2-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.6a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1a4.1 4.1 0 0 0 3.3 4c-.6.2-1.2.2-1.8.1a4.1 4.1 0 0 0 3.8 2.8A8.2 8.2 0 0 1 2 18.4 11.6 11.6 0 0 0 8.3 20.2c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.2z', fill: '#1d9bf0' }],
    ],
    nav_lists: [
      ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['line', { x1: '8', y1: '9', x2: '16', y2: '9', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['line', { x1: '8', y1: '13', x2: '16', y2: '13', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['line', { x1: '8', y1: '17', x2: '13', y2: '17', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
    ],
    nav_communities: [
      ['circle', { cx: '9', cy: '9', r: '2.8', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['circle', { cx: '16', cy: '10', r: '2.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }],
      ['path', { d: 'M4 19c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['path', { d: 'M15 15c2 0 3.6 1.2 4 3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
    ],
    nav_premium: [
      ['polygon', { points: '12,3 14.8,8.8 21,9.6 16.4,14 17.6,20.2 12,17.2 6.4,20.2 7.6,14 3,9.6 9.2,8.8', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linejoin': 'round' }],
    ],
    nav_creator: [
      ['polygon', { points: '12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linejoin': 'round' }],
    ],
    nav_articles: [
      ['rect', { x: '5', y: '3', width: '14', height: '18', rx: '2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['line', { x1: '8', y1: '8', x2: '16', y2: '8', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
      ['line', { x1: '8', y1: '12', x2: '16', y2: '12', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
      ['line', { x1: '8', y1: '16', x2: '12', y2: '16', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }],
    ],
    nav_business: [
      ['rect', { x: '3', y: '7', width: '18', height: '13', rx: '2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
    ],
    nav_ads: [
      ['rect', { x: '3', y: '5', width: '18', height: '14', rx: '2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['polyline', { points: '9,15 15,9', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['polyline', { points: '10,9 15,9 15,14', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    nav_spaces: [
      ['rect', { x: '9', y: '3', width: '6', height: '11', rx: '3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['path', { d: 'M5 11a7 7 0 0 0 14 0', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
      ['line', { x1: '12', y1: '18', x2: '12', y2: '21', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }],
    ],
    nav_settings: [
      ['circle', { cx: '12', cy: '12', r: '3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }],
      ['circle', { cx: '12', cy: '12', r: '8', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-dasharray': '3.2 2.4' }],
    ],
    dot: [
      ['circle', { cx: '12', cy: '12', r: '3.5', fill: 'currentColor' }],
    ],
  };

  const I18N = {
    ja: {
      back: '戻る',
      resetDefault: 'デフォルトに戻す',
      homeIntro: 'Xの表示やレイアウトをカスタマイズします。',
      pivotSidebarTitle: 'サイドバーをカスタマイズ',
      pivotSidebarDesc: '左サイドバーと「もっと見る」の並び替え・移動・表示/非表示を編集します。',
      pivotRightTitle: 'タイムラインと右サイドバー',
      pivotRightDesc: '右サイドバー、タイムライン幅、2カラム表示、新規アカウントフィルターを設定します。',
      pivotNotifTitle: '通知とチャット',
      pivotNotifDesc: '通知画面のフィルターや、チャット画面のおすすめ表示を設定します。',
      pivotProfileTitle: 'プロフィールと投稿',
      pivotProfileDesc: 'プロフィール画面の整理と、投稿時のアカウント切替を設定します。',
      sidebarIntro: 'ドラッグ＆ドロップで並び替えや移動ができます。目のアイコンで表示・非表示を切り替えます。',
      useBirdLogoLabel: '左上のロゴをTwitterの鳥に戻す',
      useBirdLogoDesc: 'ナビゲーション左上のXロゴを青い鳥アイコンに変更します。',
      sectionSidebar: 'サイドバーに表示',
      sectionMore: 'もっと見る',
      dropHint: 'ここにドラッグして項目を移動できます',
      settingsLockedToast: '設定とプライバシーは常に表示されます',
      sidebarResetToast: 'サイドバー設定をデフォルトに戻しました',
      rightResetToast: 'タイムライン・右サイドバー設定をデフォルトに戻しました',
      notifResetToast: '通知・チャット設定をデフォルトに戻しました',
      profileResetToast: 'プロフィール・投稿設定をデフォルトに戻しました',
      rightIntro: 'タイムラインの見え方と右サイドバーを設定します。',
      rightSectionTitle: '右サイドバー',
      rightSectionDesc: '画面右側のサイドバーに表示されるカードを制御します。',
      floatingSectionTitle: '画面右下のフローティング要素',
      floatingSectionDesc: '画面右下のドロワー表示を制御します。',
      rightLayoutTitle: '右サイドバー全体を非表示にしたときの動作',
      rightLayoutDesc: '空いたスペースの使い方を選択します（2カラムはホームのみ表示）。',
      layoutDefault: '標準（そのまま非表示）',
      layoutExpand: 'タイムラインを広げて中央に配置',
      layoutSecond: '別のタイムラインを右側に表示（ホームのみ）',
      newAccSectionTitle: '新規アカウントのポストをフィルター',
      newAccSectionDesc: '作成から指定期間未満のアカウントのポストを半透明または非表示にします。',
      newAccOff: 'オフ',
      newAccDays: (d) => `${d}日未満`,
      newAccCustom: 'カスタム日数...',
      newAccDaysUnit: '日未満',
      newAccActionDim: '半透明にする',
      newAccActionHide: '完全に非表示にする',
      newAccExcludeFollowing: ['フォロー中のユーザーを除外', '自分がフォローしているアカウントには適用しません。'],
      newAccExcludeFollowers: ['フォロワーを除外', '自分をフォローしているアカウントには適用しません。'],
      newAccKeywordsLabel: '特定のキーワードを含む場合のみ適用（任意）',
      newAccKeywordsPlaceholder: 'カンマ区切りで入力（例: 副業, 投資, 配布）',
      notifIntro: '通知画面とチャット画面の不要な表示を非表示にします。',
      hideNotifCommunityNotes: ['コミュニティノート通知を非表示', 'コミュニティノート関連の通知を非表示にします。'],
      hideNotifRecommended: ['おすすめポスト通知を非表示', 'おすすめポストや人気ポストの通知を非表示にします。'],
      hideChatRecommended: ['X Chat画面のおすすめを非表示', 'チャット画面に表示されるおすすめ欄を非表示にします。'],
      profileIntro: 'プロフィール画面の表示整理と、投稿時のアカウント切替を設定します。',
      profileSectionTitle: 'プロフィール画面',
      profileSectionDesc: 'プロフィールや編集画面の不要な要素を非表示にします。',
      composerSectionTitle: '投稿と返信',
      composerSectionDesc: '投稿ボックスのアイコンクリックからアカウントを切り替えられます。',
      composerSwitchLabel: 'アイコンクリックでアカウント切替（下書き保持）',
      composerSwitchDesc: '入力中の下書きを保持したまま別アカウントへ切り替えます。',
      switchAccountTitle: 'アカウントを切り替え',
      noOtherAccounts: '他のアカウントが見つかりません',
      switchAccountTooltip: 'クリックしてアカウントを切り替え',
      onlyWhenRequestsHint: 'リクエストがある時のみ表示',
      hideRightPremium: ['プレミアムにサブスクライブ', 'プレミアム登録カードを非表示にします。'],
      hideRightWhoToFollow: ['おすすめユーザー', '「おすすめユーザー」カードを非表示にします。'],
      hideRightFooter: ['フッター（利用規約・著作権など）', '右サイドバー下部のフッターを非表示にします。'],
      hideRightNews: ['本日のニュース', '「本日のニュース」カードを非表示にします。'],
      hideRightTrends: ['速報・トレンド', 'トレンドカードを非表示にします。'],
      hideRightSearch: ['検索ボックス', '右サイドバー上部の検索ボックスを非表示にします。'],
      hideRightSidebarAll: ['右サイドバー全体を非表示', '右サイドバーを丸ごと非表示にします。'],
      hideGrokDrawer: ['Grok ドロワー', '画面右下の Grok ドロワーを非表示にします。'],
      hideDmDrawer: ['メッセージ / チャットドロワー', '画面右下のチャットドロワーを非表示にします。'],
      hideProfileVerify: ['認証促進バッジ・バナーを非表示', '「認証される / Get verified」や未認証バナーを非表示にします。'],
      hideProfileEditImagine: ['プロフィール編集の「Imagineで...」を非表示', 'プロフィール編集画面の Imagine 関連ボタン・バナーを非表示にします。'],
      hideProfileWhoToFollow: ['おすすめユーザー（Who to follow）を非表示', 'プロフィール画面のおすすめユーザー一覧を非表示にします。'],
      hideProfileXMoney: ['プロフィール上の X Money ボタンを非表示', 'X Money 対応アカウントのプロフィールボタンを非表示にします。'],
    },
    en: {
      back: 'Back',
      resetDefault: 'Reset to defaults',
      homeIntro: 'Customize X display and layout.',
      pivotSidebarTitle: 'Customize sidebar',
      pivotSidebarDesc: 'Reorder, move items between Sidebar and More, and toggle visibility.',
      pivotRightTitle: 'Timeline & right sidebar',
      pivotRightDesc: 'Configure right sidebar, wide timeline, dual Home column, and new-account filter.',
      pivotNotifTitle: 'Notifications & Chat',
      pivotNotifDesc: 'Filter notifications and hide recommendations in X Chat.',
      pivotProfileTitle: 'Profile & composer',
      pivotProfileDesc: 'Clean up profile screens and configure composer account switching.',
      sidebarIntro: 'Drag and drop items to reorder or move between Sidebar and More. Click the eye icon to toggle visibility.',
      useBirdLogoLabel: 'Restore classic Twitter bird logo',
      useBirdLogoDesc: 'Replace the top-left X logo with the classic blue bird icon.',
      sectionSidebar: 'Sidebar',
      sectionMore: 'More',
      dropHint: 'Drag items here to move them',
      settingsLockedToast: 'Settings and privacy is always visible',
      sidebarResetToast: 'Sidebar settings reset to defaults',
      rightResetToast: 'Timeline & right sidebar settings reset to defaults',
      notifResetToast: 'Notification & chat settings reset to defaults',
      profileResetToast: 'Profile & composer settings reset to defaults',
      rightIntro: 'Configure timeline appearance and the right sidebar.',
      rightSectionTitle: 'Right sidebar',
      rightSectionDesc: 'Control cards shown in the right sidebar.',
      floatingSectionTitle: 'Bottom-right floating widgets',
      floatingSectionDesc: 'Control drawers pinned to the bottom-right corner.',
      rightLayoutTitle: 'When right sidebar is hidden',
      rightLayoutDesc: 'Choose how to use the freed space (2-column appears on Home only).',
      layoutDefault: 'Default (leave empty)',
      layoutExpand: 'Expand and center timeline',
      layoutSecond: 'Show a second timeline (Home only)',
      newAccSectionTitle: 'Filter posts from newly created accounts',
      newAccSectionDesc: 'Dim or hide posts from accounts younger than the selected age.',
      newAccOff: 'Off',
      newAccDays: (d) => `Under ${d} days`,
      newAccCustom: 'Custom days...',
      newAccDaysUnit: 'days',
      newAccActionDim: 'Dim (semi-transparent)',
      newAccActionHide: 'Hide completely',
      newAccExcludeFollowing: ['Exclude accounts you follow', 'Do not apply to people you follow.'],
      newAccExcludeFollowers: ['Exclude your followers', 'Do not apply to accounts that follow you.'],
      newAccKeywordsLabel: 'Only match when text or username contains keywords (optional)',
      newAccKeywordsPlaceholder: 'Comma-separated (e.g. crypto, giveaway)',
      notifIntro: 'Hide unwanted items from Notifications and X Chat.',
      hideNotifCommunityNotes: ['Hide Community Notes notifications', 'Hide Community Notes activity from Notifications.'],
      hideNotifRecommended: ['Hide recommended post notifications', 'Hide recommended or popular post notifications.'],
      hideChatRecommended: ['Hide recommendations in X Chat', 'Hide the Recommended section on the X Chat page.'],
      profileIntro: 'Clean up profile pages and configure composer account switching.',
      profileSectionTitle: 'Profile page',
      profileSectionDesc: 'Hide unwanted elements on profile and edit profile screens.',
      composerSectionTitle: 'Posts & replies',
      composerSectionDesc: 'Switch accounts from the composer avatar.',
      composerSwitchLabel: 'Switch account from avatar (preserves draft)',
      composerSwitchDesc: 'Switch accounts while keeping your current draft text.',
      switchAccountTitle: 'Switch account',
      noOtherAccounts: 'No other accounts found',
      switchAccountTooltip: 'Click to switch account',
      onlyWhenRequestsHint: 'Shown only when requests exist',
      hideRightPremium: ['Subscribe to Premium', 'Hide the Premium subscription card.'],
      hideRightWhoToFollow: ['Who to follow', 'Hide the "Who to follow" card.'],
      hideRightFooter: ['Footer', 'Hide the terms and copyright links at the bottom.'],
      hideRightNews: ["Today's News", 'Hide the "Today\'s News" card.'],
      hideRightTrends: ["What's happening / Trends", 'Hide the trends card.'],
      hideRightSearch: ['Search box', 'Hide the search input at the top of the right sidebar.'],
      hideRightSidebarAll: ['Hide entire right sidebar', 'Completely hide the right sidebar column.'],
      hideGrokDrawer: ['Grok drawer', 'Hide the bottom-right Grok drawer.'],
      hideDmDrawer: ['Messages / Chat drawer', 'Hide the bottom-right chat drawer.'],
      hideProfileVerify: ['Hide verification prompts & banners', 'Hide "Get verified" badges and unverified banners.'],
      hideProfileEditImagine: ['Hide "Edit with Imagine" in Edit profile', 'Hide Imagine buttons and banners in the Edit profile dialog.'],
      hideProfileWhoToFollow: ['Hide "Who to follow" on profiles', 'Hide the Who to follow section on profile pages.'],
      hideProfileXMoney: ['Hide X Money button on profiles', 'Hide the X Money button on X Money-enabled profiles.'],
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
      fallbackIcon: 'nav_lists',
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
      fallbackIcon: 'nav_communities',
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
      fallbackIcon: 'nav_premium',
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
      fallbackIcon: 'nav_creator',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/i/jf/creators'),
    },
    {
      id: 'articles',
      labelJa: '記事',
      labelEn: 'Articles',
      href: '/compose/articles',
      fallbackIcon: 'nav_articles',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/compose/articles'),
    },
    {
      id: 'business',
      labelJa: 'ビジネス',
      labelEn: 'Business',
      href: '/i/verified-orgs-signup',
      fallbackIcon: 'nav_business',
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
      fallbackIcon: 'nav_ads',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('https://ads.x.com'),
    },
    {
      id: 'spaces',
      labelJa: 'スペースを作成',
      labelEn: 'Create your Space',
      href: '/i/spaces/start',
      fallbackIcon: 'nav_spaces',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => (el.getAttribute('href') || '').startsWith('/i/spaces/start'),
    },
    {
      id: 'settings',
      labelJa: '設定とプライバシー',
      labelEn: 'Settings and privacy',
      href: '/settings',
      fallbackIcon: 'nav_settings',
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
    { key: 'hideProfileVerify', attr: 'data-bx-hide-profile-verify', defaultValue: true },
    { key: 'hideProfileEditImagine', attr: 'data-bx-hide-profile-imagine', defaultValue: true },
    { key: 'hideProfileWhoToFollow', attr: 'data-bx-hide-profile-who-to-follow', defaultValue: true },
    { key: 'hideProfileXMoney', attr: 'data-bx-hide-profile-xmoney', defaultValue: true },
  ];

  const NOTIFICATION_ITEMS = [
    { key: 'hideNotifCommunityNotes', defaultValue: true },
    { key: 'hideNotifRecommended', defaultValue: true },
    { key: 'hideChatRecommended', defaultValue: true },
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

  const DEFAULT_NOTIF_SETTINGS = {};
  for (const item of NOTIFICATION_ITEMS) DEFAULT_NOTIF_SETTINGS[item.key] = item.defaultValue;

  function createDefaultSettings() {
    return {
      sidebarOrder: [...DEFAULT_SIDEBAR_ORDER],
      moreOrder: [...DEFAULT_MORE_ORDER],
      hiddenNav: { ...DEFAULT_HIDDEN_NAV },
      right: { ...DEFAULT_RIGHT_SETTINGS },
      profile: { ...DEFAULT_PROFILE_SETTINGS },
      notifications: { ...DEFAULT_NOTIF_SETTINGS },
      rightHiddenMode: 'default',
      secondTimelineTabIndex: 1,
      newAccountDimDays: 0,
      newAccountAction: 'dim',
      newAccountExcludeFollowing: true,
      newAccountExcludeFollowers: true,
      newAccountKeywords: '',
      useBirdLogo: false,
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

    const notifications = { ...base.notifications };
    if (raw.notifications && typeof raw.notifications === 'object') {
      for (const item of NOTIFICATION_ITEMS) {
        if (typeof raw.notifications[item.key] === 'boolean') {
          notifications[item.key] = raw.notifications[item.key];
        }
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

    const newAccountAction = raw.newAccountAction === 'hide' ? 'hide' : 'dim';

    return {
      sidebarOrder,
      moreOrder,
      hiddenNav,
      right,
      profile,
      notifications,
      rightHiddenMode,
      secondTimelineTabIndex,
      newAccountDimDays,
      newAccountAction,
      newAccountExcludeFollowing:
        typeof raw.newAccountExcludeFollowing === 'boolean'
          ? raw.newAccountExcludeFollowing
          : base.newAccountExcludeFollowing,
      newAccountExcludeFollowers:
        typeof raw.newAccountExcludeFollowers === 'boolean'
          ? raw.newAccountExcludeFollowers
          : base.newAccountExcludeFollowers,
      newAccountKeywords:
        typeof raw.newAccountKeywords === 'string' ? raw.newAccountKeywords : base.newAccountKeywords,
      useBirdLogo: typeof raw.useBirdLogo === 'boolean' ? raw.useBirdLogo : base.useBirdLogo,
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
    DRAFT_RESTORE_KEY: 'betterx_draft_restore_v1',
    NAV_ITEMS,
    NAV_ITEM_MAP,
    RIGHT_ITEMS,
    PROFILE_ITEMS,
    NOTIFICATION_ITEMS,
    getLang,
    t,
    getDefaultItemLabel,
    createDefaultSettings,
    normalizeSettings,
    createUiIcon,
  };
})();
