'use strict';

// Keep focus on the chosen button so keyboard users can compare adjacent scenes.
for (const section of document.querySelectorAll('[data-switch]')) {
  const controls = section.querySelector('[data-controls]');
  const buttons = [...controls.querySelectorAll('button')];
  function choose(active) {
    for (const button of buttons) {
      const selected = button === active;
      button.setAttribute('aria-pressed', String(selected));
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = !selected;
      const cover = selected && panel.querySelector('img[loading="lazy"]');
      if (cover) cover.loading = 'eager';
    }
  }
  for (const button of buttons) button.addEventListener('click', () => choose(button));
  choose(buttons[0]);
  controls.hidden = false;
}

const guide = document.querySelector('#dlc');
if (guide) {
  const tools = guide.querySelector('.guide-tools');
  const filters = [...tools.querySelectorAll('button')];
  const search = tools.querySelector('input');
  const result = guide.querySelector('.guide-result');
  const cards = [...guide.querySelectorAll('.story-card')];
  const normalize = text => text.toLowerCase().replace(/[\s-]+/g, '');
  const terms = cards.map(card => normalize(card.textContent + card.dataset.keywords));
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
    if (card.hidden) {
      search.value = '';
      filterBy(filters[0]);
    }
    card.scrollIntoView({block:'start',behavior:'instant'});
  }

  for (const button of filters) button.addEventListener('click', () => filterBy(button));
  search.addEventListener('input', () => filterBy(selected));
  window.addEventListener('hashchange', revealLink);
  tools.hidden = false;
  filterBy(selected);
  revealLink();
}
