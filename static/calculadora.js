// Calculadora de ajuste calórico (aba Ajustes).
// Compara o peso de hoje com o de 14 dias atrás e sugere o novo alvo de calorias:
//   perda < 0,3 kg/semana    → estagnou: cortar ~200 kcal (ou cardio extra se a energia estiver baixa)
//   0,3 a 0,4 kg/semana      → um pouco lento: manter mais 1 semana (ou −100 kcal com energia alta)
//   0,4 a 0,9 kg/semana      → faixa ideal: manter
//   0,9 a 1,0 kg/semana      → limite: manter (ou +150 kcal com energia baixa)
//   perda > 1,0 kg/semana    → rápido demais: subir ~150–200 kcal
// Os últimos valores digitados ficam salvos em "cut:calc".

(function () {
    const inputCurrent = document.getElementById('calcCurrent');
    const inputPast = document.getElementById('calcPast');
    const inputKcal = document.getElementById('calcKcal');
    const statusButtons = document.querySelectorAll('#calcStatus button');
    const result = document.getElementById('calcResult');

    const saved = Object.assign({ atual: '', p14: '', kcal: 2200, status: 'normal' }, loadData('cut:calc', {}));
    inputCurrent.value = saved.atual;
    inputPast.value = saved.p14;
    inputKcal.value = saved.kcal;

    // Aceita vírgula ou ponto ("86,4" ou "86.4")
    const parse = value => parseFloat(String(value).replace(',', '.'));
    const format = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    function updateStatusButtons() {
        statusButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.status === saved.status));
    }

    // Decide o ajuste a partir da perda semanal (kg) e do status de fome/energia
    function recommend(weeklyLoss, status) {
        if (weeklyLoss < 0.3) {
            const label = weeklyLoss < 0 ? 'Peso subindo' : 'Estagnado';
            if (status === 'baixa') {
                return {
                    label, badge: 'badge-warn', delta: 0,
                    action: 'Como a energia está baixa, prefira <b>adicionar 15–20 min de cardio 3x/semana</b> em vez de cortar comida. Revise o sono e a hidratação.'
                };
            }
            return {
                label, badge: 'badge-warn', delta: -200,
                action: '<b>Corte ~200 kcal/dia:</b> tire 1 fatia de pão no café ou 30–40 g de arroz no almoço e no jantar. Alternativa: +15–20 min de cardio 3x/semana.'
            };
        }

        if (weeklyLoss < 0.4) {
            if (status === 'alta') {
                return {
                    label: 'Um pouco lento', badge: 'badge-warn', delta: -100,
                    action: 'Perda levemente abaixo do ideal e energia alta: <b>corte ~100 kcal</b> (ex.: 20 g de arroz no jantar) ou some 1 sessão de cardio.'
                };
            }
            return {
                label: 'Um pouco lento', badge: 'badge-warn', delta: 0,
                action: 'Perda levemente abaixo do ideal. <b>Mantenha mais 1 semana</b> e reavalie antes de mexer — oscilações de água são comuns.'
            };
        }

        if (weeklyLoss <= 0.9) {
            return {
                label: 'Faixa ideal', badge: 'badge-ok', delta: 0,
                action: '<b>Mantenha as calorias atuais</b> e não altere nada. Está funcionando.'
            };
        }

        if (weeklyLoss <= 1.0) {
            if (status === 'baixa') {
                return {
                    label: 'Limite superior', badge: 'badge-warn', delta: 150,
                    action: 'Perda no limite e energia baixa: <b>suba ~150 kcal</b> (ex.: +1 banana no lanche) para proteger força e massa muscular.'
                };
            }
            return {
                label: 'Limite superior', badge: 'badge-warn', delta: 0,
                action: 'Perda no limite superior. <b>Mantenha</b>, mas fique atento à força nos treinos e à fome.'
            };
        }

        const delta = status === 'baixa' ? 200 : 150;
        return {
            label: 'Rápido demais', badge: 'badge-bad', delta,
            action: '<b>Suba ~' + delta + ' kcal/dia</b> para reduzir o risco de perder músculo e de fadiga: +1 banana ou +50 g de arroz cozido' +
                (delta === 200 ? ' (ou os dois em dias de treino).' : '.')
        };
    }

    function calculate() {
        saved.atual = inputCurrent.value;
        saved.p14 = inputPast.value;
        saved.kcal = inputKcal.value;
        saveData('cut:calc', saved);

        const current = parse(saved.atual);
        const past = parse(saved.p14);
        let kcal = parse(saved.kcal);
        if (!isFinite(kcal) || kcal <= 0) kcal = 2200;

        if (!isFinite(current) || !isFinite(past) || current <= 0 || past <= 0) {
            result.innerHTML = '<p class="muted small">Preencha os pesos para ver a recomendação.</p>';
            return;
        }

        // Perda média por semana (positivo = perdeu peso)
        const weeklyLoss = (past - current) / 2;
        const rec = recommend(weeklyLoss, saved.status);
        const newTarget = Math.round((kcal + rec.delta) / 10) * 10;
        const lossText = weeklyLoss >= 0 ? '−' + format(weeklyLoss) + ' kg' : '+' + format(-weeklyLoss) + ' kg';
        const deltaText = rec.delta === 0 ? 'sem alteração' : (rec.delta > 0 ? '+' : '−') + Math.abs(rec.delta) + ' kcal/dia';

        result.innerHTML =
            '<span class="badge ' + rec.badge + '">' + rec.label + '</span>' +
            '<div class="result-grid">' +
                '<div><div class="result-label">Variação semanal</div><div class="result-value num">' + lossText + '</div></div>' +
                '<div><div class="result-label">Novo alvo</div>' +
                    '<div class="result-value result-value-accent num">' + newTarget.toLocaleString('pt-BR') + '<span class="small muted"> kcal</span></div>' +
                    '<div class="small muted num">' + deltaText + '</div></div>' +
            '</div>' +
            '<p class="result-action">' + rec.action + '</p>' +
            '<p class="small dim result-ranges">Faixas: &lt;0,3 kg estagnou · 0,4–0,9 kg ideal · &gt;1,0 kg rápido demais.</p>';
    }

    [inputCurrent, inputPast, inputKcal].forEach(input => input.addEventListener('input', calculate));

    statusButtons.forEach(button => {
        button.addEventListener('click', () => {
            saved.status = button.dataset.status;
            updateStatusButtons();
            calculate();
        });
    });

    updateStatusButtons();
    calculate();
})();
