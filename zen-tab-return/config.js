// zen-tab-return (this first line must stay a comment: autoconfig skips it)
//
// With Zen window sync, when you select a tab that another window is also
// showing, that other window goes back to the tab it was on before.
// Turn off without uninstalling: about:config -> zen.tab-return.enabled = false
try {
  const history = new WeakMap(); // window -> previously selected tabs, oldest first
  const MAX_HISTORY = 50;
  const TIMEOUT_MS = 3000;

  const enabled = () =>
    Services.prefs.getBoolPref("zen.tab-return.enabled", true);

  const otherWindows = win =>
    [...Services.wm.getEnumerator("navigator:browser")].filter(
      w => w !== win && !w.closed && !w._zenClosingWindow && history.has(w)
    );

  const previousTab = (win, current) =>
    history.get(win).findLast(
      tab =>
        tab !== current &&
        tab.isConnected &&
        !tab.closing &&
        !tab.hidden &&
        !tab.hasAttribute("zen-empty-tab") &&
        !tab.hasAttribute("zen-glance-tab") &&
        // Only tabs whose live page is in this window. Anything else would
        // just show another dimmed or blank placeholder.
        tab._zenContentsVisible
    );

  const returnOther = (win, tab, other) => {
    const deadline = Date.now() + TIMEOUT_MS;
    const check = () => {
      if (win.closed || other.closed || other._zenClosingWindow) {
        return;
      }
      const stale = other.gBrowser.selectedTab;
      if (
        win.gBrowser.selectedTab !== tab ||
        stale.id !== tab.id ||
        stale.splitView
      ) {
        return;
      }
      // Let Zen finish moving the page to the clicked window first; it sets
      // this attribute on the browser left behind as its last step.
      const moved =
        Services.focus.activeWindow === win &&
        tab._zenContentsVisible &&
        !stale._zenContentsVisible &&
        stale.linkedBrowser?.getAttribute("zen-pseudo-hidden") === "true";
      if (moved) {
        const target = previousTab(other, stale);
        if (target) {
          other.gBrowser.selectedTab = target;
        }
      } else if (Date.now() < deadline) {
        win.setTimeout(check, 30);
      }
    };
    check();
  };

  const onTabSelect = event => {
    const tab = event.target;
    const win = tab.ownerGlobal ?? tab.documentGlobal;
    const previous = event.detail?.previousTab;
    if (previous) {
      const list = history.get(win).filter(t => t !== previous && t.isConnected);
      list.push(previous);
      history.set(win, list.slice(-MAX_HISTORY));
    }
    if (!enabled() || !tab.id) {
      return;
    }
    for (const other of otherWindows(win)) {
      if (other.gBrowser.selectedTab.id === tab.id) {
        returnOther(win, tab, other);
      }
    }
  };

  Services.obs.addObserver(win => {
    if (win.gBrowser && !history.has(win)) {
      history.set(win, []);
      win.gBrowser.tabContainer.addEventListener("TabSelect", onTabSelect);
    }
  }, "browser-delayed-startup-finished");
} catch (e) {
  Cu.reportError(e);
}
