const windows = document.querySelectorAll(".window");
const openTriggers = document.querySelectorAll("[data-open]");
const closeButtons = document.querySelectorAll("[data-close]");
const startBtn = document.getElementById("startBtn");
const startMenu = document.getElementById("startMenu");
const shutdownBtn = document.getElementById("shutdownBtn");
const clock = document.getElementById("clock");
const passwordInput = document.getElementById("passwordInput");
const checkPasswordBtn = document.getElementById("checkPasswordBtn");
const passwordMessage = document.getElementById("passwordMessage");
const flStatus = document.getElementById("flStatus");
const projectButtons = document.querySelectorAll(".project-btn");

let topZ = 100;
let draggingWindow = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

function taskbarHeight() {
  const taskbar = document.getElementById("taskbar");
  return taskbar ? taskbar.offsetHeight : 38;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function bringToFront(win) {
  topZ += 1;
  win.style.zIndex = topZ;
}

function keepWindowInBounds(win) {
  const margin = 6;
  const maxLeft = Math.max(margin, window.innerWidth - win.offsetWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - taskbarHeight() - win.offsetHeight - margin);

  const currentLeft = parseInt(win.style.left, 10) || margin;
  const currentTop = parseInt(win.style.top, 10) || margin;

  win.style.left = clamp(currentLeft, margin, maxLeft) + "px";
  win.style.top = clamp(currentTop, margin, maxTop) + "px";
}

function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;

  win.classList.add("open");
  bringToFront(win);
  keepWindowInBounds(win);

  if (id === "beiaiWindow") {
    setTimeout(() => passwordInput.focus(), 60);
  }

  startMenu.classList.remove("show");
}

function closeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.remove("open");
}

openTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const target = trigger.dataset.open;
    openWindow(target);
  });

  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const target = trigger.dataset.open;
      openWindow(target);
    }
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    closeWindow(button.dataset.close);
  });
});

windows.forEach((win) => {
  win.addEventListener("mousedown", () => bringToFront(win));
  win.addEventListener("touchstart", () => bringToFront(win), { passive: true });

  const titleBar = win.querySelector(".title-bar");

  titleBar.addEventListener("mousedown", (event) => {
    if (event.target.classList.contains("close-btn")) return;

    draggingWindow = win;
    bringToFront(win);
    dragOffsetX = event.clientX - win.offsetLeft;
    dragOffsetY = event.clientY - win.offsetTop;
    document.body.style.cursor = "move";
  });

  titleBar.addEventListener("touchstart", (event) => {
    if (event.target.classList.contains("close-btn")) return;
    const touch = event.touches[0];

    draggingWindow = win;
    bringToFront(win);
    dragOffsetX = touch.clientX - win.offsetLeft;
    dragOffsetY = touch.clientY - win.offsetTop;
  }, { passive: true });
});

document.addEventListener("mousemove", (event) => {
  if (!draggingWindow) return;
  moveWindow(event.clientX, event.clientY);
});

document.addEventListener("touchmove", (event) => {
  if (!draggingWindow) return;
  const touch = event.touches[0];
  moveWindow(touch.clientX, touch.clientY);
}, { passive: false });

document.addEventListener("mouseup", () => {
  draggingWindow = null;
  document.body.style.cursor = "";
});

document.addEventListener("touchend", () => {
  draggingWindow = null;
});

function moveWindow(pointerX, pointerY) {
  const margin = 6;
  const maxLeft = Math.max(margin, window.innerWidth - draggingWindow.offsetWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - taskbarHeight() - draggingWindow.offsetHeight - margin);

  const nextLeft = clamp(pointerX - dragOffsetX, margin, maxLeft);
  const nextTop = clamp(pointerY - dragOffsetY, margin, maxTop);

  draggingWindow.style.left = nextLeft + "px";
  draggingWindow.style.top = nextTop + "px";
}

startBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  startMenu.classList.toggle("show");
});

document.addEventListener("click", (event) => {
  const clickedInsideStart = startMenu.contains(event.target) || startBtn.contains(event.target);
  if (!clickedInsideStart) {
    startMenu.classList.remove("show");
  }
});

shutdownBtn.addEventListener("click", () => {
  alert("关机失败：Beiai.exe 正在后台运行。");
  startMenu.classList.remove("show");
});

function checkPassword() {
  const value = passwordInput.value.trim().toLowerCase();

  if (value === "teto31life") {
    passwordMessage.textContent = "";
    openWindow("endingWindow");
  } else {
    passwordMessage.textContent = "密钥错误。理智模块继续损坏。";
    passwordInput.select();
  }
}

checkPasswordBtn.addEventListener("click", checkPassword);

passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    checkPassword();
  }
});

const projectMessages = {
  "未命名工程_最终版_真最终版.flp": "状态：工程打开失败。最终版通常不是最终版，这是基础常识。",
  "teto_cache_31.flp": "状态：缓存里有重音テト的残影。数字 31 正在反复出现。",
  "luotianyi_memory.zip.flp": "状态：你试图把 zip 当 flp 打开。FL Studio 沉默了三秒。",
  "lost-life_theme_demo.flp": "状态：主题 demo 可以播放，但它听起来像凌晨三点的脑内噪声。",
  "不要打开_真的不要打开.flp": "你打开了。KEY_FRAGMENT_03 = LIFE"
};

projectButtons.forEach((button) => {
  button.addEventListener("click", () => {
    projectButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    const projectName = button.dataset.project;
    flStatus.textContent = projectMessages[projectName] || "状态：未知工程。它可能还活着。";
  });
});

function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  clock.textContent = `${hours}:${minutes}`;
}

updateClock();
setInterval(updateClock, 1000);

window.addEventListener("resize", () => {
  windows.forEach((win) => {
    if (win.classList.contains("open")) {
      keepWindowInBounds(win);
    }
  });
});

openWindow("readmeWindow");
