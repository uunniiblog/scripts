To install, run these, then fully quit Zen (all windows) and reopen it:

! sudo install -m644 ~/zen-tab-return/config.js /opt/zen-browser-bin/config.js
! sudo install -m644 ~/zen-tab-return/config-prefs.js /opt/zen-browser-bin/defaults/pref/config-prefs.js

How it behaves
- When it triggers: only when you select a tab that another window is also showing. Just focusing a window doesn't trigger it.
- Which tab it goes back to: the most recent one whose live page is still in that window. If you've since opened that tab in the other window, it goes to an older one. If there isn't one, it stays put.
- Split view: it leaves the other window alone if the shared tab is in a split there.

Good to know
- Turning it off: in about:config, create the boolean zen.tab-return.enabled and set it to false. To uninstall, delete the two files from /opt/zen-browser-bin.
- Permissions: the script runs with full browser privileges, using Firefox's autoconfig feature. It makes no network requests, and the installed copy can only be changed by root.
- Updates: the files should survive package updates. The script relies on Zen's internal window sync code, though, so a future Zen version could break it. If that happens, the likely result is that the old behaviour comes back.
