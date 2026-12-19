// Data de hoje no header (ex.: "sábado, 19 de dezembro")
document.getElementById('today').textContent = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
});

// ---------- Modos (Modo Econômico / Dia de Treino) ----------
// Os modos viram classes no body (.modo-econ / .modo-treino);
// o CSS usa essas classes para mostrar/esconder alertas e trocas.
const econToggle = document.getElementById('econToggle');
const treinoToggle = document.getElementById('treinoToggle');

function applyModes() {
    document.body.classList.toggle('modo-econ', settings.econ);
    document.body.classList.toggle('modo-treino', settings.treino);
    econToggle.setAttribute('aria-pressed', settings.econ);
    treinoToggle.setAttribute('aria-pressed', settings.treino);
}

econToggle.addEventListener('click', () => setMode('econ', !settings.econ));
treinoToggle.addEventListener('click', () => setMode('treino', !settings.treino));

document.addEventListener('modos-alterados', applyModes);
applyModes();

// ---------- Abas ----------
// Cada botão da navegação tem data-tab="nome" e mostra a <section id="tab-nome">
const tabButtons = document.querySelectorAll('nav.tabs button');
const tabSections = document.querySelectorAll('section.tab');

function showTab(name) {
    // Aba salva que não existe mais: volta para o Resumo
    if (!document.getElementById('tab-' + name)) name = 'resumo';

    settings.tab = name;
    saveSettings();

    tabSections.forEach(section => section.classList.toggle('active', section.id === 'tab-' + name));
    tabButtons.forEach(button => button.setAttribute('aria-selected', button.dataset.tab === name));
    window.scrollTo({ top: 0 });
}

tabButtons.forEach(button => {
    button.addEventListener('click', () => showTab(button.dataset.tab));
});

// Abre na última aba usada
showTab(settings.tab);
