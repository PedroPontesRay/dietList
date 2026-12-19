// Checklist de hoje: refeições, creatina, água e treino (aba Resumo + botões da aba Dieta).
// Marcação:
//   <button class="check" data-check="meal:cafe">           → item do checklist (meal:ID, creatina ou treino)
//   <article class="meal" data-meal="cafe"> ... <button class="meal-button">
//   <button data-water="250">                                → soma (ou subtrai, se negativo) água em ml
// O estado fica em "day" (static/storage.js).

(function () {
    const WATER_GOAL = 3000; // ml para contar a água como meta batida
    const WATER_MAX = 3500;  // ml que enchem a barra
    const MEAL_IDS = ['cafe', 'almoco', 'lanche', 'jantar'];

    const checks = document.querySelectorAll('.check');
    const meals = document.querySelectorAll('.meal');
    const progressText = document.getElementById('progressText');
    const progressPercent = document.getElementById('progressPercent');
    const progressBar = document.getElementById('progressBar');
    const headerBar = document.getElementById('headerBar'); // barra de status no header
    const waterAmount = document.getElementById('waterAmount');
    const waterBar = document.getElementById('waterBar');

    function isDone(key) {
        if (key.startsWith('meal:')) return !!day.meals[key.slice(5)];
        return !!day[key];
    }

    function toggle(key) {
        if (key.startsWith('meal:')) {
            const id = key.slice(5);
            day.meals[id] = !day.meals[id];
        } else {
            day[key] = !day[key];
        }
        saveDay();
    }

    function render() {
        checks.forEach(check => check.classList.toggle('done', isDone(check.dataset.check)));

        meals.forEach(meal => {
            const done = !!day.meals[meal.dataset.meal];
            meal.classList.toggle('done', done);
            meal.querySelector('.meal-button').textContent = done ? '✓ Feita — desmarcar' : 'Marcar como feita';
        });

        // Progresso: 4 refeições + creatina + água (+ treino no Dia de Treino)
        const goals = MEAL_IDS.map(id => !!day.meals[id]);
        goals.push(!!day.creatina, day.water >= WATER_GOAL);
        if (settings.treino) goals.push(!!day.treino);

        const done = goals.filter(Boolean).length;
        const percent = Math.round(done / goals.length * 100);
        progressPercent.textContent = percent + '%';
        progressBar.style.width = percent + '%';
        headerBar.style.width = percent + '%';
        progressText.textContent = done + ' de ' + goals.length + ' metas concluídas';

        const liters = (day.water / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        waterAmount.textContent = liters + ' L' + (day.water >= WATER_GOAL ? ' ✓' : '');
        waterBar.style.width = Math.min(100, day.water / WATER_MAX * 100) + '%';
    }

    checks.forEach(check => {
        check.addEventListener('click', () => toggle(check.dataset.check));
    });

    meals.forEach(meal => {
        meal.querySelector('.meal-button').addEventListener('click', () => toggle('meal:' + meal.dataset.meal));
    });

    document.querySelectorAll('[data-water]').forEach(button => {
        button.addEventListener('click', () => {
            day.water = Math.max(0, Math.min(6000, day.water + Number(button.dataset.water)));
            saveDay();
        });
    });

    document.getElementById('resetDay').addEventListener('click', () => {
        if (!confirm('Zerar refeições, água, creatina e treino de hoje?')) return;
        resetDay();
    });

    document.addEventListener('dia-alterado', render);
    document.addEventListener('modos-alterados', render);
    render();
})();
