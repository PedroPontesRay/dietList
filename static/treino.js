// Treino (aba Treino): seletor de dias e exercícios marcáveis.
// Marcação:
//   <div class="days"><button data-day="d1">...</button></div>
//   <div class="day-panel" data-day="d1">
//       <div class="exercise"> ... </div>   (um por exercício, na ordem)
//   </div>
//   <button id="workoutDone">               → marca o treino de hoje (mesmo item do checklist do Resumo)
// Os exercícios marcados ficam em day.ex (static/storage.js) e zeram no dia seguinte.

(function () {
    const dayButtons = document.querySelectorAll('.days button');
    const panels = document.querySelectorAll('.day-panel');
    const workoutDone = document.getElementById('workoutDone');

    // Treino salvo que não existe mais (ex.: ficha antiga "d1"): volta para o primeiro
    if (!document.querySelector('.day-panel[data-day="' + settings.wday + '"]')) {
        settings.wday = panels[0].dataset.day;
        saveSettings();
    }

    function render() {
        dayButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.day === settings.wday));

        panels.forEach(panel => {
            const id = panel.dataset.day;
            const marked = day.ex[id] || [];
            const exercises = panel.querySelectorAll('.exercise');
            let done = 0;

            panel.classList.toggle('active', id === settings.wday);
            exercises.forEach((exercise, i) => {
                exercise.classList.toggle('done', !!marked[i]);
                if (marked[i]) done++;
            });

            panel.querySelector('.day-count').textContent = done + '/' + exercises.length;
            panel.querySelector('.progress > i').style.width = (done / exercises.length * 100) + '%';
        });

        workoutDone.classList.toggle('btn-primary', !day.treino);
        workoutDone.textContent = day.treino ? '✓ Treino de hoje feito — desmarcar' : 'Marcar treino de hoje como feito';
    }

    dayButtons.forEach(button => {
        button.addEventListener('click', () => {
            settings.wday = button.dataset.day;
            saveSettings();
            render();
        });
    });

    panels.forEach(panel => {
        panel.querySelectorAll('.exercise').forEach((exercise, i) => {
            exercise.addEventListener('click', event => {
                // Clique nos campos de peso (static/pesos.js) ou no botão de descanso
                // (static/cronometro.js) não marca o exercício
                if (event.target.closest('.weights, .rest-button')) return;
                const marked = day.ex[panel.dataset.day] = day.ex[panel.dataset.day] || [];
                marked[i] = !marked[i];
                saveDay();
            });
        });
    });

    workoutDone.addEventListener('click', () => {
        day.treino = !day.treino;
        saveDay();
    });

    document.addEventListener('dia-alterado', render);
    render();
})();
