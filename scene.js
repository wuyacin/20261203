class WaterfrontScene {
  constructor() {
    this.platforms = [];
    this.bridges = [];
    this.trees = [];
    this.benches = [];
    this.streetLights = [];
    this.houses = [];
    this.actors = [];
    this.badges = [];
    this.player = null;

    this.targetMarker = {
      active: false,
      x: 0,
      z: 0,
      pulse: 0
    };

    this.elapsedTime = 0;
    this.hazardStripeTex = null;
    this.softShadowTex = null;

    // 考題觸發回呼（由 sketch.js 註冊，用來開啟四選一數學題彈窗）
    this.onTriggerBadge = null;
    this.onProgressChange = null;
    this.lastTriggeredBadgeId = null;
  }

  init() {
    this.hazardStripeTex = this.createHazardStripeTexture();
    this.softShadowTex = this.createSoftShadowTexture();

    this.setupPlatforms();
    this.setupBridges();
    this.setupTrees();
    this.setupBenches();
    this.setupStreetLights();
    this.setupHouses();
    this.setupBadges();
    this.setupActors();
    this.setupPlayer();
  }

  createHazardStripeTexture() {
    let pg = createGraphics(256, 128);
    pg.background(246, 198, 24);
    pg.noStroke();
    pg.fill(32, 35, 40);
    let step = 32;
    for (let x = -pg.height; x < pg.width + pg.height; x += step) {
      pg.quad(x, 0, x + 16, 0, x + 16 - pg.height, pg.height, x - pg.height, pg.height);
    }
    return pg;
  }

  createSoftShadowTexture() {
    let pg = createGraphics(128, 128);
    pg.clear();
    pg.noStroke();
    for (let r = 60; r >= 6; r -= 6) {
      let alphaVal = map(r, 60, 6, 8, 52);
      pg.fill(24, 42, 64, alphaVal);
      pg.ellipse(64, 64, r * 2, r * 2);
    }
    return pg;
  }

  setupPlatforms() {
    this.platforms = [
      { x: -245, z: -120, size: 270, height: 36, phase: 0.0 },
      { x: 155, z: 115, size: 295, height: 36, phase: 1.7 },
      { x: 215, z: -245, size: 235, height: 36, phase: 3.4 }
    ];
  }

  getPlatformTopY(plat) {
    let bob = sin(this.elapsedTime * 1.5 + plat.phase) * 2.0;
    return -18 - plat.height * 0.5 + bob;
  }

  setupBridges() {
    this.bridges = [
      { fromIdx: 0, toIdx: 1, x1: -125, z1: -25, x2: 40, z2: 55, width: 54, railHeight: 24 },
      { fromIdx: 0, toIdx: 2, x1: -110, z1: -155, x2: 105, z2: -215, width: 50, railHeight: 24 },
      { fromIdx: 1, toIdx: 2, x1: 175, z1: -32, x2: 198, z2: -128, width: 50, railHeight: 24 }
    ];
  }

  setupTrees() {
    this.trees = [
      { platIdx: 0, lx: -84, lz: -74, scale: 1.02, hasPurple: false },
      { platIdx: 0, lx: 84, lz: -76, scale: 0.92, hasPurple: true },
      { platIdx: 0, lx: -84, lz: 78, scale: 0.9, hasPurple: true },
      { platIdx: 1, lx: 96, lz: 92, scale: 1.08, hasPurple: false },
      { platIdx: 1, lx: -96, lz: 94, scale: 0.95, hasPurple: true },
      { platIdx: 1, lx: 94, lz: -94, scale: 0.88, hasPurple: false },
      { platIdx: 2, lx: -68, lz: 66, scale: 0.98, hasPurple: true },
      { platIdx: 2, lx: 70, lz: -64, scale: 0.94, hasPurple: false }
    ];
  }

  setupBenches() {
    this.benches = [
      { platIdx: 0, lx: 15, lz: 90, rotY: 0 },
      { platIdx: 1, lx: -24, lz: -98, rotY: Math.PI },
      { platIdx: 2, lx: -72, lz: -48, rotY: Math.PI / 2 }
    ];
  }

  setupStreetLights() {
    this.streetLights = [
      { platIdx: 0, lx: 102, lz: 98 },
      { platIdx: 1, lx: -108, lz: -100 },
      { platIdx: 2, lx: 84, lz: 80 }
    ];
  }

  setupHouses() {
    this.houses = [
      {
        platIdx: 0,
        lx: -15,
        lz: -82,
        w: 56,
        h: 40,
        d: 48,
        rotY: 0,
        wallColor: [250, 242, 224],
        roofColor: [224, 98, 82]
      },
      {
        platIdx: 2,
        lx: 28,
        lz: -62,
        w: 52,
        h: 38,
        d: 44,
        rotY: -0.35,
        wallColor: [244, 247, 252],
        roofColor: [74, 144, 218]
      }
    ];
  }

  // 在平台上配置 5 個徽章考題點（原本為空心橘色圓圈，答對後轉為實心橘色圓圈）
  setupBadges() {
    this.badges = [
      {
        id: 1,
        platIdx: 0,
        lx: -45,
        lz: 28,
        solved: false,
        question: "18 + 27 等於多少？",
        options: ["43", "45", "47", "35"],
        answerIndex: 1
      },
      {
        id: 2,
        platIdx: 0,
        lx: 52,
        lz: -18,
        solved: false,
        question: "9 × 6 等於多少？",
        options: ["54", "48", "56", "63"],
        answerIndex: 0
      },
      {
        id: 3,
        platIdx: 1,
        lx: 15,
        lz: 48,
        solved: false,
        question: "84 − 29 等於多少？",
        options: ["65", "53", "55", "57"],
        answerIndex: 2
      },
      {
        id: 4,
        platIdx: 1,
        lx: 48,
        lz: -42,
        solved: false,
        question: "72 ÷ 8 等於多少？",
        options: ["7", "8", "9", "6"],
        answerIndex: 2
      },
      {
        id: 5,
        platIdx: 2,
        lx: -12,
        lz: 18,
        solved: false,
        question: "15 + 6 × 4 等於多少？",
        options: ["84", "39", "44", "34"],
        answerIndex: 1
      }
    ];
  }

  // 將指定徽章標記為已答對（原本地點變為實心橘色圓圈）
  markBadgeSolved(badgeId) {
    const badge = this.badges.find((b) => b.id === badgeId);
    if (!badge) return;
    badge.solved = true;

    const solvedCount = this.badges.filter((b) => b.solved).length;
    if (this.onProgressChange) {
      this.onProgressChange(solvedCount, this.badges.length);
    }
  }

  setupActors() {
    this.actors = [
      {
        type: "bike",
        x: -290,
        z: -95,
        points: [
          { x: -290, z: -95 },
          { x: -125, z: -25 },
          { x: 40, z: 55 },
          { x: 220, z: 145 }
        ],
        segIdx: 0,
        t: 0.15,
        dir: 1,
        speed: 82,
        phaseOffset: 0.2,
        shirtColor: [238, 96, 78],
        pantsColor: [58, 72, 98],
        hairColor: [62, 42, 30],
        hasHat: true,
        hatColor: [52, 128, 212],
        hasBackpack: true,
        backpackColor: [242, 188, 52],
        hasPet: false,
        petColor: [210, 165, 115],
        bikeColor: [45, 130, 205]
      },
      {
        type: "bike",
        x: 245,
        z: -285,
        points: [
          { x: 245, z: -285 },
          { x: 198, z: -128 },
          { x: 175, z: -32 },
          { x: 145, z: 175 }
        ],
        segIdx: 0,
        t: 0.45,
        dir: 1,
        speed: 78,
        phaseOffset: 1.6,
        shirtColor: [248, 192, 54],
        pantsColor: [64, 76, 88],
        hairColor: [148, 98, 46],
        hasHat: false,
        hatColor: [220, 80, 80],
        hasBackpack: false,
        backpackColor: [90, 150, 120],
        hasPet: false,
        petColor: [240, 235, 225],
        bikeColor: [75, 165, 110]
      },
      {
        type: "walk",
        x: -260,
        z: -175,
        points: [
          { x: -260, z: -175 },
          { x: -110, z: -155 },
          { x: 105, z: -215 },
          { x: 175, z: -220 }
        ],
        segIdx: 0,
        t: 0.25,
        dir: 1,
        speed: 42,
        phaseOffset: 0.0,
        shirtColor: [84, 152, 232],
        pantsColor: [52, 64, 86],
        hairColor: [38, 36, 42],
        hasHat: true,
        hatColor: [226, 76, 82],
        hasBackpack: true,
        backpackColor: [76, 172, 118],
        hasPet: true,
        petColor: [232, 194, 142]
      },
      {
        type: "walk",
        x: 65,
        z: 165,
        points: [
          { x: 65, z: 165 },
          { x: 155, z: 135 },
          { x: 245, z: 105 }
        ],
        segIdx: 1,
        t: 0.6,
        dir: -1,
        speed: 38,
        phaseOffset: 1.1,
        shirtColor: [236, 118, 162],
        pantsColor: [66, 74, 96],
        hairColor: [112, 68, 42],
        hasHat: false,
        hatColor: [245, 210, 90],
        hasBackpack: true,
        backpackColor: [152, 104, 206],
        hasPet: true,
        petColor: [246, 244, 240]
      }
    ];
  }

  setupPlayer() {
    this.player = {
      type: "walk",
      nickname: "小旅人",
      x: 135,
      z: 95,
      heading: -Math.PI * 0.75,
      speed: 115,
      radius: 11,
      isMoving: false,
      waypoints: [],
      phaseOffset: 0.4,
      shirtColor: [255, 112, 67],
      pantsColor: [48, 66, 94],
      hairColor: [62, 39, 35],
      hasHat: true,
      hatColor: [255, 202, 40],
      hasBackpack: true,
      backpackColor: [66, 165, 245],
      hasPet: true,
      petColor: [245, 214, 168]
    };
  }

  configurePlayer(config) {
    if (!this.player) this.setupPlayer();
    this.player.nickname = config.nickname;
    this.player.shirtColor = config.shirtColor;
    this.player.hairColor = config.hairColor;
    this.player.hasHat = config.hasHat;
    this.player.hasBackpack = config.hasBackpack;
    this.player.hasPet = config.hasPet;
  }

  getPlayerTagWorldPos() {
    let groundY = this.getSurfaceYAt(this.player.x, this.player.z);
    return {
      x: this.player.x,
      y: groundY - 38,
      z: this.player.z
    };
  }

  getPlatformIndexAt(x, z, margin = 0) {
    for (let i = 0; i < this.platforms.length; i++) {
      let p = this.platforms[i];
      let half = p.size * 0.5 - margin;
      if (abs(x - p.x) <= half && abs(z - p.z) <= half) {
        return i;
      }
    }
    return -1;
  }

  isPointOnBridge(x, z, edgeMargin = 8) {
    for (let i = 0; i < this.bridges.length; i++) {
      let b = this.bridges[i];
      let vx = b.x2 - b.x1;
      let vz = b.z2 - b.z1;
      let lenSq = vx * vx + vz * vz;
      if (lenSq < 1) continue;

      let t = ((x - b.x1) * vx + (z - b.z1) * vz) / lenSq;
      let len = sqrt(lenSq);
      let ext = 14 / len;
      if (t >= -ext && t <= 1 + ext) {
        let projX = b.x1 + t * vx;
        let projZ = b.z1 + t * vz;
        let perpDist = dist(x, z, projX, projZ);
        if (perpDist <= b.width * 0.5 - edgeMargin) {
          return true;
        }
      }
    }
    return false;
  }

  isWalkableGround(x, z) {
    if (this.getPlatformIndexAt(x, z, 12) !== -1) {
      return true;
    }
    if (this.isPointOnBridge(x, z, 9)) {
      return true;
    }
    return false;
  }

  getAllObstacles() {
    let list = [];

    for (let t of this.trees) {
      let p = this.platforms[t.platIdx];
      list.push({ x: p.x + t.lx, z: p.z + t.lz, r: 13 * t.scale });
    }

    for (let b of this.benches) {
      let p = this.platforms[b.platIdx];
      list.push({ x: p.x + b.lx, z: p.z + b.lz, r: 22 });
    }

    for (let l of this.streetLights) {
      let p = this.platforms[l.platIdx];
      list.push({ x: p.x + l.lx, z: p.z + l.lz, r: 10 });
    }

    for (let h of this.houses) {
      let p = this.platforms[h.platIdx];
      list.push({ x: p.x + h.lx, z: p.z + h.lz, r: max(h.w, h.d) * 0.56 });
    }

    for (let a of this.actors) {
      list.push({ x: a.x, z: a.z, r: a.type === "bike" ? 15 : 12 });
    }

    return list;
  }

  sanitizeTargetPoint(tx, tz) {
    let x = tx;
    let z = tz;

    if (!this.isWalkableGround(x, z)) {
      let bestDist = Infinity;
      let bestPt = null;

      for (let p of this.platforms) {
        let half = p.size * 0.5 - 14;
        let cx = constrain(x, p.x - half, p.x + half);
        let cz = constrain(z, p.z - half, p.z + half);
        let d = dist(x, z, cx, cz);
        if (d < bestDist) {
          bestDist = d;
          bestPt = { x: cx, z: cz };
        }
      }

      if (bestDist > 45 || !bestPt) return null;
      x = bestPt.x;
      z = bestPt.z;
    }

    let obstacles = this.getAllObstacles();
    for (let obs of obstacles) {
      let d = dist(x, z, obs.x, obs.z);
      let minDist = obs.r + this.player.radius + 4;
      if (d < minDist) {
        let ang = d > 0.01 ? atan2(z - obs.z, x - obs.x) : 0;
        x = obs.x + cos(ang) * minDist;
        z = obs.z + sin(ang) * minDist;
      }
    }

    if (!this.isWalkableGround(x, z)) return null;
    return { x, z };
  }

  commandPlayerMoveTo(rawX, rawZ) {
    let target = this.sanitizeTargetPoint(rawX, rawZ);
    if (!target) return;

    let startPlat = this.getPlatformIndexAt(this.player.x, this.player.z, 0);
    let endPlat = this.getPlatformIndexAt(target.x, target.z, 0);
    let route = [];

    if (startPlat !== -1 && endPlat !== -1 && startPlat !== endPlat) {
      let bridge = this.bridges.find(
        (b) =>
          (b.fromIdx === startPlat && b.toIdx === endPlat) ||
          (b.fromIdx === endPlat && b.toIdx === startPlat)
      );
      if (bridge) {
        if (bridge.fromIdx === startPlat) {
          route.push({ x: bridge.x1, z: bridge.z1 });
          route.push({ x: bridge.x2, z: bridge.z2 });
        } else {
          route.push({ x: bridge.x2, z: bridge.z2 });
          route.push({ x: bridge.x1, z: bridge.z1 });
        }
      }
    }

    route.push({ x: target.x, z: target.z });
    this.player.waypoints = route;
    this.player.isMoving = true;
    this.targetMarker.active = true;
    this.targetMarker.x = target.x;
    this.targetMarker.z = target.z;
    this.targetMarker.pulse = 0;
  }

  update(dt) {
    let safeDt = min(dt, 0.05);
    this.elapsedTime += safeDt;

    for (let i = 0; i < this.actors.length; i++) {
      let actor = this.actors[i];
      let pA = actor.points[actor.segIdx];
      let pB = actor.points[actor.segIdx + actor.dir];

      if (!pB) {
        actor.dir *= -1;
        pB = actor.points[actor.segIdx + actor.dir];
      }

      let segDist = max(1, dist(pA.x, pA.z, pB.x, pB.z));
      actor.t += (actor.speed * safeDt) / segDist;

      if (actor.t >= 1) {
        actor.segIdx += actor.dir;
        actor.t = 0;

        if (actor.segIdx >= actor.points.length - 1) {
          actor.segIdx = actor.points.length - 1;
          actor.dir = -1;
        } else if (actor.segIdx <= 0) {
          actor.segIdx = 0;
          actor.dir = 1;
        }
      }

      let curA = actor.points[actor.segIdx];
      let curB = actor.points[actor.segIdx + actor.dir] || curA;
      actor.x = lerp(curA.x, curB.x, actor.t);
      actor.z = lerp(curA.z, curB.z, actor.t);
    }

    this.updatePlayerMovement(safeDt);
    this.checkBadgeProximity();

    if (this.targetMarker.active) {
      this.targetMarker.pulse += safeDt * 4;
    }
  }

  // 檢查玩家是否走到尚未答對的徽章點附近，觸發數學選擇題
  checkBadgeProximity() {
    if (!this.player || !this.onTriggerBadge) return;

    for (let badge of this.badges) {
      if (badge.solved) continue;
      let plat = this.platforms[badge.platIdx];
      let bx = plat.x + badge.lx;
      let bz = plat.z + badge.lz;
      let d = dist(this.player.x, this.player.z, bx, bz);

      if (d <= 22 && this.lastTriggeredBadgeId !== badge.id) {
        this.lastTriggeredBadgeId = badge.id;
        this.player.waypoints = [];
        this.player.isMoving = false;
        this.onTriggerBadge(badge);
        break;
      } else if (d > 34 && this.lastTriggeredBadgeId === badge.id) {
        this.lastTriggeredBadgeId = null;
      }
    }
  }

  updatePlayerMovement(dt) {
    if (!this.player) return;

    if (this.player.waypoints.length === 0) {
      this.player.isMoving = false;
      this.targetMarker.active = false;
      return;
    }

    let wp = this.player.waypoints[0];
    let dx = wp.x - this.player.x;
    let dz = wp.z - this.player.z;
    let distToWp = Math.hypot(dx, dz);

    if (distToWp < 4) {
      this.player.waypoints.shift();
      if (this.player.waypoints.length === 0) {
        this.player.isMoving = false;
        this.targetMarker.active = false;
      }
      return;
    }

    this.player.heading = atan2(dx, dz);
    let step = min(this.player.speed * dt, distToWp);
    let candX = this.player.x + (dx / distToWp) * step;
    let candZ = this.player.z + (dz / distToWp) * step;

    let obstacles = this.getAllObstacles();
    for (let obs of obstacles) {
      let odx = candX - obs.x;
      let odz = candZ - obs.z;
      let oDist = Math.hypot(odx, odz);
      let minSep = obs.r + this.player.radius;

      if (oDist < minSep) {
        let nx = oDist > 0.001 ? odx / oDist : 1;
        let nz = oDist > 0.001 ? odz / oDist : 0;
        candX = obs.x + nx * minSep;
        candZ = obs.z + nz * minSep;
      }
    }

    if (this.isWalkableGround(candX, candZ)) {
      let actualMoved = dist(this.player.x, this.player.z, candX, candZ);
      this.player.x = candX;
      this.player.z = candZ;
      this.player.isMoving = actualMoved > 0.15;

      if (this.player.waypoints.length === 1 && distToWp < 28 && actualMoved <= 0.15) {
        this.player.waypoints = [];
        this.player.isMoving = false;
        this.targetMarker.active = false;
      }
    } else {
      this.player.waypoints = [];
      this.player.isMoving = false;
      this.targetMarker.active = false;
    }
  }

  display() {
    this.drawWater();

    for (let i = 0; i < this.platforms.length; i++) {
      this.drawPlatform(this.platforms[i]);
    }

    for (let i = 0; i < this.bridges.length; i++) {
      this.drawBridge(this.bridges[i]);
    }

    for (let i = 0; i < this.trees.length; i++) {
      this.drawTree(this.trees[i]);
    }

    for (let i = 0; i < this.benches.length; i++) {
      this.drawBench(this.benches[i]);
    }

    for (let i = 0; i < this.streetLights.length; i++) {
      this.drawStreetLight(this.streetLights[i]);
    }

    for (let i = 0; i < this.houses.length; i++) {
      this.drawHouse(this.houses[i]);
    }

    // 繪製 5 個徽章點（未答對：空心橘色圓圈；答對：實心橘色圓圈）
    for (let i = 0; i < this.badges.length; i++) {
      this.drawBadge(this.badges[i]);
    }

    this.drawTargetMarker();

    for (let i = 0; i < this.actors.length; i++) {
      this.drawActor(this.actors[i]);
    }

    if (this.player) {
      this.drawPlayer();
    }
  }

  // 繪製單一徽章點：原本為空心橘色圓圈，答對後在原本地點畫上實心橘色圓圈
  drawBadge(badge) {
    let plat = this.platforms[badge.platIdx];
    let topY = this.getPlatformTopY(plat);
    let x = plat.x + badge.lx;
    let z = plat.z + badge.lz;
    let pulse = 1 + sin(this.elapsedTime * 4 + badge.id) * 0.08;

    push();
    translate(x, topY - 0.7, z);
    rotateX(HALF_PI);

    emissiveMaterial(255, 132, 20);
    ambientMaterial(255, 140, 26);

    if (badge.solved) {
      // 已答對：在原本地點畫上實心橘色圓圈
      cylinder(12.5 * pulse, 2.2, 24, 1);
    } else {
      // 尚未答對：空心橘色圓圈（圓環 torus）
      torus(12 * pulse, 2.2, 18, 28);
    }

    pop();
  }

  drawWater() {
    push();
    translate(0, 0, 0);
    rotateX(HALF_PI);
    ambientMaterial(138, 198, 242);
    specularMaterial(195, 234, 255);
    shininess(35);
    plane(3000, 3000);
    pop();
  }

  drawPlatform(plat) {
    let topY = this.getPlatformTopY(plat);
    let centerY = topY + plat.height * 0.5;

    push();
    translate(plat.x, 0.6, plat.z);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(plat.size * 1.28, plat.size * 1.28);
    pop();

    push();
    translate(plat.x, centerY, plat.z);
    ambientMaterial(214, 228, 244);
    box(plat.size, plat.height, plat.size);
    pop();

    let bandH = plat.height * 0.52;
    let bandY = topY + plat.height * 0.58;
    let halfS = plat.size * 0.5;

    push();
    translate(plat.x, bandY, plat.z + halfS + 0.6);
    texture(this.hazardStripeTex);
    plane(plat.size, bandH);
    pop();

    push();
    translate(plat.x, bandY, plat.z - halfS - 0.6);
    rotateY(PI);
    texture(this.hazardStripeTex);
    plane(plat.size, bandH);
    pop();

    push();
    translate(plat.x + halfS + 0.6, bandY, plat.z);
    rotateY(HALF_PI);
    texture(this.hazardStripeTex);
    plane(plat.size, bandH);
    pop();

    push();
    translate(plat.x - halfS - 0.6, bandY, plat.z);
    rotateY(-HALF_PI);
    texture(this.hazardStripeTex);
    plane(plat.size, bandH);
    pop();
  }

  getSurfaceYAt(x, z) {
    for (let i = 0; i < this.platforms.length; i++) {
      let p = this.platforms[i];
      let half = p.size * 0.5 + 8;
      if (abs(x - p.x) <= half && abs(z - p.z) <= half) {
        return this.getPlatformTopY(p);
      }
    }

    for (let i = 0; i < this.bridges.length; i++) {
      let b = this.bridges[i];
      let dTotal = dist(b.x1, b.z1, b.x2, b.z2);
      let d1 = dist(x, z, b.x1, b.z1);
      let d2 = dist(x, z, b.x2, b.z2);
      if (d1 + d2 <= dTotal + 22) {
        let ratio = constrain(d1 / max(dTotal, 1), 0, 1);
        let y1 = this.getPlatformTopY(this.platforms[b.fromIdx]);
        let y2 = this.getPlatformTopY(this.platforms[b.toIdx]);
        return lerp(y1, y2, ratio);
      }
    }

    return this.getPlatformTopY(this.platforms[0]);
  }

  drawBridge(bridge) {
    let y1 = this.getPlatformTopY(this.platforms[bridge.fromIdx]);
    let y2 = this.getPlatformTopY(this.platforms[bridge.toIdx]);

    let mx = (bridge.x1 + bridge.x2) * 0.5;
    let my = (y1 + y2) * 0.5;
    let mz = (bridge.z1 + bridge.z2) * 0.5;

    let dx = bridge.x2 - bridge.x1;
    let dz = bridge.z2 - bridge.z1;
    let length = sqrt(dx * dx + dz * dz);
    let yaw = atan2(dx, dz);

    push();
    translate(mx, 0.5, mz);
    rotateY(yaw);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(bridge.width * 1.35, length * 1.15);
    pop();

    push();
    translate(mx, my, mz);
    rotateY(yaw);

    push();
    translate(0, -3, 0);
    ambientMaterial(166, 158, 144);
    box(bridge.width, 6, length);
    pop();

    ambientMaterial(248, 206, 32);
    let sideOffset = bridge.width * 0.44;
    let postCount = max(2, floor(length / 36) + 1);

    for (let s of [-1, 1]) {
      push();
      translate(s * sideOffset, -3 - bridge.railHeight, 0);
      box(4, 4, length);
      pop();

      push();
      translate(s * sideOffset, -3 - bridge.railHeight * 0.52, 0);
      box(3, 3, length);
      pop();

      for (let i = 0; i < postCount; i++) {
        let ratio = postCount === 1 ? 0.5 : i / (postCount - 1);
        let zPos = lerp(-length * 0.46, length * 0.46, ratio);
        push();
        translate(s * sideOffset, -3 - bridge.railHeight * 0.5, zPos);
        box(4, bridge.railHeight, 4);
        pop();
      }
    }

    pop();
  }

  drawTree(treeInfo) {
    let plat = this.platforms[treeInfo.platIdx];
    let topY = this.getPlatformTopY(plat);
    let x = plat.x + treeInfo.lx;
    let z = plat.z + treeInfo.lz;
    let s = treeInfo.scale;

    push();
    translate(x, topY + 0.4, z);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(78 * s, 78 * s);
    pop();

    push();
    translate(x, topY, z);

    let trunkH = 44 * s;
    push();
    translate(0, -trunkH * 0.5, 0);
    ambientMaterial(146, 122, 96);
    cylinder(7.5 * s, trunkH, 12, 1);
    pop();

    let detail = 6;

    push();
    translate(0, -trunkH - 14 * s, 0);
    ambientMaterial(88, 188, 108);
    sphere(23 * s, detail, detail);
    pop();

    push();
    translate(13 * s, -trunkH - 23 * s, 7 * s);
    ambientMaterial(104, 200, 120);
    sphere(16.5 * s, detail, detail);
    pop();

    if (treeInfo.hasPurple) {
      push();
      translate(-14 * s, -trunkH - 19 * s, 8 * s);
      ambientMaterial(162, 114, 218);
      sphere(15 * s, detail, detail);
      pop();
    } else {
      push();
      translate(-13 * s, -trunkH - 18 * s, -7 * s);
      ambientMaterial(74, 170, 94);
      sphere(13.5 * s, detail, detail);
      pop();
    }

    pop();
  }

  drawBench(bench) {
    let plat = this.platforms[bench.platIdx];
    let topY = this.getPlatformTopY(plat);
    let x = plat.x + bench.lx;
    let z = plat.z + bench.lz;

    push();
    translate(x, topY + 0.4, z);
    rotateY(bench.rotY);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(56, 34);
    pop();

    push();
    translate(x, topY, z);
    rotateY(bench.rotY);

    ambientMaterial(188, 146, 102);

    push();
    translate(0, -11, 0);
    box(44, 4, 16);
    pop();

    push();
    translate(0, -21, -6.5);
    rotateX(-0.14);
    box(44, 14, 3.5);
    pop();

    ambientMaterial(88, 98, 112);
    for (let sx of [-17, 17]) {
      push();
      translate(sx, -5, 0);
      box(4, 10, 14);
      pop();
    }

    pop();
  }

  drawStreetLight(light) {
    let plat = this.platforms[light.platIdx];
    let topY = this.getPlatformTopY(plat);
    let x = plat.x + light.lx;
    let z = plat.z + light.lz;

    push();
    translate(x, topY + 0.4, z);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(28, 28);
    pop();

    push();
    translate(x, topY, z);

    ambientMaterial(92, 104, 118);
    push();
    translate(0, -3, 0);
    box(10, 6, 10);
    pop();

    let poleH = 68;
    push();
    translate(0, -poleH * 0.5, 0);
    cylinder(2.8, poleH, 10, 1);
    pop();

    push();
    translate(-6, -poleH, 0);
    box(14, 3.2, 3.2);
    pop();

    push();
    translate(-12, -poleH + 3.5, 0);
    emissiveMaterial(255, 250, 232);
    ambientMaterial(255, 252, 240);
    sphere(5.5, 12, 10);
    pop();

    pop();
  }

  drawHouse(house) {
    let plat = this.platforms[house.platIdx];
    let topY = this.getPlatformTopY(plat);
    let x = plat.x + house.lx;
    let z = plat.z + house.lz;

    push();
    translate(x, topY + 0.4, z);
    rotateY(house.rotY);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(house.w * 1.45, house.d * 1.45);
    pop();

    push();
    translate(x, topY, z);
    rotateY(house.rotY);

    ambientMaterial(house.wallColor[0], house.wallColor[1], house.wallColor[2]);
    push();
    translate(0, -house.h * 0.5, 0);
    box(house.w, house.h, house.d);
    pop();

    ambientMaterial(house.roofColor[0], house.roofColor[1], house.roofColor[2]);
    push();
    translate(0, -house.h - 11, 0);
    rotateZ(HALF_PI);
    cylinder(22, house.w + 8, 3, 1);
    pop();

    ambientMaterial(130, 118, 112);
    push();
    translate(house.w * 0.24, -house.h - 18, -house.d * 0.18);
    box(8, 16, 8);
    pop();

    ambientMaterial(152, 98, 58);
    push();
    translate(0, -11, house.d * 0.5 + 0.6);
    box(13, 22, 1.5);
    pop();

    emissiveMaterial(255, 236, 168);
    ambientMaterial(255, 240, 180);
    for (let wx of [-house.w * 0.28, house.w * 0.28]) {
      push();
      translate(wx, -house.h * 0.58, house.d * 0.5 + 0.6);
      box(10, 10, 1.5);
      pop();
    }

    pop();
  }

  drawTargetMarker() {
    if (!this.targetMarker.active) return;

    let groundY = this.getSurfaceYAt(this.targetMarker.x, this.targetMarker.z);
    let ringScale = 1 + sin(this.targetMarker.pulse) * 0.16;

    push();
    translate(this.targetMarker.x, groundY - 0.6, this.targetMarker.z);
    rotateX(HALF_PI);
    emissiveMaterial(66, 175, 255);
    ambientMaterial(80, 190, 255);
    torus(11 * ringScale, 1.5, 16, 20);
    pop();
  }

  drawCapsule(radius, totalLength) {
    let cylHeight = max(0.1, totalLength - radius * 2);

    cylinder(radius, cylHeight, 14, 1);

    push();
    translate(0, -cylHeight * 0.5, 0);
    sphere(radius, 14, 10);
    pop();

    push();
    translate(0, cylHeight * 0.5, 0);
    sphere(radius, 14, 10);
    pop();
  }

  drawActor(actor) {
    let pA = actor.points[actor.segIdx];
    let pB = actor.points[actor.segIdx + actor.dir] || pA;

    let groundY = this.getSurfaceYAt(actor.x, actor.z);
    let heading = atan2(pB.x - pA.x, pB.z - pA.z);

    push();
    translate(actor.x, groundY + 0.4, actor.z);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(32, 32);
    pop();

    push();
    translate(actor.x, groundY, actor.z);
    rotateY(heading);

    if (actor.type === "bike") {
      this.drawCyclist(actor);
    } else {
      this.drawWalker(actor, true);
    }

    if (actor.hasPet) {
      this.drawPet(actor, true);
    }

    pop();
  }

  drawPlayer() {
    let groundY = this.getSurfaceYAt(this.player.x, this.player.z);

    push();
    translate(this.player.x, groundY + 0.4, this.player.z);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(34, 34);
    pop();

    push();
    translate(this.player.x, groundY, this.player.z);
    rotateY(this.player.heading);

    this.drawWalker(this.player, this.player.isMoving);

    if (this.player.hasPet) {
      this.drawPet(this.player, this.player.isMoving);
    }

    pop();
  }

  drawPet(actor, isMoving) {
    let hop = isMoving ? abs(sin(this.elapsedTime * 9 + actor.phaseOffset)) * 2.0 : 0;
    let tailWag = sin(this.elapsedTime * 14) * 0.45;

    push();
    translate(10, -hop, -4);

    push();
    translate(0, hop + 0.3, 0);
    rotateX(HALF_PI);
    texture(this.softShadowTex);
    plane(14, 14);
    pop();

    ambientMaterial(actor.petColor[0], actor.petColor[1], actor.petColor[2]);

    push();
    translate(0, -4.5, 0);
    rotateX(HALF_PI);
    this.drawCapsule(2.6, 8.5);
    pop();

    push();
    translate(0, -7.8, 3.8);
    sphere(3.4, 12, 10);
    pop();

    for (let sx of [-1.8, 1.8]) {
      push();
      translate(sx, -10.8, 3.5);
      this.drawCapsule(0.85, 2.8);
      pop();
    }

    for (let sx of [-1.5, 1.5]) {
      for (let sz of [-2.2, 2.2]) {
        push();
        translate(sx, -1.8, sz);
        this.drawCapsule(0.85, 3.4);
        pop();
      }
    }

    push();
    translate(0, -5.8, -4.2);
    rotateX(-0.6);
    rotateZ(tailWag);
    this.drawCapsule(0.75, 3.4);
    pop();

    ambientMaterial(30, 32, 38);
    for (let ex of [-1.2, 1.2]) {
      push();
      translate(ex, -8.0, 6.9);
      sphere(0.55, 8, 8);
      pop();
    }
    push();
    translate(0, -7.0, 7.2);
    sphere(0.65, 8, 8);
    pop();

    pop();
  }

  drawChibiHeadAndAccessories(actor, headRadius) {
    ambientMaterial(248, 212, 182);
    sphere(headRadius, 18, 14);

    ambientMaterial(32, 34, 40);
    for (let ex of [-headRadius * 0.34, headRadius * 0.34]) {
      push();
      translate(ex, -headRadius * 0.05, headRadius * 0.92);
      sphere(headRadius * 0.11, 10, 8);
      pop();
    }

    ambientMaterial(245, 152, 158);
    for (let cx of [-headRadius * 0.54, headRadius * 0.54]) {
      push();
      translate(cx, headRadius * 0.14, headRadius * 0.8);
      sphere(headRadius * 0.12, 8, 8);
      pop();
    }

    ambientMaterial(actor.hairColor[0], actor.hairColor[1], actor.hairColor[2]);
    push();
    translate(0, -headRadius * 0.14, -headRadius * 0.16);
    sphere(headRadius * 1.03, 18, 14);
    pop();

    push();
    translate(0, -headRadius * 0.68, headRadius * 0.65);
    rotateZ(HALF_PI);
    this.drawCapsule(headRadius * 0.24, headRadius * 1.15);
    pop();

    if (actor.hasHat) {
      ambientMaterial(actor.hatColor[0], actor.hatColor[1], actor.hatColor[2]);

      push();
      translate(0, -headRadius * 0.78, -headRadius * 0.05);
      scale(1.05, 0.65, 1.05);
      sphere(headRadius * 0.92, 16, 12);
      pop();

      push();
      translate(0, -headRadius * 0.66, headRadius * 0.62);
      rotateX(0.18);
      cylinder(headRadius * 0.72, 1.4, 14, 1);
      pop();
    }
  }

  drawWalker(actor, isMoving = true) {
    let headRadius = 9.0;
    let bodyRadius = 5.2;
    let bodyLen = 10.5;
    let limbRadius = 2.0;
    let legLen = 7.2;
    let armLen = 6.8;

    let swing = isMoving ? sin(this.elapsedTime * 7.5 + actor.phaseOffset) * 0.58 : 0;
    let bounceY = isMoving ? abs(cos(this.elapsedTime * 7.5 + actor.phaseOffset)) * 1.0 : 0;

    let hipY = -legLen + 0.6;
    let torsoCenterY = hipY - bodyLen * 0.42;
    let shoulderY = torsoCenterY - bodyLen * 0.28;
    let headCenterY = torsoCenterY - bodyLen * 0.5 - headRadius * 0.78;

    push();
    translate(0, -bounceY, 0);

    ambientMaterial(actor.pantsColor[0], actor.pantsColor[1], actor.pantsColor[2]);

    push();
    translate(-2.4, hipY, 0);
    rotateX(swing);
    translate(0, legLen * 0.5, 0);
    this.drawCapsule(limbRadius, legLen);
    pop();

    push();
    translate(2.4, hipY, 0);
    rotateX(-swing);
    translate(0, legLen * 0.5, 0);
    this.drawCapsule(limbRadius, legLen);
    pop();

    ambientMaterial(actor.shirtColor[0], actor.shirtColor[1], actor.shirtColor[2]);
    push();
    translate(0, torsoCenterY, 0);
    this.drawCapsule(bodyRadius, bodyLen);
    pop();

    if (actor.hasBackpack) {
      ambientMaterial(actor.backpackColor[0], actor.backpackColor[1], actor.backpackColor[2]);
      push();
      translate(0, torsoCenterY + 0.3, -bodyRadius - 1.8);
      this.drawCapsule(3.4, 8.2);
      pop();
    }

    ambientMaterial(actor.shirtColor[0], actor.shirtColor[1], actor.shirtColor[2]);

    push();
    translate(-bodyRadius - limbRadius * 0.55, shoulderY, 0);
    rotateX(-swing);
    translate(0, armLen * 0.48, 0);
    this.drawCapsule(limbRadius * 0.88, armLen);
    pop();

    push();
    translate(bodyRadius + limbRadius * 0.55, shoulderY, 0);
    rotateX(swing);
    translate(0, armLen * 0.48, 0);
    this.drawCapsule(limbRadius * 0.88, armLen);
    pop();

    push();
    translate(0, headCenterY, 0);
    this.drawChibiHeadAndAccessories(actor, headRadius);
    pop();

    pop();
  }

  drawCyclist(actor) {
    let wheelR = 6.2;
    let crankY = -7.2;
    let crankZ = -1.5;
    let crankR = 2.6;
    let seatY = -14.2;
    let seatZ = -3.8;
    let barY = -19.2;
    let barZ = 7.2;

    let pedalPhase = this.elapsedTime * 8.5 + actor.phaseOffset;

    ambientMaterial(actor.bikeColor[0], actor.bikeColor[1], actor.bikeColor[2]);

    push();
    translate(0, -wheelR, -10.5);
    rotateZ(HALF_PI);
    cylinder(wheelR, 2.2, 16, 1);
    pop();

    push();
    translate(0, -wheelR, 10.5);
    rotateZ(HALF_PI);
    cylinder(wheelR, 2.2, 16, 1);
    pop();

    push();
    translate(0, -11.8, -0.5);
    box(2.0, 2.0, 18.5);
    pop();

    push();
    translate(0, -14.2, 7.2);
    rotateX(-0.2);
    box(2.0, 10.5, 2.0);
    pop();

    push();
    translate(0, barY, barZ);
    box(13.5, 1.8, 1.8);
    pop();

    ambientMaterial(45, 48, 55);
    push();
    translate(0, seatY, seatZ);
    box(5.4, 2.0, 6.2);
    pop();

    let headRadius = 8.8;
    let bodyRadius = 5.0;
    let bodyLen = 10.0;
    let limbRadius = 1.9;
    let armLen = 8.8;
    let legLen = 7.4;

    let torsoCenterY = seatY - bodyLen * 0.48;
    let shoulderY = torsoCenterY - bodyLen * 0.25;
    let headCenterY = torsoCenterY - bodyLen * 0.5 - headRadius * 0.76;

    ambientMaterial(actor.shirtColor[0], actor.shirtColor[1], actor.shirtColor[2]);
    push();
    translate(0, torsoCenterY, seatZ + 0.5);
    rotateX(0.16);
    this.drawCapsule(bodyRadius, bodyLen);
    pop();

    if (actor.hasBackpack) {
      ambientMaterial(actor.backpackColor[0], actor.backpackColor[1], actor.backpackColor[2]);
      push();
      translate(0, torsoCenterY, seatZ - bodyRadius - 1.5);
      rotateX(0.16);
      this.drawCapsule(3.3, 8.0);
      pop();
    }

    ambientMaterial(actor.shirtColor[0], actor.shirtColor[1], actor.shirtColor[2]);
    for (let side of [-1, 1]) {
      let sx = side * (bodyRadius + 0.6);
      let sz = seatZ + 1.4;
      let dy = barY - shoulderY;
      let dz = barZ - sz;
      let reachAngle = atan2(dz, dy);

      push();
      translate(sx, shoulderY, sz);
      rotateX(reachAngle);
      translate(0, armLen * 0.5, 0);
      this.drawCapsule(limbRadius * 0.86, armLen);
      pop();
    }

    ambientMaterial(actor.pantsColor[0], actor.pantsColor[1], actor.pantsColor[2]);
    for (let side of [-1, 1]) {
      let angle = side === -1 ? pedalPhase : pedalPhase + PI;
      let pedalOffsetY = sin(angle) * crankR;
      let pedalOffsetZ = sin(angle + HALF_PI) * crankR;

      let footY = crankY + pedalOffsetY;
      let footZ = crankZ + pedalOffsetZ;

      let hipX = side * 2.5;
      let hipY = seatY - 0.5;
      let hipZ = seatZ + 0.6;

      let dy = footY - hipY;
      let dz = footZ - hipZ;
      let legPitch = atan2(dz, dy);

      push();
      translate(hipX, hipY, hipZ);
      rotateX(legPitch);
      translate(0, legLen * 0.5, 0);
      this.drawCapsule(limbRadius * 0.92, legLen);
      pop();

      ambientMaterial(42, 46, 54);
      push();
      translate(side * 3.1, footY, footZ);
      box(2.4, 1.4, 3.2);
      pop();

      ambientMaterial(actor.pantsColor[0], actor.pantsColor[1], actor.pantsColor[2]);
    }

    push();
    translate(0, headCenterY, seatZ + 1.2);
    this.drawChibiHeadAndAccessories(actor, headRadius);
    pop();
  }
}