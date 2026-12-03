let sceneManager;

let camYaw = Math.PI / 4;
let camPitch = (45 * Math.PI) / 180;
let viewSize = 1120;

let prevMouseX = 0;
let pressMouseX = 0;
let pressMouseY = 0;
let dragDistance = 0;

let hasMouseMoved = false;
let isGameStarted = false;
let activeQuizBadge = null;

let camState = {
  eyeX: 0,
  eyeY: -600,
  eyeZ: 600,
  centerX: 0,
  centerY: -18,
  centerZ: 0,
  fov: (45 * Math.PI) / 180
};

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  angleMode(RADIANS);
  noStroke();
  prevMouseX = mouseX;

  sceneManager = new WaterfrontScene();
  sceneManager.init();

  sceneManager.onTriggerBadge = (badge) => {
    openQuizModal(badge);
  };

  sceneManager.onProgressChange = (solvedCount, totalCount) => {
    renderProgressHUD(solvedCount, totalCount);
  };

  renderProgressHUD(0, sceneManager.badges.length);
  bindUIEvents();
}

function renderProgressHUD(solvedCount, totalCount) {
  const iconsEl = document.getElementById("progressIcons");
  const textEl = document.getElementById("progressText");
  const completeBanner = document.getElementById("completeBanner");

  let html = "";
  for (let i = 0; i < totalCount; i++) {
    const isDone = i < solvedCount;
    html += `<span class="slot-dot ${isDone ? "done" : ""}">${isDone ? "✓" : ""}</span>`;
  }
  iconsEl.innerHTML = html;
  textEl.textContent = `徽章進度：${solvedCount} / ${totalCount}`;

  if (solvedCount >= totalCount && totalCount > 0) {
    completeBanner.classList.remove("hidden");
  } else {
    completeBanner.classList.add("hidden");
  }
}

function openQuizModal(badge) {
  activeQuizBadge = badge;
  const quizModal = document.getElementById("quizModal");
  const quizBadgeLabel = document.getElementById("quizBadgeLabel");
  const quizQuestion = document.getElementById("quizQuestion");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");

  quizBadgeLabel.textContent = `徽章 #${badge.id}`;
  quizQuestion.textContent = badge.question;
  quizFeedback.classList.add("hidden");
  quizFeedback.className = "quiz-feedback hidden";

  quizOptions.innerHTML = "";
  badge.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = `${["A", "B", "C", "D"][idx]}. ${optText}`;
    btn.addEventListener("click", () => handleAnswerSelection(idx));
    quizOptions.appendChild(btn);
  });

  quizModal.classList.remove("hidden");
}

function handleAnswerSelection(selectedIdx) {
  if (!activeQuizBadge) return;
  const feedbackEl = document.getElementById("quizFeedback");
  const quizModal = document.getElementById("quizModal");

  if (selectedIdx === activeQuizBadge.answerIndex) {
    const solvedId = activeQuizBadge.id;
    feedbackEl.textContent = "✓ 答對了！原本地點已畫上實心橘色圓圈";
    feedbackEl.className = "quiz-feedback correct";
    feedbackEl.classList.remove("hidden");

    sceneManager.markBadgeSolved(solvedId);
    activeQuizBadge = null;

    setTimeout(() => {
      quizModal.classList.add("hidden");
    }, 650);
  } else {
    feedbackEl.textContent = "✕ 答錯了！再算算看，選擇其他選項吧";
    feedbackEl.className = "quiz-feedback wrong";
    feedbackEl.classList.remove("hidden");
  }
}

function bindUIEvents() {
  const setupOverlay = document.getElementById("setupOverlay");
  const hudPanel = document.getElementById("hudPanel");
  const playerTag = document.getElementById("playerTag");
  const startGameBtn = document.getElementById("startGameBtn");
  const reopenSetupBtn = document.getElementById("reopenSetupBtn");
  const closeQuizBtn = document.getElementById("closeQuizBtn");
  const quizModal = document.getElementById("quizModal");

  startGameBtn.addEventListener("click", () => {
    const rawName = document.getElementById("nicknameInput").value.trim();
    const nickname = rawName.length > 0 ? rawName : "小旅人";

    const shirtHex = document.getElementById("shirtColorInput").value;
    const hairHex = document.getElementById("hairColorInput").value;

    const hasHat = document.getElementById("hatCheckbox").checked;
    const hasBackpack = document.getElementById("backpackCheckbox").checked;
    const hasPet = document.getElementById("petCheckbox").checked;

    sceneManager.configurePlayer({
      nickname: nickname,
      shirtColor: hexToRgbArray(shirtHex),
      hairColor: hexToRgbArray(hairHex),
      hasHat: hasHat,
      hasBackpack: hasBackpack,
      hasPet: hasPet
    });

    playerTag.textContent = nickname;
    setupOverlay.classList.add("hidden");
    hudPanel.classList.remove("hidden");
    playerTag.classList.remove("hidden");
    isGameStarted = true;
  });

  reopenSetupBtn.addEventListener("click", () => {
    isGameStarted = false;
    setupOverlay.classList.remove("hidden");
    hudPanel.classList.add("hidden");
  });

  closeQuizBtn.addEventListener("click", () => {
    activeQuizBadge = null;
    quizModal.classList.add("hidden");
  });
}

function hexToRgbArray(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return [r, g, b];
}

function draw() {
  background(185, 224, 248);

  if (isGameStarted && hasMouseMoved) {
    let targetPitchDeg = map(mouseY, 0, height, 50, 20, true);
    targetPitchDeg = constrain(targetPitchDeg, 20, 50);
    camPitch = radians(targetPitchDeg);
  }

  updatePerspectiveCamera();
  setupLighting();
  sceneManager.update(deltaTime / 1000);
  sceneManager.display();
  updatePlayerTagScreenPosition();

  prevMouseX = mouseX;
}

function mouseMoved() {
  hasMouseMoved = true;
}

function updatePerspectiveCamera() {
  let fov = radians(45);
  perspective(fov, width / height, 10, 6000);

  let camDist = viewSize * 1.15;
  let horizDist = camDist * cos(camPitch);

  let camX = horizDist * cos(camYaw);
  let camZ = horizDist * sin(camYaw);
  let camY = -camDist * sin(camPitch);

  camState.eyeX = camX;
  camState.eyeY = camY;
  camState.eyeZ = camZ;
  camState.centerX = 0;
  camState.centerY = -18;
  camState.centerZ = 0;
  camState.fov = fov;

  // 將 up 向量設為 (0, 1, 0) 讓攝影機上下顛倒
  camera(camX, camY, camZ, 0, -18, 0, 0, 1, 0);
}

function projectWorldToScreen(wx, wy, wz) {
  let fx = camState.centerX - camState.eyeX;
  let fy = camState.centerY - camState.eyeY;
  let fz = camState.centerZ - camState.eyeZ;
  let fLen = Math.hypot(fx, fy, fz) || 1;
  fx /= fLen;
  fy /= fLen;
  fz /= fLen;

  // 攝影機上下顛倒時，參考上方向量為 (0, 1, 0)
  let upX = 0;
  let upY = 1;
  let upZ = 0;
  let rx = fy * upZ - fz * upY;
  let ry = fz * upX - fx * upZ;
  let rz = fx * upY - fy * upX;
  let rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen;
  ry /= rLen;
  rz /= rLen;

  let ux = ry * fz - rz * fy;
  let uy = rz * fx - rx * fz;
  let uz = rx * fy - ry * fx;

  let dx = wx - camState.eyeX;
  let dy = wy - camState.eyeY;
  let dz = wz - camState.eyeZ;

  let cx = dx * rx + dy * ry + dz * rz;
  let cy = dx * ux + dy * uy + dz * uz;
  let cz = dx * fx + dy * fy + dz * fz;

  if (cz <= 1) return null;

  let tanHalfFov = Math.tan(camState.fov * 0.5);
  let aspect = width / height;
  let ndcX = cx / (cz * tanHalfFov * aspect);
  let ndcY = cy / (cz * tanHalfFov);

  let screenX = (ndcX + 1) * 0.5 * width;
  let screenY = (1 - ndcY) * 0.5 * height;
  return { x: screenX, y: screenY };
}

function updatePlayerTagScreenPosition() {
  const playerTag = document.getElementById("playerTag");
  if (!isGameStarted || !sceneManager || !sceneManager.player) {
    playerTag.classList.add("hidden");
    return;
  }

  const headPos = sceneManager.getPlayerTagWorldPos();
  const screenPos = projectWorldToScreen(headPos.x, headPos.y, headPos.z);

  if (screenPos) {
    playerTag.classList.remove("hidden");
    playerTag.style.left = `${screenPos.x}px`;
    playerTag.style.top = `${screenPos.y}px`;
  } else {
    playerTag.classList.add("hidden");
  }
}

function screenToGroundIntersection(mx, my, planeY) {
  let fx = camState.centerX - camState.eyeX;
  let fy = camState.centerY - camState.eyeY;
  let fz = camState.centerZ - camState.eyeZ;
  let fLen = Math.hypot(fx, fy, fz) || 1;
  fx /= fLen;
  fy /= fLen;
  fz /= fLen;

  // 攝影機上下顛倒時，參考上方向量為 (0, 1, 0)
  let upX = 0;
  let upY = 1;
  let upZ = 0;
  let rx = fy * upZ - fz * upY;
  let ry = fz * upX - fx * upZ;
  let rz = fx * upY - fy * upX;
  let rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen;
  ry /= rLen;
  rz /= rLen;

  let ux = ry * fz - rz * fy;
  let uy = rz * fx - rx * fz;
  let uz = rx * fy - ry * fx;

  let ndcX = (mx / width) * 2 - 1;
  let ndcY = 1 - (my / height) * 2;
  let tanHalfFov = Math.tan(camState.fov * 0.5);
  let aspect = width / height;

  let dirX = fx + ndcX * tanHalfFov * aspect * rx + ndcY * tanHalfFov * ux;
  let dirY = fy + ndcX * tanHalfFov * aspect * ry + ndcY * tanHalfFov * uy;
  let dirZ = fz + ndcX * tanHalfFov * aspect * rz + ndcY * tanHalfFov * uz;

  if (Math.abs(dirY) < 1e-5) return null;

  let t = (planeY - camState.eyeY) / dirY;
  if (t <= 0) return null;

  return {
    x: camState.eyeX + dirX * t,
    z: camState.eyeZ + dirZ * t
  };
}

function setupLighting() {
  ambientLight(182, 202, 220);
  directionalLight(252, 248, 238, -0.55, -0.85, -0.45);
  directionalLight(165, 198, 228, 0.45, 0.45, 0.55);
}

function mousePressed() {
  if (!isGameStarted) return;
  if (mouseButton === LEFT) {
    pressMouseX = mouseX;
    pressMouseY = mouseY;
    prevMouseX = mouseX;
    dragDistance = 0;
  }
}

function mouseDragged() {
  if (!isGameStarted) return;
  if (mouseButton === LEFT) {
    let dx = mouseX - prevMouseX;
    dragDistance += Math.hypot(mouseX - prevMouseX, mouseY - pmouseY);
    camYaw -= dx * 0.008;
  }
  prevMouseX = mouseX;
}

function mouseReleased() {
  if (!isGameStarted || mouseButton !== LEFT) return;
  if (dragDistance < 6) {
    const hit = screenToGroundIntersection(mouseX, mouseY, -36);
    if (hit) {
      sceneManager.commandPlayerMoveTo(hit.x, hit.z);
    }
  }
}

function mouseWheel(event) {
  if (!isGameStarted) return;
  viewSize += event.delta * 0.65;
  viewSize = constrain(viewSize, 360, 1950);
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}