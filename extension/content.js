window.addEventListener("message", event => {
  if (event.source !== window || event.origin !== window.location.origin) return;
  const message = event.data;
  if (!message || message.source !== "devflow" || message.type !== "focus-state") return;

  chrome.runtime.sendMessage({
    type: "focus-state",
    active: message.active === true
  });
});

chrome.runtime.onMessage.addListener(message => {
  if (message && message.type === "focus-tab-blocked") {
    window.postMessage({
      source: "devflow-extension",
      type: "tab-blocked"
    }, window.location.origin);
  }
});
