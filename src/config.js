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
    download: [
      ['path', { d: 'M12 4v11M7 10.5l5 5 5-5M5 20h14', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
    ],
    bird: [
      ['path', { d: 'M22 5.8c-.7.3-1.5.5-2.3.6.8-.5 1.5-1.3 1.8-2.2-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.6a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1a4.1 4.1 0 0 0 3.3 4c-.6.2-1.2.2-1.8.1a4.1 4.1 0 0 0 3.8 2.8A8.2 8.2 0 0 1 2 18.4 11.6 11.6 0 0 0 8.3 20.2c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.2z', fill: '#1d9bf0' }],
    ],
    nav_lists: [
      ['path', { d: 'M3 4.5C3 3.12 4.12 2 5.5 2h13C19.88 2 21 3.12 21 4.5v15c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 22 3 20.88 3 19.5v-15zM5.5 4c-.28 0-.5.22-.5.5v15c0 .28.22.5.5.5h13c.28 0 .5-.22.5-.5v-15c0-.28-.22-.5-.5-.5h-13zM16 10H8V8h8v2zm-8 2h8v2H8v-2z', fill: 'currentColor' }],
    ],
    nav_communities: [
      ['path', { d: 'M7.501 19.917L7.471 21H.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977.963 0 1.95.212 2.87.672-.444.478-.851 1.03-1.212 1.656-.507-.204-1.054-.329-1.658-.329-2.767 0-4.57 2.223-4.938 6.004H7.56c-.023.302-.05.599-.059.917zm15.998.056L23.528 21H9.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977s6.816 2.358 7 8.977zM21.437 19c-.367-3.781-2.17-6.004-4.938-6.004s-4.57 2.223-4.938 6.004h9.875zm-4.938-9c-.799 0-1.527-.279-2.116-.73-.836-.64-1.384-1.638-1.384-2.77 0-1.93 1.567-3.5 3.5-3.5s3.5 1.57 3.5 3.5c0 1.132-.548 2.13-1.384 2.77-.589.451-1.317.73-2.116.73zm-1.5-3.5c0 .827.673 1.5 1.5 1.5s1.5-.673 1.5-1.5-.673-1.5-1.5-1.5-1.5.673-1.5 1.5zM7.5 3C9.433 3 11 4.57 11 6.5S9.433 10 7.5 10 4 8.43 4 6.5 5.567 3 7.5 3zm0 2C6.673 5 6 5.673 6 6.5S6.673 8 7.5 8 9 7.327 9 6.5 8.327 5 7.5 5z', fill: 'currentColor' }],
    ],
    nav_premium: [
      ['path', { d: 'M8.52 3.59c.8-1.1 2.04-1.84 3.48-1.84s2.68.74 3.49 1.84c1.34-.21 2.74.14 3.76 1.16s1.37 2.42 1.16 3.77c1.1.8 1.84 2.04 1.84 3.48s-.74 2.68-1.84 3.48c.21 1.34-.14 2.75-1.16 3.77s-2.42 1.37-3.76 1.16c-.8 1.1-2.05 1.84-3.49 1.84s-2.68-.74-3.48-1.84c-1.34.21-2.75-.14-3.77-1.16-1.01-1.02-1.37-2.42-1.16-3.77-1.09-.8-1.84-2.04-1.84-3.48s.75-2.68 1.84-3.48c-.21-1.35.14-2.75 1.16-3.77s2.43-1.37 3.77-1.16zm3.48.16c-.85 0-1.66.53-2.12 1.43l-.38.77-.82-.27c-.96-.32-1.91-.12-2.51.49-.6.6-.8 1.54-.49 2.51l.27.81-.77.39c-.9.46-1.43 1.27-1.43 2.12s.53 1.66 1.43 2.12l.77.39-.27.81c-.31.97-.11 1.91.49 2.51.6.61 1.55.81 2.51.49l.82-.27.38.77c.46.9 1.27 1.43 2.12 1.43s1.66-.53 2.12-1.43l.39-.77.82.27c.96.32 1.9.12 2.51-.49.6-.6.8-1.55.48-2.51l-.26-.81.76-.39c.91-.46 1.43-1.27 1.43-2.12s-.52-1.66-1.43-2.12l-.77-.39.27-.81c.32-.97.12-1.91-.48-2.51-.61-.61-1.55-.81-2.51-.49l-.82.27-.39-.77c-.46-.9-1.27-1.43-2.12-1.43zm4.74 5.68l-6.2 6.77-3.74-3.74 1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36z', fill: 'currentColor' }],
    ],
    nav_creator: [
      ['path', { d: 'M21.002 5.611c0 2.689-1.085 5.259-3 7.137v4.01c0 1.06-.422 2.078-1.172 2.828l-4.265 4.266-1.937-5.812-4.667-4.667-5.81-1.935 4.265-4.266C5.166 6.422 6.183 6 7.244 6h4.01c1.878-1.915 4.448-3 7.137-3h2.611v2.611zm-8.35 12.179l.787 2.358 1.977-1.976c.375-.375.586-.884.586-1.414v-2.12l-3.35 3.152zM18.391 5c-2.206 0-4.314.91-5.826 2.517l-4.67 4.962 3.628 3.627 4.962-4.67c1.606-1.511 2.517-3.619 2.517-5.825V5h-.611zM7.244 8c-.53 0-1.039.211-1.414.586l-1.977 1.976 2.358.787L9.364 8h-2.12z', fill: 'currentColor' }],
      ['path', { d: 'M5.47 16.241v.003l-.003.013-.014.06-.053.236c-.044.206-.103.504-.163.861-.074.447-.144.978-.188 1.537.56-.045 1.091-.113 1.538-.187.357-.06.654-.12.86-.163.103-.022.183-.04.236-.053l.06-.014.012-.004h.003l.484 1.94H8.24l-.006.003c-.005 0-.011.002-.02.005l-.075.017c-.064.015-.156.036-.272.06-.23.05-.559.116-.951.181-.779.13-1.838.264-2.913.264h-1v-1c0-1.075.133-2.135.263-2.914.065-.392.13-.72.18-.951.024-.116.045-.208.06-.272l.017-.074.005-.021.002-.006v-.003l1.942.482z', fill: 'currentColor' }],
    ],
    nav_articles: [
      ['path', { d: 'M18.067 12.701c1.169-1.168 3.063-1.168 4.232 0 1.168 1.169 1.168 3.063 0 4.232L17.83 21.4c-.827.827-1.918 1.339-3.083 1.445l-2.851.259.258-2.852c.106-1.165.618-2.256 1.445-3.083l4.468-4.469zm2.818 1.414c-.388-.387-1.016-.387-1.404 0l-4.468 4.469c-.497.496-.803 1.152-.867 1.85l-.042.46.461-.04c.7-.064 1.354-.37 1.85-.867l4.47-4.468c.387-.388.387-1.016 0-1.404z', fill: 'currentColor' }],
      ['path', { d: 'M16 2c.684 0 1.257-.001 1.724.037.478.04.933.125 1.365.345.658.335 1.194.87 1.53 1.53.22.43.305.886.344 1.364C21 5.743 21 6.316 21 7v2h-2V7c0-.717 0-1.194-.03-1.56-.03-.355-.08-.518-.133-.62-.144-.283-.374-.513-.656-.657-.103-.052-.266-.104-.62-.133C17.194 4 16.716 4 16 4H8c-.717 0-1.194 0-1.56.03-.355.03-.518.08-.62.133-.283.144-.513.374-.657.656-.052.103-.104.266-.133.62C5 5.806 5 6.283 5 7v10c0 .716 0 1.194.03 1.56.03.355.08.518.133.62.144.283.374.513.656.657.103.052.266.104.62.133.367.03.844.03 1.561.03h1v2H8c-.684 0-1.257.001-1.724-.037-.478-.04-.933-.125-1.365-.345-.658-.335-1.194-.87-1.53-1.53-.22-.43-.305-.886-.344-1.364C3 18.257 3 17.684 3 17V7c0-.684-.001-1.257.037-1.724.04-.478.125-.933.345-1.365.335-.658.87-1.194 1.53-1.53.43-.22.886-.305 1.364-.344C6.743 2 7.316 2 8 2h8z', fill: 'currentColor' }],
      ['path', { d: 'M13 13H8v-2h5v2zm3-4H8V7h8v2z', fill: 'currentColor' }],
    ],
    nav_business: [
      ['path', { d: 'M7.323 2h11.443l-3 5h6.648L6.586 22.83 7.847 14H2.523l4.8-12zm1.354 2l-3.2 8h4.676l-.739 5.17L17.586 9h-5.352l3-5H8.677z', fill: 'currentColor' }],
    ],
    nav_ads: [
      ['path', { d: 'M1.996 5.5c0-1.38 1.119-2.5 2.5-2.5h15c1.38 0 2.5 1.12 2.5 2.5v13c0 1.38-1.12 2.5-2.5 2.5h-15c-1.381 0-2.5-1.12-2.5-2.5v-13zm2.5-.5c-.277 0-.5.22-.5.5v13c0 .28.223.5.5.5h15c.276 0 .5-.22.5-.5v-13c0-.28-.224-.5-.5-.5h-15zm8.085 5H8.996V8h7v7h-2v-3.59l-5.293 5.3-1.415-1.42L12.581 10z', fill: 'currentColor' }],
    ],
    nav_spaces: [
      ['path', { d: 'M12 22.25c-4.99 0-9.18-3.393-10.39-7.994l1.93-.512c.99 3.746 4.4 6.506 8.46 6.506s7.47-2.76 8.46-6.506l1.93.512c-1.21 4.601-5.4 7.994-10.39 7.994zM5 11.5c0 3.866 3.13 7 7 7s7-3.134 7-7V8.75c0-3.866-3.13-7-7-7s-7 3.134-7 7v2.75zm12-2.75v2.75c0 2.761-2.24 5-5 5s-5-2.239-5-5V8.75c0-2.761 2.24-5 5-5s5 2.239 5 5zM11.25 8v4.25c0 .414.34.75.75.75s.75-.336.75-.75V8c0-.414-.34-.75-.75-.75s-.75.336-.75.75zm-3 1v2.25c0 .414.34.75.75.75s.75-.336.75-.75V9c0-.414-.34-.75-.75-.75s-.75.336-.75.75zm7.5 0c0-.414-.34-.75-.75-.75s-.75.336-.75.75v2.25c0 .414.34.75.75.75s.75-.336.75-.75V9z', fill: 'currentColor' }],
    ],
    nav_settings: [
      ['path', { d: 'M10.54 1.75h2.92l1.57 2.36c.11.17.32.25.53.21l2.53-.59 2.17 2.17-.58 2.54c-.05.2.04.41.21.53l2.36 1.57v2.92l-2.36 1.57c-.17.12-.26.33-.21.53l.58 2.54-2.17 2.17-2.53-.59c-.21-.04-.42.04-.53.21l-1.57 2.36h-2.92l-1.58-2.36c-.11-.17-.32-.25-.52-.21l-2.54.59-2.17-2.17.58-2.54c.05-.2-.03-.41-.21-.53l-2.35-1.57v-2.92L4.1 8.97c.18-.12.26-.33.21-.53L3.73 5.9 5.9 3.73l2.54.59c.2.04.41-.04.52-.21l1.58-2.36zm1.07 2l-.98 1.47C10.05 6.08 9 6.5 7.99 6.27l-1.46-.34-.6.6.33 1.46c.24 1.01-.18 2.07-1.05 2.64l-1.46.98v.78l1.46.98c.87.57 1.29 1.63 1.05 2.64l-.33 1.46.6.6 1.46-.34c1.01-.23 2.06.19 2.64 1.05l.98 1.47h.78l.97-1.47c.58-.86 1.63-1.28 2.65-1.05l1.45.34.61-.6-.34-1.46c-.23-1.01.18-2.07 1.05-2.64l1.47-.98v-.78l-1.47-.98c-.87-.57-1.28-1.63-1.05-2.64l.34-1.46-.61-.6-1.45.34c-1.02.23-2.07-.19-2.65-1.05l-.97-1.47h-.78zM12 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5c.82 0 1.5-.67 1.5-1.5s-.68-1.5-1.5-1.5zM8.5 12c0-1.93 1.56-3.5 3.5-3.5 1.93 0 3.5 1.57 3.5 3.5s-1.57 3.5-3.5 3.5c-1.94 0-3.5-1.57-3.5-3.5z', fill: 'currentColor' }],
    ],
    act_like: [['path', { d: 'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z', fill: 'currentColor' }]],
    act_reply: [['path', { d: 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01z', fill: 'currentColor' }]],
    act_retweet: [['path', { d: 'M4.75 3.79l4.603 4.3-1.706 1.82L6 8.38v7.37c0 .97.784 1.75 1.75 1.75H13V20H7.75c-2.347 0-4.25-1.9-4.25-4.25V8.38L1.853 9.91.147 8.09l4.603-4.3zm11.5 2.71H11V4h5.25c2.347 0 4.25 1.9 4.25 4.25v7.37l1.647-1.53 1.706 1.82-4.603 4.3-4.603-4.3 1.706-1.82L18 15.62V8.25c0-.97-.784-1.75-1.75-1.75z', fill: 'currentColor' }]],
    act_follow: [['path', { d: 'M17.863 13.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H3.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46C7.627 11.85 9.648 11 12 11s4.373.85 5.863 2.44zM12 2C9.791 2 8 3.79 8 6s1.791 4 4 4 4-1.79 4-4-1.791-4-4-4z', fill: 'currentColor' }]],
    act_other: [['path', { d: 'M19.993 9.042C19.48 5.017 16.054 2 11.996 2s-7.49 3.021-7.999 7.051L2.866 18H7.1c.463 2.282 2.481 4 4.9 4s4.437-1.718 4.9-4h4.236l-1.143-8.958zM12 20c-1.306 0-2.417-.835-2.829-2h5.658c-.412 1.165-1.523 2-2.829 2z', fill: 'currentColor' }]],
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
      pivotProfileDesc: 'プロフィール画面の整理・詳細ステータスと、投稿時のアカウント切替を設定します。',
      sidebarIntro: 'ドラッグ＆ドロップで並び替えや移動ができます。目のアイコンで表示・非表示を切り替えます。',
      useBirdLogoLabel: '左上のロゴをTwitterの鳥に戻す',
      useBirdLogoDesc: 'ナビゲーション左上のXロゴを青い鳥アイコンに変更します。',
      sectionSidebar: 'サイドバーに表示',
      sectionMore: 'もっと見る',
      dropHint: 'ここにドラッグして項目を移動できます',
      settingsLockedToast: '設定とプライバシーは常に表示されます',
      saveFailedToast: '設定を保存できませんでした',
      showVideoDownload: ['動画のダウンロードボタンを表示', '動画やGIFにカーソルを合わせると、右上にダウンロードボタンを表示します。'],
      downloadVideo: '動画をダウンロード',
      videoDownloadFailedToast: '動画をダウンロードできませんでした',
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
      reloadSecondTimeline: '別のタイムラインを再読み込み',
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
      newAccKeywordsLabel: '除外キーワード（ホワイトリスト・任意）',
      newAccKeywordsPlaceholder: 'カンマ区切り（含まれるポストは対象外）',
      notifIntro: '通知画面とチャット画面のカスタマイズを設定します。',
      showNotifBubble: ['通知の内訳を吹き出しで表示', 'ロード時や新着時に通知アイコンの横へ種類別の件数を吹き出し表示します。'],
      hideNotifCommunityNotes: ['コミュニティノート通知を非表示', 'コミュニティノート関連の通知を非表示にします。'],
      hideNotifRecommended: ['おすすめポスト通知を非表示', 'おすすめポストや人気ポストの通知を非表示にします。'],
      hideChatRecommended: ['X Chat画面のおすすめを非表示', 'チャット画面に表示されるおすすめ欄を非表示にします。'],
      profileIntro: 'プロフィール画面の表示整理・詳細ステータスと、投稿時のアカウント切替を設定します。',
      profileSectionTitle: 'プロフィール画面',
      profileSectionDesc: 'プロフィールや編集画面の不要な要素を非表示にします。',
      profileStatsSectionTitle: '詳細ステータス',
      profileStatsSectionDesc: 'プロフィール画面に、いいね数など通常は表示されないステータスを追加します。',
      showProfileStats: ['いいね数などのステータスを表示', 'そのアカウントが付けた「いいね」数・メディア数・リスト数・ユーザーIDをプロフィール画面に表示します。'],
      profileStatLikes: 'いいね',
      profileStatLikesTitle: 'このアカウントが付けた「いいね」の数',
      profileStatMedia: 'メディア',
      profileStatMediaTitle: 'このアカウントのメディア投稿数',
      profileStatLists: 'リスト',
      profileStatListsTitle: 'このアカウントが追加されているリストの数',
      profileStatFastFollowers: 'ファストフォロワー',
      profileStatFastFollowersTitle: 'ファストフォロワー（Xの内部指標）',
      profileStatId: 'ID',
      profileStatIdTitle: 'このアカウントの数値ID',
      composerSectionTitle: '投稿と返信（試験的機能）',
      composerSectionDesc: '投稿ボックスのアイコンクリックからアカウントを切り替えられます。試験的な機能のため、正しく引き継がれないことがあります。投稿前に内容を確認してください。',
      composerSwitchLabel: 'アイコンクリックでアカウント切替（下書き保持）',
      composerSwitchDesc: '入力中の下書きを保持したまま別アカウントへ切り替えます。',
      switchAccountTitle: 'アカウントを切り替え',
      noOtherAccounts: '他のアカウントが見つかりません',
      draftPartialToast: (names) => `引き継げなかった項目があります: ${names}`,
      switchFailedToast: 'アカウントを切り替えられませんでした',
      threadSwitchToast: 'スレッドの下書きは引き継げないため、アカウントを切り替えませんでした',
      draftPart_text: '本文',
      draftPart_media: '画像・動画・GIF',
      draftPart_mediaGuess: '動画（別の動画の可能性があります）',
      draftPart_pollMedia: '投票の画像',
      draftPart_poll: '投票',
      draftPart_schedule: '予約日時',
      draftPart_disclosure: 'ラベル',
      draftPart_reply: '返信できる人',
      draftPart_replyTarget: '返信先（通常のポストになっています）',
      draftPart_quote: '引用元のポスト',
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
      pivotProfileDesc: 'Clean up profile screens, show extra profile stats, and configure composer account switching.',
      sidebarIntro: 'Drag and drop items to reorder or move between Sidebar and More. Click the eye icon to toggle visibility.',
      useBirdLogoLabel: 'Restore classic Twitter bird logo',
      useBirdLogoDesc: 'Replace the top-left X logo with the classic blue bird icon.',
      sectionSidebar: 'Sidebar',
      sectionMore: 'More',
      dropHint: 'Drag items here to move them',
      settingsLockedToast: 'Settings and privacy is always visible',
      saveFailedToast: 'Could not save settings',
      showVideoDownload: ['Show video download button', 'Show a download button at the top right when hovering over videos and GIFs.'],
      downloadVideo: 'Download video',
      videoDownloadFailedToast: 'Could not download the video',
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
      reloadSecondTimeline: 'Reload second timeline',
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
      newAccKeywordsLabel: 'Whitelist keywords (optional)',
      newAccKeywordsPlaceholder: 'Comma-separated (matching posts are exempt)',
      notifIntro: 'Customize Notifications and X Chat.',
      showNotifBubble: ['Show notification breakdown bubble', 'Pop up a breakdown bubble next to Notifications showing counts by type.'],
      hideNotifCommunityNotes: ['Hide Community Notes notifications', 'Hide Community Notes activity from Notifications.'],
      hideNotifRecommended: ['Hide recommended post notifications', 'Hide recommended or popular post notifications.'],
      hideChatRecommended: ['Hide recommendations in X Chat', 'Hide the Recommended section on the X Chat page.'],
      profileIntro: 'Clean up profile pages, show extra profile stats, and configure composer account switching.',
      profileSectionTitle: 'Profile page',
      profileSectionDesc: 'Hide unwanted elements on profile and edit profile screens.',
      profileStatsSectionTitle: 'More profile stats',
      profileStatsSectionDesc: 'Add stats that X normally hides, such as how many likes an account has given.',
      showProfileStats: ['Show likes count and other profile stats', 'Show how many likes the account has given, plus its media count, list memberships and user ID on profile pages.'],
      profileStatLikes: 'Likes',
      profileStatLikesTitle: 'Number of likes this account has given',
      profileStatMedia: 'Media',
      profileStatMediaTitle: 'Number of media posts from this account',
      profileStatLists: 'Lists',
      profileStatListsTitle: 'Number of lists this account has been added to',
      profileStatFastFollowers: 'Fast followers',
      profileStatFastFollowersTitle: 'Fast followers (an internal X metric)',
      profileStatId: 'ID',
      profileStatIdTitle: 'Numeric user ID for this account',
      composerSectionTitle: 'Posts & replies (experimental)',
      composerSectionDesc: 'Switch accounts from the composer avatar. This is experimental and may not carry everything over, so check your draft before posting.',
      composerSwitchLabel: 'Switch account from avatar (preserves draft)',
      composerSwitchDesc: 'Switch accounts while keeping your current draft text.',
      switchAccountTitle: 'Switch account',
      noOtherAccounts: 'No other accounts found',
      draftPartialToast: (names) => `Could not carry over: ${names}`,
      switchFailedToast: 'Could not switch accounts',
      threadSwitchToast: 'Account not switched: thread drafts cannot be carried over',
      draftPart_text: 'text',
      draftPart_media: 'media',
      draftPart_mediaGuess: 'video (may be a different file)',
      draftPart_pollMedia: 'poll images',
      draftPart_poll: 'poll',
      draftPart_schedule: 'schedule',
      draftPart_disclosure: 'labels',
      draftPart_reply: 'who can reply',
      draftPart_replyTarget: 'reply target (this is now a regular post)',
      draftPart_quote: 'quoted post',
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

  function getPageLang() {
    return document.documentElement?.lang || navigator.language || 'en';
  }

  function getLang() {
    return getPageLang().toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }

  function t(key, ...args) {
    const dict = I18N[getLang()] || I18N.en;
    const val = dict[key] ?? I18N.en[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  const pathOf = (el) => (el.getAttribute('href') || '').split(/[?#]/)[0];
  const PROFILE_ROOT_SKIP = new Set([
    '/home', '/explore', '/notifications', '/settings', '/search', '/search-advanced',
    '/compose', '/follower_requests', '/messages', '/i', '/logout', '/login', '/signup',
    '/tos', '/privacy', '/download', '/jobs', '/verified', '/premium', '/account',
  ]);
  const isProfileHref = (el) => {
    const path = pathOf(el);
    if (!/^\/[A-Za-z0-9_]+\/?$/.test(path)) return false;
    const root = path.replace(/^\//, '').replace(/\/$/, '').toLowerCase();
    return !PROFILE_ROOT_SKIP.has('/' + root);
  };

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
        pathOf(el) === '/home',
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
        pathOf(el) === '/explore',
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
        pathOf(el) === '/notifications',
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
        pathOf(el) === '/i/connect_people',
    },
    {
      id: 'chat',
      labelJa: 'チャット',
      labelEn: 'Chat',
      href: '/i/chat',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) => {
        const p = pathOf(el);
        return (
          el.getAttribute('data-testid') === 'AppTabBar_DirectMessage_Link' ||
          p === '/i/chat' ||
          p === '/messages'
        );
      },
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
        pathOf(el) === '/i/calls',
    },
    {
      id: 'grok',
      labelJa: 'Grok',
      labelEn: 'Grok',
      href: '/i/grok',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) => {
        const label = (el.getAttribute('aria-label') || '').trim();
        return (
          pathOf(el) === '/i/grok' ||
          (el.getAttribute('href') || '').startsWith('https://grok.com') ||
          label === 'Grok' ||
          label === 'Grok Build'
        );
      },
    },
    {
      id: 'money',
      labelJa: 'X Money',
      labelEn: 'Money',
      href: '/i/money',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) => pathOf(el) === '/i/money',
    },
    {
      id: 'history',
      labelJa: '履歴',
      labelEn: 'History',
      href: '/i/history',
      defaultZone: 'sidebar',
      defaultHidden: true,
      match: (el) => pathOf(el) === '/i/history',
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
        pathOf(el) === '/i/bookmarks',
    },
    {
      id: 'follower_requests',
      labelJa: 'フォローリクエスト',
      labelEn: 'Follower requests',
      href: '/follower_requests',
      defaultZone: 'sidebar',
      defaultHidden: false,
      onlyWhenNativePresent: true,
      match: (el) => pathOf(el) === '/follower_requests',
    },
    {
      id: 'profile',
      labelJa: 'プロフィール',
      labelEn: 'Profile',
      href: '/{username}',
      defaultZone: 'sidebar',
      defaultHidden: false,
      match: (el) =>
        el.getAttribute('data-testid') === 'AppTabBar_Profile_Link' || isProfileHref(el),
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
        const p = pathOf(el);
        return (
          el.getAttribute('data-testid') === 'AppTabBar_Lists_Link' ||
          p === '/i/lists' ||
          p.endsWith('/lists')
        );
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
        const p = pathOf(el);
        return (
          el.getAttribute('data-testid') === 'AppTabBar_Communities_Link' ||
          p === '/i/communities' ||
          p.endsWith('/communities')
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
        const p = pathOf(el);
        return (
          el.getAttribute('data-testid') === 'premium-signup-tab' ||
          p === '/i/premium_sign_up' ||
          p === '/i/premium'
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
      match: (el) => pathOf(el).startsWith('/i/jf/creators'),
    },
    {
      id: 'articles',
      labelJa: '記事',
      labelEn: 'Articles',
      href: '/compose/articles',
      fallbackIcon: 'nav_articles',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => pathOf(el).startsWith('/compose/articles'),
    },
    {
      id: 'business',
      labelJa: 'ビジネス',
      labelEn: 'Business',
      href: '/i/verified-orgs-signup',
      fallbackIcon: 'nav_business',
      defaultZone: 'more',
      defaultHidden: true,
      match: (el) => {
        const p = pathOf(el);
        return (
          p.startsWith('/i/verified-orgs-signup') ||
          p.startsWith('/i/premium-business') ||
          p === '/i/verified'
        );
      },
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
      match: (el) => pathOf(el).startsWith('/i/spaces/start'),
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
        el.getAttribute('data-testid') === 'settings' || pathOf(el) === '/settings',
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
    { key: 'showNotifBubble', defaultValue: true },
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
      showVideoDownload: true,
      useBirdLogo: false,
      composerAccountSwitcher: true,
      showProfileStats: true,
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
      showVideoDownload:
        typeof raw.showVideoDownload === 'boolean' ? raw.showVideoDownload : base.showVideoDownload,
      useBirdLogo: typeof raw.useBirdLogo === 'boolean' ? raw.useBirdLogo : base.useBirdLogo,
      composerAccountSwitcher:
        typeof raw.composerAccountSwitcher === 'boolean'
          ? raw.composerAccountSwitcher
          : base.composerAccountSwitcher,
      showProfileStats:
        typeof raw.showProfileStats === 'boolean' ? raw.showProfileStats : base.showProfileStats,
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
    getPageLang,
    t,
    getDefaultItemLabel,
    createDefaultSettings,
    normalizeSettings,
    createUiIcon,
  };
})();
