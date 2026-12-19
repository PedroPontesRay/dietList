// Cronômetro de descanso (aba Treino).
// - Cada exercício ganha um botão "⏱ 40s" com o descanso lido do .exercise-details
//   ("descanso 40s"); sem descanso na ficha, usa DEFAULT_REST.
// - Botões com data-rest="60" (atalhos no topo da aba) também iniciam o cronômetro.
// - A barra #restTimer fica fixa acima da navegação enquanto conta.
// Ao terminar: bipe + vibração (no celular). O tempo é calculado pela hora de
// término, então continua certo mesmo se a tela apagar ou trocar de app.

(function () {
    const DEFAULT_REST = 60; // segundos

    const timer = document.getElementById('restTimer');
    const label = document.getElementById('restLabel');
    const time = document.getElementById('restTime');
    const bar = document.getElementById('restBar');

    let endAt = 0;      // hora (ms) em que o descanso acaba
    let duration = 0;   // duração total (s), para a barra
    let ticker = null;
    let audio = null;

    function format(seconds) {
        const s = Math.max(0, Math.ceil(seconds));
        return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    // Bipe curto 3x. O AudioContext só pode ser criado depois de um toque do usuário,
    // por isso ele nasce no start() e é reaproveitado.
    function beep() {
        if (!audio) return;
        [0, 0.35, 0.7].forEach(offset => {
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            osc.frequency.value = 880;
            gain.gain.setValueAtTime(0.25, audio.currentTime + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + offset + 0.25);
            osc.connect(gain).connect(audio.destination);
            osc.start(audio.currentTime + offset);
            osc.stop(audio.currentTime + offset + 0.25);
        });
    }

    function finish() {
        clearInterval(ticker);
        ticker = null;
        timer.classList.add('finished');
        label.textContent = 'Descanso acabou! Próxima série 💪';
        time.textContent = '0:00';
        bar.style.width = '100%';
        beep();
        if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    }

    function tick() {
        const left = (endAt - Date.now()) / 1000;
        if (left <= 0) {
            finish();
            return;
        }
        time.textContent = format(left);
        bar.style.width = ((1 - left / duration) * 100) + '%';
    }

    function start(seconds, name) {
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            audio.resume();
        } catch (e) {
            // Sem áudio: fica só a vibração e o aviso visual
        }

        duration = seconds;
        endAt = Date.now() + seconds * 1000;
        label.textContent = name ? 'Descanso · ' + name : 'Descanso';
        timer.classList.remove('finished');
        timer.hidden = false;
        document.body.classList.add('timer-open');

        clearInterval(ticker);
        ticker = setInterval(tick, 250);
        tick();
    }

    // +15s / −15s: se já terminou, recomeça a contar com o tempo adicionado
    function addTime(seconds) {
        if (!ticker) {
            if (seconds <= 0) return;
            start(seconds, '');
            return;
        }
        endAt += seconds * 1000;
        duration = Math.max(1, duration + seconds);
        tick();
    }

    function close() {
        clearInterval(ticker);
        ticker = null;
        timer.hidden = true;
        document.body.classList.remove('timer-open');
    }

    // Botão de descanso em cada exercício
    document.querySelectorAll('.exercise').forEach(exercise => {
        const details = exercise.querySelector('.exercise-details').textContent;
        const match = details.match(/descanso\s+(\d+)s/);
        const seconds = match ? Number(match[1]) : DEFAULT_REST;
        const name = exercise.querySelector('.exercise-name').lastChild.textContent.trim();

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rest-button';
        button.textContent = '⏱ ' + seconds + 's';
        button.setAttribute('aria-label', 'Iniciar descanso de ' + seconds + ' segundos');
        button.addEventListener('click', () => start(seconds, name));

        exercise.querySelector('.exercise-info').appendChild(button);
    });

    // Atalhos de tempo (30s, 45s, 60s, 90s)
    document.querySelectorAll('[data-rest]').forEach(button => {
        button.addEventListener('click', () => start(Number(button.dataset.rest), ''));
    });

    document.querySelectorAll('[data-rest-add]').forEach(button => {
        button.addEventListener('click', () => addTime(Number(button.dataset.restAdd)));
    });

    document.getElementById('restClose').addEventListener('click', close);

    // Ao voltar para a tela (ex.: celular desbloqueado), atualiza na hora
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && ticker) tick();
    });
})();
