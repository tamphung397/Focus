const STORAGE_KEY = "devflow-state-v1";
const DAY_MS = 24 * 60 * 60 * 1000;
const EARLY_ABORT_PENALTY = 5;
const BREAK_AFTER_SECONDS = 30 * 60;
const BREAK_DURATION_SECONDS = 5 * 60;
const rewards = [
  { id: "keyboard", name: "Bàn phím cơ", description: "Gõ code cực đã", emoji: "⌨️", xp: 10000 },
  { id: "coffee", name: "Cà phê coder", description: "Nhiên liệu bất tận", emoji: "☕", xp: 20000 },
  { id: "headphones", name: "Tai nghe chống ồn", description: "Bật mode deep work", emoji: "🎧", xp: 35000 },
  { id: "monitor", name: "Màn hình ultrawide", description: "Thêm không gian code", emoji: "🖥️", xp: 50000 },
  { id: "chair", name: "Ghế công thái học", description: "Code lâu vẫn thoải mái", emoji: "🪑", xp: 75000 },
  { id: "desk", name: "Góc setup trong mơ", description: "Trạm làm việc xịn sò", emoji: "🚀", xp: 100000 }
];
const categoryInfo = {
  code: { icon: "</>", label: "Lập trình", iconClass: "" },
  learn: { icon: "▣", label: "Học tập", iconClass: "learn" },
  design: { icon: "✳", label: "Thiết kế", iconClass: "design" },
  other: { icon: "◈", label: "Khác", iconClass: "other" }
};

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createInitialState() {
  return { tasks: [], xp: 0, sessions: [], streak: 0, lastFocusDate: null };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.tasks) || !Array.isArray(saved.sessions)) return createInitialState();
    return {
      tasks: saved.tasks.filter(task => task && typeof task.id === "string" && typeof task.title === "string"),
      xp: Number.isFinite(saved.xp) && saved.xp >= 0 ? saved.xp : 0,
      sessions: saved.sessions.filter(session => session && typeof session.date === "string"),
      streak: Number.isInteger(saved.streak) && saved.streak >= 0 ? saved.streak : 0,
      lastFocusDate: typeof saved.lastFocusDate === "string" ? saved.lastFocusDate : null
    };
  } catch (error) {
    console.error("Không thể đọc dữ liệu DevFlow từ trình duyệt.", error);
    return createInitialState();
  }
}

let state = loadState();
let activeTaskId = null;
let timerInterval = null;
let sessionStarted = false;
let timerPhase = "focus";
let timerRemaining = 25 * 60;
let timerDuration = 25 * 60;
let focusSecondsSinceBreak = 0;
let breakRemaining = 0;
let audioContext = null;
let focusPlayer = null;
let focusPlayerReady = false;
let shouldPlayFocusVideo = false;
let toastTimeout = null;

const $ = selector => document.querySelector(selector);
const taskList = $("#task-list");
const emptyState = $("#empty-state");
const timerDisplay = $("#timer-display");
const timerProgress = $("#timer-progress");
const timerCaption = $("#timer-caption");
const timerTask = $("#timer-task");
const startButton = $("#start-timer");
const taskDialog = $("#task-dialog");
const taskForm = $("#task-form");
const circumference = 2 * Math.PI * 99;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Không thể lưu dữ liệu DevFlow vào trình duyệt.", error);
    showToast("Không thể lưu dữ liệu. Kiểm tra dung lượng trình duyệt nhé.");
  }
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function todayTasks() {
  const today = localDateKey(new Date());
  return state.tasks.filter(task => task.date === today).sort((a, b) => a.time.localeCompare(b.time));
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 3000);
}

function notifyExtensionOfFocusState() {
  window.postMessage({
    source: "devflow",
    type: "focus-state",
    active: Boolean(sessionStarted && timerInterval && timerPhase === "focus")
  }, window.location.origin === "null" ? "*" : window.location.origin);
}

window.addEventListener("message", event => {
  if (event.source !== window || event.origin !== window.location.origin) return;
  if (event.data && event.data.source === "devflow-extension" && event.data.type === "tab-blocked") {
    showToast("Đang tập trung: không thể mở hoặc chuyển sang tab khác.");
  }
});

function renderTasks() {
  const tasks = todayTasks();
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;
  taskList.hidden = tasks.length === 0;

  tasks.forEach(task => {
    const category = categoryInfo[task.category] || categoryInfo.other;
    const card = document.createElement("article");
    card.className = `task-card${task.id === activeTaskId ? " selected" : ""}${task.completed ? " completed" : ""}`;
    const icon = document.createElement("div");
    icon.className = `task-category-icon ${category.iconClass}`;
    icon.textContent = category.icon;
    const info = document.createElement("div");
    info.className = "task-info";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const time = document.createElement("span");
    time.className = "task-time";
    time.textContent = task.time;
    const tag = document.createElement("span");
    tag.className = "task-tag";
    tag.textContent = category.label;
    const duration = document.createElement("span");
    duration.textContent = `${task.duration} phút`;
    meta.append(time, tag, duration);
    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-right";
    const count = document.createElement("span");
    count.className = "task-session-count";
    count.textContent = `${task.sessionsCompleted || 0} phiên`;
    actions.append(count);
    if (task.completed) {
      const done = document.createElement("button");
      done.type = "button";
      done.className = "task-done-mark";
      done.textContent = "✓";
      done.title = "Đánh dấu chưa hoàn thành";
      done.setAttribute("aria-label", `Đánh dấu chưa hoàn thành ${task.title}`);
      done.addEventListener("click", () => toggleTaskComplete(task.id));
      actions.append(done);
    } else {
      const select = document.createElement("button");
      select.className = "task-start";
      select.type = "button";
      select.textContent = "▶";
      select.setAttribute("aria-label", `Chọn nhiệm vụ ${task.title}`);
      select.title = "Chọn nhiệm vụ này";
      select.addEventListener("click", () => selectTask(task.id));
      actions.append(select);
      const done = document.createElement("button");
      done.type = "button";
      done.className = "task-done-mark";
      done.textContent = "○";
      done.title = "Đánh dấu hoàn thành";
      done.setAttribute("aria-label", `Đánh dấu hoàn thành ${task.title}`);
      done.addEventListener("click", () => toggleTaskComplete(task.id));
      actions.append(done);
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.textContent = "×";
    remove.title = "Xóa nhiệm vụ";
    remove.setAttribute("aria-label", `Xóa nhiệm vụ ${task.title}`);
    remove.addEventListener("click", () => deleteTask(task.id));
    actions.append(remove);
    card.append(icon, info, actions);
    taskList.append(card);
  });
}

function selectTask(taskId) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task || task.completed) return;
  if (sessionStarted) {
    showToast("Hãy hoàn thành hoặc bỏ phiên hiện tại trước khi đổi nhiệm vụ.");
    return;
  }
  activeTaskId = taskId;
  timerDuration = task.duration * 60;
  timerRemaining = timerDuration;
  timerPhase = "focus";
  focusSecondsSinceBreak = 0;
  breakRemaining = 0;
  updateTimer();
  timerTask.textContent = task.title;
  $("#session-reward").textContent = `${task.duration} XP`;
  timerCaption.textContent = "SẴN SÀNG";
  renderTasks();
}

function deleteTask(taskId) {
  if (sessionStarted && activeTaskId === taskId) {
    showToast("Hãy hoàn thành hoặc bỏ phiên trước khi xóa nhiệm vụ này.");
    return;
  }
  state.tasks = state.tasks.filter(task => task.id !== taskId);
  if (activeTaskId === taskId) {
    activeTaskId = null;
    resetTimer();
  }
  saveState();
  render();
}

function toggleTaskComplete(taskId) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task) return;
  if (sessionStarted && activeTaskId === taskId) {
    showToast("Hãy hoàn thành hoặc bỏ phiên tập trung trước nhé.");
    return;
  }
  task.completed = !task.completed;
  if (task.completed && activeTaskId === taskId) {
    activeTaskId = null;
    resetTimer();
  }
  saveState();
  render();
}

function updateTimer() {
  const isBreak = timerPhase === "break";
  const remaining = isBreak ? breakRemaining : timerRemaining;
  const phaseDuration = isBreak ? BREAK_DURATION_SECONDS : timerDuration;
  timerDisplay.textContent = formatDuration(remaining);
  const progress = phaseDuration ? 1 - remaining / phaseDuration : 0;
  timerProgress.style.strokeDasharray = String(circumference);
  timerProgress.style.strokeDashoffset = String(circumference * progress);
  $("#focus-panel").classList.toggle("break-mode", isBreak);
}

function setTimerRunning(isRunning) {
  const buttonLabel = isRunning
    ? "<span>Ⅱ</span> Tạm dừng"
    : sessionStarted
      ? `<span>▶</span> Tiếp tục ${timerPhase === "break" ? "nghỉ" : "phiên"}`
      : "<span>▶</span> Bắt đầu tập trung";
  startButton.innerHTML = buttonLabel;
  if (timerPhase === "break") {
    timerCaption.textContent = isRunning ? "NGHỈ GIẢI LAO" : "TẠM DỪNG";
    return;
  }
  timerCaption.textContent = isRunning ? "ĐANG TẬP TRUNG" : "TẠM DỪNG";
}

function prepareNotificationAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    showToast("Trình duyệt không hỗ trợ âm báo; thông báo nghỉ vẫn hiện trên màn hình.");
    return;
  }
  try {
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(error => {
        console.error("Không thể bật âm báo nghỉ giải lao.", error);
      });
    }
  } catch (error) {
    console.error("Không thể khởi tạo âm báo nghỉ giải lao.", error);
    showToast("Không thể bật âm báo; thông báo nghỉ vẫn hiện trên màn hình.");
  }
}

async function playNotificationSound() {
  if (!audioContext) return;
  try {
    if (audioContext.state !== "running") await audioContext.resume();
    const startAt = audioContext.currentTime;
    [0, 0.24, 0.48].forEach((offset, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const noteStart = startAt + offset;
      oscillator.type = "sine";
      oscillator.frequency.value = index === 1 ? 660 : 880;
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.16, noteStart + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.2);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.21);
    });
  } catch (error) {
    console.error("Không thể phát âm báo nghỉ giải lao.", error);
    showToast("Đã chuyển chế độ nghỉ nhưng không phát được âm báo.");
  }
}

function beginBreak() {
  timerPhase = "break";
  notifyExtensionOfFocusState();
  breakRemaining = BREAK_DURATION_SECONDS;
  focusSecondsSinceBreak = 0;
  pauseFocusVideo();
  timerTask.textContent = "Nghỉ ngơi, quay lại sau 5 phút";
  timerCaption.textContent = "NGHỈ GIẢI LAO";
  updateTimer();
  showToast("Đã tập trung 30 phút. Nghỉ giải lao 5 phút nhé.");
  void playNotificationSound();
}

function finishBreak() {
  timerPhase = "focus";
  notifyExtensionOfFocusState();
  breakRemaining = 0;
  const task = state.tasks.find(item => item.id === activeTaskId);
  timerTask.textContent = task ? task.title : "Đang tiếp tục phiên";
  timerCaption.textContent = "ĐANG TẬP TRUNG";
  updateTimer();
  showToast("Giải lao xong! Tự động tiếp tục phiên tập trung.");
  playFocusVideo();
  void playNotificationSound();
}

function playFocusVideo() {
  shouldPlayFocusVideo = true;
  if (focusPlayerReady) focusPlayer.playVideo();
}

function pauseFocusVideo() {
  shouldPlayFocusVideo = false;
  if (focusPlayerReady) focusPlayer.pauseVideo();
}

function initializeFocusVideo() {
  if (window.location.protocol === "file:") {
    $("#youtube-player").textContent = "YouTube cần trang web được mở qua localhost.";
    $("#music-hint").textContent = "Hãy mở bằng VS Code Live Server hoặc một máy chủ localhost để phát video.";
    return;
  }
  window.onYouTubeIframeAPIReady = () => {
    focusPlayer = new window.YT.Player("youtube-player", {
      videoId: "rFZHOHl-L8A",
      playerVars: { controls: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          focusPlayerReady = true;
          if (shouldPlayFocusVideo && sessionStarted && timerInterval && timerPhase === "focus") playFocusVideo();
        },
        onAutoplayBlocked: () => {
          if (shouldPlayFocusVideo) showToast("Trình duyệt chặn tự phát. Bấm Play trên video để nghe nhạc.");
        },
        onError: event => {
          console.error("YouTube không phát được video tập trung.", event.data);
          showToast("Video không phát được. Thử bấm Play trực tiếp trên trình phát nhé.");
        }
      }
    });
  };
  const apiScript = document.createElement("script");
  apiScript.src = "https://www.youtube.com/iframe_api";
  apiScript.async = true;
  apiScript.onerror = () => {
    $("#youtube-player").textContent = "Không tải được YouTube. Kiểm tra kết nối mạng.";
    showToast("Không tải được trình phát YouTube; hãy kiểm tra kết nối mạng.");
  };
  document.head.appendChild(apiScript);
}

function startTimer() {
  if (timerInterval) {
    window.clearInterval(timerInterval);
    timerInterval = null;
    notifyExtensionOfFocusState();
    pauseFocusVideo();
    setTimerRunning(false);
    return;
  }
  const task = state.tasks.find(item => item.id === activeTaskId);
  if (!task || task.completed) {
    showToast("Hãy chọn một nhiệm vụ trước khi bắt đầu nhé.");
    return;
  }
  sessionStarted = true;
  if (timerDuration > BREAK_AFTER_SECONDS) prepareNotificationAudio();
  setTimerRunning(true);
  if (timerPhase === "focus") playFocusVideo();
  else pauseFocusVideo();
  timerInterval = window.setInterval(() => {
    if (timerPhase === "break") {
      breakRemaining -= 1;
      if (breakRemaining <= 0) finishBreak();
      else updateTimer();
      return;
    }
    timerRemaining -= 1;
    focusSecondsSinceBreak += 1;
    if (timerRemaining <= 0) {
      completeSession();
      return;
    }
    if (timerDuration > BREAK_AFTER_SECONDS && focusSecondsSinceBreak >= BREAK_AFTER_SECONDS) {
      beginBreak();
      return;
    }
    updateTimer();
  }, 1000);
  notifyExtensionOfFocusState();
}

function resetTimer() {
  if (timerInterval) window.clearInterval(timerInterval);
  timerInterval = null;
  sessionStarted = false;
  notifyExtensionOfFocusState();
  timerPhase = "focus";
  focusSecondsSinceBreak = 0;
  breakRemaining = 0;
  pauseFocusVideo();
  const task = state.tasks.find(item => item.id === activeTaskId);
  timerDuration = task ? task.duration * 60 : 25 * 60;
  timerRemaining = timerDuration;
  timerTask.textContent = task ? task.title : "Chọn một nhiệm vụ";
  $("#session-reward").textContent = `${Math.ceil(timerDuration / 60)} XP`;
  timerCaption.textContent = "SẴN SÀNG";
  startButton.innerHTML = "<span>▶</span> Bắt đầu tập trung";
  updateTimer();
}

function abortFocusSession() {
  if (!sessionStarted || timerRemaining <= 0) {
    resetTimer();
    return;
  }
  const confirmed = window.confirm("Bỏ phiên này sẽ không nhận XP thưởng và bị trừ tối đa 5 XP. Bạn có chắc không?");
  if (!confirmed) return;

  const lostXp = Math.min(EARLY_ABORT_PENALTY, state.xp);
  state.xp -= lostXp;
  saveState();
  resetTimer();
  render();
  showToast(`Đã bỏ phiên: không nhận XP thưởng, trừ ${lostXp} XP.`);
}

function completeSession() {
  if (timerInterval) window.clearInterval(timerInterval);
  timerInterval = null;
  const task = state.tasks.find(item => item.id === activeTaskId);
  if (!task) {
    resetTimer();
    return;
  }
  sessionStarted = false;
  notifyExtensionOfFocusState();
  timerPhase = "focus";
  breakRemaining = 0;
  pauseFocusVideo();
  const today = localDateKey(new Date());
  const earnedXp = task.duration;
  const previousXp = state.xp;
  state.xp += earnedXp;
  const unlockedNow = rewards
    .filter(reward => previousXp < reward.xp && state.xp >= reward.xp)
    .map(reward => reward.name);
  task.sessionsCompleted = (task.sessionsCompleted || 0) + 1;
  state.sessions.push({ taskId: task.id, minutes: task.duration, date: today, completedAt: new Date().toISOString() });
  if (state.lastFocusDate !== today) {
    const yesterday = localDateKey(new Date(Date.now() - DAY_MS));
    state.streak = state.lastFocusDate === yesterday ? state.streak + 1 : 1;
    state.lastFocusDate = today;
  }
  saveState();
  timerRemaining = 0;
  updateTimer();
  timerCaption.textContent = "PHIÊN HOÀN THÀNH";
  startButton.innerHTML = "<span>✓</span> Đã hoàn thành";
  startButton.disabled = true;
  render();
  const unlockNotice = unlockedNow.length ? ` Đã mở khóa: ${unlockedNow.join(", ")}!` : "";
  showToast(`Tuyệt vời! Bạn nhận được ${earnedXp} XP.${unlockNotice}`);
  window.setTimeout(() => {
    startButton.disabled = false;
    resetTimer();
  }, 1800);
}

function updateStats() {
  const tasks = todayTasks();
  const today = localDateKey(new Date());
  const sessions = state.sessions.filter(session => session.date === today);
  $("#task-count").textContent = String(tasks.length);
  $("#task-completed").textContent = `${tasks.filter(task => task.completed).length} hoàn thành`;
  $("#session-count").textContent = String(sessions.length);
  $("#focus-time").textContent = String(sessions.reduce((total, session) => total + session.minutes, 0));
  $("#total-xp").textContent = String(state.xp);
  $("#sidebar-xp").textContent = `${state.xp} XP`;
  $("#sidebar-streak").textContent = `${state.streak} ngày`;
  const level = Math.floor(state.xp / 100) + 1;
  const withinLevel = state.xp % 100;
  $("#level-number").textContent = String(level).padStart(2, "0");
  $("#level-progress").style.width = `${withinLevel}%`;
  $("#level-xp-caption").textContent = `${withinLevel} / 100 XP`;
  $("#next-level").textContent = `${100 - withinLevel} XP nữa`;
}

function renderRewards() {
  const grid = $("#item-grid");
  grid.replaceChildren();
  let unlockedCount = 0;
  rewards.forEach(reward => {
    const unlocked = state.xp >= reward.xp;
    if (unlocked) unlockedCount += 1;
    const card = document.createElement("article");
    card.className = `reward-card ${unlocked ? "unlocked" : "locked"}`;
    const icon = document.createElement("div");
    icon.className = "reward-emoji";
    icon.textContent = reward.emoji;
    const name = document.createElement("div");
    name.className = "reward-name";
    name.textContent = reward.name;
    const description = document.createElement("div");
    description.className = "reward-description";
    description.textContent = reward.description;
    const threshold = document.createElement("div");
    threshold.className = "reward-threshold";
    threshold.textContent = unlocked ? "✓ Đã mở khóa" : `${reward.xp} XP`;
    card.append(icon, name, description, threshold);
    if (!unlocked) {
      const lock = document.createElement("span");
      lock.className = "reward-lock";
      lock.textContent = "🔒";
      card.append(lock);
    }
    grid.append(card);
  });
  $("#collection-count").textContent = `${unlockedCount}/${rewards.length}`;
}

function render() {
  renderTasks();
  updateStats();
  renderRewards();
}

function openTaskDialog() {
  taskDialog.showModal();
  $("#task-title").focus();
}

function closeTaskDialog() {
  taskDialog.close();
}

$("#add-task-button").addEventListener("click", openTaskDialog);
$("#empty-add-button").addEventListener("click", openTaskDialog);
$("#close-dialog").addEventListener("click", closeTaskDialog);
$("#cancel-dialog").addEventListener("click", closeTaskDialog);
taskDialog.addEventListener("click", event => {
  if (event.target === taskDialog) closeTaskDialog();
});

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  const durationInput = $("#task-duration");
  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: String(formData.get("title")).trim(),
    time: String(formData.get("time")),
    duration: Number(formData.get("duration")),
    category: String(formData.get("category")),
    date: localDateKey(new Date()),
    sessionsCompleted: 0,
    completed: false
  };
  if (!newTask.title) return;
  if (!Number.isSafeInteger(newTask.duration) || newTask.duration <= 0) {
    durationInput.setCustomValidity("Nhập số phút nguyên lớn hơn 0.");
    durationInput.reportValidity();
    return;
  }
  durationInput.setCustomValidity("");
  state.tasks.push(newTask);
  saveState();
  closeTaskDialog();
  taskForm.reset();
  $("#task-time").value = "09:00";
  render();
  selectTask(newTask.id);
  showToast("Đã thêm nhiệm vụ vào lịch hôm nay.");
});

$("#task-duration").addEventListener("input", event => event.currentTarget.setCustomValidity(""));

startButton.addEventListener("click", startTimer);
$("#reset-timer").addEventListener("click", abortFocusSession);
$("#skip-timer").addEventListener("click", abortFocusSession);

$("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  localStorage.setItem("devflow-theme", document.body.classList.contains("light-theme") ? "light" : "dark");
});

function initialize() {
  const now = new Date();
  $("#today-date").textContent = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(now);
  $("#date-pill").textContent = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(now);
  if (localStorage.getItem("devflow-theme") === "light") document.body.classList.add("light-theme");
  updateTimer();
  render();
  notifyExtensionOfFocusState();
  initializeFocusVideo();
}

initialize();
