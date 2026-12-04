const STORAGE_KEY = "devflow-state-v1";
const DAY_MS = 24 * 60 * 60 * 1000;
const EARLY_ABORT_PENALTY = 5;
const BREAK_AFTER_SECONDS = 30 * 60;
const BREAK_DURATION_SECONDS = 5 * 60;
const rewards = [
  {
    id: "tokyo-deli-dish",
    name: "Món bất kỳ tại Tokyo Deli",
    description: "Tự chọn món yêu thích",
    emoji: "🍣",
    xp: 10000
  },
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
const goalMetrics = {
  xp: { label: "XP tích lũy", unit: "XP" },
  minutes: { label: "Phút tập trung", unit: "phút" },
  sessions: { label: "Phiên hoàn thành", unit: "phiên" }
};
const DEFAULT_WEIGHT_GOAL = {
  startingWeightKg: 50,
  currentWeightKg: 50,
  targetWeightKg: 55,
  updatedAt: ""
};
const dietPlans = [
  [
    { time: "07:30", name: "Bữa sáng", menu: "Yến mạch 60 g nấu với sữa tươi 250 ml, chuối, 1 thìa bơ đậu phộng và 1 trứng luộc." },
    { time: "10:30", name: "Bữa phụ", menu: "Sữa chua Hy Lạp 150 g, granola 30 g và 1 quả cam." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, ức gà áp chảo 90 g, rau củ và 1 thìa cà phê dầu mè." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "2 lát bánh mì, 1 quả chuối và 150 ml sữa; ăn trước buổi tập khoảng 60–90 phút." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Cơm chín 250 g, cá hồi chín 100 g và rau xanh." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "200 ml sữa tươi hoặc sữa đậu nành tăng cường canxi." }
  ],
  [
    { time: "07:30", name: "Bữa sáng", menu: "Bánh mì trứng ốp chín với 1 trứng, 60 g thịt gà xé và 1 ly sữa." },
    { time: "10:30", name: "Bữa phụ", menu: "Sữa chua 150 g và đu đủ chín." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, thịt heo nạc rim 100 g, đậu que xào và canh rau." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "Khoai lang 200 g và 1 quả chuối." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Phở gà với khoảng 90 g thịt gà chín, thêm rau và một phần bánh phở vừa." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "1 ly sữa đậu nành không quá ngọt." }
  ],
  [
    { time: "07:30", name: "Bữa sáng", menu: "Phở bò với khoảng 80 g thịt bò chín; chọn nước dùng vừa phải và ăn đủ bánh phở." },
    { time: "10:30", name: "Bữa phụ", menu: "Sinh tố sữa 200 ml, chuối và 20 g yến mạch." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, cá basa kho 120 g, rau luộc và canh." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "Sữa chua 100 g và 1 củ khoai lang vừa." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Mì Ý chín 200 g với bò nạc 80 g, sốt cà chua và rau củ." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "1 quả kiwi và 1 ly sữa nhỏ." }
  ],
  [
    { time: "07:30", name: "Bữa sáng", menu: "Bánh cuốn nhân thịt (1 phần vừa), thêm 1 trứng luộc chín và sữa đậu nành." },
    { time: "10:30", name: "Bữa phụ", menu: "1 quả chuối và 15 g hạt điều không muối." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, đùi gà bỏ da 100 g, bí đỏ và rau xanh." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "Bánh mì nhỏ phết bơ đậu phộng và nước lọc." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Mì udon với tôm chín 80 g, đậu phụ 80 g và rau cải." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "Sữa chua nguyên chất 150 g." }
  ],
  [
    { time: "07:30", name: "Bữa sáng", menu: "2 lát bánh mì nguyên cám, 1 trứng khuấy chín, 1/4 quả bơ và sữa." },
    { time: "10:30", name: "Bữa phụ", menu: "Sữa chua 150 g, xoài chín và 10 g hạt bí." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, cá thu chín 90 g, rau củ hấp và canh." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "Chuối và 1 lát bánh mì phết mỏng bơ đậu phộng." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Cơm chín 250 g, đậu phụ sốt cà chua với thịt heo nạc băm 60 g và rau." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "1 ly sữa tươi hoặc sữa đậu nành tăng cường canxi." }
  ],
  [
    { time: "07:30", name: "Bữa sáng", menu: "Bún riêu cua với đậu phụ, riêu chín và rau; thêm một ly sữa nếu khẩu phần nhỏ." },
    { time: "10:30", name: "Bữa phụ", menu: "Bánh chuối yến mạch tự làm (1 miếng vừa) và sữa chua." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, bò xào nạc 80 g, bông cải và 1 thìa cà phê dầu ăn." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "Khoai lang 150–200 g và 1 hộp sữa chua uống." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Bún thịt nướng với khoảng 90 g thịt nạc nướng chín, rau sống rửa kỹ và nước mắm vừa phải." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "1 quả lê nhỏ và 200 ml sữa." }
  ],
  [
    { time: "08:00", name: "Bữa sáng", menu: "Cơm, 1 trứng chiên chín với ít dầu, cá ngừ 50 g và dưa leo." },
    { time: "10:30", name: "Bữa phụ", menu: "Sinh tố bơ sữa (1/4 quả bơ, 200 ml sữa), không cần thêm nhiều đường." },
    { time: "13:00", name: "Bữa trưa", menu: "Cơm chín 250 g, thịt thăn heo 100 g, rau củ xào và canh." },
    { time: "16:30", name: "Bữa phụ trước tập", menu: "1 quả chuối và 1 lát bánh mì nguyên cám." },
    { time: "19:30", name: "Bữa tối sau tập", menu: "Cơm chín 250 g, tôm chín 100 g xào đậu Hà Lan và cà rốt." },
    { time: "21:30", name: "Bữa nhẹ nếu còn đói", menu: "Sữa chua nguyên chất 150 g." }
  ]
];

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createInitialState() {
  return {
    tasks: [],
    xp: 0,
    sessions: [],
    sessionTotals: { count: 0, minutes: 0 },
    streak: 0,
    lastFocusDate: null,
    goals: [],
    weightGoal: { ...DEFAULT_WEIGHT_GOAL }
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.tasks) || !Array.isArray(saved.sessions)) return createInitialState();
    return {
      tasks: saved.tasks.filter(task => task && typeof task.id === "string" && typeof task.title === "string"),
      xp: Number.isFinite(saved.xp) && saved.xp >= 0 ? saved.xp : 0,
      sessions: saved.sessions.filter(session => session && typeof session.date === "string"),
      sessionTotals: saved.sessionTotals &&
        Number.isSafeInteger(saved.sessionTotals.count) && saved.sessionTotals.count >= 0 &&
        Number.isSafeInteger(saved.sessionTotals.minutes) && saved.sessionTotals.minutes >= 0
        ? { count: saved.sessionTotals.count, minutes: saved.sessionTotals.minutes }
        : { count: 0, minutes: 0 },
      streak: Number.isInteger(saved.streak) && saved.streak >= 0 ? saved.streak : 0,
      lastFocusDate: typeof saved.lastFocusDate === "string" ? saved.lastFocusDate : null,
      goals: Array.isArray(saved.goals)
        ? saved.goals.filter(goal =>
          goal &&
          typeof goal.id === "string" &&
          typeof goal.title === "string" &&
          Object.prototype.hasOwnProperty.call(goalMetrics, goal.metric) &&
          Number.isSafeInteger(goal.target) &&
          goal.target > 0
        ).map(goal => ({
          id: goal.id,
          title: goal.title,
          metric: goal.metric,
          target: goal.target,
          deadline: typeof goal.deadline === "string" ? goal.deadline : "",
          createdAt: typeof goal.createdAt === "string" ? goal.createdAt : ""
        }))
        : [],
      weightGoal: isValidWeightGoal(saved.weightGoal)
        ? {
          startingWeightKg: saved.weightGoal.startingWeightKg,
          currentWeightKg: saved.weightGoal.currentWeightKg,
          targetWeightKg: saved.weightGoal.targetWeightKg,
          updatedAt: typeof saved.weightGoal.updatedAt === "string" ? saved.weightGoal.updatedAt : ""
        }
        : { ...DEFAULT_WEIGHT_GOAL }
    };
  } catch (error) {
    console.error("Không thể đọc dữ liệu DevFlow từ trình duyệt.", error);
    return createInitialState();
  }
}

function isValidWeightGoal(goal) {
  return goal &&
    [goal.startingWeightKg, goal.currentWeightKg, goal.targetWeightKg].every(weight =>
      Number.isFinite(weight) && weight >= 20 && weight <= 300
    ) &&
    goal.targetWeightKg > goal.startingWeightKg;
}

let state = loadState();
let activeTaskId = null;
let timerInterval = null;
let sessionStarted = false;
let timerPhase = "focus";
let timerRemaining = 25 * 60;
let timerDuration = 25 * 60;
let sessionCleanupDate = localDateKey(new Date());
let sessionCleanupTimer = null;
let focusSecondsSinceBreak = 0;
let breakRemaining = 0;
let audioContext = null;
let focusPlayer = null;
let focusPlayerReady = false;
let shouldPlayFocusVideo = false;
let toastTimeout = null;
let dietDate = new Date();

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
    return true;
  } catch (error) {
    console.error("Không thể lưu dữ liệu DevFlow vào trình duyệt.", error);
    showToast("Không thể lưu dữ liệu. Kiểm tra dung lượng trình duyệt nhé.");
    return false;
  }
}

function cleanupPreviousDayData() {
  const today = localDateKey(new Date());
  const expiredSessions = [];
  const retainedSessions = [];
  state.sessions.forEach(session => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(session.date) && session.date < today) {
      expiredSessions.push(session);
    } else {
      retainedSessions.push(session);
    }
  });
  const isExpiredTask = task => /^\d{4}-\d{2}-\d{2}$/.test(task.date) && task.date < today;
  const expiredTasks = state.tasks.filter(task =>
    isExpiredTask(task) && !(sessionStarted && task.id === activeTaskId)
  );
  const activeTaskWasRemoved = Boolean(
    activeTaskId && !sessionStarted && expiredTasks.some(task => task.id === activeTaskId)
  );
  if (expiredSessions.length === 0 && expiredTasks.length === 0) return false;

  state.sessions = retainedSessions;
  const expiredTaskIds = new Set(expiredTasks.map(task => task.id));
  state.tasks = state.tasks.filter(task => !expiredTaskIds.has(task.id));
  state.sessionTotals.count += expiredSessions.length;
  state.sessionTotals.minutes += expiredSessions.reduce(
    (total, session) => total + (Number.isFinite(session.minutes) && session.minutes > 0 ? session.minutes : 0),
    0
  );
  if (activeTaskWasRemoved) {
    activeTaskId = null;
    resetTimer();
  }
  saveState();
  return true;
}

function updateDateLabels() {
  const now = new Date();
  $("#today-date").textContent = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(now);
  $("#date-pill").textContent = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(now);
}

function checkSessionDateRollover() {
  const today = localDateKey(new Date());
  if (today === sessionCleanupDate) return;

  sessionCleanupDate = today;
  cleanupPreviousDayData();
  updateDateLabels();
  render();
}

function scheduleSessionCleanup() {
  if (sessionCleanupTimer) window.clearTimeout(sessionCleanupTimer);
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  sessionCleanupTimer = window.setTimeout(() => {
    checkSessionDateRollover();
    scheduleSessionCleanup();
  }, nextMidnight.getTime() - now.getTime() + 50);
}

function startSessionCleanupScheduler() {
  cleanupPreviousDayData();
  sessionCleanupDate = localDateKey(new Date());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkSessionDateRollover();
  });
  scheduleSessionCleanup();
}

function formatDuration(seconds) {
  if (seconds >= 60 * 60) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return [hours, minutes, remainingSeconds].map(value => String(value).padStart(2, "0")).join(":");
  }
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
  if (!event.data || event.data.source !== "devflow-extension") return;
  if (event.data.type === "guard-status") {
    const status = $("#tab-guard-status");
    status.textContent = event.data.active
      ? "Đang giám sát tab; mở hoặc chuyển tab sẽ hủy phiên."
      : "Tiện ích đã kết nối; khóa tab khi phiên tập trung chạy.";
    status.classList.toggle("guard-active", Boolean(event.data.active));
  } else if (event.data.type === "guard-error") {
    $("#tab-guard-status").textContent = "Không kết nối được tiện ích khóa tab.";
    $("#tab-guard-status").classList.remove("guard-active");
  } else if (event.data.type === "focus-session-violation") {
    cancelFocusSessionForTabViolation();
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
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "task-edit";
    edit.textContent = "✎";
    edit.title = "Chỉnh sửa nhiệm vụ";
    edit.setAttribute("aria-label", `Sửa nhiệm vụ ${task.title}`);
    edit.addEventListener("click", () => openTaskDialog(task.id));
    actions.append(edit);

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
  timerDisplay.classList.toggle("long-duration", remaining >= 60 * 60);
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
    cleanupPreviousDayData();
    return;
  }
  const confirmed = window.confirm("Bỏ phiên này sẽ không nhận XP thưởng và bị trừ tối đa 5 XP. Bạn có chắc không?");
  if (!confirmed) return;

  const lostXp = applyFocusSessionPenalty();
  showToast(`Đã bỏ phiên: không nhận XP thưởng, trừ ${lostXp} XP.`);
}

function applyFocusSessionPenalty() {
  const lostXp = Math.min(EARLY_ABORT_PENALTY, state.xp);
  state.xp -= lostXp;
  saveState();
  resetTimer();
  cleanupPreviousDayData();
  render();
  return lostXp;
}

function cancelFocusSessionForTabViolation() {
  if (!sessionStarted || !timerInterval || timerPhase !== "focus") return;
  const lostXp = applyFocusSessionPenalty();
  showToast(`Đổi tab đã hủy phiên tập trung, trừ ${lostXp} XP.`);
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
  cleanupPreviousDayData();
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
  renderGoals();
  renderWeightGoal();
  renderRewards();
  renderDietMetrics();
}

function formatWeight(weight) {
  return weight.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
}

function renderWeightGoal() {
  const { startingWeightKg, currentWeightKg, targetWeightKg, updatedAt } = state.weightGoal;
  const targetGain = targetWeightKg - startingWeightKg;
  const gained = currentWeightKg - startingWeightKg;
  const progress = Math.min(100, Math.max(0, gained / targetGain * 100));
  const remaining = Math.max(0, targetWeightKg - currentWeightKg);

  $("#weight-current-display").textContent = `${formatWeight(currentWeightKg)} kg`;
  $("#weight-start-display").textContent = `${formatWeight(startingWeightKg)} kg`;
  $("#weight-target-display").textContent = `${formatWeight(targetWeightKg)} kg`;
  $("#weight-progress-text").textContent = `Đã tăng ${formatWeight(Math.max(0, gained))} / ${formatWeight(targetGain)} kg`;
  $("#weight-progress-track").setAttribute("aria-valuenow", String(Math.min(targetGain, Math.max(0, gained))));
  $("#weight-progress-track").setAttribute("aria-valuemax", String(targetGain));
  $("#weight-progress-fill").style.width = `${progress}%`;
  $("#weight-goal-status").textContent = remaining === 0
    ? "✓ Đã đạt mục tiêu"
    : `Còn ${formatWeight(remaining)} kg`;
  $("#weight-current-input").value = String(currentWeightKg);
  $("#weight-target-input").value = String(targetWeightKg);

  const updatedDate = updatedAt ? new Date(updatedAt) : null;
  $("#weight-updated-at").textContent = updatedDate && !Number.isNaN(updatedDate.getTime())
    ? `Cập nhật lần cuối ${new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short", year: "numeric" }).format(updatedDate)}`
    : "Mốc ban đầu lấy từ cân nặng bạn đã cung cấp.";
}

function renderDietMetrics() {
  const { startingWeightKg, currentWeightKg, targetWeightKg } = state.weightGoal;
  const bmi = currentWeightKg / (1.7 * 1.7);
  const targetGain = targetWeightKg - startingWeightKg;
  const weeklyGain = targetGain / 8;

  $("#diet-bmi").textContent = bmi.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  $("#diet-current-weight").textContent = `${formatWeight(currentWeightKg)} kg · 1,70 m`;
  $("#diet-target-weight").textContent = `${formatWeight(targetWeightKg)} kg`;
  $("#diet-target-note").textContent = `Tăng ${formatWeight(targetGain)} kg trong 2 tháng`;
  $("#diet-protein-target").textContent = `${Math.round(currentWeightKg * 1.4)}–${Math.round(currentWeightKg * 2)} g`;
  $("#diet-protein-note").textContent = `Mỗi ngày · khoảng 1,4–2,0 g/kg`;

  const bmiNote = bmi < 18.5
    ? `BMI ${bmi.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} thấp hơn ngưỡng sàng lọc 18,5 ở người trưởng thành.`
    : `BMI tham khảo hiện tại là ${bmi.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}.`;
  $("#diet-caution-text").textContent = `${bmiNote} Mục tiêu tăng ${formatWeight(targetGain)} kg trong 8 tuần tương đương khoảng ${weeklyGain.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} kg/tuần; NHS khuyên tăng từ từ bằng cách thêm khoảng 300–500 kcal/ngày. Đây là thực đơn mẫu, không phải kê toa calorie cá nhân vì nhu cầu duy trì còn tùy khẩu phần và hoạt động thực tế. Theo dõi cân nặng trung bình mỗi tuần; trao đổi với bác sĩ/chuyên gia dinh dưỡng nếu sụt cân không chủ ý hoặc khó tăng cân.`;
}

function renderDietMenu() {
  const dayIndex = (dietDate.getDay() + 6) % 7;
  const meals = dietPlans[dayIndex];
  const dayLabel = new Intl.DateTimeFormat("vi-VN", { weekday: "long" }).format(dietDate);
  $("#diet-weekday").textContent = `THỰC ĐƠN ${dayLabel.toLocaleUpperCase("vi-VN")}`;
  $("#diet-plan-title").textContent = localDateKey(dietDate) === localDateKey(new Date())
    ? "Thực đơn hôm nay"
    : `Thực đơn ${dayLabel}`;
  $("#diet-menu-date").textContent = new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(dietDate);

  const list = $("#diet-meal-list");
  list.replaceChildren();
  meals.forEach(meal => {
    const card = document.createElement("article");
    card.className = "diet-meal-card";
    const time = document.createElement("span");
    time.className = "diet-meal-time";
    time.textContent = meal.time;
    const name = document.createElement("h3");
    name.className = "diet-meal-name";
    name.textContent = meal.name;
    const menu = document.createElement("p");
    menu.className = "diet-meal-menu";
    menu.textContent = meal.menu;
    card.append(time, name, menu);
    list.append(card);
  });
}

function getGoalProgress(goal) {
  if (goal.metric === "xp") return state.xp;
  if (goal.metric === "minutes") {
    return state.sessionTotals.minutes + state.sessions.reduce(
      (total, session) => total + (Number.isFinite(session.minutes) ? session.minutes : 0),
      0
    );
  }
  return state.sessionTotals.count + state.sessions.length;
}

function renderGoals() {
  const list = $("#goal-list");
  const empty = $("#goal-empty");
  list.replaceChildren();
  empty.hidden = state.goals.length > 0;

  state.goals.forEach(goal => {
    const metric = goalMetrics[goal.metric];
    const progress = getGoalProgress(goal);
    const completed = progress >= goal.target;
    const progressPercent = Math.min(100, progress / goal.target * 100);
    const card = document.createElement("article");
    card.className = `goal-card${completed ? " completed" : ""}`;

    const heading = document.createElement("div");
    heading.className = "goal-card-heading";
    const text = document.createElement("div");
    text.className = "goal-card-text";
    const title = document.createElement("h3");
    title.className = "goal-title";
    title.textContent = goal.title;
    const metricLabel = document.createElement("div");
    metricLabel.className = "goal-metric-label";
    metricLabel.textContent = metric.label;
    text.append(title, metricLabel);

    const actions = document.createElement("div");
    actions.className = "goal-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "goal-action";
    edit.textContent = "Sửa";
    edit.setAttribute("aria-label", `Sửa mục tiêu ${goal.title}`);
    edit.addEventListener("click", () => openGoalDialog(goal.id));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "goal-action goal-delete";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Xóa mục tiêu ${goal.title}`);
    remove.addEventListener("click", () => deleteGoal(goal.id));
    actions.append(edit, remove);
    heading.append(text, actions);

    const progressText = document.createElement("div");
    progressText.className = "goal-progress-text";
    progressText.textContent = `${progress.toLocaleString("vi-VN")} / ${goal.target.toLocaleString("vi-VN")} ${metric.unit}`;
    const progressTrack = document.createElement("div");
    progressTrack.className = "goal-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", `Tiến độ ${goal.title}`);
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", String(goal.target));
    progressTrack.setAttribute("aria-valuenow", String(Math.min(progress, goal.target)));
    const progressFill = document.createElement("span");
    progressFill.className = "goal-progress-fill";
    progressFill.style.width = `${progressPercent}%`;
    progressTrack.append(progressFill);

    const footer = document.createElement("div");
    footer.className = "goal-card-footer";
    const status = document.createElement("span");
    status.className = completed ? "goal-status complete" : "goal-status";
    const deadlineDate = goal.deadline ? new Date(`${goal.deadline}T00:00:00`) : null;
    const hasValidDeadline = deadlineDate && !Number.isNaN(deadlineDate.getTime());
    const deadlineText = hasValidDeadline
      ? `Hạn ${new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short", year: "numeric" }).format(deadlineDate)}`
      : "Không đặt hạn";
    status.textContent = completed
      ? "✓ Đã đạt mục tiêu"
      : hasValidDeadline && localDateKey(deadlineDate) < localDateKey(new Date())
        ? `Quá hạn · ${deadlineText}`
        : deadlineText;
    footer.append(status);
    card.append(heading, progressText, progressTrack, footer);
    list.append(card);
  });
}

function openGoalDialog(goalId) {
  const goal = goalId ? state.goals.find(item => item.id === goalId) : null;
  $("#goal-form").reset();
  $("#goal-title").setCustomValidity("");
  $("#goal-target").setCustomValidity("");
  $("#goal-dialog-title").textContent = goal ? "Chỉnh sửa mục tiêu" : "Tạo mục tiêu";
  $("#save-goal-button").innerHTML = goal ? "Lưu thay đổi <span>→</span>" : "Lưu mục tiêu <span>→</span>";
  if (goal) {
    $("#goal-title").value = goal.title;
    $("#goal-metric").value = goal.metric;
    $("#goal-target").value = String(goal.target);
    $("#goal-deadline").value = goal.deadline;
  }
  $("#goal-dialog").dataset.editingId = goal ? goal.id : "";
  $("#goal-dialog").showModal();
  $("#goal-title").focus();
}

function closeGoalDialog() {
  $("#goal-dialog").close();
  $("#goal-dialog").dataset.editingId = "";
  $("#goal-form").reset();
  $("#goal-title").setCustomValidity("");
  $("#goal-target").setCustomValidity("");
}

function deleteGoal(goalId) {
  const goal = state.goals.find(item => item.id === goalId);
  if (!goal || !window.confirm(`Xóa mục tiêu "${goal.title}"?`)) return;
  state.goals = state.goals.filter(item => item.id !== goalId);
  saveState();
  renderGoals();
}

function openTaskDialog(taskId) {
  const task = taskId ? state.tasks.find(item => item.id === taskId) : null;
  if (taskId && !task) {
    showToast("Không tìm thấy nhiệm vụ để chỉnh sửa.");
    return;
  }
  if (task && sessionStarted && activeTaskId === task.id) {
    showToast("Hãy hoàn thành hoặc bỏ phiên trước khi chỉnh sửa nhiệm vụ này.");
    return;
  }

  taskForm.reset();
  $("#task-title").setCustomValidity("");
  $("#task-duration").setCustomValidity("");
  $("#task-dialog-title").textContent = task ? "Chỉnh sửa nhiệm vụ" : "Tạo nhiệm vụ mới";
  $("#task-submit-button").innerHTML = task ? "Lưu thay đổi <span>→</span>" : "Tạo nhiệm vụ <span>→</span>";
  taskDialog.dataset.editingId = task ? task.id : "";
  if (task) {
    $("#task-title").value = task.title;
    $("#task-time").value = task.time;
    $("#task-duration").value = String(task.duration);
    $("#task-category").value = task.category;
  } else {
    $("#task-time").value = "09:00";
    $("#task-duration").value = "25";
  }
  taskDialog.showModal();
  $("#task-title").focus();
}

function closeTaskDialog() {
  taskDialog.close();
  taskDialog.dataset.editingId = "";
  taskForm.reset();
  $("#task-title").setCustomValidity("");
  $("#task-duration").setCustomValidity("");
}

$("#add-goal-button").addEventListener("click", () => openGoalDialog());
$("#create-first-goal").addEventListener("click", () => openGoalDialog());
$("#close-goal-dialog").addEventListener("click", closeGoalDialog);
$("#cancel-goal-dialog").addEventListener("click", closeGoalDialog);
$("#goal-dialog").addEventListener("click", event => {
  if (event.target === $("#goal-dialog")) closeGoalDialog();
});

$("#goal-form").addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const title = String(formData.get("title")).trim();
  const metric = String(formData.get("metric"));
  const target = Number(formData.get("target"));
  const titleInput = $("#goal-title");
  const targetInput = $("#goal-target");
  if (!title) {
    titleInput.setCustomValidity("Nhập tên mục tiêu.");
    titleInput.reportValidity();
    return;
  }
  titleInput.setCustomValidity("");
  if (!Object.prototype.hasOwnProperty.call(goalMetrics, metric)) {
    showToast("Chọn một tiêu chí hợp lệ cho mục tiêu.");
    return;
  }
  if (!Number.isSafeInteger(target) || target <= 0) {
    targetInput.setCustomValidity("Nhập một số nguyên lớn hơn 0.");
    targetInput.reportValidity();
    return;
  }
  targetInput.setCustomValidity("");

  const editingId = $("#goal-dialog").dataset.editingId;
  const existingGoal = state.goals.find(goal => goal.id === editingId);
  const goalData = {
    title,
    metric,
    target,
    deadline: String(formData.get("deadline") || "")
  };
  if (existingGoal) {
    Object.assign(existingGoal, goalData);
  } else {
    state.goals.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...goalData,
      createdAt: new Date().toISOString()
    });
  }
  saveState();
  closeGoalDialog();
  renderGoals();
  showToast(existingGoal ? "Đã cập nhật mục tiêu." : "Đã tạo mục tiêu dài hạn.");
});

$("#goal-target").addEventListener("input", event => event.currentTarget.setCustomValidity(""));
$("#goal-title").addEventListener("input", event => event.currentTarget.setCustomValidity(""));

$("#weight-goal-form").addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const currentWeightKg = Number(formData.get("currentWeight"));
  const targetWeightKg = Number(formData.get("targetWeight"));
  const targetInput = $("#weight-target-input");

  if (!Number.isFinite(currentWeightKg) || currentWeightKg < 20 || currentWeightKg > 300) {
    showToast("Cân nặng hiện tại phải nằm trong khoảng 20–300 kg.");
    return;
  }
  if (!Number.isFinite(targetWeightKg) || targetWeightKg <= state.weightGoal.startingWeightKg || targetWeightKg > 300) {
    targetInput.setCustomValidity(`Mục tiêu phải lớn hơn mốc ban đầu ${formatWeight(state.weightGoal.startingWeightKg)} kg và không quá 300 kg.`);
    targetInput.reportValidity();
    return;
  }
  targetInput.setCustomValidity("");

  const previousWeightGoal = { ...state.weightGoal };
  state.weightGoal.currentWeightKg = currentWeightKg;
  state.weightGoal.targetWeightKg = targetWeightKg;
  state.weightGoal.updatedAt = new Date().toISOString();
  if (!saveState()) {
    state.weightGoal = previousWeightGoal;
    render();
    return;
  }

  render();
  showToast("Đã cập nhật mục tiêu sức khỏe.");
});

$("#weight-target-input").addEventListener("input", event => event.currentTarget.setCustomValidity(""));

$("#diet-previous").addEventListener("click", () => {
  dietDate.setDate(dietDate.getDate() - 1);
  renderDietMenu();
});
$("#diet-next").addEventListener("click", () => {
  dietDate.setDate(dietDate.getDate() + 1);
  renderDietMenu();
});
$("#diet-today").addEventListener("click", () => {
  dietDate = new Date();
  renderDietMenu();
});

$("#add-task-button").addEventListener("click", () => openTaskDialog());
$("#empty-add-button").addEventListener("click", () => openTaskDialog());
$("#close-dialog").addEventListener("click", closeTaskDialog);
$("#cancel-dialog").addEventListener("click", closeTaskDialog);
taskDialog.addEventListener("click", event => {
  if (event.target === taskDialog) closeTaskDialog();
});

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  const titleInput = $("#task-title");
  const durationInput = $("#task-duration");
  const title = String(formData.get("title")).trim();
  const time = String(formData.get("time"));
  const duration = Number(formData.get("duration"));
  const category = String(formData.get("category"));
  const editingId = taskDialog.dataset.editingId;
  const existingTask = editingId ? state.tasks.find(task => task.id === editingId) : null;

  if (editingId && (!existingTask || existingTask.date !== localDateKey(new Date()))) {
    closeTaskDialog();
    showToast("Nhiệm vụ này không còn tồn tại trong kế hoạch hôm nay.");
    render();
    return;
  }
  if (existingTask && sessionStarted && activeTaskId === existingTask.id) {
    showToast("Hãy hoàn thành hoặc bỏ phiên trước khi chỉnh sửa nhiệm vụ này.");
    return;
  }
  if (!title) {
    titleInput.setCustomValidity("Nhập tên nhiệm vụ.");
    titleInput.reportValidity();
    return;
  }
  titleInput.setCustomValidity("");
  if (!Number.isSafeInteger(duration) || duration <= 0) {
    durationInput.setCustomValidity("Nhập số phút nguyên lớn hơn 0.");
    durationInput.reportValidity();
    return;
  }
  durationInput.setCustomValidity("");
  if (!Object.prototype.hasOwnProperty.call(categoryInfo, category)) {
    showToast("Chọn một nhóm công việc hợp lệ.");
    return;
  }

  const taskData = {
    title,
    time,
    duration,
    category
  };
  if (existingTask) {
    const previousTask = { ...existingTask };
    Object.assign(existingTask, taskData);
    if (!saveState()) {
      Object.assign(existingTask, previousTask);
      render();
      return;
    }
    if (activeTaskId === existingTask.id) {
      timerDuration = existingTask.duration * 60;
      timerRemaining = timerDuration;
      timerPhase = "focus";
      focusSecondsSinceBreak = 0;
      breakRemaining = 0;
      timerTask.textContent = existingTask.title;
      $("#session-reward").textContent = `${existingTask.duration} XP`;
      timerCaption.textContent = "SẴN SÀNG";
      updateTimer();
    }
    closeTaskDialog();
    render();
    showToast("Đã cập nhật nhiệm vụ hôm nay.");
    return;
  }

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...taskData,
    date: localDateKey(new Date()),
    sessionsCompleted: 0,
    completed: false
  };
  state.tasks.push(newTask);
  if (!saveState()) {
    state.tasks = state.tasks.filter(task => task.id !== newTask.id);
    render();
    return;
  }
  closeTaskDialog();
  render();
  selectTask(newTask.id);
  showToast("Đã thêm nhiệm vụ vào lịch hôm nay.");
});

$("#task-title").addEventListener("input", event => event.currentTarget.setCustomValidity(""));
$("#task-duration").addEventListener("input", event => event.currentTarget.setCustomValidity(""));

startButton.addEventListener("click", startTimer);
$("#reset-timer").addEventListener("click", abortFocusSession);
$("#skip-timer").addEventListener("click", abortFocusSession);

$("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  localStorage.setItem("devflow-theme", document.body.classList.contains("light-theme") ? "light" : "dark");
});

function initialize() {
  updateDateLabels();
  if (localStorage.getItem("devflow-theme") === "light") document.body.classList.add("light-theme");
  startSessionCleanupScheduler();
  updateActiveNavLink();
  updateTimer();
  render();
  renderDietMenu();
  notifyExtensionOfFocusState();
  initializeFocusVideo();
}

function updateActiveNavLink() {
  const route = window.location.hash === "#diet"
    ? "diet"
    : window.location.hash === "#goals" || window.location.hash === "#inventory"
      ? "goals"
      : "today";
  const pageIds = {
    today: "today-page",
    goals: "goals-page",
    diet: "diet-page"
  };
  const routeHashes = { today: "#today", goals: "#goals", diet: "#diet" };
  const pageTitles = { today: "Hôm nay", goals: "Mục tiêu", diet: "Chế độ ăn" };
  const nextPage = $(`#${pageIds[route]}`);
  const currentPage = document.querySelector(".page-view:not([hidden])");
  const pageChanged = currentPage !== nextPage;
  document.querySelectorAll(".page-view").forEach(page => {
    page.hidden = page !== nextPage;
  });
  $("#page-title").textContent = pageTitles[route];
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === routeHashes[route]);
  });
  if (pageChanged) window.scrollTo(0, 0);
}

window.addEventListener("hashchange", updateActiveNavLink);

initialize();
