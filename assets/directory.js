'use strict';

const guide = document.querySelector('.dlc-guide');
const tools = guide.querySelector('.guide-tools');
const filters = [...tools.querySelectorAll('button')];
const search = tools.querySelector('input');
const result = guide.querySelector('.guide-result');
const cards = [...guide.querySelectorAll('details')];
const normalize = text => text.toLowerCase().replace(/[\s-]+/g, '');
const terms = cards.map(card => normalize(card.textContent + card.dataset.category + (card.dataset.keywords || '')));
let selected = filters[0];

function filterBy(button) {
  selected = button;
  for (const choice of filters) choice.setAttribute('aria-pressed', String(choice === button));
  const query = normalize(search.value);
  let count = 0;
  cards.forEach((card, i) => {
    const inGroup = button === filters[0] || card.dataset.category === button.textContent;
    card.hidden = !(inGroup && terms[i].includes(query));
    if (!card.hidden) count++;
  });
  result.hidden = !query && button === filters[0];
  result.textContent = count ? '找到 ' + count + ' 项特色' : '没有找到符合条件的特色，试试其他关键词或选择全部。';
}

function revealLink() {
  const card = document.getElementById(location.hash.slice(1));
  if (!cards.includes(card)) return;
  search.value = '';
  filterBy(filters[0]);
  card.open = true;
  card.scrollIntoView({block:'start', behavior:'instant'});
}

for (const button of filters) button.addEventListener('click', () => filterBy(button));
search.addEventListener('input', () => filterBy(selected));
window.addEventListener('hashchange', revealLink);
tools.hidden = false;
filterBy(selected);
revealLink();
