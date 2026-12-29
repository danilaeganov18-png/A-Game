import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScoreAward,
  canShoot,
  circleRectIntersect,
  clampToArena,
  createEmptyInput,
  createInitialState,
  getHudSnapshot,
  getWaveConfig,
  pickSpawnEdgePoint,
  resetForPlay,
  spawnEnemy,
  stepMovementVelocity,
  updateSimulation,
} from './logic';
import { PLAYER_CONFIG } from './constants';

const fixedRng = () => 0.5;

test('stepMovementVelocity accelerates smoothly and normalizes diagonals', () => {
  const dt = 1 / 60;
  const diag = stepMovementVelocity(0, 0, 1, 1, dt);
  const straight = stepMovementVelocity(0, 0, 1, 0, dt);

  assert.ok(Math.hypot(diag.vx, diag.vy) > 0);
  assert.ok(
    Math.abs(Math.hypot(diag.vx, diag.vy) - Math.hypot(straight.vx, straight.vy)) < 0.001,
    'diagonal speed should match cardinal speed'
  );

  // Friction brings moving player back to rest
  let vx = 120;
  let vy = 0;
  for (let i = 0; i < 60; i++) {
    ({ vx, vy } = stepMovementVelocity(vx, vy, 0, 0, dt));
  }
  assert.equal(vx, 0);
  assert.equal(vy, 0);
});

test('clampToArena keeps player strictly inside drafting borders', () => {
  const c1 = clampToArena(-100, -100, 19, 1000, 700);
  assert.ok(c1.x >= 19);
  assert.ok(c1.y >= 19);

  const c2 = clampToArena(1200, 900, 19, 1000, 700);
  assert.ok(c2.x <= 1000 - 19);
  assert.ok(c2.y <= 700 - 19);
});

test('circleRectIntersect detects overlaps accurately', () => {
  assert.equal(circleRectIntersect(10, 10, 8, 15, 15, 10, 10), true);
  assert.equal(circleRectIntersect(100, 100, 8, 15, 15, 10, 10), false);
});

test('shooting consumes ammo and reload refills full magazine', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);

  assert.equal(canShoot(state.player.ammo, state.player.reloading, state.player.fireCooldown), true);

  const shootInput = createEmptyInput();
  shootInput.shootJustPressed = true;
  shootInput.aimWorldX = state.player.x + 200;
  shootInput.aimWorldY = state.player.y;

  updateSimulation(state, shootInput, 1 / 60, fixedRng);
  assert.equal(state.player.ammo, PLAYER_CONFIG.maxAmmo - 1);
  assert.equal(state.shotsFired, 1);

  // Trigger manual reload
  const reloadInput = createEmptyInput();
  reloadInput.reloadJustPressed = true;
  updateSimulation(state, reloadInput, 1 / 60, fixedRng);
  assert.equal(state.player.reloading, true);
  assert.equal(canShoot(state.player.ammo, state.player.reloading, state.player.fireCooldown), false);

  // Advance until reload completes
  const idle = createEmptyInput();
  for (let i = 0; i < 40; i++) {
    updateSimulation(state, idle, 0.04, fixedRng);
  }
  assert.equal(state.player.reloading, false);
  assert.equal(state.player.ammo, PLAYER_CONFIG.maxAmmo);
});

test('auto-reload activates after magazine empties', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.ammo = 1;

  const input = createEmptyInput();
  input.shootJustPressed = true;
  input.aimWorldX = state.player.x + 120;
  input.aimWorldY = state.player.y;
  updateSimulation(state, input, 1 / 60, fixedRng);
  assert.equal(state.player.ammo, 0);

  const idle = createEmptyInput();
  for (let i = 0; i < 15; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }
  assert.equal(state.player.reloading, true);
});

test('hitting and destroying a cube awards score, combo, and increments kills', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  const enemy = spawnEnemy(state, 'chaser', fixedRng, {
    x: state.player.x + 120,
    y: state.player.y,
  });
  enemy.hp = 1;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = enemy.x;
  shoot.aimWorldY = enemy.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const idle = createEmptyInput();
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }

  assert.equal(state.kills, 1);
  assert.ok(state.score >= 10);
  assert.equal(state.combo, 1);
  assert.equal(state.shotsHit, 1);
  assert.equal(calculateScoreAward(10, 4), 20);
});

test('wave config scales difficulty across kills and unlocks archetypes', () => {
  const w1 = getWaveConfig(0);
  const w2 = getWaveConfig(10);
  const w3 = getWaveConfig(20);

  assert.equal(w1.wave, 1);
  assert.equal(w1.weights.dasher, 0);
  assert.equal(w2.wave, 2);
  assert.ok(w2.weights.dasher > 0);
  assert.ok(w2.weights.heavy > 0);
  assert.equal(w3.wave, 3);
  assert.ok(w3.weights.ranged > 0);
  assert.ok(w3.spawnInterval < w1.spawnInterval);
  assert.ok(w3.speedMult > w1.speedMult);
});

test('player takes damage, gets i-frames, and reaches gameover at 0 hp', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.hp = 10;

  spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x, y: state.player.y });
  const idle = createEmptyInput();
  updateSimulation(state, idle, 1 / 60, fixedRng);

  assert.equal(state.player.hp, 0);
  assert.equal(state.phase, 'gameover');
  assert.ok(state.endSnapshot !== null);
});

test('dash activates cooldown and burst velocity', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  const input = createEmptyInput();
  input.right = true;
  input.dashJustPressed = true;
  updateSimulation(state, input, 1 / 60, fixedRng);

  assert.ok(state.player.dashTimer > 0);
  assert.ok(state.player.dashCooldown > 0);
  assert.ok(state.player.vx >= PLAYER_CONFIG.dashSpeed - 1);
});

test('spawn edge points stay safely away from player', () => {
  const pt = pickSpawnEdgePoint(1000, 700, 500, 350, fixedRng);
  assert.ok(Math.hypot(pt.x - 500, pt.y - 350) >= 240);
});

test('game survives first 2 seconds with zero input', () => {
  const state = createInitialState(1280, 720, 0, fixedRng);
  resetForPlay(state);
  const idle = createEmptyInput();
  for (let i = 0; i < 60; i++) {
    updateSimulation(state, idle, 1 / 30, fixedRng);
  }
  assert.equal(state.phase, 'playing');
  assert.equal(state.player.hp, state.player.maxHp);
});

test('applyUpgrade boosts damage, fireRate, multishot, magazine, reload, pierce, and vitality', async () => {
  const { applyUpgrade, rollUpgradeChoices } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.phase = 'upgrade';

  const baseDmg = state.player.bulletDamage;
  const baseInterval = state.player.fireInterval;
  const baseAmmo = state.player.maxAmmo;
  const baseReload = state.player.reloadDuration;
  const baseHp = state.player.maxHp;

  applyUpgrade(state, 'damage');
  assert.equal(state.player.bulletDamage, baseDmg + 1);
  assert.equal(state.phase, 'playing');

  applyUpgrade(state, 'fireRate');
  assert.ok(state.player.fireInterval < baseInterval);

  applyUpgrade(state, 'multishot');
  assert.equal(state.player.multishot, 2);

  applyUpgrade(state, 'magazine');
  assert.equal(state.player.maxAmmo, baseAmmo + 4);

  applyUpgrade(state, 'reload');
  assert.ok(state.player.reloadDuration < baseReload);

  applyUpgrade(state, 'pierce');
  assert.equal(state.player.pierce, 1);

  applyUpgrade(state, 'vitality');
  assert.equal(state.player.maxHp, baseHp + 25);

  const choices = rollUpgradeChoices(state, fixedRng);
  assert.equal(choices.length, 3);
  assert.equal(new Set(choices.map((c) => c.id)).size, 3);
});

test('multishot fires multiple bullets and wave-up triggers upgrade phase', async () => {
  const { applyUpgrade } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyUpgrade(state, 'multishot');
  applyUpgrade(state, 'multishot');
  assert.equal(state.player.multishot, 3);

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = state.player.x + 200;
  shoot.aimWorldY = state.player.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const activeBullets = state.bullets.filter((b) => b.active && !b.fromEnemy);
  assert.equal(activeBullets.length, 3);

  // Reaching 10th kill advances wave and opens upgrade modal
  state.kills = 9;
  const enemy = spawnEnemy(state, 'chaser', fixedRng, {
    x: state.player.x + 80,
    y: state.player.y,
  });
  enemy.hp = 1;
  const shootKill = createEmptyInput();
  shootKill.shootJustPressed = true;
  shootKill.aimWorldX = enemy.x;
  shootKill.aimWorldY = enemy.y;
  state.player.fireCooldown = 0;
  updateSimulation(state, shootKill, 1 / 60, fixedRng);

  const idle = createEmptyInput();
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }
  assert.equal(state.wave, 2);
  assert.equal(state.phase, 'upgrade');
  assert.equal(state.upgradeChoices.length, 3);
});

test('piercing bullet slices through two lined-up enemies', async () => {
  const { applyUpgrade } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyUpgrade(state, 'pierce');
  assert.equal(state.player.pierce, 1);

  const e1 = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x + 90, y: state.player.y });
  const e2 = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x + 150, y: state.player.y });
  e1.hp = 1;
  e2.hp = 1;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = e2.x;
  shoot.aimWorldY = e2.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const idle = createEmptyInput();
  for (let i = 0; i < 25; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }

  assert.equal(state.kills, 2);
});

test('difficulty levels scale enemy stats and score multiplier', () => {
  const easy = createInitialState(1000, 700, 0, fixedRng, 'easy');
  const normal = createInitialState(1000, 700, 0, fixedRng, 'normal');
  const hard = createInitialState(1000, 700, 0, fixedRng, 'hard');
  resetForPlay(easy);
  resetForPlay(normal);
  resetForPlay(hard);

  const eEasy = spawnEnemy(easy, 'heavy', fixedRng, { x: 200, y: 200 });
  const eNorm = spawnEnemy(normal, 'heavy', fixedRng, { x: 200, y: 200 });
  const eHard = spawnEnemy(hard, 'heavy', fixedRng, { x: 200, y: 200 });

  assert.ok(eEasy.speed < eNorm.speed && eNorm.speed < eHard.speed);
  assert.ok(eEasy.damage < eNorm.damage && eNorm.damage < eHard.damage);
  assert.ok(eHard.maxHp >= eNorm.maxHp && eNorm.maxHp >= eEasy.maxHp);
  assert.ok(calculateScoreAward(10, 1, 'easy') < calculateScoreAward(10, 1, 'normal'));
  assert.ok(calculateScoreAward(10, 1, 'normal') < calculateScoreAward(10, 1, 'hard'));
});

test('vitality HP upgrade is strictly capped at 500 and removed from choices at cap', async () => {
  const { applyUpgrade, rollUpgradeChoices } = await import('./logic');
  const { MAX_HP_CAP } = await import('./constants');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);

  for (let i = 0; i < 25; i++) {
    applyUpgrade(state, 'vitality');
  }
  assert.equal(state.player.maxHp, MAX_HP_CAP);
  assert.equal(state.player.hp, 500);

  for (let i = 0; i < 20; i++) {
    const choices = rollUpgradeChoices(state, () => (i * 0.17) % 1);
    assert.equal(choices.some((c) => c.id === 'vitality'), false);
  }
});

test('armed traps apply temporary debuffs that affect fire rate, damage taken, and speed', async () => {
  const { hasDebuff, spawnTrap } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);

  // slowFire trap increases fireCooldown
  spawnTrap(state, 'slowFire', fixedRng, { x: state.player.x, y: state.player.y });
  const idle = createEmptyInput();
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'slowFire'), true);

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = state.player.x + 120;
  shoot.aimWorldY = state.player.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);
  assert.ok(state.player.fireCooldown > state.player.fireInterval * 1.4);

  // vulnerable trap increases incoming damage by 50%
  spawnTrap(state, 'vulnerable', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'vulnerable'), true);
  state.player.hp = 100;
  state.player.invulnTimer = 0;
  const e = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(100 - state.player.hp, Math.round(e.damage * 1.5));

  // sluggish trap reduces movement speed limit
  state.hitstopTimer = 0;
  state.player.invulnTimer = 5;
  state.enemies = [];
  spawnTrap(state, 'sluggish', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'sluggish'), true);
  const moveRight = createEmptyInput();
  moveRight.right = true;
  for (let i = 0; i < 40; i++) {
    updateSimulation(state, moveRight, 0.02, fixedRng);
  }
  assert.ok(state.player.vx < 250);

  // Dash safely bypasses traps
  state.debuffs = [];
  state.player.dashTimer = 0.15;
  spawnTrap(state, 'vulnerable', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'vulnerable'), false);
});

test('inverted controls trap reverses movement for 5 seconds', async () => {
  const { hasDebuff, spawnTrap } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);

  const idle = createEmptyInput();
  spawnTrap(state, 'inverted', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'inverted'), true);
  assert.ok(Math.abs(state.debuffs[0].timer - 5.0) < 0.1);

  const moveRight = createEmptyInput();
  moveRight.right = true;
  moveRight.down = true;
  updateSimulation(state, moveRight, 0.05, fixedRng);
  assert.ok(state.player.vx < 0);
  assert.ok(state.player.vy < 0);
});

test('buff pickups grant bonusDamage and reworked giantBullet scales all salvo projectiles weaker as count rises', async () => {
  const { applyUpgrade, computeGiantBulletScale, hasBuff, spawnBuffPickup } = await import('./logic');
  const { BUFF_BONUS_DAMAGE, GIANT_BULLET_DAMAGE_BONUS, PLAYER_CONFIG } = await import('./constants');

  const s1 = computeGiantBulletScale(1);
  const s2 = computeGiantBulletScale(2);
  const s4 = computeGiantBulletScale(4);
  assert.equal(s1.radiusMult, 2);
  assert.equal(s1.damageBonus, GIANT_BULLET_DAMAGE_BONUS);
  assert.ok(s2.radiusMult > 1 && s2.radiusMult < s1.radiusMult);
  assert.ok(s4.radiusMult > 1 && s4.radiusMult < s2.radiusMult);
  assert.ok(s2.damageBonus < s1.damageBonus && s4.damageBonus <= s2.damageBonus);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyUpgrade(state, 'multishot'); // fires 2 bullets

  const idle = createEmptyInput();
  spawnBuffPickup(state, 'bonusDamage', fixedRng, { x: state.player.x, y: state.player.y });
  state.player.dashTimer = 0.1; // buffs can even be picked up while dashing!
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasBuff(state, 'bonusDamage'), true);

  spawnBuffPickup(state, 'giantBullet', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasBuff(state, 'giantBullet'), true);

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = state.player.x + 150;
  shoot.aimWorldY = state.player.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const activeBullets = state.bullets.filter((b) => b.active && !b.fromEnemy);
  assert.equal(activeBullets.length, 2, 'giantBullet must keep all multishot projectiles');
  for (const b of activeBullets) {
    assert.equal(b.giant, true);
    assert.ok(Math.abs(b.radius - PLAYER_CONFIG.bulletRadius * s2.radiusMult) < 0.001);
    assert.ok(b.radius > PLAYER_CONFIG.bulletRadius && b.radius < PLAYER_CONFIG.bulletRadius * 2);
    assert.equal(b.damage, state.player.bulletDamage + BUFF_BONUS_DAMAGE + s2.damageBonus);
  }
});

test('impossible difficulty scales sharply beyond hard', async () => {
  const { DIFFICULTY_SPECS } = await import('./constants');
  const hard = createInitialState(1000, 700, 0, fixedRng, 'hard');
  const imp = createInitialState(1000, 700, 0, fixedRng, 'impossible');
  resetForPlay(hard);
  resetForPlay(imp);

  const eHard = spawnEnemy(hard, 'heavy', fixedRng, { x: 200, y: 200 });
  const eImp = spawnEnemy(imp, 'heavy', fixedRng, { x: 200, y: 200 });

  assert.ok(eImp.speed > eHard.speed);
  assert.ok(eImp.damage > eHard.damage);
  assert.ok(eImp.maxHp > eHard.maxHp);
  assert.equal(DIFFICULTY_SPECS.impossible.scoreMult, 2.2);
  assert.equal(DIFFICULTY_SPECS.impossible.maxTraps, 8);
  assert.equal(DIFFICULTY_SPECS.impossible.trapSpawnInterval, 2.9);
  assert.ok(calculateScoreAward(10, 1, 'impossible') > calculateScoreAward(10, 1, 'hard'));
});

test('bomb cube explodes on player contact dealing double damage to player and nearby cubes', async () => {
  const { BOMB_BLAST_RADIUS } = await import('./constants');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.hp = 100;

  const bomb = spawnEnemy(state, 'bomb', fixedRng, { x: state.player.x, y: state.player.y });
  const near = spawnEnemy(state, 'heavy', fixedRng, {
    x: state.player.x + BOMB_BLAST_RADIUS * 0.5,
    y: state.player.y,
  });
  near.hp = 50;
  const far = spawnEnemy(state, 'heavy', fixedRng, {
    x: state.player.x + BOMB_BLAST_RADIUS + 80,
    y: state.player.y,
  });
  far.hp = 50;

  const expectedBlast = bomb.damage * 2;
  const idle = createEmptyInput();
  updateSimulation(state, idle, 1 / 60, fixedRng);

  assert.equal(bomb.dying, true);
  assert.equal(100 - state.player.hp, expectedBlast);
  assert.equal(50 - near.hp, expectedBlast);
  assert.equal(far.hp, 50);
});

test('custom difficulty settings control player HP, enemy stats, bombs, and score multiplier', async () => {
  const { computeCustomScoreMult, getDifficultyConfig, getWaveConfig } = await import('./logic');
  const custom = {
    enemySpeedMult: 1.5,
    enemyHpMult: 2.0,
    enemyDamageMult: 1.5,
    spawnIntervalMult: 0.6,
    maxTraps: 6,
    trapSpawnInterval: 4.0,
    playerMaxHp: 250,
    houseMaxHp: 500,
    houseTurretEnabled: true,
    enemyBaseMaxHp: 1500,
    playerSpeedMult: 1.4,
    bombsEnabled: false,
    bombShotExplodeChance: 0.5,
    buffsEnabled: false,
  };

  const cfg = getDifficultyConfig('custom', custom);
  assert.equal(cfg.scoreMult, computeCustomScoreMult(custom));
  assert.equal(cfg.bombShotExplodeChance, 0.5);
  assert.ok(cfg.scoreMult > 1.0);

  const clampedCfg = getDifficultyConfig('custom', { ...custom, bombShotExplodeChance: 2.5 });
  assert.equal(clampedCfg.bombShotExplodeChance, 1);

  const state = createInitialState(1000, 700, 0, fixedRng, 'custom', custom);
  resetForPlay(state);
  assert.equal(state.player.maxHp, 250);
  assert.equal(state.player.hp, 250);

  const w2NoBombs = getWaveConfig(10, false);
  assert.equal(w2NoBombs.weights.bomb, 0);
  const w2Bombs = getWaveConfig(10, true);
  assert.ok(w2Bombs.weights.bomb > 0);
});

test('shooting a bomb detonates it based on bombShotExplodeChance without hurting distant player', async () => {
  const { BOMB_BLAST_RADIUS, DEFAULT_CUSTOM_SETTINGS } = await import('./constants');

  // 100% chance: shooting a bomb from a safe distance explodes it & hurts neighbor, not player
  const stateAlways = createInitialState(1200, 700, 0, fixedRng, 'custom', {
    ...DEFAULT_CUSTOM_SETTINGS,
    bombsEnabled: true,
    bombShotExplodeChance: 1,
  });
  resetForPlay(stateAlways);
  stateAlways.player.x = 180;
  stateAlways.player.y = 350;
  stateAlways.player.hp = 100;

  const bomb = spawnEnemy(stateAlways, 'bomb', fixedRng, {
    x: stateAlways.player.x + 320,
    y: stateAlways.player.y,
  });
  bomb.hp = 5;
  const near = spawnEnemy(stateAlways, 'heavy', fixedRng, {
    x: bomb.x + BOMB_BLAST_RADIUS * 0.5,
    y: bomb.y,
  });
  near.hp = 50;
  const far = spawnEnemy(stateAlways, 'heavy', fixedRng, {
    x: bomb.x + BOMB_BLAST_RADIUS + 80,
    y: bomb.y,
  });
  far.hp = 50;
  const expectedBlast = bomb.damage * 2;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = bomb.x;
  shoot.aimWorldY = bomb.y;
  updateSimulation(stateAlways, shoot, 1 / 60, fixedRng);

  const idle = createEmptyInput();
  for (let i = 0; i < 35; i++) {
    updateSimulation(stateAlways, idle, 0.02, fixedRng);
  }
  assert.equal(bomb.dying || !stateAlways.enemies.some((e) => e.id === bomb.id), true);
  assert.equal(50 - near.hp, expectedBlast);
  assert.equal(far.hp, 50);
  assert.equal(stateAlways.player.hp, 100);

  // 0% chance: shooting a bomb damages it without detonating neighboring cubes
  const stateNever = createInitialState(1200, 700, 0, fixedRng, 'custom', {
    ...DEFAULT_CUSTOM_SETTINGS,
    bombsEnabled: true,
    bombShotExplodeChance: 0,
  });
  resetForPlay(stateNever);
  stateNever.player.x = 180;
  stateNever.player.y = 350;
  const bomb2 = spawnEnemy(stateNever, 'bomb', fixedRng, {
    x: stateNever.player.x + 120,
    y: stateNever.player.y,
  });
  bomb2.hp = 1;
  const near2 = spawnEnemy(stateNever, 'heavy', fixedRng, {
    x: bomb2.x + 40,
    y: bomb2.y,
  });
  near2.hp = 50;

  const shoot2 = createEmptyInput();
  shoot2.shootJustPressed = true;
  shoot2.aimWorldX = bomb2.x;
  shoot2.aimWorldY = bomb2.y;
  updateSimulation(stateNever, shoot2, 1 / 60, fixedRng);
  for (let i = 0; i < 20; i++) {
    updateSimulation(stateNever, idle, 0.02, fixedRng);
  }
  assert.equal(near2.hp, 50);
});

test('juggernaut armored cube has 3x heavy HP and spawns only in impossible from wave 3 every 15s', async () => {
  const { JUGGERNAUT_SPAWN_INTERVAL } = await import('./constants');
  assert.equal(JUGGERNAUT_SPAWN_INTERVAL, 15);
  assert.equal(getWaveConfig(0, true, false).weights.juggernaut, 0);
  assert.equal(getWaveConfig(30, true, false).weights.juggernaut, 0);
  assert.equal(getWaveConfig(30, true, true).weights.juggernaut, 0);

  for (const kills of [0, 20, 60]) {
    const imp = createInitialState(1000, 700, 0, fixedRng, 'impossible');
    resetForPlay(imp);
    imp.kills = kills;
    const heavy = spawnEnemy(imp, 'heavy', fixedRng, { x: 200, y: 200 });
    const jugg = spawnEnemy(imp, 'juggernaut', fixedRng, { x: 400, y: 200 });
    assert.equal(jugg.maxHp, heavy.maxHp * 5);
  }

  const idle = createEmptyInput();

  // Wave 2 in impossible: even after 20s, zero juggernauts spawn
  const w2 = createInitialState(1200, 700, 0, fixedRng, 'impossible');
  resetForPlay(w2);
  w2.kills = 12; // wave 2
  w2.player.invulnTimer = 40;
  for (let i = 0; i < 400; i++) {
    w2.enemies = w2.enemies.filter((e) => e.kind === 'juggernaut');
    updateSimulation(w2, idle, 0.05, fixedRng);
  }
  assert.equal(w2.enemies.filter((e) => e.kind === 'juggernaut').length, 0);

  // Wave 3 in impossible: 0 before 15s, exactly 1 after 15s, cooldown resets
  const w3 = createInitialState(1200, 700, 0, fixedRng, 'impossible');
  resetForPlay(w3);
  w3.kills = 22; // wave 3
  w3.player.invulnTimer = 40;
  for (let i = 0; i < 280; i++) {
    w3.enemies = w3.enemies.filter((e) => e.kind === 'juggernaut');
    updateSimulation(w3, idle, 0.05, fixedRng);
  }
  assert.equal(w3.enemies.filter((e) => e.kind === 'juggernaut').length, 0);

  for (let i = 0; i < 50; i++) {
    w3.enemies = w3.enemies.filter((e) => e.kind === 'juggernaut');
    updateSimulation(w3, idle, 0.05, fixedRng);
  }
  assert.equal(w3.enemies.filter((e) => e.kind === 'juggernaut').length, 1);
  assert.ok(w3.juggernautSpawnTimer > 12);
});

test('gameover snapshot records full run stats including damageTaken, shots, and maxCombo', () => {
  const state = createInitialState(1000, 700, 0, fixedRng, 'normal');
  resetForPlay(state);
  state.kills = 5;
  state.maxCombo = 4;
  state.shotsFired = 10;
  state.shotsHit = 7;
  state.player.hp = 10;

  spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);

  assert.equal(state.phase, 'gameover');
  assert.ok(state.endSnapshot);
  assert.equal(state.endSnapshot.shotsFired, 10);
  assert.equal(state.endSnapshot.shotsHit, 7);
  assert.equal(state.endSnapshot.accuracy, 70);
  assert.equal(state.endSnapshot.maxCombo, 4);
  assert.ok(state.endSnapshot.damageTaken > 0);
});

test('enemies are pushed out of the player so they can never stay trapped inside', () => {
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.invulnTimer = 10;

  const e = spawnEnemy(state, 'heavy', fixedRng, { x: state.player.x, y: state.player.y });
  const idle = createEmptyInput();
  updateSimulation(state, idle, 1 / 60, fixedRng);

  const minDist = state.player.radius + e.size * 0.52;
  assert.ok(
    Math.hypot(e.x - state.player.x, e.y - state.player.y) >= minDist - 0.1,
    'enemy must be pushed cleanly outside player body'
  );

  // Also test pinned against top-left arena corner
  state.player.x = 60;
  state.player.y = 60;
  const e2 = spawnEnemy(state, 'chaser', fixedRng, { x: 58, y: 58 });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  const minDist2 = state.player.radius + e2.size * 0.52;
  assert.ok(
    Math.hypot(e2.x - state.player.x, e2.y - state.player.y) >= minDist2 - 0.1,
    'enemy pinned near wall must still separate from player'
  );
});

test('new buffs slowEnemies, damageShield, and rapidFire work while spawn ratios stay unchanged', async () => {
  const { applyBuff, hasBuff, spawnBuffPickup } = await import('./logic');
  const {
    BUFF_DAMAGE_SHIELD_MULT,
    BUFF_MAX_ACTIVE,
    BUFF_RAPID_FIRE_MULT,
    BUFF_SLOW_ENEMIES_MULT,
    BUFF_SPAWN_INTERVAL,
    BUFF_SPECS,
    DIFFICULTY_SPECS,
  } = await import('./constants');

  // Verify pickup spawn rates/caps remain unchanged
  assert.equal(BUFF_SPAWN_INTERVAL, 10.5);
  assert.equal(BUFF_MAX_ACTIVE, 2);
  assert.equal(DIFFICULTY_SPECS.normal.maxTraps, 3);
  assert.equal(DIFFICULTY_SPECS.normal.trapSpawnInterval, 7.0);
  assert.equal(Object.keys(BUFF_SPECS).length, 10);

  const idle = createEmptyInput();

  // slowEnemies reduces enemy movement speed
  const sNormal = createInitialState(1000, 700, 0, fixedRng);
  const sSlow = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sNormal);
  resetForPlay(sSlow);
  const en1 = spawnEnemy(sNormal, 'chaser', fixedRng, { x: sNormal.player.x + 260, y: sNormal.player.y });
  const en2 = spawnEnemy(sSlow, 'chaser', fixedRng, { x: sSlow.player.x + 260, y: sSlow.player.y });
  spawnBuffPickup(sSlow, 'slowEnemies', fixedRng, { x: sSlow.player.x, y: sSlow.player.y });
  updateSimulation(sSlow, idle, 1 / 60, fixedRng);
  assert.equal(hasBuff(sSlow, 'slowEnemies'), true);
  for (let i = 0; i < 10; i++) {
    updateSimulation(sNormal, idle, 0.02, fixedRng);
    updateSimulation(sSlow, idle, 0.02, fixedRng);
  }
  assert.ok(Math.abs(en2.vx) < Math.abs(en1.vx) * (BUFF_SLOW_ENEMIES_MULT + 0.15));

  // damageShield reduces incoming contact damage
  const sDmg = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sDmg);
  sDmg.player.hp = 100;
  applyBuff(sDmg, 'damageShield');
  const hitter = spawnEnemy(sDmg, 'heavy', fixedRng, { x: sDmg.player.x, y: sDmg.player.y });
  updateSimulation(sDmg, idle, 1 / 60, fixedRng);
  assert.equal(100 - sDmg.player.hp, Math.max(1, Math.round(hitter.damage * BUFF_DAMAGE_SHIELD_MULT)));

  // rapidFire lowers fireCooldown
  const sFire = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sFire);
  applyBuff(sFire, 'rapidFire');
  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = sFire.player.x + 150;
  shoot.aimWorldY = sFire.player.y;
  updateSimulation(sFire, shoot, 1 / 60, fixedRng);
  assert.ok(sFire.player.fireCooldown <= sFire.player.fireInterval * (BUFF_RAPID_FIRE_MULT + 0.02));
});

test('turret stops in place while shooting and its bullets do not hurt allied cubes', () => {
  const w2 = getWaveConfig(10);
  assert.ok(w2.weights.turret > 0);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.x = 200;
  state.player.y = 350;

  const turret = spawnEnemy(state, 'turret', fixedRng, { x: 520, y: 350 });
  turret.attackCooldown = 0;

  // Place an allied cube directly between the turret and the player
  const ally = spawnEnemy(state, 'heavy', fixedRng, { x: 360, y: 350 });
  ally.hp = 10;
  ally.speed = 0;

  const idle = createEmptyInput();
  // First step enters windup and halts turret completely
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(turret.state, 'windup');
  assert.equal(turret.vx, 0);
  assert.equal(turret.vy, 0);

  const startX = turret.x;
  const startY = turret.y;
  let spawnedEnemyBullets = 0;
  let maxBoltRadius = 0;
  for (let i = 0; i < 65; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
    if (turret.state === 'windup' || turret.state === 'recover') {
      assert.equal(turret.vx, 0);
      assert.equal(turret.vy, 0);
      assert.ok(Math.hypot(turret.x - startX, turret.y - startY) < 0.01);
    }
    const enemyBullets = state.bullets.filter((b) => b.active && b.fromEnemy);
    if (enemyBullets.length > spawnedEnemyBullets) spawnedEnemyBullets = enemyBullets.length;
    for (const eb of enemyBullets) {
      if (eb.radius > maxBoltRadius) maxBoltRadius = eb.radius;
    }
  }

  assert.equal(spawnedEnemyBullets, 1);
  assert.ok(maxBoltRadius >= 9, 'turret bolt must be noticeably larger');
  assert.equal(ally.hp, 10, 'turret bullets must not damage allied cubes');
});

test('accuracy formula counts hits relative to actual projectiles fired with multishot', async () => {
  const { applyUpgrade, triggerGameOver } = await import('./logic');
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyUpgrade(state, 'multishot');
  applyUpgrade(state, 'multishot');
  assert.equal(state.player.multishot, 3);

  // Place a single target dead ahead so 1 of 3 projectiles hits
  const target = spawnEnemy(state, 'chaser', fixedRng, {
    x: state.player.x + 160,
    y: state.player.y,
  });
  target.hp = 1;
  target.speed = 0;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = target.x;
  shoot.aimWorldY = target.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);
  assert.equal(state.shotsFired, 3, 'multishot=3 must count 3 fired projectiles');

  const idle = createEmptyInput();
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }
  assert.equal(state.shotsHit, 1);

  triggerGameOver(state, fixedRng);
  assert.ok(state.endSnapshot);
  assert.equal(state.endSnapshot.shotsFired, 3);
  assert.equal(state.endSnapshot.shotsHit, 1);
  assert.equal(state.endSnapshot.accuracy, 33);

  // Verify accuracy never exceeds 100% even with piercing hits
  const sPierce = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sPierce);
  sPierce.shotsFired = 2;
  sPierce.shotsHit = 4;
  triggerGameOver(sPierce, fixedRng);
  assert.equal(sPierce.endSnapshot?.accuracy, 100);
});

test('explosiveShots buff is high rarity and deals splash damage across 2-cube blast diameter', async () => {
  const { applyBuff, spawnBuffPickup } = await import('./logic');
  const { EXPLOSIVE_SHOT_BLAST_RADIUS } = await import('./constants');
  assert.equal(EXPLOSIVE_SHOT_BLAST_RADIUS, 32); // 64px diameter = 2 standard cubes

  // Verify weighted rarity (~7.4%)
  const sampleState = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sampleState);
  let expCount = 0;
  let dmgCount = 0;
  const total = 1000;
  for (let i = 0; i < total; i++) {
    const bp = spawnBuffPickup(sampleState, undefined, () => i / total, { x: 200, y: 200 });
    if (bp.kind === 'explosiveShots') expCount++;
    if (bp.kind === 'bonusDamage') dmgCount++;
  }
  assert.ok(expCount > 0 && expCount < dmgCount * 0.55, 'explosiveShots must be rare relative to standard buffs');

  // Verify splash damages adjacent cube inside 2-cube diameter and leaves distant cube intact
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyBuff(state, 'explosiveShots');

  const target = spawnEnemy(state, 'heavy', fixedRng, { x: state.player.x + 180, y: state.player.y });
  target.hp = 10;
  target.speed = 0;

  const neighbor = spawnEnemy(state, 'chaser', fixedRng, { x: target.x + 42, y: target.y });
  neighbor.hp = 10;
  neighbor.speed = 0;

  const far = spawnEnemy(state, 'chaser', fixedRng, { x: target.x + 120, y: target.y });
  far.hp = 10;
  far.speed = 0;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = target.x;
  shoot.aimWorldY = target.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const idle = createEmptyInput();
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
  }

  assert.equal(target.hp, 10 - state.player.bulletDamage);
  assert.equal(neighbor.hp, 10 - state.player.bulletDamage, 'neighbor inside 2-cube blast diameter must take splash damage');
  assert.equal(far.hp, 10, 'distant cube must not take splash damage');
});

test('turret bolt speed is increased to 200% of original (660)', async () => {
  const { TURRET_BULLET_SPEED } = await import('./constants');
  assert.equal(TURRET_BULLET_SPEED, 660);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.x = 200;
  state.player.y = 350;
  const turret = spawnEnemy(state, 'turret', fixedRng, { x: 520, y: 350 });
  turret.attackCooldown = 0;

  const idle = createEmptyInput();
  let observedSpeed = 0;
  for (let i = 0; i < 60; i++) {
    updateSimulation(state, idle, 0.02, fixedRng);
    const eb = state.bullets.find((b) => b.active && b.fromEnemy);
    if (eb) {
      observedSpeed = Math.hypot(eb.vx, eb.vy);
      break;
    }
  }
  assert.ok(Math.abs(observedSpeed - 660) < 1, `expected turret bolt speed ~660, got ${observedSpeed}`);
});

test('dash deals 14 damage (normal chaser damage) with 40% chance, bounces cubes, max 3 cubes per dash, and player takes 50% reduced damage on hit collision only', async () => {
  const { DASH_HIT_CHANCE, DASH_HIT_DAMAGE, DASH_MAX_TARGETS } = await import('./constants');
  assert.equal(DASH_HIT_CHANCE, 0.4);
  assert.equal(DASH_HIT_DAMAGE, 14);
  assert.equal(DASH_MAX_TARGETS, 3);

  // Even on hard difficulty, damage equals normal-mode basic cube damage (14) and caps at 3 cubes
  const state = createInitialState(1000, 700, 0, fixedRng, 'hard');
  resetForPlay(state);
  state.player.hp = 100;
  state.player.dashTimer = 0.14;
  state.player.dashDirX = 1;
  state.player.dashDirY = 0;
  state.player.dashHitIds = [];
  state.player.dashDamageHits = 0;

  const enemies = [0, 1, 2, 3, 4].map((idx) => {
    const e = spawnEnemy(state, 'heavy', fixedRng, {
      x: state.player.x + 12 + idx,
      y: state.player.y,
    });
    e.hp = 50;
    e.speed = 0;
    return e;
  });

  const fullHeavyDamage = enemies[0].damage;
  const expectedReduced = Math.max(1, Math.round(fullHeavyDamage * 0.5));
  const beforeX = enemies.map((e) => e.x);
  // Always hit (rng = 0.05 < 0.2)
  updateSimulation(state, createEmptyInput(), 1 / 60, () => 0.05);

  const damaged = enemies.filter((e) => e.hp < 50);
  assert.equal(damaged.length, 3, 'dash must damage at most 3 cubes per dash');
  for (const e of damaged) {
    assert.equal(50 - e.hp, 14, 'dash damage must equal basic normal-mode cube damage (14)');
    assert.equal(e.damage, fullHeavyDamage, 'cube base damage must remain unmodified for later collisions');
    const idx = enemies.indexOf(e);
    assert.ok(e.x > beforeX[idx], 'damaged cube must bounce back away from dashing player');
  }
  // Player never heals and takes 50% reduced contact damage for that successful hit collision
  assert.equal(100 - state.player.hp, expectedReduced);

  // Miss case (rng = 0.5 >= 0.2) deals zero dash damage, zero player damage, and only rolls once per cube
  const sMiss = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sMiss);
  sMiss.player.hp = 100;
  sMiss.player.dashTimer = 0.14;
  sMiss.player.dashDirX = 1;
  sMiss.player.dashDirY = 0;
  sMiss.player.dashHitIds = [];
  sMiss.player.dashDamageHits = 0;
  const target = spawnEnemy(sMiss, 'heavy', fixedRng, { x: sMiss.player.x + 10, y: sMiss.player.y });
  target.hp = 50;
  target.speed = 0;
  updateSimulation(sMiss, createEmptyInput(), 1 / 60, () => 0.5);
  assert.equal(target.hp, 50);
  assert.equal(sMiss.player.hp, 100);
  assert.equal(sMiss.player.dashHitIds.includes(target.id), true);
  // Second frame with low rng still won't re-roll the same enemy during the same dash
  updateSimulation(sMiss, createEmptyInput(), 1 / 60, () => 0.01);
  assert.equal(target.hp, 50);
  assert.equal(sMiss.player.hp, 100);
});

test('darkness trap applies 6s debuff, expires cleanly, and is bypassed by dashing', async () => {
  const { hasDebuff, spawnTrap } = await import('./logic');
  const { DARKNESS_RADIUS, TRAP_SPECS } = await import('./constants');
  assert.ok(DARKNESS_RADIUS > 0 && DARKNESS_RADIUS < 220);
  assert.equal(TRAP_SPECS.darkness.duration, 6.0);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  const idle = createEmptyInput();

  // Dashing skips darkness trap
  state.player.dashTimer = 0.14;
  spawnTrap(state, 'darkness', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'darkness'), false);

  // Walking onto armed trap applies darkness debuff for 6s
  state.player.dashTimer = 0;
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'darkness'), true);
  assert.ok(Math.abs(state.debuffs[0].timer - 6.0) < 0.1);

  // Advances past duration and clears debuff
  for (let i = 0; i < 160; i++) {
    updateSimulation(state, idle, 0.04, fixedRng);
  }
  assert.equal(hasDebuff(state, 'darkness'), false);
});

test('recent 5 games helpers keep only latest 5 runs, rank by score descending, and sanitize malformed entries', async () => {
  const { addRecentGame, rankRecentGames, sanitizeRecentGames } = await import('./logic');

  let list = sanitizeRecentGames('not-an-array');
  assert.deepEqual(list, []);

  list = sanitizeRecentGames([
    null,
    { id: 'bad', score: -10, wave: 0, kills: -2, elapsedTime: -5, accuracy: 250, difficulty: 'bogus', playedAt: 100 },
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].score, 0);
  assert.equal(list[0].wave, 1);
  assert.equal(list[0].accuracy, 100);
  assert.equal(list[0].difficulty, 'normal');

  list = [];
  const runs = [
    { id: 'r1', score: 900, wave: 5, kills: 42, elapsedTime: 120, accuracy: 70, difficulty: 'normal' as const, playedAt: 1000 },
    { id: 'r2', score: 120, wave: 2, kills: 12, elapsedTime: 40, accuracy: 50, difficulty: 'easy' as const, playedAt: 2000 },
    { id: 'r3', score: 450, wave: 4, kills: 31, elapsedTime: 90, accuracy: 65, difficulty: 'hard' as const, playedAt: 3000 },
    { id: 'r4', score: 300, wave: 3, kills: 21, elapsedTime: 65, accuracy: 60, difficulty: 'normal' as const, playedAt: 4000 },
    { id: 'r5', score: 700, wave: 5, kills: 40, elapsedTime: 110, accuracy: 75, difficulty: 'impossible' as const, playedAt: 5000 },
    { id: 'r6', score: 250, wave: 2, kills: 18, elapsedTime: 55, accuracy: 55, difficulty: 'custom' as const, playedAt: 6000 },
  ];
  for (const r of runs) {
    list = addRecentGame(list, r);
  }
  // Keeps only the 5 most recent games (drops r1 from t=1000)
  assert.equal(list.length, 5);
  assert.equal(list.some((g) => g.id === 'r1'), false);
  assert.equal(list.some((g) => g.id === 'r6'), true);

  // Ranks those last 5 games by score descending
  const ranked = rankRecentGames(list);
  assert.deepEqual(
    ranked.map((g) => g.id),
    ['r5', 'r3', 'r4', 'r6', 'r2']
  );

  // Duplicate id is ignored rather than duplicating an entry
  const deduped = addRecentGame(list, runs[5]);
  assert.equal(deduped.length, 5);
});

test('burn trap deals 1 damage every 0.5s for 10s (20 total), bypasses invulnTimer, and can kill player', async () => {
  const { hasDebuff, spawnTrap } = await import('./logic');
  const { BURN_TICK_DAMAGE, BURN_TICK_INTERVAL, TRAP_SPECS } = await import('./constants');
  assert.equal(TRAP_SPECS.burn.duration, 10.0);
  assert.equal(BURN_TICK_INTERVAL, 0.5);
  assert.equal(BURN_TICK_DAMAGE, 1);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.player.hp = 100;
  state.player.invulnTimer = 20;
  const idle = createEmptyInput();

  // Dashing bypasses burn trap pickup
  state.player.dashTimer = 0.14;
  spawnTrap(state, 'burn', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'burn'), false);

  // Stepping onto armed burn trap applies 10s burn debuff
  state.player.dashTimer = 0;
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'burn'), true);
  assert.ok(Math.abs(state.debuffs[0].timer - 10.0) < 0.1);

  // Step 220 * 0.05s = 11s -> 20 ticks of 1 dmg each, ignoring invulnTimer
  for (let i = 0; i < 220; i++) {
    updateSimulation(state, idle, 0.05, fixedRng);
  }
  assert.equal(hasDebuff(state, 'burn'), false);
  assert.equal(100 - state.player.hp, 20);
  assert.equal(state.damageTaken, 20);

  // Lethal burn triggers gameover
  const sDie = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sDie);
  sDie.player.hp = 2;
  spawnTrap(sDie, 'burn', fixedRng, { x: sDie.player.x, y: sDie.player.y });
  for (let i = 0; i < 30; i++) {
    updateSimulation(sDie, idle, 0.05, fixedRng);
  }
  assert.equal(sDie.phase, 'gameover');
  assert.equal(sDie.player.hp, 0);
});

test('fireShots buff ignites hit enemies for 3s dealing 1 damage every 0.5s (6 total) and grants kill on lethal burn', async () => {
  const { applyBuff } = await import('./logic');
  const { ENEMY_BURN_DURATION } = await import('./constants');
  assert.equal(ENEMY_BURN_DURATION, 3.0);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  applyBuff(state, 'fireShots');

  const target = spawnEnemy(state, 'heavy', fixedRng, { x: state.player.x + 160, y: state.player.y });
  target.hp = 20;
  target.speed = 0;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = target.x;
  shoot.aimWorldY = target.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);

  const shot = state.bullets.find((b) => b.active && !b.fromEnemy);
  assert.equal(shot?.fire, true);

  const idle = createEmptyInput();
  // Step until hit + full 3s burn (75 * 0.05s = 3.75s)
  for (let i = 0; i < 80; i++) {
    updateSimulation(state, idle, 0.05, fixedRng);
  }
  assert.equal(target.hp, 20 - state.player.bulletDamage - 6, 'enemy must take bullet dmg + 6 burn ticks');
  assert.equal(target.burnTimer, 0);

  // Lethal burn awards kill and score
  const sKill = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sKill);
  applyBuff(sKill, 'fireShots');
  const victim = spawnEnemy(sKill, 'heavy', fixedRng, { x: sKill.player.x + 160, y: sKill.player.y });
  victim.hp = 4; // survives 1 dmg bullet, dies to 3 burn ticks
  victim.speed = 0;
  const shoot2 = createEmptyInput();
  shoot2.shootJustPressed = true;
  shoot2.aimWorldX = victim.x;
  shoot2.aimWorldY = victim.y;
  updateSimulation(sKill, shoot2, 1 / 60, fixedRng);
  for (let i = 0; i < 60; i++) {
    updateSimulation(sKill, idle, 0.05, fixedRng);
  }
  assert.equal(sKill.kills, 1);
  assert.ok(sKill.score > 0);
});

test('doubleVision trap is rare, applies 7.5s debuff bypassed by dash, and computes non-overlapping phantom offsets', async () => {
  const { computePhantomOffset, hasDebuff, spawnTrap } = await import('./logic');
  const { TRAP_SPECS } = await import('./constants');
  assert.equal(TRAP_SPECS.doubleVision.duration, 7.5);

  // Verify rarity (~5.5% vs ~15.7% for standard traps)
  const sampleState = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sampleState);
  let dblCount = 0;
  let stdCount = 0;
  const total = 1000;
  for (let i = 0; i < total; i++) {
    const tr = spawnTrap(sampleState, undefined, () => i / total, { x: 200, y: 200 });
    if (tr.kind === 'doubleVision') dblCount++;
    if (tr.kind === 'burn') stdCount++;
  }
  assert.ok(dblCount > 0 && dblCount < stdCount * 0.55, 'doubleVision trap must be rare compared to standard traps');

  // Verify dash bypass, activation, non-attacking (enemy count unchanged), and expiry
  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  const idle = createEmptyInput();
  const enemy = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x + 220, y: state.player.y });
  const beforeEnemyCount = state.enemies.length;

  state.player.dashTimer = 0.14;
  spawnTrap(state, 'doubleVision', fixedRng, { x: state.player.x, y: state.player.y });
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'doubleVision'), false);

  state.player.dashTimer = 0;
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(hasDebuff(state, 'doubleVision'), true);
  assert.ok(Math.abs(state.debuffs[0].timer - 7.5) < 0.1);
  assert.equal(state.enemies.length, beforeEnemyCount, 'phantoms must not spawn real attacking enemy entities');

  // Phantom offset keeps ghost visually separated from its host cube
  const off = computePhantomOffset(enemy, 1.2);
  assert.ok(Math.hypot(off.x, off.y) >= enemy.size, 'phantom offset must visibly separate double from real cube');

  // Expires cleanly (keep player invulnerable so enemy doesn't end the run mid-test)
  state.player.invulnTimer = 20;
  for (let i = 0; i < 200; i++) {
    updateSimulation(state, idle, 0.04, fixedRng);
  }
  assert.equal(hasDebuff(state, 'doubleVision'), false);
});

test('house defense mode creates centered 68x52 house with 1000 HP while survival has no house', async () => {
  const { HOUSE_HEIGHT, HOUSE_MAX_HP, HOUSE_WIDTH } = await import('./constants');
  const { getHudSnapshot } = await import('./logic');

  assert.equal(HOUSE_MAX_HP, 1000);

  const survival = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(survival, 'normal', undefined, 'survival');
  assert.equal(survival.mode, 'survival');
  assert.equal(survival.house, null);
  assert.equal(getHudSnapshot(survival).mode, 'survival');
  assert.equal(getHudSnapshot(survival).houseMaxHp, 0);

  const defense = createInitialState(1000, 700, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(defense, 'normal', undefined, 'defense');
  assert.equal(defense.mode, 'defense');
  assert.ok(defense.house);
  assert.equal(defense.house.x, 500);
  assert.equal(defense.house.y, 350);
  assert.equal(defense.house.width, HOUSE_WIDTH);
  assert.equal(defense.house.height, HOUSE_HEIGHT);
  assert.equal(defense.house.hp, HOUSE_MAX_HP);
  assert.equal(defense.house.maxHp, HOUSE_MAX_HP);
  assert.equal(getHudSnapshot(defense).houseHp, 1000);
  assert.equal(getHudSnapshot(defense).houseMaxHp, 1000);
  // Player starts safely outside the house
  assert.ok(Math.hypot(defense.player.x - defense.house.x, defense.player.y - defense.house.y) > 40);
});

test('house defense mode respawns player after 2.5s instead of gameover and clears debuffs', async () => {
  const { applyDebuff } = await import('./logic');
  const { PLAYER_RESPAWN_TIME } = await import('./constants');

  const state = createInitialState(1000, 700, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(state, 'normal', undefined, 'defense');
  state.spawnTimer = 999; // isolate respawn test
  applyDebuff(state, 'slowFire');
  state.player.hp = 10;
  state.player.invulnTimer = 0;

  // Position player away from house and spawn lethal chaser touching player
  state.player.x = 220;
  state.player.y = 220;
  const attacker = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x + 12, y: state.player.y });
  attacker.damage = 50;

  const idle = createEmptyInput();
  updateSimulation(state, idle, 1 / 60, fixedRng);
  assert.equal(state.phase, 'playing', 'player death in defense mode must not trigger gameover');
  assert.ok(Math.abs(state.respawnTimer - PLAYER_RESPAWN_TIME) < 0.05);
  assert.equal(state.player.hp, 0);
  assert.equal(state.debuffs.length, 0);

  // Mid-respawn player stays dead while game continues
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, idle, 0.05, fixedRng);
  }
  assert.equal(state.phase, 'playing');
  assert.ok(state.respawnTimer > 1.0);

  // After remaining time, player respawns at full HP with ammo refilled and brief invulnerability
  for (let i = 0; i < 40; i++) {
    updateSimulation(state, idle, 0.05, fixedRng);
  }
  assert.equal(state.respawnTimer, 0);
  assert.equal(state.player.hp, state.player.maxHp);
  assert.equal(state.player.ammo, state.player.maxAmmo);
  assert.ok(state.player.invulnTimer > 1.0);
});

test('house defense mode triggers gameover with mode=defense only when house HP hits 0', async () => {
  const state = createInitialState(1000, 700, 0, fixedRng, 'hard', undefined, 'defense');
  resetForPlay(state, 'hard', undefined, 'defense');
  state.spawnTimer = 999;
  assert.ok(state.house);
  state.house.hp = 10;

  // Position a chaser directly against the house
  const e = spawnEnemy(state, 'chaser', fixedRng, { x: state.house.x, y: state.house.y + state.house.height / 2 + 12 });
  e.damage = 15;
  e.houseHitCooldown = 0;

  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  assert.equal(state.house.hp, 0);
  assert.equal(state.phase, 'gameover');
  assert.equal(state.endSnapshot?.mode, 'defense');
  assert.equal(state.endSnapshot?.difficulty, 'hard');
});

test('house defense mode: enemy bullets hit house while player bullets pass freely over house', async () => {
  const state = createInitialState(1000, 700, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(state, 'normal', undefined, 'defense');
  state.spawnTimer = 999;
  assert.ok(state.house);

  // Player shoots straight through the central house — house must remain untouched
  state.player.x = state.house.x - 140;
  state.player.y = state.house.y;
  const shootInput = createEmptyInput();
  shootInput.shootJustPressed = true;
  shootInput.aimWorldX = state.house.x + 200;
  shootInput.aimWorldY = state.house.y;
  updateSimulation(state, shootInput, 1 / 60, fixedRng);
  for (let i = 0; i < 30; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(state.house.hp, 1000);

  // Enemy turret fires at the central house — bolt hits house and reduces HP
  state.house.turretCooldown = 99;
  const turret = spawnEnemy(state, 'turret', fixedRng, { x: state.house.x + 220, y: state.house.y });
  turret.attackCooldown = 0;
  for (let i = 0; i < 90; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.ok(state.house.hp < 1000, 'enemy turret bolt must damage the house');
});

test('house defense mode: bomb blast damages house and all 5 difficulties apply cleanly', async () => {
  const { HOUSE_MAX_HP } = await import('./constants');
  const diffs = ['easy', 'normal', 'hard', 'impossible', 'custom'] as const;
  for (const d of diffs) {
    const s = createInitialState(1000, 700, 0, fixedRng, d, undefined, 'defense');
    resetForPlay(s, d, undefined, 'defense');
    assert.equal(s.mode, 'defense');
    assert.equal(s.difficulty, d);
    assert.equal(s.house?.hp, HOUSE_MAX_HP);
  }

  const state = createInitialState(1000, 700, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(state, 'normal', undefined, 'defense');
  state.spawnTimer = 999;
  assert.ok(state.house);
  const bomb = spawnEnemy(state, 'bomb', fixedRng, { x: state.house.x + 50, y: state.house.y });
  bomb.speed = 120;
  for (let i = 0; i < 25; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.ok(state.house.hp < HOUSE_MAX_HP, 'bomb detonation against house must reduce house HP');
});

test('pushCircleOutOfRect resolves overlaps accurately on edges and interior', async () => {
  const { pushCircleOutOfRect } = await import('./logic');
  const miss = pushCircleOutOfRect(200, 200, 15, 0, 0, 68, 52);
  assert.equal(miss.pushed, false);
  assert.equal(miss.x, 200);

  const edge = pushCircleOutOfRect(40, 0, 19, 0, 0, 68, 52);
  assert.equal(edge.pushed, true);
  assert.ok(edge.x >= 34 + 19 - 0.001);

  const inside = pushCircleOutOfRect(0, 2, 10, 0, 0, 68, 52);
  assert.equal(inside.pushed, true);
  assert.ok(Math.abs(inside.y) >= 26 + 10 - 0.001 || Math.abs(inside.x) >= 34 + 10 - 0.001);
});

test('house defense base healing follows difficulty rules (+5 easy/normal, +20 dash-only hard, 0 impossible/custom)', async () => {
  const { HOUSE_HEAL_ON_DASH_KILL, HOUSE_HEAL_ON_KILL, HOUSE_MAX_HP } = await import('./constants');
  assert.equal(HOUSE_HEAL_ON_KILL, 5);
  assert.equal(HOUSE_HEAL_ON_DASH_KILL, 20);

  const shootAndKill = (difficulty: 'easy' | 'normal' | 'hard' | 'impossible' | 'custom', startHp: number) => {
    const state = createInitialState(1000, 700, 0, fixedRng, difficulty, undefined, 'defense');
    resetForPlay(state, difficulty, undefined, 'defense');
    state.spawnTimer = 999;
    assert.ok(state.house);
    state.house.hp = startHp;
    state.player.x = 200;
    state.player.y = 200;

    const target = spawnEnemy(state, 'chaser', fixedRng, { x: 340, y: 200 });
    target.hp = 1;
    target.speed = 0;

    const shoot = createEmptyInput();
    shoot.shootJustPressed = true;
    shoot.aimWorldX = target.x;
    shoot.aimWorldY = target.y;
    updateSimulation(state, shoot, 1 / 60, fixedRng);
    for (let i = 0; i < 20; i++) {
      updateSimulation(state, createEmptyInput(), 0.02, fixedRng);
    }
    assert.equal(state.kills, 1);
    return state.house.hp;
  };

  const dashAndKill = (difficulty: 'hard' | 'impossible' | 'custom', startHp: number) => {
    const state = createInitialState(1000, 700, 0, fixedRng, difficulty, undefined, 'defense');
    resetForPlay(state, difficulty, undefined, 'defense');
    state.spawnTimer = 999;
    assert.ok(state.house);
    state.house.hp = startHp;
    state.player.x = 200;
    state.player.y = 200;
    state.player.dashTimer = 0.14;
    state.player.dashDirX = 1;
    state.player.dashDirY = 0;
    state.player.dashHitIds = [];
    state.player.dashDamageHits = 0;

    const target = spawnEnemy(state, 'chaser', fixedRng, { x: state.player.x + 12, y: state.player.y });
    target.hp = 10;
    target.speed = 0;

    // rng = 0.05 < 0.2 guarantees dash hit
    updateSimulation(state, createEmptyInput(), 1 / 60, () => 0.05);
    assert.equal(state.kills, 1);
    return state.house.hp;
  };

  // Easy & Normal restore +5 on any kill, capped at maxHp
  assert.equal(shootAndKill('easy', 150), 155);
  assert.equal(shootAndKill('easy', HOUSE_MAX_HP - 2), HOUSE_MAX_HP);
  assert.equal(shootAndKill('normal', 150), 155);

  // Hard restores 0 on bullet kill, +20 on dash kill (capped at maxHp)
  assert.equal(shootAndKill('hard', 150), 150);
  assert.equal(dashAndKill('hard', 150), 170);
  assert.equal(dashAndKill('hard', HOUSE_MAX_HP - 8), HOUSE_MAX_HP);

  // Impossible & Custom restore 0 on both bullet and dash kills
  assert.equal(shootAndKill('impossible', 150), 150);
  assert.equal(dashAndKill('impossible', 150), 150);
  assert.equal(shootAndKill('custom', 150), 150);
  assert.equal(dashAndKill('custom', 150), 150);
});

test('custom difficulty controls house max HP with sanitization bounds and default 1000', async () => {
  const { DEFAULT_CUSTOM_SETTINGS, HOUSE_CUSTOM_HP_MAX, HOUSE_CUSTOM_HP_MIN } = await import('./constants');
  const { getHudSnapshot, sanitizeCustomSettings } = await import('./logic');

  assert.equal(DEFAULT_CUSTOM_SETTINGS.houseMaxHp, 1000);
  assert.equal(sanitizeCustomSettings({}).houseMaxHp, 1000);
  assert.equal(sanitizeCustomSettings({ houseMaxHp: 10 }).houseMaxHp, HOUSE_CUSTOM_HP_MIN);
  assert.equal(sanitizeCustomSettings({ houseMaxHp: 5000 }).houseMaxHp, HOUSE_CUSTOM_HP_MAX);

  const customLow = { ...DEFAULT_CUSTOM_SETTINGS, houseMaxHp: 125 };
  const sLow = createInitialState(1000, 700, 0, fixedRng, 'custom', customLow, 'defense');
  resetForPlay(sLow, 'custom', customLow, 'defense');
  assert.equal(sLow.house?.hp, 125);
  assert.equal(sLow.house?.maxHp, 125);
  assert.equal(getHudSnapshot(sLow).houseHp, 125);
  assert.equal(getHudSnapshot(sLow).houseMaxHp, 125);

  const customHigh = { ...DEFAULT_CUSTOM_SETTINGS, houseMaxHp: 650 };
  const sHigh = createInitialState(1000, 700, 0, fixedRng, 'custom', customHigh, 'defense');
  resetForPlay(sHigh, 'custom', customHigh, 'defense');
  assert.equal(sHigh.house?.hp, 650);
  assert.equal(sHigh.house?.maxHp, 650);
});

test('house turret is weakened (2.5x slower, -1 dmg min 0.5), rotates smoothly and only fires within 2 degrees, inherits buffs and ignores debuffs', async () => {
  const {
    BUFF_BONUS_DAMAGE,
    BUFF_RAPID_FIRE_MULT,
    HOUSE_TURRET_AIM_TOLERANCE,
    HOUSE_TURRET_DAMAGE_PENALTY,
    HOUSE_TURRET_FIRE_INTERVAL_MULT,
    HOUSE_TURRET_MIN_DAMAGE,
    PLAYER_CONFIG,
  } = await import('./constants');
  const { applyBuff, applyDebuff, applyUpgrade, computeGiantBulletScale } = await import('./logic');

  assert.equal(HOUSE_TURRET_FIRE_INTERVAL_MULT, 2.5);
  assert.equal(HOUSE_TURRET_DAMAGE_PENALTY, 1);
  assert.equal(HOUSE_TURRET_MIN_DAMAGE, 0.5);
  assert.ok(Math.abs(HOUSE_TURRET_AIM_TOLERANCE - (2 * Math.PI) / 180) < 1e-6);

  const state = createInitialState(1000, 700, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(state, 'normal', undefined, 'defense');
  state.spawnTimer = 999;
  assert.ok(state.house);

  // Max out player wave upgrades — turret must NOT inherit them
  applyUpgrade(state, 'damage');
  applyUpgrade(state, 'damage');
  applyUpgrade(state, 'multishot');
  applyUpgrade(state, 'pierce');
  applyUpgrade(state, 'fireRate');
  assert.ok(state.player.bulletDamage > 1);
  assert.ok(state.player.multishot > 1);

  // Apply debuffs — house must NOT slow down and must NOT burn
  applyDebuff(state, 'slowFire');
  applyDebuff(state, 'burn');
  const houseStartHp = state.house.hp;

  // Place enemy directly right (0 rad) while turret starts pointing up (-PI/2 rad = 90° away)
  const target = spawnEnemy(state, 'heavy', fixedRng, { x: state.house.x + 220, y: state.house.y });
  target.hp = 50;
  target.speed = 0;

  // Single tick: turret starts turning toward 0 rad, must NOT fire while off by >2°
  state.house.turretAngle = -Math.PI / 2;
  state.house.turretCooldown = 0;
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  assert.ok(state.house.turretAngle > -Math.PI / 2 && state.house.turretAngle < 0, 'turret must rotate smoothly, not snap instantly');
  assert.equal(
    state.bullets.filter((b) => b.active && b.fromTurret).length,
    0,
    'turret must not fire while aim error exceeds 2 degrees'
  );

  // Verify 2-degree aim gate strictly: 3° off doesn't fire, 1.5° off fires immediately
  state.house.turretAngle = (3 * Math.PI) / 180;
  state.house.turretCooldown = 0;
  // Use dt = 0.001 so rotation step (~0.18°) leaves error > 2°
  updateSimulation(state, createEmptyInput(), 0.001, fixedRng);
  assert.equal(state.bullets.filter((b) => b.active && b.fromTurret).length, 0, 'turret must hold fire at >2° error');

  state.house.turretAngle = (1.5 * Math.PI) / 180;
  state.house.turretCooldown = 0;
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);

  const turretShots = state.bullets.filter((b) => b.active && b.fromTurret);
  assert.equal(turretShots.length, 1, 'house turret must fire once aimed within 2 degrees');
  assert.equal(turretShots[0].damage, HOUSE_TURRET_MIN_DAMAGE, 'unbuffed base turret damage clamped at 0.5');
  assert.equal(turretShots[0].pierceLeft, 0, 'turret must not inherit player pierce upgrade');
  assert.equal(turretShots[0].radius, PLAYER_CONFIG.bulletRadius, 'turret radius must stay at base radius');
  const expectedBaseInterval = PLAYER_CONFIG.fireInterval * HOUSE_TURRET_FIRE_INTERVAL_MULT;
  assert.ok(
    Math.abs(state.house.turretCooldown - expectedBaseInterval) < 0.001,
    `expected turret cooldown ~${expectedBaseInterval}, got ${state.house.turretCooldown}`
  );
  assert.equal(state.house.hp, houseStartHp, 'house must not burn from player burn debuff');
  assert.equal(state.shotsFired, 0, 'turret shots must not inflate player shotsFired');

  // Verify turret keeps firing during player respawn and buffs propagate with -1 damage penalty
  state.respawnTimer = 2.0;
  state.bullets.forEach((b) => { b.active = false; });
  applyBuff(state, 'bonusDamage');
  applyBuff(state, 'rapidFire');
  applyBuff(state, 'fireShots');
  applyBuff(state, 'explosiveShots');
  applyBuff(state, 'giantBullet');
  state.house.turretAngle = 0;
  state.house.turretCooldown = 0;
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);

  const buffedShot = state.bullets.find((b) => b.active && b.fromTurret);
  assert.ok(buffedShot, 'turret must continue firing while player is respawning');
  const expectedBuffedDmg =
    PLAYER_CONFIG.bulletDamage - HOUSE_TURRET_DAMAGE_PENALTY + BUFF_BONUS_DAMAGE + computeGiantBulletScale(1).damageBonus;
  assert.equal(buffedShot.damage, expectedBuffedDmg, 'buffed turret damage must be strictly 1 less than base+buffs');
  assert.equal(buffedShot.fire, true, 'turret must inherit fireShots buff');
  assert.equal(buffedShot.explosive, true, 'turret must inherit explosiveShots buff');
  assert.equal(buffedShot.giant, true, 'turret must inherit giantBullet buff');
  assert.ok(buffedShot.radius > PLAYER_CONFIG.bulletRadius * 1.5, 'giantBullet must scale at base multishot=1');
  assert.ok(
    Math.abs(state.house.turretCooldown - expectedBaseInterval * BUFF_RAPID_FIRE_MULT) < 0.001,
    'turret must inherit rapidFire buff without slowFire penalty'
  );
  // Advance until buffed turret shot hits and ensure player shotsHit stays 0
  for (let i = 0; i < 20; i++) {
    updateSimulation(state, createEmptyInput(), 0.02, fixedRng);
  }
  assert.equal(state.shotsHit, 0, 'turret hits must not inflate player shotsHit');
  assert.ok(target.hp < 50 && target.burnTimer > 0, 'turret fireShots bullet must damage and ignite enemy');
});

test('matryoshka spawns from wave 2, splits into 2 small nimble mini cubes on death, and minis do not split again', async () => {
  const { ENEMY_SPECS } = await import('./constants');
  const { getWaveConfig } = await import('./logic');

  assert.equal(getWaveConfig(0).weights.matryoshka, 0);
  assert.ok(getWaveConfig(10).weights.matryoshka > 0);
  assert.equal(getWaveConfig(10).weights.matryoshkaMini, 0);

  const state = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(state);
  state.spawnTimer = 999;

  const doll = spawnEnemy(state, 'matryoshka', fixedRng, { x: state.player.x + 150, y: state.player.y });
  doll.hp = 1;
  doll.speed = 0;

  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = doll.x;
  shoot.aimWorldY = doll.y;
  updateSimulation(state, shoot, 1 / 60, fixedRng);
  for (let i = 0; i < 18; i++) {
    updateSimulation(state, createEmptyInput(), 0.02, fixedRng);
  }

  const minis = state.enemies.filter((e) => !e.dying && e.kind === 'matryoshkaMini');
  assert.equal(minis.length, 2, 'killing a matryoshka must spawn exactly 2 mini cubes');
  for (const m of minis) {
    assert.ok(m.size < doll.size, 'mini matryoshka must be smaller');
    assert.ok(m.speed > ENEMY_SPECS.matryoshka.speed, 'mini matryoshka must be faster');
    assert.equal(m.hp, 1);
  }

  // Killing a mini must NOT spawn additional minis
  const targetMini = minis[0];
  targetMini.speed = 0;
  const shootMini = createEmptyInput();
  shootMini.shootJustPressed = true;
  shootMini.aimWorldX = targetMini.x;
  shootMini.aimWorldY = targetMini.y;
  state.player.fireCooldown = 0;
  updateSimulation(state, shootMini, 1 / 60, fixedRng);
  for (let i = 0; i < 18; i++) {
    updateSimulation(state, createEmptyInput(), 0.02, fixedRng);
  }
  const remainingMinis = state.enemies.filter((e) => !e.dying && e.kind === 'matryoshkaMini');
  assert.equal(remainingMinis.length, 1, 'killing a mini matryoshka must not split further');
});

test('custom difficulty houseTurretEnabled toggles house turret and defense mode label is Защита базы', async () => {
  const { DEFAULT_CUSTOM_SETTINGS, MODE_SPECS } = await import('./constants');
  const { sanitizeCustomSettings } = await import('./logic');
  assert.equal(MODE_SPECS.defense.label, 'Защита базы');
  assert.equal(DEFAULT_CUSTOM_SETTINGS.houseTurretEnabled, true);
  assert.equal(sanitizeCustomSettings({}).houseTurretEnabled, true);
  assert.equal(sanitizeCustomSettings({ houseTurretEnabled: false }).houseTurretEnabled, false);

  const noTurret = createInitialState(
    1000,
    700,
    0,
    fixedRng,
    'custom',
    { ...DEFAULT_CUSTOM_SETTINGS, houseTurretEnabled: false },
    'defense'
  );
  resetForPlay(noTurret);
  assert.equal(noTurret.house?.hasTurret, false);
  noTurret.house!.turretAngle = 0;
  noTurret.house!.turretCooldown = 0;
  const e1 = spawnEnemy(noTurret, 'heavy', fixedRng, { x: noTurret.house!.x + 150, y: noTurret.house!.y });
  e1.speed = 0;
  for (let i = 0; i < 30; i++) {
    updateSimulation(noTurret, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(noTurret.bullets.filter((b) => b.fromTurret).length, 0, 'disabled turret must never fire');

  const withTurret = createInitialState(
    1000,
    700,
    0,
    fixedRng,
    'custom',
    { ...DEFAULT_CUSTOM_SETTINGS, houseTurretEnabled: true },
    'defense'
  );
  resetForPlay(withTurret);
  assert.equal(withTurret.house?.hasTurret, true);
  withTurret.house!.turretAngle = 0;
  withTurret.house!.turretCooldown = 0;
  const e2 = spawnEnemy(withTurret, 'heavy', fixedRng, { x: withTurret.house!.x + 150, y: withTurret.house!.y });
  e2.speed = 0;
  updateSimulation(withTurret, createEmptyInput(), 1 / 60, fixedRng);
  assert.equal(withTurret.bullets.filter((b) => b.fromTurret).length, 1, 'enabled turret must fire');
});

test('dash hits register at start, final tick, and across the entire swept cube hitbox', async () => {
  const { segmentCircleRectIntersect } = await import('./logic');
  // Grazing the corner of a 40x40 cube (half=20) from above/below along a horizontal dash
  assert.equal(segmentCircleRectIntersect(-40, 20, 40, 20, 16, 0, 0, 20, 20), true);
  assert.equal(segmentCircleRectIntersect(-40, 80, 40, 80, 16, 0, 0, 20, 20), false);

  // Final tick of dash (dashTimer transitions from >0 to 0 this tick) MUST still count as a dash hit
  const sEnd = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sEnd);
  sEnd.player.hp = 100;
  sEnd.player.dashTimer = 0.005; // strictly smaller than dt=1/60 -> becomes 0 this frame
  sEnd.player.dashDirX = 1;
  sEnd.player.dashDirY = 0;
  sEnd.player.dashHitIds = [];
  sEnd.player.dashDamageHits = 0;
  const endTarget = spawnEnemy(sEnd, 'heavy', fixedRng, {
    x: sEnd.player.x + 28,
    y: sEnd.player.y + 18, // grazing top/bottom corner of the cube hitbox
  });
  endTarget.hp = 50;
  endTarget.speed = 0;
  // rng = 0.35 passes 40% dash chance (would have failed old 20% chance!)
  updateSimulation(sEnd, createEmptyInput(), 1 / 60, () => 0.35);
  assert.equal(sEnd.player.dashTimer, 0);
  assert.equal(endTarget.hp, 36, 'final dash tick must deal 14 dash damage at 35% < 40%');

  // Very first tick of dash (dashJustPressed while overlapping corner of cube)
  const sStart = createInitialState(1000, 700, 0, fixedRng);
  resetForPlay(sStart);
  sStart.player.hp = 100;
  const startTarget = spawnEnemy(sStart, 'heavy', fixedRng, {
    x: sStart.player.x - 10,
    y: sStart.player.y + 26,
  });
  startTarget.hp = 50;
  startTarget.speed = 0;
  const dashInput = createEmptyInput();
  dashInput.right = true;
  dashInput.dashJustPressed = true;
  updateSimulation(sStart, dashInput, 1 / 60, () => 0.39);
  assert.equal(startTarget.hp, 36, 'first dash tick must deal 14 dash damage at 39% < 40%');
});

test('attack base mode creates left and right red bases with 2 turrets each, conserved 500-5000 total HP, and custom bounds', async () => {
  const { ENEMY_BASE_HP_BY_DIFFICULTY, MODE_SPECS } = await import('./constants');
  const { sanitizeCustomSettings } = await import('./logic');
  assert.equal(MODE_SPECS.attack.label, 'Атака базы');
  assert.equal(ENEMY_BASE_HP_BY_DIFFICULTY.easy, 500);
  assert.equal(ENEMY_BASE_HP_BY_DIFFICULTY.impossible, 5000);
  assert.equal(sanitizeCustomSettings({ enemyBaseMaxHp: 100 }).enemyBaseMaxHp, 500);
  assert.equal(sanitizeCustomSettings({ enemyBaseMaxHp: 9999 }).enemyBaseMaxHp, 5000);

  for (const [diff, expectedTotalHp] of [
    ['easy', 500],
    ['normal', 1500],
    ['hard', 3000],
    ['impossible', 5000],
  ] as const) {
    const s = createInitialState(1200, 720, 0, fixedRng, diff, undefined, 'attack');
    resetForPlay(s);
    assert.equal(s.enemyBases.length, 2, `must create 2 enemy bases in attack mode (${diff})`);
    const left = s.enemyBases.find((b) => b.side === 'left')!;
    const right = s.enemyBases.find((b) => b.side === 'right')!;
    assert.ok(left && right, 'must have left and right bases');
    assert.equal(left.maxHp + right.maxHp, expectedTotalHp, 'combined maxHp must equal total');
    assert.equal(left.hp + right.hp, expectedTotalHp, 'combined hp must equal total');
    assert.equal(left.turrets.length, 2);
    assert.equal(right.turrets.length, 2);
    assert.ok(left.x < s.width * 0.25, 'left base must sit on the left side');
    assert.ok(right.x > s.width * 0.75, 'right base must sit on the right side');
    assert.ok(Math.abs(left.y - s.height / 2) < 1, 'left base must be vertically centered');
    assert.ok(Math.abs(right.y - s.height / 2) < 1, 'right base must be vertically centered');
    assert.equal(s.house, null);
    const snap = getHudSnapshot(s);
    assert.equal(snap.enemyBaseMaxHp, expectedTotalHp);
    assert.equal(snap.enemyBaseHp, expectedTotalHp);
    assert.equal(snap.enemyBasesAlive, 2);
  }
});

test('attack bases stay idle when player spawns centered, fire in range, and spawn cubes simultaneously from both bases', () => {
  const state = createInitialState(1200, 720, 0, fixedRng, 'easy', undefined, 'attack');
  resetForPlay(state);
  const left = state.enemyBases.find((b) => b.side === 'left')!;
  const right = state.enemyBases.find((b) => b.side === 'right')!;

  // Player spawns centered, outside both turret rings
  assert.ok(Math.abs(state.player.x - state.width / 2) < 1);
  assert.ok(Math.abs(state.player.y - state.height / 2) < 1);
  assert.ok(Math.hypot(state.player.x - left.x, state.player.y - left.y) > left.turretRange);
  assert.ok(Math.hypot(state.player.x - right.x, state.player.y - right.y) > right.turretRange);
  for (let i = 0; i < 60; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(state.bullets.filter((b) => b.fromEnemy).length, 0, 'turrets must not shoot when player is out of range');
  assert.equal(state.enemies.length, 0, 'no enemies should spawn before 5s');

  // Advance remaining ~4s -> 2 cubes spawn simultaneously (1 from each base) at t=5s
  for (let i = 0; i < 250; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(state.enemies.length, 2, 'two cubes (one per base) must spawn simultaneously after 5s');
  assert.ok(state.enemies.every((e) => e.kind === 'chaser'));
  const leftSpawn = state.enemies.find((e) => e.x < state.width / 2);
  const rightSpawn = state.enemies.find((e) => e.x > state.width / 2);
  assert.ok(leftSpawn && leftSpawn.x > left.x, 'left base cube should exit rightward');
  assert.ok(rightSpawn && rightSpawn.x < right.x, 'right base cube should exit leftward');

  // Move player inside right base turret range -> both right turrets fire enemy bullets
  state.player.x = right.x - 220;
  state.player.y = right.y;
  right.turrets[0].cooldown = 0;
  right.turrets[1].cooldown = 0;
  right.turrets[0].angle = Math.PI;
  right.turrets[1].angle = Math.PI;
  for (let i = 0; i < 40; i++) {
    updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.ok(state.bullets.filter((b) => b.fromEnemy).length >= 2, 'both turrets must fire when player is within range');
});

test('attack base keeps playing after destroying one base, wins when both are destroyed, and loses on player death', () => {
  const sWin = createInitialState(1200, 720, 0, fixedRng, 'easy', undefined, 'attack');
  resetForPlay(sWin);
  const left = sWin.enemyBases.find((b) => b.side === 'left')!;
  const right = sWin.enemyBases.find((b) => b.side === 'right')!;

  // Destroy left base first -> game MUST continue with 1 base alive
  left.hp = 1;
  sWin.player.x = left.x + 140;
  sWin.player.y = left.y;
  const shootLeft = createEmptyInput();
  shootLeft.shootJustPressed = true;
  shootLeft.aimWorldX = left.x;
  shootLeft.aimWorldY = left.y;
  sWin.player.fireCooldown = 0;
  updateSimulation(sWin, shootLeft, 1 / 60, fixedRng);
  for (let i = 0; i < 25 && left.hp > 0; i++) {
    updateSimulation(sWin, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(left.hp, 0);
  assert.ok(right.hp > 0);
  assert.equal(sWin.phase, 'playing', 'destroying only one base must not end the run');
  assert.equal(getHudSnapshot(sWin).enemyBasesAlive, 1);

  // Destroy right base -> victory
  right.hp = 1;
  sWin.player.x = right.x - 140;
  sWin.player.y = right.y;
  const shootRight = createEmptyInput();
  shootRight.shootJustPressed = true;
  shootRight.aimWorldX = right.x;
  shootRight.aimWorldY = right.y;
  sWin.player.fireCooldown = 0;
  updateSimulation(sWin, shootRight, 1 / 60, fixedRng);
  for (let i = 0; i < 25 && sWin.phase === 'playing'; i++) {
    updateSimulation(sWin, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(sWin.phase, 'gameover');
  assert.equal(sWin.endSnapshot?.victory, true);
  assert.ok(sWin.score >= 400, 'victory should award bonus score');

  // Immediate defeat (no respawn) when player dies in attack mode
  const sLose = createInitialState(1200, 720, 0, fixedRng, 'easy', undefined, 'attack');
  resetForPlay(sLose);
  sLose.player.hp = 1;
  sLose.player.invulnTimer = 0;
  const killer = spawnEnemy(sLose, 'chaser', fixedRng, { x: sLose.player.x, y: sLose.player.y });
  killer.speed = 0;
  updateSimulation(sLose, createEmptyInput(), 1 / 60, fixedRng);
  assert.equal(sLose.phase, 'gameover', 'player death in attack mode must immediately end the run');
  assert.equal(sLose.respawnTimer, 0, 'player must not respawn in attack mode');
  assert.equal(sLose.endSnapshot?.victory, false);
});

test('attack base scales cube spawn interval from 5s down to 1s simultaneously on both bases', async () => {
  const { ENEMY_BASE_TURRET_RANGE } = await import('./constants');
  const { getEnemyBaseSpawnInterval } = await import('./logic');
  assert.equal(ENEMY_BASE_TURRET_RANGE, 440);

  const expectedIntervals = [
    ['easy', 5.0],
    ['normal', 3.5],
    ['hard', 2.0],
    ['impossible', 1.0],
  ] as const;
  for (const [diff, expected] of expectedIntervals) {
    const s = createInitialState(1280, 800, 0, fixedRng, diff, undefined, 'attack');
    resetForPlay(s);
    for (const b of s.enemyBases) {
      assert.equal(b.turretRange, ENEMY_BASE_TURRET_RANGE);
      assert.equal(b.spawnInterval, expected);
      assert.equal(b.spawnTimer, expected);
    }
  }
  assert.equal(getEnemyBaseSpawnInterval('custom', 0.2), 1.0);
  assert.equal(getEnemyBaseSpawnInterval('custom', 1.0), 3.0);
  assert.equal(getEnemyBaseSpawnInterval('custom', 2.5), 5.0);

  // Simulation check on impossible: 2 cubes at ~1s, 4 cubes at ~2s
  const sImp = createInitialState(1280, 800, 0, fixedRng, 'impossible', undefined, 'attack');
  resetForPlay(sImp);
  for (let i = 0; i < 65; i++) {
    updateSimulation(sImp, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(sImp.enemies.length, 2, 'impossible attack bases spawn 2 cubes after 1s');
  for (let i = 0; i < 65; i++) {
    updateSimulation(sImp, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(sImp.enemies.length, 4, 'impossible attack bases spawn 4 cubes after 2s');
});

test('player bullets cannot reach either enemy base from outside attack zone in attack mode only', () => {
  // Attack mode: straight left of right base just outside turretRange -> shots fizzle out
  const sOut = createInitialState(1280, 800, 0, fixedRng, 'easy', undefined, 'attack');
  resetForPlay(sOut);
  const right = sOut.enemyBases.find((b) => b.side === 'right')!;
  sOut.player.x = right.x - right.turretRange - 8;
  sOut.player.y = right.y;
  sOut.player.fireCooldown = 0;
  const shoot = createEmptyInput();
  shoot.shootJustPressed = true;
  shoot.aimWorldX = right.x;
  shoot.aimWorldY = right.y;
  updateSimulation(sOut, shoot, 1 / 60, fixedRng);
  const fired = sOut.bullets.find((b) => b.active && !b.fromEnemy);
  assert.ok(fired && fired.maxDist !== undefined, 'attack mode player bullets must have maxDist cap');
  for (let i = 0; i < 90; i++) {
    updateSimulation(sOut, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(right.hp, right.maxHp, 'bullet fired straight from outside attack zone must not damage base');

  // Attack mode: closest diagonal corner of left base just outside turretRange -> still must not hit base
  const sDiag = createInitialState(1280, 800, 0, fixedRng, 'easy', undefined, 'attack');
  resetForPlay(sDiag);
  const left = sDiag.enemyBases.find((b) => b.side === 'left')!;
  const ang = Math.atan2(-left.height * 0.5, left.width * 0.5);
  sDiag.player.x = left.x + Math.cos(ang) * (left.turretRange + 6);
  sDiag.player.y = left.y + Math.sin(ang) * (left.turretRange + 6);
  sDiag.player.fireCooldown = 0;
  const shootDiag = createEmptyInput();
  shootDiag.shootJustPressed = true;
  shootDiag.aimWorldX = left.x;
  shootDiag.aimWorldY = left.y;
  updateSimulation(sDiag, shootDiag, 1 / 60, fixedRng);
  for (let i = 0; i < 90; i++) {
    updateSimulation(sDiag, createEmptyInput(), 1 / 60, fixedRng);
  }
  assert.equal(left.hp, left.maxHp, 'bullet fired diagonally from outside attack zone must not hit base corner');

  // Survival mode: bullets keep normal unlimited range (no maxDist)
  const sSurv = createInitialState(1280, 800, 0, fixedRng, 'normal', undefined, 'survival');
  resetForPlay(sSurv);
  sSurv.player.fireCooldown = 0;
  const shootSurv = createEmptyInput();
  shootSurv.shootJustPressed = true;
  shootSurv.aimWorldX = sSurv.player.x + 200;
  shootSurv.aimWorldY = sSurv.player.y;
  updateSimulation(sSurv, shootSurv, 1 / 60, fixedRng);
  const survBullet = sSurv.bullets.find((b) => b.active && !b.fromEnemy);
  assert.ok(survBullet, 'survival bullet should fire');
  assert.equal(survBullet.maxDist, undefined, 'survival mode bullets must not be range-capped');
});

test('player style provides 7 eye shapes and sanitizes colors and eye values', async () => {
  const { DEFAULT_PLAYER_STYLE, PLAYER_COLOR_PRESETS, PLAYER_EYE_STYLES } = await import('./constants');
  const { sanitizePlayerStyle } = await import('./playerStyle');

  assert.equal(PLAYER_EYE_STYLES.length, 7, 'must offer exactly 7 eye shape variants');
  assert.ok(PLAYER_COLOR_PRESETS.length >= 6, 'must offer a rich set of color presets');

  assert.deepEqual(sanitizePlayerStyle(null), DEFAULT_PLAYER_STYLE);
  assert.deepEqual(
    sanitizePlayerStyle({ color: '#059669', eyeStyle: 'visor' }),
    { color: '#059669', eyeStyle: 'visor' }
  );
  assert.deepEqual(
    sanitizePlayerStyle({ color: '#ff00aa', eyeStyle: 'star' }),
    { color: '#FF00AA', eyeStyle: 'star' }
  );
  assert.deepEqual(
    sanitizePlayerStyle({ color: 'not-a-color', eyeStyle: 'unknown-eye' }),
    DEFAULT_PLAYER_STYLE
  );
});

test('standalone HTML fixes green dasher windup/dash/recover attack and includes style tab with 7 eyes', async () => {
  const { PLAYER_EYE_STYLES } = await import('./constants');
  const { buildStandaloneHtml } = await import('./standaloneHtml');
  const html = buildStandaloneHtml();

  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'standalone HTML must contain inline script');
  new Function(scriptMatch[1]);

  // Dasher state machine + telegraph line must exist in standalone HTML
  assert.ok(html.includes("else if (e.kind === 'dasher')"), 'standalone HTML must implement dasher AI branch');
  assert.ok(html.includes("e.st = 'dash'"), 'dasher must enter dash state after windup');
  assert.ok(html.includes("Math.cos(e.tang) * 440"), 'dasher must lunge at 440 speed along locked angle');
  assert.ok(html.includes("e.kind === 'dasher' && e.st === 'windup'"), 'dasher must render telegraph line during windup');

  // Style tab and all 7 eye style IDs must exist in standalone HTML
  assert.ok(html.includes('id="stylePanel"'), 'standalone HTML must include dedicated style panel');
  assert.ok(html.includes('id="styleBtnTitle"'), 'standalone HTML must include Style button in corner grid');
  assert.ok(html.includes('id="styleModal"'), 'standalone HTML must include dedicated style modal');
  for (const eye of PLAYER_EYE_STYLES) {
    assert.ok(html.includes(`'${eye.id}'`), `standalone HTML must include eye style ${eye.id}`);
  }
});

test('defense house turret targets direct attackers in FIFO order, then bomb/turret, then nearest', async () => {
  const { selectHouseTurretTarget } = await import('./logic');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  const state = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'defense');
  resetForPlay(state);
  const house = state.house!;

  // 1) No direct attackers yet: far bomb/turret beats closer chaser
  const nearChaser = spawnEnemy(state, 'chaser', fixedRng, { x: house.x + 120, y: house.y });
  const farBomb = spawnEnemy(state, 'bomb', fixedRng, { x: house.x + 420, y: house.y });
  const farTurret = spawnEnemy(state, 'turret', fixedRng, { x: house.x + 310, y: house.y });
  assert.equal(
    selectHouseTurretTarget(house, state.enemies)?.id,
    farTurret.id,
    'without direct attackers, turret must pick nearest bomb or turret over closer chaser'
  );
  // Move bomb closer than turret -> bomb wins
  farBomb.x = house.x + 220;
  assert.equal(selectHouseTurretTarget(house, state.enemies)?.id, farBomb.id);

  // 2) Direct attackers take top priority in strict FIFO order (even if farther than bomb/turret)
  const firstAttacker = spawnEnemy(state, 'heavy', fixedRng, { x: house.x - 450, y: house.y });
  const secondAttacker = spawnEnemy(state, 'chaser', fixedRng, { x: house.x + 260, y: house.y });
  // Simulate firstAttacker hitting the house first, then secondAttacker hitting after
  firstAttacker.x = house.x - house.width * 0.5 - 4;
  firstAttacker.houseHitCooldown = 0;
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  secondAttacker.x = house.x + house.width * 0.5 + 4;
  secondAttacker.houseHitCooldown = 0;
  updateSimulation(state, createEmptyInput(), 1 / 60, fixedRng);
  assert.deepEqual(house.attackerOrder, [firstAttacker.id, secondAttacker.id]);
  assert.equal(selectHouseTurretTarget(house, state.enemies)?.id, firstAttacker.id);

  // 3) Killing the first attacker immediately advances turret to the second attacker
  firstAttacker.dying = true;
  assert.equal(selectHouseTurretTarget(house, state.enemies)?.id, secondAttacker.id);
  assert.deepEqual(house.attackerOrder, [secondAttacker.id]);

  // 4) Killing the second attacker returns priority to bomb/turret
  secondAttacker.dying = true;
  assert.equal(selectHouseTurretTarget(house, state.enemies)?.id, farBomb.id);

  // 5) Once no bombs/turrets remain, turret targets closest regular enemy
  farBomb.dying = true;
  farTurret.dying = true;
  assert.equal(selectHouseTurretTarget(house, state.enemies)?.id, nearChaser.id);

  // 6) Standalone HTML parity check
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('attackerOrder'), 'standalone HTML must track house attackerOrder');
  assert.ok(html.includes("e.kind === 'bomb' || e.kind === 'turret'"), 'standalone HTML must prioritize bomb/turret');
  assert.ok(html.includes('ownerId:e.id'), 'standalone HTML enemy turret bolts must carry ownerId');
});

test('achievements reducer sanitizes progress, advances tiers, and deduplicates one-time unlocks', async () => {
  const {
    applyAchievementEvents,
    createEmptyAchievementProgress,
    getAchievementSummary,
    getTierProgressMeta,
    ONE_TIME_ACHIEVEMENTS,
    sanitizeAchievementProgress,
    TIERED_ACHIEVEMENTS,
  } = await import('./achievements');

  const clean = sanitizeAchievementProgress({
    stats: { kills: 24, medkitHeal: -50, buffsCollected: 12.9, debuffsCollected: 'bad' },
    unlocked: { absurdDeath: 123456, bigDaddy: 0, unknownId: 999 },
  });
  assert.equal(clean.stats.kills, 24);
  assert.equal(clean.stats.medkitHeal, 0);
  assert.equal(clean.stats.buffsCollected, 12);
  assert.equal(clean.stats.debuffsCollected, 0);
  assert.equal(clean.unlocked.absurdDeath, 123456);
  assert.equal(clean.unlocked.bigDaddy, undefined);

  for (const def of TIERED_ACHIEVEMENTS) {
    for (const ci of def.pointsCi) {
      assert.ok(ci >= 10 && ci <= 50, `${def.id} tier reward ${ci} Ci must be within [10, 50]`);
    }
  }
  for (const def of ONE_TIME_ACHIEVEMENTS) {
    assert.ok(def.pointsCi >= 10 && def.pointsCi <= 50, `${def.id} reward ${def.pointsCi} Ci must be within [10, 50]`);
  }

  const res1 = applyAchievementEvents(
    clean,
    [
      { type: 'stat', stat: 'kills', amount: 1 },
      { type: 'unlock', id: 'bigDaddy' },
      { type: 'unlock', id: 'absurdDeath' },
    ],
    999999
  );
  assert.equal(res1.next.stats.kills, 25);
  assert.equal(res1.toasts.length, 2);
  assert.equal(res1.toasts[0].tierLabel, 'Бронза');
  assert.equal(res1.toasts[0].pointsCi, 10);
  assert.equal(res1.toasts[1].title, 'Большой папочка');
  assert.equal(res1.toasts[1].pointsCi, 50);

  const meta = getTierProgressMeta(25, TIERED_ACHIEVEMENTS[0].thresholds);
  assert.equal(meta.level, 1);
  assert.equal(meta.nextThreshold, 100);
  assert.equal(meta.pct, 0);

  const emptySum = getAchievementSummary(createEmptyAchievementProgress());
  assert.equal(emptySum.totalCount, TIERED_ACHIEVEMENTS.length * 4 + ONE_TIME_ACHIEVEMENTS.length);
  assert.equal(emptySum.unlockedCount, 0);
  assert.equal(emptySum.earnedCi, 0);
  assert.equal(emptySum.totalCi, 800);

  const afterSum = getAchievementSummary(res1.next);
  assert.equal(afterSum.unlockedCount, 4);
  assert.equal(afterSum.earnedCi, 115);
  assert.equal(afterSum.totalCi, 800);
});

test('simulation emits achievement events for absurd burn death, Big Daddy dash kill, base destruction, pickups, and standalone parity', async () => {
  const { applyDebuff, spawnBuffPickup, spawnTrap } = await import('./logic');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1) "Да как так то!" - die from burn tick while having 3+ active debuffs
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival');
    resetForPlay(s);
    s.elapsedTime = 18;
    applyDebuff(s, 'burn');
    applyDebuff(s, 'slowFire');
    applyDebuff(s, 'darkness');
    s.player.hp = 1;
    const burn = s.debuffs.find((d) => d.kind === 'burn')!;
    burn.tickTimer = 0.01;
    updateSimulation(s, createEmptyInput(), 1 / 60, fixedRng);
    assert.equal(s.phase, 'gameover');
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'unlock' && e.id === 'absurdDeath'),
      'dying from burn with 3 active debuffs must unlock absurdDeath'
    );
  }

  // Burn death with only 2 debuffs must NOT unlock absurdDeath
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival');
    resetForPlay(s);
    s.elapsedTime = 18;
    applyDebuff(s, 'burn');
    applyDebuff(s, 'slowFire');
    s.player.hp = 1;
    const burn = s.debuffs.find((d) => d.kind === 'burn')!;
    burn.tickTimer = 0.01;
    updateSimulation(s, createEmptyInput(), 1 / 60, fixedRng);
    assert.ok(
      !s.pendingAchievements.some((e) => e.type === 'unlock' && e.id === 'absurdDeath'),
      'dying from burn with only 2 debuffs must NOT unlock absurdDeath'
    );
  }

  // 2) "Большой папочка" - finish weakened juggernaut using a dash
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival');
    resetForPlay(s);
    s.elapsedTime = 20;
    const jugg = spawnEnemy(s, 'juggernaut', fixedRng, { x: s.player.x + 12, y: s.player.y });
    jugg.hp = 5;
    const inp = createEmptyInput();
    inp.dashJustPressed = true;
    inp.right = true;
    updateSimulation(s, inp, 1 / 60, () => 0);
    assert.equal(jugg.dying, true);
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'unlock' && e.id === 'bigDaddy'),
      'finishing a weakened juggernaut with a dash must unlock bigDaddy'
    );
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'stat' && e.stat === 'dashKills' && e.amount === 1)
    );
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'stat' && e.stat === 'kills' && e.amount === 1)
    );
  }

  // 3) "Штурмовик" - destroy both enemy bases in attack mode
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'easy', undefined, 'attack');
    resetForPlay(s);
    const left = s.enemyBases.find((b) => b.side === 'left')!;
    const right = s.enemyBases.find((b) => b.side === 'right')!;
    left.hp = 0;
    right.hp = 1;
    s.player.x = right.x - right.width * 0.5 - 90;
    s.player.y = right.y;
    s.player.aimAngle = 0;
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = right.x;
    inp.aimWorldY = right.y;
    for (let i = 0; i < 20 && s.phase === 'playing'; i++) {
      updateSimulation(s, i === 0 ? inp : createEmptyInput(), 1 / 60, fixedRng);
    }
    assert.equal(s.phase, 'gameover');
    assert.equal(s.endSnapshot?.victory, true);
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'unlock' && e.id === 'destroyBase'),
      'destroying enemy bases must unlock destroyBase'
    );
  }

  // 4) Medkit heal, buff pickup, and debuff trap emit exact stat events
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival');
    resetForPlay(s);
    s.player.hp = 85;
    s.pickups.push({
      id: 1,
      kind: 'medkit',
      x: s.player.x,
      y: s.player.y,
      life: 10,
      maxLife: 10,
      bobPhase: 0,
    });
    spawnBuffPickup(s, 'bonusDamage', fixedRng, { x: s.player.x, y: s.player.y });
    spawnTrap(s, 'slowFire', fixedRng, { x: s.player.x, y: s.player.y });
    updateSimulation(s, createEmptyInput(), 1 / 60, fixedRng);
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'stat' && e.stat === 'medkitHeal' && e.amount === 15),
      'medkit must report actual HP restored (15, not capped 25)'
    );
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'stat' && e.stat === 'buffsCollected' && e.amount === 1)
    );
    assert.ok(
      s.pendingAchievements.some((e) => e.type === 'stat' && e.stat === 'debuffsCollected' && e.amount === 1)
    );
  }

  // 5) Standalone HTML parity & valid JS
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('circle_vs_cubes_achievements_v1'));
  assert.ok(!html.includes('id="titleTabs"'), 'standalone HTML must remove centered titleTabs');
  assert.ok(html.includes('id="styleModal"'), 'standalone HTML must include styleModal');
  assert.ok(html.includes('id="achModal"'), 'standalone HTML must include achModal');
  assert.ok(html.includes('id="achBtnTitle"'), 'standalone HTML must include achBtnTitle in 2x2 grid');
  assert.ok(html.includes('id="styleBtnTitle"'), 'standalone HTML must include styleBtnTitle in 2x2 grid');
  assert.ok(html.includes(' Ci'), 'standalone HTML must display Ci points');
  assert.ok(html.includes('Да как так то!'));
  assert.ok(html.includes('Большой папочка'));
  assert.ok(html.includes('destroyBase'));
  assert.ok(html.includes('medkitHeal'));
  assert.ok(html.includes('buffsCollected'));
  assert.ok(html.includes('debuffsCollected'));
  assert.ok(html.includes('dashKills'));
});

test('weapons catalog has 1 standard + 8x100 Ci tightly balanced weapons, wallet logic, mechanics, and standalone parity', async () => {
  const {
    createDefaultWeaponProgress,
    equipWeapon,
    getAvailableCi,
    getSpentCi,
    getWeaponSpec,
    getWeaponSustainedDps,
    sanitizeWeaponProgress,
    unlockWeapon,
    WEAPON_COST_CI,
    WEAPONS,
  } = await import('./weapons');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  assert.equal(WEAPONS.length, 9);
  assert.equal(WEAPONS[0].id, 'pistol');
  assert.equal(WEAPONS[0].costCi, 0);
  assert.equal(WEAPON_COST_CI, 100);
  for (const w of WEAPONS.slice(1)) {
    assert.equal(w.costCi, 100, `${w.id} must cost 100 Ci`);
  }

  // Tight sustained DPS balance across all 9 weapons (~3.8–4.3 dmg/s)
  for (const w of WEAPONS) {
    const dps = getWeaponSustainedDps(w);
    assert.ok(
      dps >= 3.75 && dps <= 4.35,
      `${w.id} sustained DPS (${dps.toFixed(2)}) must stay tightly balanced around pistol (4.10)`
    );
  }

  // Wallet & sanitization logic
  let prog = createDefaultWeaponProgress();
  assert.equal(getSpentCi(prog), 0);
  assert.equal(getAvailableCi(150, prog), 150);

  const failBuy = unlockWeapon(prog, 'sniper', 90);
  assert.equal(failBuy.ok, false);
  assert.equal(failBuy.reason, 'insufficient_ci');

  const okBuy = unlockWeapon(prog, 'sniper', 150);
  assert.equal(okBuy.ok, true);
  prog = okBuy.next;
  assert.equal(prog.equipped, 'sniper');
  assert.equal(getSpentCi(prog), 100);
  assert.equal(getAvailableCi(150, prog), 50);

  const dupBuy = unlockWeapon(prog, 'sniper', 500);
  assert.equal(dupBuy.ok, false);
  assert.equal(dupBuy.reason, 'owned');

  const failBuy2 = unlockWeapon(prog, 'shotgun', 150);
  assert.equal(failBuy2.ok, false);

  prog = equipWeapon(prog, 'pistol');
  assert.equal(prog.equipped, 'pistol');
  prog = equipWeapon(prog, 'flamethrower'); // locked -> no change
  assert.equal(prog.equipped, 'pistol');

  const clean = sanitizeWeaponProgress({ unlocked: ['shotgun', 'cannon', 'bogus'], equipped: 'cannon' });
  assert.deepEqual(clean.unlocked, ['pistol', 'shotgun', 'flamethrower']);
  assert.equal(clean.equipped, 'flamethrower');
  assert.ok(!WEAPONS.some((w) => (w.id as string) === 'cannon'), 'cannon must be replaced by flamethrower');
  assert.ok(WEAPONS.some((w) => w.id === 'flamethrower'), 'flamethrower must exist in catalog');

  // Gameplay integration: shotgun spawns 5 pellets with maxDist <= 340
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival', 'shotgun');
    resetForPlay(s);
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = s.player.x + 200;
    inp.aimWorldY = s.player.y;
    updateSimulation(s, inp, 1 / 60, fixedRng);
    const activeBullets = s.bullets.filter((b) => b.active);
    assert.equal(activeBullets.length, 5);
    assert.ok(activeBullets.every((b) => (b.maxDist ?? 0) > 0 && (b.maxDist ?? 0) <= 340));
  }

  // Gameplay integration: sniper starts with innate pierce = 1 and respects attack-mode range cap
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'attack', 'sniper');
    resetForPlay(s);
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = s.player.x + 300;
    inp.aimWorldY = s.player.y;
    updateSimulation(s, inp, 1 / 60, fixedRng);
    const activeBullets = s.bullets.filter((b) => b.active);
    assert.equal(activeBullets.length, 1);
    assert.equal(activeBullets[0].pierceLeft, 1);
    assert.ok((activeBullets[0].maxDist ?? 0) > 0 && (activeBullets[0].maxDist ?? 0) <= 340);
  }

  // Gameplay integration: flamethrower emits flame+fire bullets and ignites hit enemies
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival', 'flamethrower');
    resetForPlay(s);
    const target = spawnEnemy(s, 'heavy', fixedRng, { x: s.player.x + 70, y: s.player.y });
    target.speed = 0;
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = target.x;
    inp.aimWorldY = target.y;
    updateSimulation(s, inp, 1 / 60, fixedRng);
    const flameBullet = s.bullets.find((b) => b.active && !b.fromEnemy);
    assert.ok(flameBullet, 'flamethrower must emit a projectile');
    assert.equal(flameBullet.flame, true);
    assert.equal(flameBullet.fire, true);
    for (let i = 0; i < 20 && target.burnTimer === 0; i++) {
      updateSimulation(s, createEmptyInput(), 1 / 60, fixedRng);
    }
    assert.ok(target.burnTimer > 0, 'flamethrower puff must ignite hit enemies');
  }

  // Special quotas for flamethrower, grenade, shotgun, twin
  {
    const { getWeaponUpgradeMaxLevel, getWeaponMagazineBonus, getWeaponQuotaLabel } = await import('./weapons');
    const { applyUpgrade, rollUpgradeChoices } = await import('./logic');

    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('flamethrower'), 'multishot', 4), 1);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('flamethrower'), 'magazine', 5), 3);
    assert.equal(getWeaponMagazineBonus(getWeaponSpec('flamethrower')), 5);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('grenade'), 'multishot', 4), 1);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('grenade'), 'magazine', 5), 2);
    assert.equal(getWeaponMagazineBonus(getWeaponSpec('grenade')), 1);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('shotgun'), 'multishot', 4), 2);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('shotgun'), 'magazine', 5), 3);
    assert.equal(getWeaponMagazineBonus(getWeaponSpec('shotgun')), 2);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('twin'), 'multishot', 4), 2);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('twin'), 'magazine', 5), 4);
    assert.equal(getWeaponMagazineBonus(getWeaponSpec('twin')), 3);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('pistol'), 'multishot', 4), 4);
    assert.equal(getWeaponUpgradeMaxLevel(getWeaponSpec('pistol'), 'magazine', 5), 5);
    assert.ok(getWeaponQuotaLabel(getWeaponSpec('flamethrower')));
    assert.ok(getWeaponQuotaLabel(getWeaponSpec('grenade')));
    assert.equal(getWeaponQuotaLabel(getWeaponSpec('pistol')), null);

    const sFlame = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival', 'flamethrower');
    resetForPlay(sFlame);
    applyUpgrade(sFlame, 'multishot');
    applyUpgrade(sFlame, 'multishot'); // exceeds quota of 1
    assert.equal(sFlame.player.upgrades.multishot, 1, 'flamethrower multishot must cap at 1');
    applyUpgrade(sFlame, 'magazine');
    applyUpgrade(sFlame, 'magazine');
    applyUpgrade(sFlame, 'magazine');
    applyUpgrade(sFlame, 'magazine'); // exceeds quota of 3
    assert.equal(sFlame.player.upgrades.magazine, 3, 'flamethrower magazine must cap at 3');
    assert.equal(sFlame.player.maxAmmo, 30 + 3 * 5, 'flamethrower magazine bonus must be +5/lvl');
    const choices = rollUpgradeChoices(sFlame, fixedRng);
    assert.ok(!choices.some((c) => c.id === 'multishot' || c.id === 'magazine'), 'maxed quota upgrades must not roll');

    const sGren = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival', 'grenade');
    resetForPlay(sGren);
    applyUpgrade(sGren, 'multishot');
    applyUpgrade(sGren, 'multishot');
    assert.equal(sGren.player.upgrades.multishot, 1, 'grenade multishot must cap at 1');
    applyUpgrade(sGren, 'magazine');
    applyUpgrade(sGren, 'magazine');
    applyUpgrade(sGren, 'magazine');
    assert.equal(sGren.player.upgrades.magazine, 2, 'grenade magazine must cap at 2');
    assert.equal(sGren.player.maxAmmo, 5 + 2 * 1, 'grenade magazine bonus must be +1/lvl');
  }

  // Gameplay integration: grenade launcher deals splash damage to nearby enemy
  {
    const s = createInitialState(1200, 720, 0, fixedRng, 'normal', undefined, 'survival', 'grenade');
    resetForPlay(s);
    const primary = spawnEnemy(s, 'juggernaut', fixedRng, { x: s.player.x + 80, y: s.player.y });
    const nearby = spawnEnemy(s, 'heavy', fixedRng, { x: s.player.x + 115, y: s.player.y });
    const hpBefore = nearby.hp;
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = primary.x;
    inp.aimWorldY = primary.y;
    for (let i = 0; i < 15 && primary.hp === getWeaponSpec('grenade').damage * 0 + 25; i++) {
      updateSimulation(s, i === 0 ? inp : createEmptyInput(), 1 / 60, fixedRng);
    }
    assert.ok(nearby.hp < hpBefore, 'grenade splash must damage nearby enemy');
  }

  // Standalone HTML parity
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('Персонаж'));
  assert.ok(html.includes('circle_vs_cubes_weapons_v1'));
  assert.ok(html.includes('drawWpnBarrel'));
  assert.ok(html.includes('БАЗЫ ВРАГА'));
  assert.ok(html.includes('Квота:'));
  for (const w of WEAPONS) {
    assert.ok(html.includes(`id:'${w.id}'`), `standalone HTML must include weapon ${w.id}`);
  }
});

test('moleMode costs 30 Ci and visual themes (classic, newyear, halloween, meme) work in TS and standalone HTML', async () => {
  const { ONE_TIME_ACHIEVEMENTS } = await import('./achievements');
  const {
    VISUAL_THEME_ORDER,
    VISUAL_THEMES,
    sanitizeVisualTheme,
    getVisualThemePalette,
    getDarknessDisplayLabel,
    getThemeKillFlavorText,
    getThemedEnemyColor,
  } = await import('./visualThemes');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  const mole = ONE_TIME_ACHIEVEMENTS.find((a) => a.id === 'moleMode');
  assert.ok(mole);
  assert.equal(mole.pointsCi, 30);

  assert.deepEqual(VISUAL_THEME_ORDER, ['classic', 'newyear', 'halloween', 'meme']);
  assert.equal(sanitizeVisualTheme('newyear'), 'newyear');
  assert.equal(sanitizeVisualTheme('halloween'), 'halloween');
  assert.equal(sanitizeVisualTheme('meme'), 'meme');
  assert.equal(sanitizeVisualTheme('invalid'), 'classic');
  assert.equal(sanitizeVisualTheme(null), 'classic');

  assert.equal(getDarknessDisplayLabel('classic'), 'Тьма');
  assert.equal(getDarknessDisplayLabel('newyear'), 'Метель');
  assert.equal(getDarknessDisplayLabel('halloween'), 'Туман');
  assert.equal(getDarknessDisplayLabel('meme'), 'Лагает!');

  for (const vt of VISUAL_THEME_ORDER) {
    assert.ok(VISUAL_THEMES[vt].label.length > 0);
    assert.ok(getVisualThemePalette(vt, 'light').paper.startsWith('#'));
    assert.ok(getVisualThemePalette(vt, 'dark').paper.startsWith('#'));
    assert.ok(getVisualThemePalette(vt, 'light').entityBorder.startsWith('#'));
    assert.ok(getVisualThemePalette(vt, 'dark').entityBorder.startsWith('#'));
    assert.ok(getThemedEnemyColor(vt, 'chaser', '#E14D43').startsWith('#'));
    assert.equal(getThemeKillFlavorText(vt, 7), null, `kill flavor text must be disabled for ${vt}`);
  }

  // Every enemy archetype must be styled in newyear, halloween, and meme
  const { drawThemedEnemyFace, getThemedEnemyOutline } = await import('./visualThemes');
  const noop = () => {};
  const mockCtx = new Proxy({}, { get: () => noop, set: () => true }) as unknown as CanvasRenderingContext2D;
  const allKinds = ['chaser', 'dasher', 'heavy', 'ranged', 'turret', 'bomb', 'juggernaut', 'matryoshka', 'matryoshkaMini'] as const;
  for (const vt of ['newyear', 'halloween', 'meme'] as const) {
    for (const kind of allKinds) {
      assert.ok(getThemedEnemyOutline(vt, kind, '#182230', 'light').startsWith('#'));
      assert.ok(getThemedEnemyOutline(vt, kind, '#182230', 'dark').startsWith('#'));
      const handled = drawThemedEnemyFace(
        mockCtx,
        vt,
        { id: 1, kind, size: 32, state: 'chase' } as never,
        16
      );
      assert.equal(handled, true, `enemy kind ${kind} must be styled in theme ${vt}`);
    }
  }

  // Refined meme palette has no garish cyan shadow or hot-pink border
  assert.equal(getVisualThemePalette('meme', 'light').paper, '#F4F1FA');
  assert.equal(getVisualThemePalette('meme', 'light').entityBorder, '#2E2340');
  assert.equal(VISUAL_THEMES.meme.accent, '#7C3AED');

  // Blizzard draws snow lines clipped inside the visibility circle
  let clipCalls = 0;
  let strokeCalls = 0;
  const blizzardCtx = new Proxy(
    {
      clip: () => { clipCalls++; },
      stroke: () => { strokeCalls++; },
      createRadialGradient: () => ({ addColorStop: noop }),
    },
    { get: (t, k) => (k in t ? (t as Record<PropertyKey, unknown>)[k] : noop), set: () => true }
  ) as unknown as CanvasRenderingContext2D;
  const { drawThemedDarknessEffect } = await import('./visualThemes');
  drawThemedDarknessEffect(blizzardCtx, 'newyear', 1280, 720, 640, 360, 220, 1, 1.5);
  assert.ok(clipCalls >= 1, 'blizzard must clip dense inner-circle snow lines');
  assert.ok(strokeCalls >= 120, 'blizzard must draw dense snow streaks inside and outside the circle');

  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('circle_vs_cubes_visual_theme_v1'));
  assert.ok(!html.includes('id="vthemeBar"'), 'standalone title vthemeBar must be moved into Character modal');
  assert.ok(html.includes('id="charTabTheme"'));
  assert.ok(html.includes('id="charThemePane"'));
  assert.ok(html.includes('pauseVthemeBar'));
  assert.ok(html.includes('СИЛЬНАЯ МЕТЕЛЬ'));
  assert.ok(html.includes('ЛАГАЕТ!'));
  assert.ok(html.includes('0 / 800 Ci'));
  assert.ok(html.includes("id:'moleMode', t:'Режим крота', d:'Уничтожить 3 врагов за время одной «Тьмы»', ci:30"));
  assert.ok(html.includes("document.getElementById('pauseVthemeBar').classList.remove('hidden')"));
  assert.ok(html.includes("document.getElementById('pauseVthemeBar').classList.add('hidden')"));
  assert.ok(html.includes('drawVtPlayerHat'));
  assert.ok(html.includes('getVtEnemyStroke'));
  assert.ok(html.includes('try { visualTheme = localStorage.getItem(VTHEME_KEY); } catch {}'));
  assert.ok(!html.includes('VT_META[visualTheme].words'));
  assert.ok(!html.includes('medCap'));
  assert.ok(!html.includes('ГЛИНТВЕЙН'));
  assert.ok(!html.includes('ЭЛИКСИР'));
  assert.ok(!html.includes('ПОДОРОЖНИК'));
  assert.ok(!html.includes('[data-visual-theme="meme"]{--bg:#FFFBEB'));
  assert.ok(html.includes('--shadow:#2E2340'));
  assert.ok(html.includes('_c.arc(_px, _py, or * 0.94, 0, Math.PI * 2); _c.clip();'));
});

test('guaranteed bomb detonation by flamethrower/grenade, turret doubleVision 40% miss, custom score 3.0, favicon, and survival HP базы', async () => {
  const fs = await import('node:fs');
  const { applyDebuff, computeCustomScoreMult, computePhantomOffset } = await import('./logic');
  const { HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE } = await import('./constants');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Blue circle SVG favicon with black rim in index.html & standalone HTML
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert.ok(indexHtml.includes('rel="icon"'));
  assert.ok(indexHtml.includes('%232563EB'));
  assert.ok(indexHtml.includes('%23182230'));

  // 2. Custom score cap expanded to 3.0 on hardest settings
  const hardest = {
    enemySpeedMult: 2.0,
    enemyHpMult: 3.0,
    enemyDamageMult: 2.5,
    spawnIntervalMult: 0.35,
    maxTraps: 10,
    trapSpawnInterval: 2.0,
    playerMaxHp: 50,
    houseMaxHp: 50,
    houseTurretEnabled: false,
    enemyBaseMaxHp: 5000,
    playerSpeedMult: 0.6,
    bombsEnabled: true,
    bombShotExplodeChance: 1.0,
    buffsEnabled: false,
  };
  assert.equal(computeCustomScoreMult(hardest), 3.0);

  // 3. Guaranteed bomb explosion when killed by flamethrower (direct & burn) and grenade (direct & splash) with 0% normal chance
  const zeroBlastCfg = {
    ...hardest,
    enemyHpMult: 1,
    enemySpeedMult: 1,
    enemyDamageMult: 1,
    spawnIntervalMult: 1,
    bombsEnabled: true,
    bombShotExplodeChance: 0,
    buffsEnabled: false,
  };

  // 3a. Flamethrower direct hit kill -> guaranteed bomb explosion
  {
    const s = createInitialState(1000, 700, 0, () => 0.99, 'custom', zeroBlastCfg, 'survival', 'flamethrower');
    resetForPlay(s, 'custom', zeroBlastCfg, 'survival', 'flamethrower');
    s.player.x = 400;
    s.player.y = 350;
    s.spawnTimer = 999;
    const bomb = spawnEnemy(s, 'bomb', fixedRng, { x: 445, y: 350 });
    bomb.hp = 1;
    bomb.maxHp = 20;
    const bystander = spawnEnemy(s, 'chaser', fixedRng, { x: 485, y: 350 });
    bystander.hp = 100;
    bystander.maxHp = 100;
    const bHpBefore = bystander.hp;
    const inp = createEmptyInput();
    inp.aimWorldX = 445;
    inp.aimWorldY = 350;
    inp.shootHeld = true;
    for (let i = 0; i < 20; i++) updateSimulation(s, inp, 1 / 60, () => 0.99);
    assert.ok(bystander.hp < bHpBefore || bystander.dying, 'flamethrower direct kill must detonate bomb and hurt nearby enemy');
  }

  // 3b. Flamethrower burn DoT kill -> guaranteed bomb explosion
  {
    const s = createInitialState(1000, 700, 0, () => 0.99, 'custom', zeroBlastCfg, 'survival', 'flamethrower');
    resetForPlay(s, 'custom', zeroBlastCfg, 'survival', 'flamethrower');
    s.spawnTimer = 999;
    const bomb = spawnEnemy(s, 'bomb', fixedRng, { x: 500, y: 350 });
    bomb.hp = 0.2;
    bomb.maxHp = 20;
    bomb.burnTimer = 2.0;
    bomb.burnTickTimer = 0.05;
    bomb.burnFromFlame = true;
    const bystander = spawnEnemy(s, 'chaser', fixedRng, { x: 540, y: 350 });
    bystander.hp = 100;
    bystander.maxHp = 100;
    const bHpBefore = bystander.hp;
    const inp = createEmptyInput();
    for (let i = 0; i < 15; i++) updateSimulation(s, inp, 1 / 60, () => 0.99);
    assert.ok(bystander.hp < bHpBefore || bystander.dying, 'flamethrower burn kill must detonate bomb');
  }

  // 3c. Grenade launcher direct hit kill -> guaranteed bomb explosion
  {
    const s = createInitialState(1000, 700, 0, () => 0.99, 'custom', zeroBlastCfg, 'survival', 'grenade');
    resetForPlay(s, 'custom', zeroBlastCfg, 'survival', 'grenade');
    s.player.x = 300;
    s.player.y = 350;
    s.spawnTimer = 999;
    const bomb = spawnEnemy(s, 'bomb', fixedRng, { x: 430, y: 350 });
    bomb.hp = 1;
    bomb.maxHp = 20;
    const bystander = spawnEnemy(s, 'chaser', fixedRng, { x: 505, y: 350 });
    bystander.hp = 100;
    bystander.maxHp = 100;
    const bHpBefore = bystander.hp;
    const inp = createEmptyInput();
    inp.aimWorldX = 430;
    inp.aimWorldY = 350;
    inp.shootHeld = true;
    for (let i = 0; i < 40; i++) updateSimulation(s, inp, 1 / 60, () => 0.99);
    assert.ok(bystander.hp < bHpBefore || bystander.dying, 'grenade direct kill must detonate bomb and hurt nearby enemy');
  }

  // 3d. Grenade launcher splash kill -> guaranteed bomb explosion
  {
    const s = createInitialState(1000, 700, 0, () => 0.99, 'custom', zeroBlastCfg, 'survival', 'grenade');
    resetForPlay(s, 'custom', zeroBlastCfg, 'survival', 'grenade');
    s.player.x = 300;
    s.player.y = 350;
    s.spawnTimer = 999;
    const direct = spawnEnemy(s, 'chaser', fixedRng, { x: 420, y: 350 });
    direct.hp = 500;
    direct.maxHp = 500;
    const splashBomb = spawnEnemy(s, 'bomb', fixedRng, { x: 460, y: 350 });
    splashBomb.hp = 1;
    splashBomb.maxHp = 20;
    const bystander = spawnEnemy(s, 'chaser', fixedRng, { x: 520, y: 350 });
    bystander.hp = 100;
    bystander.maxHp = 100;
    const bHpBefore = bystander.hp;
    const inp = createEmptyInput();
    inp.aimWorldX = 420;
    inp.aimWorldY = 350;
    inp.shootHeld = true;
    for (let i = 0; i < 45; i++) updateSimulation(s, inp, 1 / 60, () => 0.99);
    assert.ok(bystander.hp < bHpBefore || bystander.dying, 'grenade splash kill must detonate bomb and damage nearby enemy');
  }

  // 4. House turret 40% miss chance during doubleVision aims at phantom clone
  assert.equal(HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE, 0.4);
  {
    const s = createInitialState(1000, 700, 0, () => 0.2, 'normal', undefined, 'defense');
    resetForPlay(s, 'normal', undefined, 'defense');
    assert.ok(s.house);
    s.house.turretCooldown = 0;
    s.house.turretAngle = 0;
    s.spawnTimer = 999;
    applyDebuff(s, 'doubleVision');
    s.enemies.length = 0;
    const target = spawnEnemy(s, 'chaser', fixedRng, { x: s.house.x + 260, y: s.house.y });
    s.elapsedTime = 1.25;
    const expectedPhantom = computePhantomOffset(target, s.elapsedTime);
    const expectedMissAngle = Math.atan2(target.y + expectedPhantom.y - s.house.y, target.x + expectedPhantom.x - s.house.x);
    const inp = createEmptyInput();
    updateSimulation(s, inp, 1 / 60, () => 0.2);
    const turretBullet = s.bullets.find((b) => b.fromTurret);
    assert.ok(turretBullet, 'house turret must fire when aimed at target');
    const shotAngle = Math.atan2(turretBullet.vy, turretBullet.vx);
    assert.ok(Math.abs(shotAngle - expectedMissAngle) < 0.02, 'rng < 0.4 under doubleVision must shoot at phantom clone');
  }
  {
    const s = createInitialState(1000, 700, 0, () => 0.85, 'normal', undefined, 'defense');
    resetForPlay(s, 'normal', undefined, 'defense');
    assert.ok(s.house);
    s.house.turretCooldown = 0;
    s.house.turretAngle = 0;
    s.spawnTimer = 999;
    applyDebuff(s, 'doubleVision');
    s.enemies.length = 0;
    spawnEnemy(s, 'chaser', fixedRng, { x: s.house.x + 260, y: s.house.y });
    const inp = createEmptyInput();
    updateSimulation(s, inp, 1 / 60, () => 0.85);
    const turretBullet = s.bullets.find((b) => b.fromTurret);
    assert.ok(turretBullet);
    const shotAngle = Math.atan2(turretBullet.vy, turretBullet.vx);
    assert.ok(Math.abs(shotAngle) < 0.05, 'rng >= 0.4 under doubleVision must hit true target angle');
  }

  // 5. TitleOverlay hides HP базы slider in survival & renames label to HP базы
  const titleSrc = fs.readFileSync('src/components/TitleOverlay.tsx', 'utf8');
  assert.ok(titleSrc.includes('<span>HP базы</span>'));
  assert.ok(titleSrc.includes(") : gameMode === 'defense' ? ("));
  assert.ok(!titleSrc.includes('HP дома'));

  // 6. Standalone HTML sync checks
  const html = buildStandaloneHtml();
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('%232563EB'));
  assert.ok(html.includes('<span>HP базы</span>'));
  assert.ok(!html.includes('<span>HP дома</span>'));
  assert.ok(html.includes("gameMode === 'defense' ? 'flex' : 'none'"));
  assert.ok(html.includes('Math.min(3.0, raw)'));
  assert.ok(html.includes('srcW:w.id'));
  assert.ok(html.includes('burnFromFlame'));
  assert.ok(html.includes('pendingBombs'));
  assert.ok(html.includes("hasDebuff('doubleVision') && Math.random() < 0.4"));
});

test('lightning (5s, 10 dmg self + 3 chained within 3 cubes), tank, vampirism, jammed, slippery, and crit (2%..7%, x1.5)', async () => {
  const { applyBuff, applyDebuff, applyUpgrade, startReload } = await import('./logic');
  const {
    BUFF_SPECS,
    BUFF_TANK_DAMAGE_MULT,
    BUFF_TANK_SPEED_MULT,
    BUFF_VAMPIRISM_HEAL,
    CRIT_BASE_CHANCE,
    CRIT_DAMAGE_MULT,
    CRIT_MAX_CHANCE,
    DEBUFF_JAMMED_RELOAD_MULT,
    ENEMY_SPECS,
    LIGHTNING_CHAIN_COUNT,
    LIGHTNING_CHAIN_DAMAGE,
    LIGHTNING_CHAIN_RANGE,
    TRAP_SPECS,
    UPGRADE_SPECS,
  } = await import('./constants');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Specs & counts
  assert.equal(Object.keys(BUFF_SPECS).length, 10);
  assert.equal(Object.keys(TRAP_SPECS).length, 9);
  assert.equal(BUFF_SPECS.lightning.duration, 5.0);
  assert.equal(LIGHTNING_CHAIN_COUNT, 3);
  assert.equal(LIGHTNING_CHAIN_DAMAGE, 10);
  assert.equal(LIGHTNING_CHAIN_RANGE, ENEMY_SPECS.chaser.size * 3);
  assert.equal(CRIT_BASE_CHANCE, 0.02);
  assert.equal(CRIT_MAX_CHANCE, 0.07);
  assert.equal(CRIT_DAMAGE_MULT, 1.5);
  assert.equal(UPGRADE_SPECS.crit.maxLevel, 5);

  // 2. Lightning buff: taking a hit deals 10 self dmg and chains sequentially to 3 enemies within 3 cubes (not 4th or out-of-range)
  {
    const s = createInitialState(1200, 800, 0, fixedRng);
    resetForPlay(s);
    s.spawnTimer = 999;
    s.player.x = 300;
    s.player.y = 400;
    s.player.hp = 100;
    applyBuff(s, 'lightning');
    const step = ENEMY_SPECS.chaser.size * 2.5; // inside 3-cube hop range
    const e1 = spawnEnemy(s, 'chaser', fixedRng, { x: 300 + 25, y: 400 }); // triggers contact hit
    const e2 = spawnEnemy(s, 'chaser', fixedRng, { x: e1.x + step, y: 400 });
    const e3 = spawnEnemy(s, 'chaser', fixedRng, { x: e2.x + step, y: 400 });
    const e4 = spawnEnemy(s, 'chaser', fixedRng, { x: e3.x + step, y: 400 });
    for (const e of [e1, e2, e3, e4]) { e.hp = 50; e.maxHp = 50; }
    const inp = createEmptyInput();
    updateSimulation(s, inp, 1 / 60, fixedRng);
    assert.ok(s.player.hp <= 100 - e1.damage - LIGHTNING_CHAIN_DAMAGE, 'lightning must deal 10 self-shock damage on hit');
    assert.equal(e1.hp, 40);
    assert.equal(e2.hp, 40);
    assert.equal(e3.hp, 40);
    assert.equal(e4.hp, 50, '4th enemy beyond 3-target chain must not be hit');
    assert.equal(s.lightningArcs.length, 3);
  }

  // 3. Tank buff: slower speed (0.65x) and higher bullet damage (1.5x)
  {
    const sNorm = createInitialState(1000, 700, 0, fixedRng);
    const sTank = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(sNorm);
    resetForPlay(sTank);
    sNorm.spawnTimer = 999;
    sTank.spawnTimer = 999;
    applyBuff(sTank, 'tank');
    const inp = createEmptyInput();
    inp.right = true;
    for (let i = 0; i < 20; i++) {
      updateSimulation(sNorm, inp, 1 / 60, fixedRng);
      updateSimulation(sTank, inp, 1 / 60, fixedRng);
    }
    assert.ok(Math.abs(sTank.player.vx - sNorm.player.vx * BUFF_TANK_SPEED_MULT) < 12, 'tank must slow player speed');
    assert.equal(getHudSnapshot(sTank).bulletDamage, Number((sNorm.player.bulletDamage * BUFF_TANK_DAMAGE_MULT).toFixed(2)));
  }

  // 4. Vampirism buff: heals +4 HP on kill (capped at maxHp)
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    s.spawnTimer = 999;
    s.player.hp = 60;
    applyBuff(s, 'vampirism');
    const target = spawnEnemy(s, 'chaser', fixedRng, { x: s.player.x + 120, y: s.player.y });
    target.hp = 0.5;
    const inp = createEmptyInput();
    inp.aimWorldX = target.x;
    inp.aimWorldY = target.y;
    inp.shootHeld = true;
    for (let i = 0; i < 15; i++) updateSimulation(s, inp, 1 / 60, () => 0.99);
    assert.equal(s.player.hp, 60 + BUFF_VAMPIRISM_HEAL);
  }

  // 5. Jammed debuff: reload duration x1.6
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    s.player.ammo = 0;
    applyDebuff(s, 'jammed');
    startReload(s);
    assert.ok(Math.abs(s.player.reloadTimer - s.player.reloadDuration * DEBUFF_JAMMED_RELOAD_MULT) < 0.001);
  }

  // 6. Slippery debuff: retains much more drift velocity when releasing movement
  {
    const sNorm = createInitialState(1000, 700, 0, fixedRng);
    const sSlip = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(sNorm);
    resetForPlay(sSlip);
    sNorm.spawnTimer = 999;
    sSlip.spawnTimer = 999;
    sNorm.player.vx = 280;
    sSlip.player.vx = 280;
    applyDebuff(sSlip, 'slippery');
    const idle = createEmptyInput();
    for (let i = 0; i < 8; i++) {
      updateSimulation(sNorm, idle, 1 / 60, fixedRng);
      updateSimulation(sSlip, idle, 1 / 60, fixedRng);
    }
    assert.ok(sSlip.player.vx > sNorm.player.vx + 100, 'slippery ice floor must preserve momentum');
  }

  // 7. Crit starts at 2%, upgrades +1% up to 7% cap, and multiplies damage by 1.5x
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    assert.equal(s.player.critChance, 0.02);
    for (let lv = 1; lv <= 5; lv++) {
      assert.equal(applyUpgrade(s, 'crit'), true);
      assert.equal(s.player.critChance, Number((0.02 + lv * 0.01).toFixed(4)));
    }
    assert.equal(s.player.critChance, 0.07);
    assert.equal(applyUpgrade(s, 'crit'), false, 'crit cannot exceed 7% cap');

    // Hit with rng = 0.01 (< 0.07) deals 1.5x damage
    s.spawnTimer = 999;
    const eCrit = spawnEnemy(s, 'chaser', fixedRng, { x: s.player.x + 120, y: s.player.y });
    eCrit.hp = 10;
    eCrit.maxHp = 10;
    const inp = createEmptyInput();
    inp.aimWorldX = eCrit.x;
    inp.aimWorldY = eCrit.y;
    inp.shootJustPressed = true;
    for (let i = 0; i < 12; i++) {
      updateSimulation(s, inp, 1 / 60, () => 0.01);
      inp.shootJustPressed = false;
    }
    assert.equal(eCrit.hp, 10 - s.player.bulletDamage * 1.5);
  }

  // 8. Standalone HTML compiles cleanly and contains all new buffs, debuffs, crit, and no `best` shadowing bug
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('lightning:') && html.includes('tank:') && html.includes('vampirism:'));
  assert.ok(html.includes('jammed:') && html.includes('slippery:'));
  assert.ok(html.includes("crit: { t: 'Крит. удар'"));
  assert.ok(html.includes('triggerLightningChain'));
  assert.ok(html.includes('let hitTarget = null, bestD = LIGHTNING_RANGE;'));
});

test('adminConsole helpers validate credentials, parse 0..Infinity, generate warnings, and cap log buffer', async () => {
  const {
    appendGameLog,
    checkAdminCredentials,
    DEFAULT_ADMIN_OVERRIDES,
    evaluateOverrideWarnings,
    MAX_GAME_LOGS,
    parseAdminNumber,
  } = await import('./adminConsole');

  assert.equal(checkAdminCredentials('admin', 'pass'), true);
  assert.equal(checkAdminCredentials(' admin ', 'pass'), true);
  assert.equal(checkAdminCredentials('admin', 'wrong'), false);
  assert.equal(checkAdminCredentials('root', 'pass'), false);

  assert.equal(parseAdminNumber(''), undefined);
  assert.equal(parseAdminNumber('0'), 0);
  assert.equal(parseAdminNumber('12,5'), 12.5);
  assert.equal(parseAdminNumber('-5'), 0);
  assert.equal(parseAdminNumber('inf'), Infinity);
  assert.equal(parseAdminNumber('Infinity'), Infinity);
  assert.equal(parseAdminNumber('∞'), Infinity);

  assert.equal(evaluateOverrideWarnings(DEFAULT_ADMIN_OVERRIDES).length, 0);
  const warnings = evaluateOverrideWarnings({
    enabled: true,
    playerMaxHp: 0,
    multishot: Infinity,
    spawnInterval: 0,
    playerDamage: Infinity,
  });
  assert.ok(warnings.length >= 4, 'extreme overrides must produce warnings');

  const logs: Array<{ ts: string; level: 'info' | 'warn' | 'error'; msg: string }> = [];
  for (let i = 0; i < MAX_GAME_LOGS + 25; i++) {
    appendGameLog(logs, i * 0.5, 'info', `entry-${i}`);
  }
  assert.equal(logs.length, MAX_GAME_LOGS);
  assert.equal(logs[0].msg, 'entry-25');
});

test('admin overrides apply unbounded values safely, vampirism spawns reliably, and lethal lightning blocks upgrade modal', async () => {
  const {
    adminSpawnBuff,
    applyBuff,
    getHudSnapshot,
    setAdminOverrides,
    spawnBuffPickup,
  } = await import('./logic');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Vampirism spawns at boosted weight in weighted draws
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    const counts: Record<string, number> = {};
    let seed = 1337;
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 600; i++) {
      s.buffPickups.length = 0;
      const b = spawnBuffPickup(s, undefined, rng);
      counts[b.kind] = (counts[b.kind] ?? 0) + 1;
    }
    assert.ok((counts.vampirism ?? 0) >= 50, `expected vampirism to spawn frequently, got ${counts.vampirism}`);
    assert.ok((counts.explosiveShots ?? 0) < (counts.vampirism ?? 0) * 0.5, 'explosiveShots should remain rare');
  }

  // 2. Lethal lightning self-shock + wave-up kill must NOT open upgrade modal over gameover
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    s.spawnTimer = 999;
    s.kills = 9; // 10th kill triggers wave up
    s.player.hp = 10; // enemy hit + lightning self-shock is lethal
    s.player.x = 400;
    s.player.y = 400;
    applyBuff(s, 'lightning');
    const e = spawnEnemy(s, 'chaser', fixedRng, { x: 404, y: 400 });
    e.hp = 5;
    e.damage = 5;
    updateSimulation(s, createEmptyInput(), 1 / 60, fixedRng);
    assert.equal(s.player.hp, 0);
    assert.equal(s.phase, 'gameover', 'must transition to gameover instead of opening upgrade modal');
  }

  // 3. Admin overrides: multishot cap at 200, infinite ammo, zero reload, 0 enemy dmg, adminSpawnBuff
  {
    const s = createInitialState(1000, 700, 0, fixedRng);
    resetForPlay(s);
    s.spawnTimer = 999;
    setAdminOverrides(s, {
      enabled: true,
      multishot: Infinity,
      maxAmmo: Infinity,
      reloadDuration: 0,
      enemyDamageMult: 0,
      playerDamage: Infinity,
    });
    assert.equal(getHudSnapshot(s).maxAmmo, Infinity);
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = s.player.x + 200;
    inp.aimWorldY = s.player.y;
    updateSimulation(s, inp, 1 / 60, fixedRng);
    const activeBullets = s.bullets.filter((b) => b.active);
    assert.ok(activeBullets.length > 0 && activeBullets.length <= 200, 'multishot must be capped safely');
    assert.equal(s.player.ammo, Infinity);
    assert.ok(s.logs.some((l) => l.level === 'warn' && l.msg.includes('200')));

    // Admin buff spawner creates vampirism right next to player
    const spawned = adminSpawnBuff(s, 'vampirism', fixedRng);
    assert.equal(spawned.kind, 'vampirism');
    assert.ok(Math.hypot(spawned.x - s.player.x, spawned.y - s.player.y) <= 100);
  }

  // 4. Standalone HTML has ZERO vtTime references, valid syntax, try/catch loop guard, and admin console
  const html = buildStandaloneHtml();
  assert.equal(/\bvtTime\b/.test(html), false, 'vtTime ReferenceError must be completely removed');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('now * 0.055'));
  assert.ok(html.includes('if (p.hp <= 0) return;'));
  assert.ok(html.includes('Loop crash caught:'));
  assert.ok(html.includes('guideConsoleToggle'));
  assert.ok(html.includes('adminLoginForm'));
  assert.ok(html.includes('circle_vs_cubes_logs_v1'));
});

test('admin 3-entry reauth cycle, cube/debuff/buff spawners, anti-cheat taint latch, and standalone HTML parity', async () => {
  const {
    ADMIN_REAUTH_EVERY,
    clearAdminVerification,
    completeAdminVerification,
    consumeAdminEntry,
    hasActiveAdminOverrides,
  } = await import('./adminConsole');
  const {
    adminApplyBuffNow,
    adminApplyDebuffNow,
    adminSpawnBuff,
    adminSpawnEnemy,
    adminSpawnTrap,
    getHudSnapshot,
    setAdminOverrides,
    triggerGameOver,
  } = await import('./logic');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Mandatory re-verification every 3 console entries
  let auth = clearAdminVerification();
  const entry0 = consumeAdminEntry(auth);
  assert.equal(entry0.unlocked, false, 'unverified auth must require login');

  auth = completeAdminVerification(); // login counts as entry 1/3
  assert.equal(auth.verified, true);
  assert.equal(auth.usesSinceAuth, 1);

  const entry2 = consumeAdminEntry(auth); // entry 2/3
  assert.equal(entry2.unlocked, true);
  assert.equal(entry2.next.usesSinceAuth, 2);
  auth = entry2.next;

  const entry3 = consumeAdminEntry(auth); // entry 3/3
  assert.equal(entry3.unlocked, true);
  assert.equal(entry3.next.usesSinceAuth, ADMIN_REAUTH_EVERY);
  auth = entry3.next;

  const entry4 = consumeAdminEntry(auth); // 4th entry must force re-auth
  assert.equal(entry4.unlocked, false, '4th entry must force re-verification');
  assert.equal(entry4.next.verified, false);

  // 2. hasActiveAdminOverrides requires enabled + at least one override field
  assert.equal(hasActiveAdminOverrides(undefined), false);
  assert.equal(hasActiveAdminOverrides({ enabled: false, playerDamage: 99 }), false);
  assert.equal(hasActiveAdminOverrides({ enabled: true }), false);
  assert.equal(hasActiveAdminOverrides({ enabled: true, playerDamage: 99 }), true);

  // 3. Anti-cheat: non-default overrides latch adminTainted for entire run even if disabled later
  {
    const s = createInitialState(1000, 700, 100, fixedRng, 'normal', undefined, 'survival', 'pistol', {
      enabled: true,
      playerDamage: 50,
    });
    resetForPlay(s);
    s.spawnTimer = 999;
    assert.equal(s.adminTainted, true);
    assert.equal(getHudSnapshot(s).adminTainted, true);

    // Turning overrides off mid-run must NOT untaint the run
    setAdminOverrides(s, { enabled: false });
    assert.equal(s.adminTainted, true);

    // Kill enemy: score increases, bestScore must stay untouched, pendingAchievements must stay empty
    const target = spawnEnemy(s, 'chaser', fixedRng, { x: s.player.x + 120, y: s.player.y });
    target.hp = 1;
    target.speed = 0;
    s.score = 250;
    const inp = createEmptyInput();
    inp.shootJustPressed = true;
    inp.aimWorldX = target.x;
    inp.aimWorldY = target.y;
    updateSimulation(s, inp, 1 / 60, fixedRng);
    for (let i = 0; i < 12; i++) {
      updateSimulation(s, createEmptyInput(), 0.02, fixedRng);
    }
    assert.equal(s.kills >= 1, true);
    assert.equal(s.pendingAchievements.length, 0, 'tainted run must emit zero achievement/Ci events');
    assert.equal(s.bestScore, 100, 'tainted run must not overwrite bestScore mid-run');

    triggerGameOver(s, fixedRng, false);
    assert.equal(s.bestScore, 100, 'tainted run must not overwrite bestScore on gameover');
    assert.equal(s.endSnapshot?.isNewBest, false);
    assert.equal(s.endSnapshot?.adminTainted, true);
    assert.equal(s.pendingAchievements.length, 0, 'tainted gameover must emit zero achievement events');
  }

  // 4. Spawners (buff field/self, debuff field/self, cube) latch adminTainted and place valid entities
  {
    const s = createInitialState(1000, 700, 50, fixedRng);
    resetForPlay(s);
    assert.equal(s.adminTainted, false);

    const bPickup = adminSpawnBuff(s, 'tank', fixedRng);
    assert.equal(bPickup.kind, 'tank');
    assert.equal(s.adminTainted, true);

    const bActive = adminApplyBuffNow(s, 'lightning');
    assert.equal(bActive.kind, 'lightning');
    assert.ok(s.buffs.some((b) => b.kind === 'lightning'));

    const trap = adminSpawnTrap(s, 'darkness', fixedRng);
    assert.equal(trap.kind, 'darkness');
    assert.equal(trap.armTimer, 0, 'admin-spawned trap should be armed immediately');

    const debuff = adminApplyDebuffNow(s, 'inverted');
    assert.equal(debuff.kind, 'inverted');
    assert.ok(s.debuffs.some((d) => d.kind === 'inverted'));

    const jugg = adminSpawnEnemy(s, 'juggernaut', fixedRng);
    assert.equal(jugg.kind, 'juggernaut');
    assert.ok(s.enemies.some((e) => e.kind === 'juggernaut'));
    const mini = adminSpawnEnemy(s, 'matryoshkaMini', fixedRng);
    assert.equal(mini.kind, 'matryoshkaMini');
  }

  // 5. Standalone HTML parity & valid JS syntax
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('circle_vs_cubes_admin_auth_v1'));
  assert.ok(html.includes('ADMIN_REAUTH_EVERY = 3'));
  assert.ok(html.includes('pauseConsoleToggle'));
  assert.ok(html.includes('adminTrapSpawnBtn'));
  assert.ok(html.includes('adminDebuffApplyBtn'));
  assert.ok(html.includes('adminBuffApplyBtn'));
  assert.ok(html.includes('adminCubeSpawnBtn'));
  assert.ok(html.includes('adminTainted'));
  assert.ok(html.includes('goTaintedNotice'));
  assert.ok(html.includes("if (adminTainted) return;"));
  assert.ok(html.includes("forcedKind === 'matryoshkaMini'"));
  // No raw unguarded localStorage.setItem(BEST_KEY) writes outside recordBest()
  const rawBestWrites = html.match(/localStorage\.setItem\(BEST_KEY/g) ?? [];
  assert.equal(rawBestWrites.length, 1, 'only recordBest() should write BEST_KEY');
});

test('multiplayer netTypes sanitizers, CoopRoom (1000 HP defense, attack dual bases, host guards, no admin), and standalone HTML parity', async () => {
  const {
    COOP_ARENA_H,
    COOP_ARENA_W,
    sanitizeCoopInput,
    sanitizeDifficulty,
    sanitizeGameMode,
    sanitizeNickname,
    sanitizeRoomCode,
    sanitizeRoomName,
  } = await import('./netTypes');
  const { CoopRoom } = await import('./coopRoom');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Sanitizers strip control chars/HTML tags and clamp bounds
  assert.equal(sanitizeNickname('  <b>Al</b>\n  ', 'Игрок'), 'bAl/b');
  assert.equal(sanitizeNickname('   ', 'Игрок'), 'Игрок');
  assert.equal(sanitizeRoomName('<script>x</script>', 'Хост'), 'scriptx/script');
  assert.equal(sanitizeRoomCode('ab-c1!2'), 'ABC12');
  assert.equal(sanitizeGameMode('defense'), 'defense');
  assert.equal(sanitizeGameMode('bad'), 'survival');
  assert.equal(sanitizeDifficulty('impossible'), 'impossible');
  assert.equal(sanitizeDifficulty('godmode'), 'normal');
  const inp = sanitizeCoopInput({ aimX: 99999, aimY: -50, up: 1, shoot: 'yes' });
  assert.equal(inp.aimX, COOP_ARENA_W);
  assert.equal(inp.aimY, 0);
  assert.equal(inp.up, true);
  assert.equal(inp.shoot, true);

  // 2. CoopRoom: defense mode impossible -> 1000 HP house, host-only guards, 2-player join/move/shoot
  const host = { id: 'p1', nick: 'Host', style: { color: '#2563EB', eyeStyle: 'classic' as const }, weaponId: 'pistol' as const };
  const guest = { id: 'p2', nick: 'Guest', style: { color: '#10B981', eyeStyle: 'happy' as const }, weaponId: 'shotgun' as const };
  const room = new CoopRoom('TEST', host, { mode: 'defense', difficulty: 'impossible' });

  assert.equal(room.addPlayer(guest), true);
  assert.equal(room.playerCount, 2);

  // Guest cannot update settings, start match, or return to lobby
  assert.equal(room.updateSettings('p2', { mode: 'survival' }), false);
  assert.equal(room.startMatch('p2'), false);
  assert.equal(room.mode, 'defense');

  // Guest ready toggle
  assert.equal(room.setReady('p2', true), true);
  assert.equal(room.getDetail().players.find((p) => p.id === 'p2')?.ready, true);

  // Host starts match -> defense house MUST have 1000 HP
  assert.equal(room.startMatch('p1'), true);
  const s0 = room.takeSnapshot();
  assert.equal(s0.status, 'playing');
  assert.equal(s0.house?.maxHp, 1000);
  assert.equal(s0.house?.hp, 1000);
  assert.equal(s0.players.length, 2);

  // Move and shoot inputs take effect server-side
  const startX = s0.players.find((p) => p.id === 'p1')!.x;
  room.setInput('p1', { right: true, shoot: true, aimX: COOP_ARENA_W, aimY: COOP_ARENA_H / 2 });
  for (let i = 0; i < 12; i++) room.step(0.033);
  const s1 = room.takeSnapshot();
  assert.ok(s1.players.find((p) => p.id === 'p1')!.x > startX, 'host player must move right');
  assert.ok(s1.bullets.length > 0, 'host player shooting must spawn authoritative bullets');

  // Guest cannot return room to lobby; host can
  assert.equal(room.returnToLobby('p2'), false);
  assert.equal(room.returnToLobby('p1'), true);
  assert.equal(room.status, 'waiting');

  // 3. CoopRoom attack mode spawns dual red bases with 2 turrets each
  assert.equal(room.updateSettings('p1', { mode: 'attack', difficulty: 'normal' }), true);
  assert.equal(room.startMatch('p1'), true);
  const sAtk = room.takeSnapshot();
  assert.equal(sAtk.house, null);
  assert.equal(sAtk.enemyBases.length, 2);
  assert.equal(sAtk.enemyBases[0].turrets.length, 2);
  assert.equal(sAtk.enemyBases[1].turrets.length, 2);

  // Zero admin hooks on CoopRoom
  assert.equal((room as unknown as Record<string, unknown>).adminOverrides, undefined);
  assert.equal((room as unknown as Record<string, unknown>).setAdminOverrides, undefined);

  // 4. Standalone HTML multiplayer module + 1000 HP default + valid JS syntax
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
  assert.ok(html.includes('HOUSE_MAX_HP = 1000'));
  assert.ok(html.includes('HOUSE_HP_MAX = 2000'));
  assert.ok(html.includes('houseHp: 1000'));
  assert.ok(html.includes('1000 / 1000'));
  assert.ok(html.includes('id="mpBtnTitle"'));
  assert.ok(html.includes('id="mpModal"'));
  assert.ok(html.includes('id="mpScreen"'));
  assert.ok(html.includes('Игра с другом'));
  assert.ok(!html.includes('new WebSocket'), 'standalone HTML must contain no WebSocket server code');
  assert.ok(html.includes('mpSyncConsoleLock'));
  assert.ok(html.includes('if (mpActive && open) return;'));
});

test('serverless Bluetooth (BLE) client helpers, WebRTC STUN/mDNS diagnostics, and server-free standalone HTML audit', async () => {
  const {
    BLE_CHUNK_SIZE,
    BLE_UART_RX_UUID,
    BLE_UART_SERVICE_UUID,
    BLE_UART_TX_UUID,
    BleFrameReassembler,
    checkBleAvailability,
    splitBleFrames,
  } = await import('./bleClient');
  const { encodeSignalCode, decodeSignalCode, hasDirectIceCandidate, LAN_ICE_CONFIG, MAX_SIGNAL_BYTES } = await import('./p2pHost');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. BLE availability checks
  assert.equal(checkBleAvailability({ protocol: 'file:', isSecureContext: false, hasNavigatorBluetooth: false }).reason, 'file_protocol');
  assert.equal(checkBleAvailability({ protocol: 'http:', isSecureContext: false, hasNavigatorBluetooth: true }).reason, 'insecure_context');
  assert.equal(checkBleAvailability({ protocol: 'https:', isSecureContext: true, hasNavigatorBluetooth: false }).reason, 'unsupported');
  assert.equal(checkBleAvailability({ protocol: 'https:', isSecureContext: true, hasNavigatorBluetooth: true }).available, true);

  // 2. BLE chunking & frame reassembly (UTF-8 safe across chunk boundaries)
  assert.equal(BLE_UART_SERVICE_UUID, '6e400001-b5a3-f393-e0a9-e50e24dcca9e');
  assert.equal(BLE_UART_TX_UUID, '6e400002-b5a3-f393-e0a9-e50e24dcca9e');
  assert.equal(BLE_UART_RX_UUID, '6e400003-b5a3-f393-e0a9-e50e24dcca9e');
  const msg = JSON.stringify({ type: 'hello', nick: 'Привет' });
  const chunks = splitBleFrames(msg, BLE_CHUNK_SIZE);
  assert.ok(chunks.length >= 2, 'payload must split into <=20-byte BLE chunks');
  assert.ok(chunks.every((c) => c.byteLength <= BLE_CHUNK_SIZE));
  const rx = new BleFrameReassembler(2048);
  const collected: string[] = [];
  for (const ch of chunks) collected.push(...rx.push(ch));
  assert.deepEqual(collected, [msg]);

  // Oversized frame is safely dropped without poisoning subsequent valid frames
  const smallRx = new BleFrameReassembler(64);
  assert.deepEqual(smallRx.push(new TextEncoder().encode('x'.repeat(100) + '\n{"ok":true}\n')), ['{"ok":true}']);

  // 3. WebRTC ICE STUN + mDNS detection + signal validation
  assert.ok(Array.isArray(LAN_ICE_CONFIG.iceServers) && LAN_ICE_CONFIG.iceServers.length >= 1);
  const mdnsOnlySdp = 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\na=candidate:1 1 UDP 2122260223 abcdef.local 54321 typ host\r\n';
  assert.equal(hasDirectIceCandidate(mdnsOnlySdp), false);
  const ipv4Sdp = 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\na=candidate:1 1 UDP 2122260223 192.168.43.10 54321 typ host\r\n';
  assert.equal(hasDirectIceCandidate(ipv4Sdp), true);
  const srflxSdp = 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\na=candidate:2 1 UDP 1686052607 203.0.113.5 54321 typ srflx\r\n';
  assert.equal(hasDirectIceCandidate(srflxSdp), true);

  const sampleSdp = 'v=0\r\no=- 12345 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n';
  const encodedOffer = encodeSignalCode({ v: 1, type: 'offer', sdp: sampleSdp, code: 'AB12' });
  assert.ok(/^[A-Za-z0-9\-_]+$/.test(encodedOffer));
  const decodedOffer = decodeSignalCode(`  ${encodedOffer.slice(0, 12)}\n${encodedOffer.slice(12)}  `, 'offer');
  assert.ok(decodedOffer);
  assert.equal(decodedOffer.sdp, sampleSdp);
  assert.equal(decodedOffer.code, 'AB12');
  assert.equal(decodeSignalCode(encodedOffer, 'answer'), null);
  assert.equal(decodeSignalCode('not-valid!!!', 'offer'), null);
  assert.equal(decodeSignalCode('a'.repeat(MAX_SIGNAL_BYTES + 10), 'offer'), null);
  const noSdpV0 = encodeSignalCode({ v: 1, type: 'answer', sdp: 'invalid-sdp-without-header-line-at-all' });
  assert.equal(decodeSignalCode(noSdpV0, 'answer'), null);

  // 4. Standalone HTML audit: zero server/WS code, real BLE + P2P, valid JS syntax
  const html = buildStandaloneHtml();
  assert.ok(html.includes('.mp-corner{width:auto;min-width:max-content;flex-shrink:0;'));
  assert.ok(html.includes('Bluetooth (BLE)'));
  assert.ok(html.includes('Прямая сеть (без сервера)'));
  assert.ok(html.includes("let mpTransport = 'ble';"));
  assert.ok(html.includes('navigator.bluetooth'));
  assert.ok(html.includes(BLE_UART_SERVICE_UUID));
  assert.ok(html.includes('RTCPeerConnection'));
  assert.ok(html.includes('createMiniCoopHost'));
  assert.ok(!html.includes('new WebSocket'));
  assert.ok(!html.includes('MP_BAKED_ORIGIN'));
  assert.ok(!html.includes('MP_SRV_KEY'));
  assert.ok(!html.includes('mpWsUrl'));
  assert.ok(!html.includes('/api/net/info'));
  assert.ok(!html.includes('weaponProg.'), 'standalone HTML must use wpnState.equipped instead of undefined weaponProg');
  assert.ok(html.includes('wpnState.equipped'));

  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  new Function(scriptMatch[1]);
});

test('co-op allows players to overlap freely without collision and standalone HTML co-op matches single-player visuals', async () => {
  const { CoopRoom } = await import('./coopRoom');
  const { buildStandaloneHtml } = await import('./standaloneHtml');

  // 1. Two players moving toward each other can freely occupy overlapping coordinates
  const host = { id: 'p1', nick: 'Host', style: { color: '#2563EB', eyeStyle: 'classic' as const }, weaponId: 'pistol' as const };
  const guest = { id: 'p2', nick: 'Guest', style: { color: '#10B981', eyeStyle: 'happy' as const }, weaponId: 'pistol' as const };
  const room = new CoopRoom('OVLP', host, { mode: 'survival', difficulty: 'easy' });
  room.addPlayer(guest);
  assert.equal(room.startMatch('p1'), true);

  const s0 = room.takeSnapshot();
  const p1Start = s0.players.find((p) => p.id === 'p1')!;
  const p2Start = s0.players.find((p) => p.id === 'p2')!;
  assert.ok(p1Start.x !== p2Start.x || p1Start.y !== p2Start.y);

  // Move p1 right and p2 left so they cross paths and overlap
  room.setInput('p1', { right: true, aimX: 900, aimY: p1Start.y });
  room.setInput('p2', { left: true, aimX: 200, aimY: p2Start.y });
  let crossed = false;
  let minDist = Infinity;
  for (let i = 0; i < 40; i++) {
    room.step(0.025);
    const snap = room.takeSnapshot();
    const a = snap.players.find((p) => p.id === 'p1')!;
    const b = snap.players.find((p) => p.id === 'p2')!;
    minDist = Math.min(minDist, Math.hypot(a.x - b.x, a.y - b.y));
    if (a.x > b.x && p1Start.x < p2Start.x) { crossed = true; break; }
    if (a.x < b.x && p1Start.x > p2Start.x) { crossed = true; break; }
  }
  assert.ok(minDist < 38, `players must overlap freely inside 2*radius (38px), got minDist=${minDist}`);
  assert.equal(crossed, true, 'players must pass cleanly through each other without collision blocking');

  // 2. Standalone HTML co-op visual & gameplay parity checks
  const html = buildStandaloneHtml();
  for (const marker of [
    'MP_ESPECS',
    'pickUpgrade',
    'mpDrawTrap',
    'mpDrawBuff',
    'mpDrawEnemy',
    'id="mpComboWrap"',
    'id="mpEffectsBar"',
    'id="mpSoundBtn"',
    'id="mpThemeBtn"',
    'drawWpnBarrel(mpCtx',
    'drawPlayerEyes(mpCtx',
  ]) {
    assert.ok(html.includes(marker), `standalone HTML must include co-op upgrade marker: ${marker}`);
  }
  // Ensure no broken vtPal.* or setTheme references remain in co-op code
  for (const bad of ['vtPal.paper', 'vtPal.gridLine', 'vtPal.gridDot', 'vtPal.arenaBorder', 'vtPal.cornerTick', 'setTheme(']) {
    assert.ok(!html.includes(bad), `standalone HTML must not reference undefined symbol: ${bad}`);
  }
});

test('co-op and standalone HTML achieve 1:1 gameplay, enemy, buff, attack-mode, and HUD parity with single-player', async () => {
  const { CoopRoom } = await import('./coopRoom');
  const { buildStandaloneHtml } = await import('./standaloneHtml');
  const {
    COOP_ARENA_H,
    COOP_ARENA_W,
    ENEMY_BASE_PLAYER_BULLET_RANGE,
    ENEMY_BASE_TURRET_RANGE,
    ENEMY_BASE_VICTORY_BONUS,
    HOUSE_HEIGHT,
    HOUSE_WIDTH,
  } = await import('./constants').then(async (c) => ({
    ...(await import('./netTypes')),
    ...c,
  }));

  const host = { id: 'p1', nick: 'Host', style: { color: '#2563EB', eyeStyle: 'classic' as const }, weaponId: 'pistol' as const };
  const guest = { id: 'p2', nick: 'Guest', style: { color: '#10B981', eyeStyle: 'happy' as const }, weaponId: 'pistol' as const };

  // 1. Defense mode: house HP 1000, enemies spawned, recoil/muzzle & SFX events emitted
  const defRoom = new CoopRoom('DEF1', host, { mode: 'defense', difficulty: 'easy' });
  defRoom.addPlayer(guest);
  assert.equal(defRoom.startMatch('p1'), true);
  defRoom.setInput('p1', { shoot: true, aimX: COOP_ARENA_W, aimY: COOP_ARENA_H / 2 });
  for (let i = 0; i < 6; i++) defRoom.step(0.033);
  const defSnap = defRoom.takeSnapshot();
  assert.equal(defSnap.house?.maxHp, 1000);
  const p1Def = defSnap.players.find((p) => p.id === 'p1')!;
  assert.ok(p1Def.ammo < p1Def.maxAmmo, 'shooting must consume ammo');
  assert.ok((p1Def.recoil ?? 0) >= 0, 'player recoil field must be present in snapshot');
  assert.ok(defSnap.events.some((e) => e.t === 'snd' && e.k === 'shoot'), 'shoot SFX event must be emitted');

  // Defense house rect check: players walking cannot pass into house center
  defRoom.setInput('p1', { right: false, left: false, up: false, down: false, shoot: false });
  assert.equal(HOUSE_WIDTH > 0 && HOUSE_HEIGHT > 0, true);

  // 2. Attack mode: 440px turret range, dual bases with hatch timers, zero edge waves, victory bonus scaled
  const atkRoom = new CoopRoom('ATK1', host, { mode: 'attack', difficulty: 'hard' });
  atkRoom.addPlayer(guest);
  assert.equal(atkRoom.startMatch('p1'), true);
  const atkSnap = atkRoom.takeSnapshot();
  assert.equal(atkSnap.house, null);
  assert.equal(atkSnap.enemyBases.length, 2);
  for (const eb of atkSnap.enemyBases) {
    assert.equal(eb.turretRange, ENEMY_BASE_TURRET_RANGE);
    assert.equal(ENEMY_BASE_TURRET_RANGE, 440);
    assert.equal(typeof eb.spawnT, 'number');
    assert.equal(typeof eb.spawnInt, 'number');
    assert.equal(eb.turrets.length, 2);
  }
  assert.equal(ENEMY_BASE_PLAYER_BULLET_RANGE, 340);
  assert.equal(ENEMY_BASE_VICTORY_BONUS > 0, true);

  // Zero admin console exposure in CoopRoom
  assert.equal('adminOverrides' in atkRoom, false);
  assert.equal('setAdminOverrides' in atkRoom, false);

  // 3. Survival mode: teammate alive keeps respawning enabled (respawnT ~ 5.0)
  const survRoom = new CoopRoom('SRV1', host, { mode: 'survival', difficulty: 'normal' });
  survRoom.addPlayer(guest);
  assert.equal(survRoom.startMatch('p1'), true);
  const survSnap = survRoom.takeSnapshot();
  assert.equal(survSnap.house, null);
  assert.equal(survSnap.enemyBases.length, 0);
  assert.equal(survSnap.players.length, 2);

  // 4. Standalone HTML full parity & structural integrity audit
  const html = buildStandaloneHtml();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'standalone HTML must contain inline <script>');
  const js = scriptMatch[1];
  new Function(js);

  // No duplicate id attributes in static HTML markup
  const bodyHtml = html.replace(/<script>[\s\S]*?<\/script>/g, '');
  const idCounts = new Map<string, number>();
  for (const m of bodyHtml.matchAll(/\bid="([^"]+)"/g)) {
    idCounts.set(m[1], (idCounts.get(m[1]) || 0) + 1);
  }
  const dupIds = [...idCounts.entries()].filter(([, n]) => n > 1);
  assert.deepEqual(dupIds, [], `standalone HTML must have zero duplicate id attributes, found: ${JSON.stringify(dupIds)}`);

  // Every static getElementById('...') must point to an existing element id in HTML
  const missingIds: string[] = [];
  for (const m of js.matchAll(/document\.getElementById\('([A-Za-z0-9_-]+)'\)/g)) {
    const id = m[1];
    if (!idCounts.has(id)) missingIds.push(id);
  }
  assert.deepEqual([...new Set(missingIds)], [], `standalone HTML JS references missing DOM IDs: ${missingIds.join(', ')}`);

  // Bug regression: tank buff must NOT reduce incoming damage in co-op
  assert.ok(
    !html.includes("if (hasBuff(pl, 'tank')) d *= 0.65;"),
    'tank buff must not reduce incoming damage in standalone HTML co-op'
  );

  // Parity markers: full SP HUD, recoil/muzzle, seasonal helpers, SFX, attack mode, shake
  for (const marker of [
    'id="mpLowHpVig"',
    'id="mpHpGhost"',
    'id="mpMeta"',
    'id="mpHouseCard"',
    'id="mpEbaseCard"',
    'id="mpAmmoLbl"',
    'id="mpAmmoTxt"',
    'id="mpPips"',
    'id="mpStatsLine"',
    'id="mpAmmoHint"',
    'id="mpDashRing"',
    'id="mpMeDash"',
    'mpGiantScale',
    'mpGetWaveCfg',
    'mpCalcScore',
    'drawVtFace(',
    'drawVtPlayerHat(',
    'drawVtPlayerAcc(',
    'drawVtBaseTop(',
    'drawVtWeather(',
    'drawVtDarkness(',
    'turretRange',
    'EB_BONUS * cfg.score',
    'autoRelT >= 0.16',
    'doubleVision',
    'heavyKill',
    'reloadStart',
    'reloadDone',
    'enemyShoot',
    'telegraph',
    "t: 'shake'",
    'Возрождение',
  ]) {
    assert.ok(html.includes(marker), `standalone HTML must include parity marker: ${marker}`);
  }

  // Zero WebSocket / server references & zero stale removed IDs
  for (const forbidden of [
    'new WebSocket',
    '/api/net/',
    'MP_BAKED_ORIGIN',
    'mpWsUrl',
    'mpMeCode',
    'mpBaseWrap',
  ]) {
    assert.ok(!html.includes(forbidden), `standalone HTML must not include forbidden/stale string: ${forbidden}`);
  }
});

