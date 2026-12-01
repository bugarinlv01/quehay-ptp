// Ayudas de interfaz compartidas

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

let timer;
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), 2200);
}

export function agruparPor(arr, campo) {
  return arr.reduce((acc, x) => {
    (acc[x[campo]] ||= []).push(x);
    return acc;
  }, {});
}

export const fmt = (n) => (Number.isInteger(n) ? n : Number(n).toFixed(1));
