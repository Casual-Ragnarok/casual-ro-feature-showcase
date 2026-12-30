'use strict';
// Public, illustrative editorial content only. No gameplay data or resource catalog.
const partners = {
  pikachu: { dex:'0025', en:'PIKACHU', name:'皮卡丘', type:'电', element:'electric', symbol:'ϟ', role:'电系速攻', description:'皮卡丘的特长是速度。它能用高速移动提升速度，再用电球或十万伏特攻击。', moves:['电球','十万伏特','高速移动'], detail:'速度型伙伴 · 电属性招式' },
  bulbasaur: { dex:'0001', en:'BULBASAUR', name:'妙蛙种子', type:'草 / 毒', element:'grass', symbol:'♧', role:'吸取与毒击', description:'超级吸取能在攻击时回复体力。对付不同属性的目标，还可以改用毒击。', moves:['超级吸取','毒击'], detail:'草属性与毒属性招式' },
  charizard: { dex:'0006', en:'CHARIZARD', name:'喷火龙', type:'火 / 飞行', element:'fire', symbol:'♨', role:'火系与飞行系攻击', description:'除了喷射火焰和大字爆炎，喷火龙还会使用飞行系的起风，能应付不同属性的对手。', moves:['火花','喷射火焰','大字爆炎','起风'], detail:'火属性与飞行属性招式' },
  blastoise: { dex:'0009', en:'BLASTOISE', name:'水箭龟', type:'水', element:'water', symbol:'≈', role:'防守与反击', description:'水箭龟能用守住抵挡攻击，再以水枪、水流尾还击。遇到适合用冰系招式的对手，还有暴风雪。', moves:['水枪','水流尾','暴风雪','守住'], detail:'水属性伙伴 · 防御型招式' }
};
const tabs = [...document.querySelectorAll('[data-partner]')];
function selectPartner(button, focus = false) {
  const p = partners[button.dataset.partner];
  tabs.forEach(tab => { const active = tab === button; tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1; });
  const panel = document.getElementById('partner-panel');
  panel.setAttribute('aria-labelledby',button.id); panel.dataset.element = p.element;
  for (const [id,value] of Object.entries({dex:`全国图鉴 #${p.dex}`, en:p.en, name:p.name, type:p.type, symbol:p.symbol, role:p.role, description:p.description, detail:p.detail})) document.getElementById(`partner-${id}`).textContent = value;
  document.getElementById('partner-moves').replaceChildren(...p.moves.map(move => {const span=document.createElement('span');span.textContent=move;return span;}));
  if (focus) button.focus();
}
tabs.forEach((button,index) => {
  button.addEventListener('click',()=>selectPartner(button));
  button.addEventListener('keydown',event => {
    let next;
    if(event.key==='ArrowRight') next=(index+1)%tabs.length;
    if(event.key==='ArrowLeft') next=(index+tabs.length-1)%tabs.length;
    if(event.key==='Home') next=0;
    if(event.key==='End') next=tabs.length-1;
    if(next!==undefined){event.preventDefault();selectPartner(tabs[next],true);}
  });
});
