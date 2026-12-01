const LOCK_KEY = "focusLock";
let focusLock = null;
let focusLockLoaded = false;

async function getFocusLock() {
  if (focusLockLoaded) return focusLock;
  const saved = await chrome.storage.session.get(LOCK_KEY);
  if (!focusLockLoaded) {
    focusLock = saved[LOCK_KEY] || null;
    focusLockLoaded = true;
  }
  return focusLock;
}

async function setFocusLock(lock) {
  focusLock = lock;
  focusLockLoaded = true;
  await chrome.storage.session.set({ [LOCK_KEY]: lock });
}

async function clearFocusLock(tabId) {
  const lock = await getFocusLock();
  if (lock && (tabId === undefined || lock.tabId === tabId)) {
    focusLock = null;
    focusLockLoaded = true;
    await chrome.storage.session.remove(LOCK_KEY);
  }
}

async function notifyBlocked(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: "focus-tab-blocked" });
  } catch (error) {
    console.error("Không thể thông báo cho trang DevFlow về tab bị chặn.", error);
  }
}

async function restoreFocusTab(lock) {
  try {
    await chrome.tabs.get(lock.tabId);
    await chrome.windows.update(lock.windowId, { focused: true });
    await chrome.tabs.update(lock.tabId, { active: true });
    await notifyBlocked(lock.tabId);
  } catch (error) {
    console.error("Không thể quay lại tab DevFlow đang tập trung.", error);
    await clearFocusLock(lock.tabId);
  }
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!sender.tab || !message || message.type !== "focus-state") return;
  if (message.active === true) {
    void setFocusLock({ tabId: sender.tab.id, windowId: sender.tab.windowId }).catch(error => {
      console.error("Không thể lưu trạng thái khóa tab của DevFlow.", error);
    });
  } else {
    void clearFocusLock(sender.tab.id).catch(error => {
      console.error("Không thể xóa trạng thái khóa tab của DevFlow.", error);
    });
  }
});

chrome.tabs.onActivated.addListener(async activeInfo => {
  const lock = await getFocusLock();
  if (lock && activeInfo.tabId !== lock.tabId) {
    await restoreFocusTab(lock);
  }
});

chrome.windows.onFocusChanged.addListener(async windowId => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  const lock = await getFocusLock();
  if (lock && windowId !== lock.windowId) {
    await restoreFocusTab(lock);
  }
});

chrome.tabs.onCreated.addListener(async tab => {
  const lock = await getFocusLock();
  if (!lock || tab.id === lock.tabId) return;

  try {
    await chrome.tabs.remove(tab.id);
  } catch (error) {
    console.error("Không thể đóng tab mới trong phiên tập trung.", error);
  }
  await restoreFocusTab(lock);
});

chrome.tabs.onRemoved.addListener(tabId => {
  void clearFocusLock(tabId);
});
