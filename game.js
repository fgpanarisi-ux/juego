// Mini RPG: Eldoria — game.js
// Guardar como game.js y enlazar desde index.html (deferred)

(() => {
  const state = {
    playerMaxHp: 30,
    playerHp: 30,
    playerLevel: 1,
    xp: 0,
    enemyHp: 25,
    enemyMaxHp: 25,
    enemyBaseDmg: 3,
    dmgAttack: 5,
    dmgMagic: 6,
    healAmt: 4,
    round: 1,
    waitingImprove: false,
    gameOver: false
  };

  // DOM
  const qs = sel => document.querySelector(sel);
  const qsa = sel => document.querySelectorAll(sel);

  const el = {
    playerHpText: qs('#player-hp-text'),
    playerHpBar: qs('#player-hp-bar'),
    playerLevel: qs('#player-level'),
    enemyHpText: qs('#enemy-hp-text'),
    enemyHpBar: qs('#enemy-hp-bar'),
    dmgAttack: qs('#dmg-attack'),
    dmgMagic: qs('#dmg-magic'),
    healAmt: qs('#heal-amt'),
    log: qs('#log'),
    round: qs('#round'),
    improveArea: qs('#improve-area'),
    modal: qs('#modal')
  };

  function writeLog(text) {
    const p = document.createElement('div');
    p.textContent = text;
    el.log.prepend(p);
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function updateUI() {
    el.playerHpText.textContent = `${state.playerHp} / ${state.playerMaxHp}`;
    const ph = Math.round(100 * state.playerHp / state.playerMaxHp);
    el.playerHpBar.style.width = clamp(ph, 0, 100) + '%';
    el.playerLevel.textContent = `Nivel ${state.playerLevel}`;

    el.enemyHpText.textContent = `${state.enemyHp}`;
    const eh = Math.round(100 * state.enemyHp / state.enemyMaxHp);
    el.enemyHpBar.style.width = clamp(eh, 0, 100) + '%';

    el.dmgAttack.textContent = state.dmgAttack;
    el.dmgMagic.textContent = state.dmgMagic;
    el.healAmt.textContent = state.healAmt;

    el.round.textContent = state.round;
  }

  function checkGameOver() {
    if (state.playerHp <= 0) {
      state.gameOver = true;
      writeLog('Has sido derrotado. Fin del juego.');
      disableActions(true);
      return true;
    }
    if (state.enemyHp <= 0) {
      state.gameOver = true;
      writeLog('¡Victoria! Has derrotado al enemigo.');
      disableActions(true);
      return true;
    }
    return false;
  }

  function disableActions(disabled) {
    qsa('.ability').forEach(b => b.disabled = disabled);
  }

  // PLAYER ACTIONS
  function playerAttack() {
    if (state.gameOver || state.waitingImprove) {
      if (state.waitingImprove) writeLog('Elegí la mejora antes de continuar.');
      return;
    }
    const dmg = state.dmgAttack;
    state.enemyHp = Math.max(0, state.enemyHp - dmg);
    writeLog(`Usaste Golpe simple y causaste ${dmg} de daño.`);
    afterPlayerAction();
  }

  function playerMagic() {
    if (state.gameOver || state.waitingImprove) {
      if (state.waitingImprove) writeLog('Elegí la mejora antes de continuar.');
      return;
    }
    // pequeña probabilidad de fallo
    if (Math.random() < 0.12) {
      writeLog('Chispa mágica falló.');
    } else {
      const dmg = state.dmgMagic;
      state.enemyHp = Math.max(0, state.enemyHp - dmg);
      writeLog(`Usaste Chispa mágica y causaste ${dmg} de daño.`);
    }
    afterPlayerAction();
  }

  function playerHeal() {
    if (state.gameOver || state.waitingImprove) {
      if (state.waitingImprove) writeLog('Elegí la mejora antes de continuar.');
      return;
    }
    const heal = state.healAmt;
    state.playerHp = Math.min(state.playerMaxHp, state.playerHp + heal);
    writeLog(`Usaste Curita y recuperaste ${heal} puntos de vida.`);
    afterPlayerAction();
  }

  function afterPlayerAction() {
    updateUI();
    if (state.enemyHp <= 0) {
      checkGameOver();
      return;
    }
    // enemigo actúa tras pequeña demora
    setTimeout(enemyTurn, 550);
  }

  // ENEMY TURN
  function enemyTurn() {
    if (state.gameOver) return;
    let dmg = state.enemyBaseDmg;
    if (Math.random() < 0.18) {
      dmg += 2;
      writeLog(`El enemigo realiza un ataque fuerte y hace ${dmg} de daño.`);
    } else {
      writeLog(`El enemigo ataca y hace ${dmg} de daño.`);
    }
    state.playerHp = Math.max(0, state.playerHp - dmg);
    updateUI();
    if (checkGameOver()) return;

    // final de ronda: ofrecer mejora
    state.waitingImprove = true;
    setTimeout(() => {
      openImproveOptions();
    }, 300);
    state.round += 1;
    // subir nivel simple por cada 3 rondas
    state.playerLevel = 1 + Math.floor((state.round - 1) / 3);
    updateUI();
  }

  // MEJORAS
  function openImproveOptions() {
    el.modal.classList.remove('hidden');
    el.modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    el.modal.classList.add('hidden');
    el.modal.setAttribute('aria-hidden', 'true');
  }

  function applyImprove(choice) {
    switch (choice) {
      case 'atk':
        state.dmgAttack += 2;
        writeLog('Mejora: +2 Golpe simple.');
        break;
      case 'mag':
        state.dmgMagic += 3;
        writeLog('Mejora: +3 Chispa mágica.');
        break;
      case 'heal':
        state.healAmt += 3;
        writeLog('Mejora: +3 Curita.');
        break;
      case 'maxhp':
        state.playerMaxHp += 6;
        state.playerHp += 6;
        writeLog('Mejora: +6 Vida máxima (y curación equivalente).');
        break;
    }
    state.waitingImprove = false;
    closeModal();
    updateUI();
  }

  // RESTART
  function restart() {
    state.playerMaxHp = 30;
    state.playerHp = 30;
    state.playerLevel = 1;
    state.xp = 0;
    state.enemyMaxHp = 25;
    state.enemyHp = 25;
    state.enemyBaseDmg = 3;
    state.dmgAttack = 5;
    state.dmgMagic = 6;
    state.healAmt = 4;
    state.round = 1;
    state.waitingImprove = false;
    state.gameOver = false;
    el.log.innerHTML = '';
    writeLog('Partida reiniciada. ¡Buena suerte en Eldoria!');
    updateUI();
    disableActions(false);
  }

  // EVENTOS DOM
  function setupEvents() {
    qs('#btn-attack').addEventListener('click', playerAttack);
    qs('#btn-magic').addEventListener('click', playerMagic);
    qs('#btn-heal').addEventListener('click', playerHeal);
    qs('#btn-restart').addEventListener('click', restart);
    qs('#close-modal').addEventListener('click', () => {
      writeLog('Debes elegir una mejora para continuar (no puedes cerrar sin elegir).');
    });

    qsa('.improve').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const choice = e.currentTarget.dataset.choice;
        applyImprove(choice);
      });
    });
  }

  // INIT
  function init() {
    setupEvents();
    restart();
  }

  // arrancar
  init();
})();