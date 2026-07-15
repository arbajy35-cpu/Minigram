(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const GROUND_Y_RATIO = 0.72;
  const GRAVITY = 1800;
  const ENGINE_FORCE = 950;
  const BRAKE_FORCE = 1300;
  const AIR_RESISTANCE = 0.98;
  const GROUND_FRICTION = 0.90;
  const MAX_SPEED = 750;
  const WHEEL_RADIUS = 22;
  const CAR_BODY_W = 70;
  const CAR_BODY_H = 26;
  const WHEEL_BASE = 50;
  const FUEL_MAX = 100;
  const FUEL_DRAIN = 2.2;
  const COIN_VALUE = 1;
  const TERRAIN_STEP = 6;
  const SUSPENSION_STIFFNESS = 0.4;
  const SUSPENSION_DAMPING = 0.6;
  const SUSPENSION_REST = 4; // Rest position

  function terrainHeightAt(x) {
    const base = H * GROUND_Y_RATIO;
    const ease = Math.min(1, Math.max(0, (x - 200) / 1500));
    const amp1 = 40 + 80 * ease;
    const amp2 = 25 + 50 * ease;
    const amp3 = 15 + 35 * ease;
    const amp4 = 8 + 20 * ease;
    return base
      - Math.sin(x * 0.004) * amp1
      - Math.sin(x * 0.009 + 1.3) * amp2
      - Math.sin(x * 0.018 + 0.5) * amp3
      - Math.sin(x * 0.035) * amp4;
  }

  function terrainSlopeAt(x) {
    const dx = 3;
    return (terrainHeightAt(x + dx) - terrainHeightAt(x - dx)) / (2 * dx);
  }

  let state = 'start';
  let last = 0;
  let camX = 0;

  const car = {
    x: 200,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    angVel: 0,
    onGround: false,
    flipped: false,
    wheelSpin: 0,
    rearWheel: { offsetY: SUSPENSION_REST, velY: 0, onGround: false },
    frontWheel: { offsetY: SUSPENSION_REST, velY: 0, onGround: false },
  };

  let coins = [];
  let fuels = [];
  let particles = [];
  let clouds = [];

  let score = {
    distance: 0,
    coins: 0,
    fuel: FUEL_MAX,
    best: parseInt(localStorage.getItem('hcr_best') || '0', 10),
  };

  let input = { gas: false, brake: false };

  function initClouds() {
    clouds = [];
    for (let i = 0; i < 7; i++) {
      clouds.push({
        x: Math.random() * 2500,
        y: 30 + Math.random() * 160,
        s: 0.5 + Math.random() * 0.9,
        speed: 5 + Math.random() * 12,
      });
    }
  }

  function spawnPickupsAhead(fromX, toX) {
    for (let x = fromX; x < toX; x += 85 + Math.random() * 90) {
      if (Math.random() < 0.8) {
        const count = 3 + Math.floor(Math.random() * 4);
        const baseY = terrainHeightAt(x) - 80 - Math.random() * 40;
        for (let i = 0; i < count; i++) {
          coins.push({
            x: x + i * 30,
            y: baseY - Math.sin((i / (count - 1)) * Math.PI) * 35,
            taken: false,
          });
        }
      }
      if (Math.random() < 0.15) {
        fuels.push({
          x: x + 50,
          y: terrainHeightAt(x + 50) - 50,
          taken: false,
        });
      }
    }
  }

  function resetGame() {
    camX = 0;
    car.x = 200;
    car.y = terrainHeightAt(car.x) - WHEEL_RADIUS - CAR_BODY_H / 2 - SUSPENSION_REST;
    car.vx = 0;
    car.vy = 0;
    car.angle = 0;
    car.angVel = 0;
    car.onGround = false;
    car.flipped = false;
    car.wheelSpin = 0;
    car.rearWheel = { offsetY: SUSPENSION_REST, velY: 0, onGround: false };
    car.frontWheel = { offsetY: SUSPENSION_REST, velY: 0, onGround: false };
    coins = [];
    fuels = [];
    particles = [];
    score.distance = 0;
    score.coins = 0;
    score.fuel = FUEL_MAX;
    spawnPickupsAhead(500, 5000);
    initClouds();
  }

  function bindInput() {
    const gasBtn = document.getElementById('btn-gas');
    const brakeBtn = document.getElementById('btn-brake');

    const press = (which, on) => {
      input[which] = on;
      const el = which === 'gas'? gasBtn : brakeBtn;
      if (el) el.classList.toggle('pressed', on);
    };

    const bindBtn = (el, which) => {
      if (!el) return;
      el.addEventListener('touchstart', (e) => { e.preventDefault(); press(which, true); }, { passive: false });
      el.addEventListener('touchend', (e) => { e.preventDefault(); press(which, false); }, { passive: false });
      el.addEventListener('touchcancel', (e) => { e.preventDefault(); press(which, false); }, { passive: false });
      el.addEventListener('mousedown', () => press(which, true));
      el.addEventListener('mouseup', () => press(which, false));
      el.addEventListener('mouseleave', () => press(which, false));
    };
    bindBtn(gasBtn, 'gas');
    bindBtn(brakeBtn, 'brake');

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') press('gas', true);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') press('brake', true);
      if (e.key === ' ' && state === 'over') restart();
      if (e.key === 'Enter' && state === 'start') startGame();
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') press('gas', false);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') press('brake', false);
    });

    const startBtn = document.getElementById('btn-start');
    const restartBtn = document.getElementById('btn-restart');
    if (startBtn) startBtn.addEventListener('click', startGame);
    if (restartBtn) restartBtn.addEventListener('click', restart);
  }

  function startGame() {
    const startScreen = document.getElementById('start-screen');
    const gameoverScreen = document.getElementById('gameover-screen');
    if (startScreen) startScreen.classList.add('hidden');
    if (gameoverScreen) gameoverScreen.classList.add('hidden');
    resetGame();
    state = 'playing';
    last = performance.now();
  }

  function restart() { startGame(); }

  function gameOver(reason) {
    state = 'over';
    if (score.distance > score.best) {
      score.best = Math.floor(score.distance);
      localStorage.setItem('hcr_best', String(score.best));
    }
    const reasonEl = document.getElementById('go-reason');
    const distEl = document.getElementById('go-distance');
    const coinsEl = document.getElementById('go-coins');
    const bestEl = document.getElementById('go-best');
    const goScreen = document.getElementById('gameover-screen');
    if (reasonEl) reasonEl.textContent = reason;
    if (distEl) distEl.textContent = Math.floor(score.distance) + ' m';
    if (coinsEl) coinsEl.textContent = score.coins;
    if (bestEl) bestEl.textContent = score.best + ' m';
    if (goScreen) goScreen.classList.remove('hidden');
  }

  function update(dt) {
    if (state!== 'playing') return;

    const drive = (input.gas? 1 : 0) - (input.brake? 1 : 0);
    const onGround = car.rearWheel.onGround || car.frontWheel.onGround;
    
    if (drive!== 0 && score.fuel > 0) {
      const slope = terrainSlopeAt(car.x);
      const force = drive > 0? ENGINE_FORCE : -BRAKE_FORCE;
      
      if (onGround) {
        car.vx += force * dt * Math.cos(slope);
        car.vy += force * dt * Math.sin(slope) * 0.3;
      }
      
      car.angVel += drive * 3 * dt;
      score.fuel = Math.max(0, score.fuel - FUEL_DRAIN * dt * Math.abs(drive));
      car.wheelSpin += car.vx * dt * 0.15;
      
      if (Math.random() < 0.7) {
        particles.push({
          x: car.x - 35, y: car.y + 10,
          vx: -60 - Math.random() * 50, vy: -20 - Math.random() * 30,
          life: 0.8, r: 3 + Math.random() * 4, color: 'rgba(60,60,60,0.8)',
        });
      }
    }

    car.vx *= AIR_RESISTANCE;
    const speed = Math.abs(car.vx);
    if (speed > MAX_SPEED) {
      car.vx *= MAX_SPEED / speed;
    }

    car.vy += GRAVITY * dt;
    car.x += car.vx * dt;
    car.y += car.vy * dt;

    // ---- FIXED WHEEL PHYSICS WITH SUSPENSION ----
    const cosA = Math.cos(car.angle);
    const sinA = Math.sin(car.angle);
    const halfBase = WHEEL_BASE / 2;
    
    const wheels = [
      { name: 'rearWheel', ox: -halfBase, oy: CAR_BODY_H / 2 + 4 },
      { name: 'frontWheel', ox: halfBase, oy: CAR_BODY_H / 2 + 4 },
    ];

    let groundContacts = 0;
    let avgSlope = 0;
    let totalPenetration = 0;
    
    wheels.forEach(w => {
      const wheel = car[w.name];
      // Wheel position in world space
      const wx = car.x + w.ox * cosA - w.oy * sinA;
      const wy = car.y + w.ox * sinA + w.oy * cosA;
      const gy = terrainHeightAt(wx);
      const wheelBottom = wy + WHEEL_RADIUS + wheel.offsetY;
      
      if (wheelBottom >= gy) {
        const penetration = wheelBottom - gy;
        
        // Suspension spring force
        const springForce = -penetration * SUSPENSION_STIFFNESS * 60;
        wheel.velY += springForce * dt;
        wheel.velY *= SUSPENSION_DAMPING;
        wheel.offsetY += wheel.velY * dt;
        
        // Limit suspension travel
        wheel.offsetY = Math.max(-10, Math.min(SUSPENSION_REST + 8, wheel.offsetY));
        
        totalPenetration += penetration;
        wheel.onGround = true;
        groundContacts++;
        avgSlope += terrainSlopeAt(wx);
        
        if (Math.abs(car.vx) > 80 && Math.random() < 0.5) {
          particles.push({
            x: wx, y: gy,
            vx: -car.vx * 0.4 + (Math.random() - 0.5) * 60,
            vy: -50 - Math.random() * 50,
            life: 0.7, r: 2 + Math.random() * 5,
            color: 'rgba(139,115,85,0.7)',
          });
        }
      } else {
        wheel.onGround = false;
        // Return to rest
        wheel.velY += (SUSPENSION_REST - wheel.offsetY) * 0.3;
        wheel.velY *= 0.85;
        wheel.offsetY += wheel.velY;
      }
    });

    car.onGround = groundContacts > 0;
    
    if (car.onGround) {
      // Push car up by average penetration
      car.y -= totalPenetration / groundContacts * 0.8;
      
      if (car.vy > 0) car.vy *= 0.2;
      car.vx *= GROUND_FRICTION;
      
      avgSlope /= groundContacts;
      const targetAngle = Math.atan(avgSlope);
      const diff = targetAngle - car.angle;
      
      car.angVel += diff * 15 * dt;
      car.angVel *= 0.80;
    } else {
      // Air control
      if (input.gas) car.angVel += 4 * dt;
      if (input.brake) car.angVel -= 4 * dt;
      car.angVel *= 0.990;
    }
    
    car.angle += car.angVel * dt;

    // Flip detection
    const normAngle = ((car.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (normAngle > Math.PI * 0.7 && normAngle < Math.PI * 1.3) {
      if (car.onGround && Math.abs(car.angVel) < 0.8) {
        car.flipped = true;
      }
    }

    score.distance = Math.max(score.distance, (car.x - 200) / 10);

    coins.forEach(c => {
      if (!c.taken) {
        const dx = c.x - car.x, dy = c.y - car.y;
        if (dx * dx + dy * dy < 42 * 42) {
          c.taken = true;
          score.coins += COIN_VALUE;
          for (let i = 0; i < 10; i++) {
            particles.push({
              x: c.x, y: c.y,
              vx: (Math.random() - 0.5) * 180,
              vy: -100 - Math.random() * 120,
              life: 0.7, r: 2 + Math.random() * 4,
              color: 'rgba(255, 193, 7, 1)',
            });
          }
        }
      }
    });

    fuels.forEach(f => {
      if (!f.taken) {
        const dx = f.x - car.x, dy = f.y - car.y;
        if (dx * dx + dy * dy < 48 * 48) {
          f.taken = true;
          score.fuel = Math.min(FUEL_MAX, score.fuel + 35);
        }
      }
    });

    const furthest = coins.length? coins[coins.length - 1].x : 0;
    if (car.x + 2500 > furthest) {
      spawnPickupsAhead(furthest + 100, furthest + 3000);
    }

    clouds.forEach(cl => { 
      cl.x -= cl.speed * dt; 
      if (cl.x < camX - 400) cl.x = camX + W + 300; 
    });

    particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 280 * dt;
      p.life -= dt;
    });
    particles = particles.filter(p => p.life > 0);

    const targetCamX = car.x - W * 0.38;
    camX += (targetCamX - camX) * 6 * dt;

    if (car.flipped) {
      gameOver('Car Flipped!');
    } else if (score.fuel <= 0 && Math.abs(car.vx) < 25) {
      gameOver('Out of Fuel!');
    }

    const distEl = document.getElementById('distance');
    const coinsEl = document.getElementById('coins');
    const fuelEl = document.getElementById('fuel-fill');
    if (distEl) distEl.textContent = Math.floor(score.distance) + ' m';
    if (coinsEl) coinsEl.textContent = score.coins;
    if (fuelEl) fuelEl.style.width = (score.fuel / FUEL_MAX * 100) + '%';
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#87CEEB');
    grad.addColorStop(0.5, '#98D8E8');
    grad.addColorStop(0.8, '#B0E0E6');
    grad.addColorStop(1, '#FDE68A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.15, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.15, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    clouds.forEach(c => {
      const sx = c.x - camX * 0.15;
      drawCloud(sx, c.y, c.s);
    });

    drawDistantHills(camX * 0.3, H * 0.58, '#7FB069', 80, 0.003);
    drawDistantHills(camX * 0.5, H * 0.65, '#5A8A4A', 60, 0.005);
  }

  function drawCloud(x, y, s) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 20 * s, 0, Math.PI * 2);
    ctx.arc(x + 20 * s, y + 5 * s, 25 * s, 0, Math.PI * 2);
    ctx.arc(x + 42 * s, y, 18 * s, 0, Math.PI * 2);
    ctx.arc(x + 22 * s, y - 12 * s, 16 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDistantHills(offset, baseY, color, amp, freq) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) {
      const wx = x + offset;
      const y = baseY - Math.sin(wx * freq) * amp - Math.sin(wx * freq * 2.1) * amp * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawTerrain() {
    ctx.save();
    ctx.translate(-camX, 0);

    const startX = Math.floor(camX / TERRAIN_STEP) * TERRAIN_STEP - TERRAIN_STEP;
    const endX = camX + W + TERRAIN_STEP;

    ctx.beginPath();
    ctx.moveTo(startX, H + 50);
    for (let x = startX; x <= endX; x += TERRAIN_STEP) {
      ctx.lineTo(x, terrainHeightAt(x));
    }
    ctx.lineTo(endX, H + 50);
    ctx.closePath();
    
    const groundGrad = ctx.createLinearGradient(0, H * 0.4, 0, H);
    groundGrad.addColorStop(0, '#8B7355');
    groundGrad.addColorStop(0.3, '#6B5B47');
    groundGrad.addColorStop(1, '#4A3C28');
    ctx.fillStyle = groundGrad;
    ctx.fill();

    ctx.beginPath();
    for (let x = startX; x <= endX; x += TERRAIN_STEP) {
      const y = terrainHeightAt(x);
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#4A7C2C';
    ctx.stroke();
    
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#5A9C3A';
    ctx.stroke();

    ctx.restore();
  }

  function drawCoin(x, y) {
    ctx.save();
    ctx.translate(x - camX, y);
    const t = performance.now() * 0.004;
    const sx = Math.abs(Math.cos(t + x * 0.01));
    ctx.scale(sx, 1);
    
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(2, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 0);
    ctx.restore();
  }

  function drawFuel(x, y) {
    ctx.save();
    ctx.translate(x - camX, y);
    
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-10, -12, 26, 28);
    
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-12, -14, 24, 26);
    
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-12, -14, 8, 26);
    
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(-5, -19, 10, 7);
    
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('F', 0, -1);
    ctx.restore();
  }

  function drawCar() {
    ctx.save();
    ctx.translate(car.x - camX, car.y);
    ctx.rotate(car.angle);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, CAR_BODY_H / 2 + 20, CAR_BODY_W / 2 + 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Car body shadow/depth
    ctx.fillStyle = '#1E3A8A';
    roundRect(-CAR_BODY_W / 2 + 2, -CAR_BODY_H / 2 + 4, CAR_BODY_W, CAR_BODY_H, 8, true);

    // Main body
    ctx.fillStyle = '#2563EB';
    roundRect(-CAR_BODY_W / 2, -CAR_BODY_H / 2 + 2, CAR_BODY_W, CAR_BODY_H, 8, true);

    // Body highlight
    ctx.fillStyle = '#3B82F6';
    roundRect(-CAR_BODY_W / 2 + 4, -CAR_BODY_H / 2 + 4, CAR_BODY_W - 8, CAR_BODY_H / 2, 6, true);

    // Cabin
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-20, -CAR_BODY_H / 2);
    ctx.lineTo(-10, -CAR_BODY_H / 2 - 18);
    ctx.lineTo(16, -CAR_BODY_H / 2 - 18);
    ctx.lineTo(24, -CAR_BODY_H / 2);
    ctx.closePath();
    ctx.fill();

    // Cabin highlight
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(-18, -CAR_BODY_H / 2 - 2);
    ctx.lineTo(-10, -CAR_BODY_H / 2 - 16);
    ctx.lineTo(14, -CAR_BODY_H / 2 - 16);
    ctx.lineTo(20, -CAR_BODY_H / 2 - 2);
    ctx.closePath();
    ctx.fill();

    // Window
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.moveTo(-13, -CAR_BODY_H / 2 - 1);
    ctx.lineTo(-6, -CAR_BODY_H / 2 - 13);
    ctx.lineTo(11, -CAR_BODY_H / 2 - 13);
    ctx.lineTo(18, -CAR_BODY_H / 2 - 1);
    ctx.closePath();
    ctx.fill();

    // Driver
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(4, -CAR_BODY_H / 2 - 7, 5, 0, Math.PI * 2);
    ctx.fill();

    // Headlight
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(CAR_BODY_W / 2 - 2, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(CAR_BODY_W / 2 - 2, -2, 3, 0, Math.PI * 2);
    ctx.fill();

    // FIXED: Wheels with proper suspension offset
    drawWheel(-WHEEL_BASE / 2, CAR_BODY_H / 2 + 4 + car.rearWheel.offsetY);
    drawWheel(WHEEL_BASE / 2, CAR_BODY_H / 2 + 4 + car.frontWheel.offsetY);

    ctx.restore();
  }

  function drawWheel(x, y) {
    ctx.save();
    ctx.translate(x, y);
    
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(2, 2, WHEEL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#E5E7EB';
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 2.5;
    ctx.save();
    ctx.rotate(car.wheelSpin);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(i * Math.PI * 2 / 5) * WHEEL_RADIUS * 0.55, 
                 Math.sin(i * Math.PI * 2 / 5) * WHEEL_RADIUS * 0.55);
      ctx.stroke();
    }
    ctx.restore();
    
    ctx.fillStyle = '#374151';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life * 1.5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function roundRect(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) ctx.fill();
  }

  function render() {
    drawBackground();
    drawTerrain();

    const minX = camX - 60;
    const maxX = camX + W + 60;
    coins.forEach(c => { if (!c.taken && c.x > minX && c.x < maxX) drawCoin(c.x, c.y); });
    fuels.forEach(f => { if (!f.taken && f.x > minX && f.x < maxX) drawFuel(f.x, f.y); });

    drawParticles();
    drawCar();
  }

  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  bindInput();
  resetGame();
  render();
  requestAnimationFrame((t) => { last = t; loop(t); });
})();