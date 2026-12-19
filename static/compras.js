// Lista de compras semanal (aba Compras).
// Marcação:
//   <label class="shop-item" data-item="frango"><input type="checkbox"> ...</label>
//   Itens/textos com .so-normal ou .so-econ mudam com o Modo Econômico (só CSS);
//   o contador ignora os itens escondidos no modo atual.
// Os itens marcados ficam salvos em "cut:shop" até apertar "Resetar lista da semana".

(function () {
    const items = document.querySelectorAll('.shop-item');
    const sectors = document.querySelectorAll('.sector');
    const counter = document.getElementById('shopCounter');
    const progressBar = document.getElementById('shopBar');
    const modeButtons = document.querySelectorAll('#shopMode button');

    let checked = loadData('cut:shop', {});

    // Item visível no modo atual? (mesma regra do CSS de .so-normal / .so-econ)
    function isVisible(item) {
        if (settings.econ) return !item.classList.contains('so-normal');
        return !item.classList.contains('so-econ');
    }

    function render() {
        let total = 0;
        let done = 0;

        items.forEach(item => {
            const isChecked = !!checked[item.dataset.item];
            item.classList.toggle('done', isChecked);
            item.querySelector('input').checked = isChecked;
            if (isVisible(item)) {
                total++;
                if (isChecked) done++;
            }
        });

        // Contador de cada setor (ex.: "2/4")
        sectors.forEach(sector => {
            const visible = Array.from(sector.querySelectorAll('.shop-item')).filter(isVisible);
            const sectorDone = visible.filter(item => checked[item.dataset.item]).length;
            sector.querySelector('.sector-count').textContent = sectorDone + '/' + visible.length;
        });

        counter.textContent = done + ' / ' + total + ' itens';
        progressBar.style.width = (total ? done / total * 100 : 0) + '%';
        modeButtons.forEach(button => button.setAttribute('aria-pressed', (button.dataset.econ === '1') === settings.econ));
    }

    items.forEach(item => {
        item.querySelector('input').addEventListener('change', event => {
            checked[item.dataset.item] = event.target.checked;
            saveData('cut:shop', checked);
            render();
        });
    });

    // "Com Whey" / "Econômico" é o mesmo Modo Econômico do header
    modeButtons.forEach(button => {
        button.addEventListener('click', () => setMode('econ', button.dataset.econ === '1'));
    });

    document.getElementById('shopReset').addEventListener('click', () => {
        if (!confirm('Desmarcar todos os itens da lista?')) return;
        checked = {};
        saveData('cut:shop', checked);
        render();
    });

    document.addEventListener('modos-alterados', render);
    render();
})();
