// === THE CHICKEN-ATOR 2000 - Game Engine ===
var canvas = document.getElementById('gameCanvas');
var ctx = canvas.getContext('2d');
var W = 550, H = 400;
var scaleX = 1, scaleY = 1;

function resizeCanvas() {
  var ww = window.innerWidth, wh = window.innerHeight;
  var ratio = W / H;
  var cw, ch;
  if (ww / wh > ratio) { ch = wh; cw = ch * ratio; }
  else { cw = ww; ch = cw / ratio; }
  canvas.width = W; canvas.height = H;
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
  scaleX = W / cw; scaleY = H / ch;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Sound system
var sounds = {};
var soundReady = false;
function loadSound(name, url) {
  var a = new Audio(url);
  a.preload = 'auto';
  sounds[name] = a;
}
function playSound(name) {
  if (!sounds[name]) return;
  var s = sounds[name].cloneNode();
  s.volume = 0.5;
  s.play().catch(function(){});
}
// Load extracted sounds
loadSound('shoot', 'extracted/sounds/sound_104.mp3');
loadSound('hit', 'extracted/sounds/sound_197.mp3');
loadSound('die', 'extracted/sounds/sound_230.mp3');
loadSound('explode', 'extracted/sounds/sound_241.mp3');
loadSound('music', 'extracted/sounds/sound_285.mp3');
loadSound('bosshit', 'extracted/sounds/sound_305.mp3');
loadSound('wave', 'extracted/sounds/sound_228.mp3');
loadSound('click', 'extracted/sounds/sound_40.mp3');

// State
var state = 'menu';
var instrPage = 0;
var mouse = {x: W/2, y: H/2};
var score = 0, health = 100, level = 0, wave = 0;
var eggs = [], enemies = [], particles = [];
var shotsonscreen = 0, gameTime = 0;
var spawnTimer = 0;
var bossAlive = false;
var difficulty = 'medium';
var musicPlaying = false;

var DIFF = {
  easy:   {hpMult:0.5, spdMult:0.6, dmgMult:0.4, spawnMult:1.5},
  medium: {hpMult:1.0, spdMult:1.0, dmgMult:1.0, spawnMult:1.0},
  hard:   {hpMult:1.8, spdMult:1.5, dmgMult:1.8, spawnMult:0.6}
};

var LEVELS = [
  {waves:3, perWave:3, types:['bird'], speed:1.8, spawnDelay:90},
  {waves:3, perWave:4, types:['bird','bird'], speed:2.2, spawnDelay:80},
  {waves:4, perWave:4, types:['fish'], speed:2.5, spawnDelay:70},
  {waves:5, perWave:5, types:['bird','fish'], speed:3.0, spawnDelay:55},
  {waves:1, perWave:1, types:['boss'], speed:1, spawnDelay:10}
];

canvas.addEventListener('mousemove', function(e) {
  var r = canvas.getBoundingClientRect();
  mouse.x = Math.max(20, Math.min(W-20, (e.clientX - r.left) * scaleX));
  mouse.y = Math.max(20, Math.min(H-60, (e.clientY - r.top) * scaleY));
});

canvas.addEventListener('click', function(e) {
  var r = canvas.getBoundingClientRect();
  var cx = (e.clientX - r.left) * scaleX;
  var cy = (e.clientY - r.top) * scaleY;

  if (state === 'menu') {
    if (cx > 215 && cx < 345 && cy > 340 && cy < 380) { startGame(); return; }
    if (cx > 215 && cx < 345 && cy > 306 && cy < 334) { state = 'instructions'; instrPage = 0; playSound('click'); return; }
    // Difficulty
    if (cy > 280 && cy < 310) {
      if (cx > 380 && cx < 425) { difficulty = 'easy'; playSound('click'); }
      else if (cx > 425 && cx < 480) { difficulty = 'medium'; playSound('click'); }
      else if (cx > 480 && cx < 530) { difficulty = 'hard'; playSound('click'); }
    }
    return;
  }
  if (state === 'instructions') {
    if (cy > H - 50) {
      if (instrPage === 0) { instrPage = 1; playSound('click'); }
      else startGame();
    }
    return;
  }
  if (state === 'gameover' || state === 'win') {
    if (cy > 310) startGame();
    return;
  }
  if (state === 'playing') {
    if (shotsonscreen >= 3) return;
    shotsonscreen++;
    // Egg fires at angle matching the gun (upward-right at ~-0.3 radians)
    var gunAngle = -0.5;
    eggs.push({
      x: mouse.x + 20,
      y: mouse.y - 10,
      vx: Math.cos(gunAngle) * 9,
      vy: Math.sin(gunAngle) * 9,
      life: 80
    });
    playSound('shoot');
    addParticles(mouse.x + 25, mouse.y - 12, '#FF8800', 4);
    return;
  }
});

function startGame() {
  state = 'playing'; score = 0; health = 100; level = 0; wave = 0;
  eggs = []; enemies = []; particles = []; shotsonscreen = 0;
  gameTime = 0; bossAlive = false; spawnTimer = 30;
  playSound('wave');
  spawnWave();
}

function spawnWave() {
  var L = LEVELS[Math.min(level, LEVELS.length - 1)];
  if (wave >= L.waves) {
    level++;
    if (level >= LEVELS.length) { state = 'win'; canvas.style.cursor = 'default'; playSound('wave'); return; }
    wave = 0; spawnTimer = 50;
    playSound('wave');
    return;
  }
  var d = DIFF[difficulty];
  for (var i = 0; i < L.perWave; i++) {
    var t = L.types[Math.floor(Math.random() * L.types.length)];
    spawnEnemy(t, L.speed * d.spdMult);
  }
  wave++;
}

function spawnEnemy(type, spd) {
  var d = DIFF[difficulty];
  var e = {type: type, speed: spd, alive: true};
  var side = Math.random();
  if (type === 'bird') {
    // Come from right side or top
    if (side < 0.6) {
      e.x = W + 20 + Math.random() * 40;
      e.y = 30 + Math.random() * (H * 0.4);
      e.vx = -spd * (0.8 + Math.random() * 0.5);
      e.vy = (Math.random() - 0.3) * 1.2;
    } else {
      e.x = 100 + Math.random() * (W - 200);
      e.y = -20;
      e.vx = (Math.random() - 0.5) * 1.5;
      e.vy = spd * 0.7;
    }
    e.w = 18; e.h = 12; e.hp = Math.ceil(1 * d.hpMult); e.pts = 500;
  } else if (type === 'fish') {
    e.x = Math.random() < 0.5 ? W + 20 : -20;
    e.y = 60 + Math.random() * 200;
    e.vx = e.x > W ? -spd * 1.1 : spd * 1.1;
    e.vy = 0;
    e.w = 20; e.h = 12; e.hp = Math.ceil(1 * d.hpMult); e.pts = 700;
  } else if (type === 'boss') {
    e.x = W / 2; e.y = -50;
    e.vx = 1.2 * d.spdMult; e.vy = 0.5;
    e.w = 45; e.h = 40; e.hp = Math.ceil(40 * d.hpMult); e.maxHP = e.hp; e.pts = 5000;
    bossAlive = true;
  }
  enemies.push(e);
}

function update() {
  gameTime++;
  if (state !== 'playing') return;
  var d = DIFF[difficulty];

  // Update eggs
  for (var i = eggs.length - 1; i >= 0; i--) {
    var eg = eggs[i];
    eg.x += eg.vx; eg.y += eg.vy; eg.life--;
    if (eg.x < -20 || eg.x > W + 20 || eg.y < -20 || eg.y > H + 20 || eg.life <= 0) {
      eggs.splice(i, 1);
      shotsonscreen = Math.max(0, shotsonscreen - 1);
    }
  }

  // Update enemies
  for (var i = enemies.length - 1; i >= 0; i--) {
    var e = enemies[i];
    e.x += e.vx; e.y += e.vy;
    if (e.type === 'fish') e.vy = Math.sin(gameTime * 0.05 + i * 2) * 1.8;
    if (e.type === 'boss') {
      if (e.y < 60) { e.vy = 0.5; }
      else if (e.y > 60) { e.vy = 0; e.y = 60; }
      if (e.x < 80 || e.x > W - 80) e.vx *= -1;
      e.y = 60 + Math.sin(gameTime * 0.02) * 25;
    }
    // Off screen removal
    if (e.type !== 'boss' && (e.x > W + 80 || e.x < -80 || e.y > H + 40 || e.y < -60)) {
      enemies.splice(i, 1); continue;
    }
    // Hit player chicken
    var dx = e.x - mouse.x, dy = e.y - mouse.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var hitR = e.type === 'boss' ? 55 : 25;
    if (dist < hitR) {
      var dmg = (e.type === 'boss' ? 0.3 : 6) * d.dmgMult;
      health -= dmg;
      addParticles(mouse.x, mouse.y, '#FF0000', 5);
      playSound('hit');
      if (e.type !== 'boss') enemies.splice(i, 1);
      if (health <= 0) { health = 0; state = 'gameover'; canvas.style.cursor = 'default'; playSound('die'); return; }
      continue;
    }
    // Egg-enemy collision
    for (var j = eggs.length - 1; j >= 0; j--) {
      var edx = Math.abs(eggs[j].x - e.x), edy = Math.abs(eggs[j].y - e.y);
      if (edx < e.w + 8 && edy < e.h + 8) {
        e.hp--;
        addParticles(eggs[j].x, eggs[j].y, '#FFAA00', 8);
        eggs.splice(j, 1);
        shotsonscreen = Math.max(0, shotsonscreen - 1);
        if (e.hp <= 0) {
          score += e.pts;
          addParticles(e.x, e.y, '#FF4400', 15);
          addParticles(e.x, e.y, '#FFDD00', 10);
          if (e.type === 'boss') { bossAlive = false; playSound('explode'); }
          else playSound('explode');
          enemies.splice(i, 1);
        } else {
          if (e.type === 'boss') playSound('bosshit');
          else playSound('hit');
        }
        break;
      }
    }
  }

  // Spawn next wave
  if (enemies.length === 0 && state === 'playing') {
    spawnTimer--;
    if (spawnTimer <= 0) {
      spawnWave();
      var L = LEVELS[Math.min(level, LEVELS.length - 1)];
      spawnTimer = Math.ceil(L.spawnDelay * d.spawnMult);
    }
  }

  // Particles
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function addParticles(x, y, color, count) {
  for (var i = 0; i < count; i++) {
    particles.push({
      x: x, y: y,
      vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7,
      life: 15 + Math.random() * 20, maxLife: 35,
      color: color, size: 2 + Math.random() * 4
    });
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  if (state === 'menu') {
    drawMenuScreen(ctx, W, H, gameTime, difficulty);
    canvas.style.cursor = 'pointer';
  } else if (state === 'instructions') {
    drawInstructions(ctx, W, H, instrPage, gameTime);
    canvas.style.cursor = 'pointer';
  } else if (state === 'playing') {
    canvas.style.cursor = 'none';
    drawGameBG(ctx, W, H);
    for (var i = 0; i < eggs.length; i++) drawEgg(ctx, eggs[i], gameTime);
    for (var i = 0; i < enemies.length; i++) {
      drawEnemy(ctx, enemies[i], gameTime);
      if (enemies[i].type === 'boss') {
        var b = enemies[i];
        ctx.fillStyle = '#333'; ctx.fillRect(W/2-80, 10, 160, 14);
        ctx.fillStyle = '#CC0000'; ctx.fillRect(W/2-80, 10, 160*(b.hp/b.maxHP), 14);
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1; ctx.strokeRect(W/2-80, 10, 160, 14);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 10px Impact'; ctx.textAlign = 'center';
        ctx.fillText('DESTRUCTOR', W/2, 22); ctx.textAlign = 'left';
      }
    }
    drawChickenPlayer(ctx, mouse.x, mouse.y, gameTime);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size*(p.life/p.maxLife), 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawHUD(ctx, W, H, score, health, mouse.x, mouse.y, level, difficulty);
  } else if (state === 'gameover') {
    drawGameOver(ctx, W, H, score, gameTime);
  } else if (state === 'win') {
    drawWinScreen(ctx, W, H, score, gameTime);
  }
}

function gameLoop() { update(); render(); requestAnimationFrame(gameLoop); }
gameLoop();
