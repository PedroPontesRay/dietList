// Campos para anotar o peso usado em cada série (aba Treino).
// O script lê o .exercise-sets de cada exercício ("4×10" → 4 séries) e cria
// um campo por série logo abaixo do nome. O placeholder é a carga da ficha.
// Os pesos NÃO zeram no dia seguinte: ficam salvos em "cut:pesos" até você
// trocar, para comparar com a próxima vez que fizer o treino.
// Formato salvo: { "t1-0": { sets: ["45", "47,5", "", ""], date: "19/12" } }

(function () {
    const saved = loadData('cut:pesos', {});

    function today() {
        return new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    }

    // "4×21 (7/7/7)" → 4 | "—" → 1
    function countSets(text) {
        const n = parseInt(text, 10);
        return n > 0 ? n : 1;
    }

    // "45 kg · descanso 45s" → "45" | "peso corporal" → ""
    function referenceLoad(details) {
        const m = details.match(/^([\d,]+)\s*kg/);
        return m ? m[1] : '';
    }

    function updateDate(info, key) {
        const entry = saved[key];
        const hasValue = entry && entry.sets.some(Boolean);
        info.textContent = hasValue ? 'anotado em ' + entry.date : '';
    }

    document.querySelectorAll('.day-panel').forEach(panel => {
        panel.querySelectorAll('.exercise').forEach((exercise, index) => {
            const key = panel.dataset.day + '-' + index;
            const total = countSets(exercise.querySelector('.exercise-sets').textContent);
            const reference = referenceLoad(exercise.querySelector('.exercise-details').textContent);
            const entry = saved[key] || { sets: [], date: '' };

            const weights = document.createElement('div');
            weights.className = 'weights';

            for (let i = 0; i < total; i++) {
                const label = document.createElement('label');
                label.className = 'weight-field';
                label.innerHTML = '<span>S' + (i + 1) + '</span>';

                const input = document.createElement('input');
                input.type = 'text';
                input.inputMode = 'decimal';
                input.placeholder = reference || 'kg';
                input.value = entry.sets[i] || '';
                input.setAttribute('aria-label', 'Peso da série ' + (i + 1) + ' (kg)');

                input.addEventListener('input', () => {
                    const current = saved[key] = saved[key] || { sets: [], date: '' };
                    current.sets[i] = input.value.trim();
                    current.date = today();
                    saveData('cut:pesos', saved);
                    updateDate(dateInfo, key);
                });

                label.appendChild(input);
                weights.appendChild(label);
            }

            const dateInfo = document.createElement('span');
            dateInfo.className = 'weights-date';
            weights.appendChild(dateInfo);
            updateDate(dateInfo, key);

            // Linha própria abaixo do exercício (largura toda, alinhada com o nome)
            exercise.appendChild(weights);
        });
    });
})();
