const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 720; canvas.height = 540;

const uiScore = document.getElementById('score');
const startBtn = document.getElementById('start');

let running = false; let score = 0; let lives = 3;

const player = { x: canvas.width/2, y: canvas.height - 80, r: 18, speed: 6 };
let mouseX = player.x;

let obstacles = [];
let powerups = [];
let spawnTimer = 0;

function reset(){ score = 0; lives = 3; obstacles = []; powerups = []; spawnTimer = 0; running = true; uiScore.textContent = 'Score: 0'; }

function start(){ reset(); requestAnimationFrame(loop); }
startBtn.addEventListener('click', start);

canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouseX = (e.clientX - r.left) * (canvas.width / r.width); });
window.addEventListener('keydown', e => { if(e.key === 'ArrowLeft') player.x -= player.speed*2; if(e.key === 'ArrowRight') player.x += player.speed*2; });

function spawn(){ spawnTimer--; if(spawnTimer>0) return; spawnTimer = 36 - Math.min(24, Math.floor(score/200));
  if(Math.random() < 0.12){ // powerup
    powerups.push({x: Math.random()*(canvas.width-80)+40, y:-20, r:10, type: 'slow'});
  } else {
    obstacles.push({x: Math.random()*(canvas.width-60)+30, y:-40, w:28 + Math.random()*24, h:28 + Math.random()*24, speed: 2 + Math.random()*2});
  }
}

function update(){ if(!running) return;
  spawn();
  // move player towards mouse for easy control
  player.x += (mouseX - player.x) * 0.18;
  // keep bounds
  player.x = Math.max(20, Math.min(canvas.width-20, player.x));

  // obstacles
  for(let i = obstacles.length-1; i>=0; i--){ const o = obstacles[i]; o.y += o.speed + (score/1000);
    // collision
    const dx = Math.abs(o.x - player.x); const dy = Math.abs(o.y - player.y);
    if(dx < (o.w/2 + player.r) && dy < (o.h/2 + player.r)) { obstacles.splice(i,1); lives--; if(lives<=0){ running=false; showGameOver(); } }
    else if(o.y > canvas.height+50) obstacles.splice(i,1);
  }

  // powerups
  for(let i = powerups.length-1; i>=0; i--){ const p = powerups[i]; p.y += 2;
    if(Math.hypot(p.x - player.x, p.y - player.y) < p.r + player.r){ // apply
      powerups.splice(i,1); score += 250; }
    else if(p.y > canvas.height+20) powerups.splice(i,1);
  }

  score += 0.7; uiScore.textContent = 'Score: ' + Math.floor(score) + '  Lives: ' + lives;
}

function draw(){ ctx.clearRect(0,0,canvas.width,canvas.height);
  // background grid
  ctx.fillStyle = '#052139'; ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let x=0;x<canvas.width;x+=40){ ctx.fillStyle='rgba(255,255,255,0.02)'; ctx.fillRect(x,0,1,canvas.height); }

  // player
  ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(player.x, player.y, player.r,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(player.x, player.y+player.r+8, player.r*1.4, 8, 0, 0, Math.PI*2); ctx.fill();

  // obstacles
  ctx.fillStyle='#ef476f'; for(let o of obstacles){ ctx.fillRect(o.x - o.w/2, o.y - o.h/2, o.w, o.h); }
  // powerups
  ctx.fillStyle='#06d6a0'; for(let p of powerups){ ctx.beginPath(); ctx.arc(p.x, p.y, p.r,0,Math.PI*2); ctx.fill(); }

  if(!running){ ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle='#fff'; ctx.font='28px Segoe UI'; ctx.textAlign='center'; ctx.fillText('Game Over — Click Start to play again', canvas.width/2, canvas.height/2); }
}

function showGameOver(){ // overlay handled by UI text
  // nothing else needed here for now
}

function loop(){ update(); draw(); if(running) requestAnimationFrame(loop); }

// auto fit canvas element style
document.getElementById('game').style.width = canvas.width + 'px';
document.getElementById('game').style.height = canvas.height + 'px';
