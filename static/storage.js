// Estado do site salvo no localStorage, compartilhado entre os outros scripts.
// Os outros arquivos leem "settings" e "day" e avisam as mudanças com eventos no document:
//   "modos-alterados" → Modo Econômico ou Dia de Treino mudou (use setMode)
//   "dia-alterado"    → algo do checklist de hoje mudou (use saveDay)
// Se o navegador bloquear o localStorage (aba anônima, preview), o site
// continua funcionando, só não guarda nada entre as visitas.

function loadData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (e) {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        // Sem localStorage: segue sem salvar
    }
}

// Configurações gerais: modos, aba aberta e dia de treino selecionado
const settings = Object.assign(
    { econ: false, treino: false, tab: 'resumo', wday: 't1' },
    loadData('cut:settings', {})
);

function saveSettings() {
    saveData('cut:settings', settings);
}

// Liga/desliga um modo ("econ" ou "treino") e avisa os outros scripts
function setMode(mode, value) {
    settings[mode] = value;
    saveSettings();
    document.dispatchEvent(new Event('modos-alterados'));
}

// Checklist do dia: uma chave por data (cut:day:2026-12-19),
// então tudo zera sozinho quando o dia vira
function todayKey() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    return 'cut:day:' + now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
}

const DAY_KEY = todayKey();

function emptyDay() {
    return {
        meals: {},       // { cafe: true, almoco: false, ... }
        creatina: false,
        treino: false,   // treino de hoje feito
        water: 0,        // ml bebidos
        ex: {}           // exercícios marcados por dia de treino: { d1: [true, false, ...] }
    };
}

const day = Object.assign(emptyDay(), loadData(DAY_KEY, {}));

function saveDay() {
    saveData(DAY_KEY, day);
    document.dispatchEvent(new Event('dia-alterado'));
}

function resetDay() {
    Object.assign(day, emptyDay());
    saveDay();
}
