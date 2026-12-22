(() => {
  'use strict';

  const STORAGE_KEY = 'huimao.theme';
  const DARK_QUERY = window.matchMedia('(prefers-color-scheme: dark)');

  const LABELS = {
    'zh-cn': { group: '主题切换', light: '浅色模式', dark: '深色模式', system: '跟随系统', curLight: '当前浅色', curDark: '当前深色' },
    'zh-hant': { group: '主題切換', light: '淺色模式', dark: '深色模式', system: '跟隨系統', curLight: '目前淺色', curDark: '目前深色' },
    ja: { group: 'テーマ切替', light: 'ライトモード', dark: 'ダークモード', system: 'システム設定', curLight: '現在ライト', curDark: '現在ダーク' },
    ru: { group: 'Тема', light: 'Светлая тема', dark: 'Тёмная тема', system: 'Как в системе', curLight: 'сейчас светлая', curDark: 'сейчас тёмная' },
    fr: { group: 'Thème', light: 'Mode clair', dark: 'Mode sombre', system: 'Système', curLight: 'actuellement clair', curDark: 'actuellement sombre' },
    es: { group: 'Tema', light: 'Modo claro', dark: 'Modo oscuro', system: 'Sistema', curLight: 'actualmente claro', curDark: 'actualmente oscuro' },
    pt: { group: 'Tema', light: 'Modo claro', dark: 'Modo escuro', system: 'Sistema', curLight: 'atualmente claro', curDark: 'atualmente escuro' },
    en: { group: 'Theme', light: 'Light mode', dark: 'Dark mode', system: 'System', curLight: 'currently light', curDark: 'currently dark' },
  };

  function getLabels() {
    const lang = (document.documentElement.lang || 'en').toLowerCase();
    if (lang.startsWith('zh')) {
      return /(hk|tw|mo|hant)/.test(lang) ? LABELS['zh-hant'] : LABELS['zh-cn'];
    }
    const short = lang.split('-')[0];
    return LABELS[short] || LABELS.en;
  }

  function readStored() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch (_) {
      return 'system';
    }
  }

  function persist(choice) {
    try {
      if (choice === 'light' || choice === 'dark') {
        localStorage.setItem(STORAGE_KEY, choice);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (_) {}
  }

  function ensureMeta() {
    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      meta.content = 'light dark';
      document.head.appendChild(meta);
    }
    return meta;
  }

  function applyTheme(choice) {
    const normalized = choice === 'light' || choice === 'dark' ? choice : 'system';
    const meta = ensureMeta();
    if (normalized === 'system') {
      meta.content = 'light dark';
      delete document.documentElement.dataset.theme;
    } else {
      meta.content = normalized;
      document.documentElement.dataset.theme = normalized;
    }
    syncButtons(normalized);
  }

  const ICONS = {
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  };

  let buttons = [];

  function systemTooltip(t) {
    return `${t.system} (${DARK_QUERY.matches ? t.curDark : t.curLight})`;
  }

  function syncButtons(activeChoice) {
    const t = getLabels();
    buttons.forEach((btn) => {
      const mode = btn.dataset.themeChoice;
      btn.setAttribute('aria-pressed', String(mode === activeChoice));
      if (mode === 'system') {
        const label = systemTooltip(t);
        btn.setAttribute('aria-label', label);
        btn.title = label;
      }
    });
  }

  function mountSwitcher() {
    if (document.querySelector('.theme-switcher')) return;
    const host =
      document.querySelector('header .language-switcher') ||
      document.querySelector('.iv-header .iv-wrap') ||
      document.querySelector('.language-switcher') ||
      document.querySelector('header > nav');
    if (!host) return;

    const t = getLabels();
    const group = document.createElement('div');
    group.className = 'theme-switcher';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', t.group);

    const choices = [
      { id: 'light', label: t.light },
      { id: 'dark', label: t.dark },
      { id: 'system', label: systemTooltip(t) },
    ];

    buttons = choices.map(({ id, label }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-btn';
      btn.dataset.themeChoice = id;
      btn.setAttribute('aria-label', label);
      btn.title = label;
      btn.innerHTML = ICONS[id];
      btn.addEventListener('click', () => {
        persist(id);
        applyTheme(id);
      });
      group.appendChild(btn);
      return btn;
    });

    host.appendChild(group);
    syncButtons(readStored());
  }

  // Keep system button status fresh when OS theme changes (never clears explicit override)
  DARK_QUERY.addEventListener('change', () => {
    syncButtons(readStored());
  });

  // Stay in sync across tabs
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyTheme(readStored());
    }
  });

  // Expose tiny API for debugging/extensions
  window.HuimaoTheme = {
    get: readStored,
    set(choice) {
      persist(choice);
      applyTheme(choice);
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mountSwitcher();
      applyTheme(readStored());
    });
  } else {
    mountSwitcher();
    applyTheme(readStored());
  }
})();
