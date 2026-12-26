'use strict';
document.querySelectorAll('[data-demo-page]').forEach(button => button.addEventListener('click', () => {
  window.dispatchEvent(new CustomEvent('demo:navigate',{detail:button.dataset.demoPage}));
}));
document.querySelector('#resetDemo').addEventListener('click', () => { window.WeddingDemo.reset();location.reload(); });
document.querySelectorAll('input[autocomplete="name"]').forEach(input => {input.autocomplete='off';input.placeholder='Use a fictional name';});
document.querySelector('#rEmail').placeholder='guest@example.com';
