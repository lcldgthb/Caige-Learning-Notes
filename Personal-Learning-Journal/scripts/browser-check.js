const checks=[];function ok(name,test){if(!test)throw Error(name);checks.push(name)}
ok('initial record count',document.querySelectorAll('.record').length===17);
ok('completed statistic',document.getElementById('done').textContent==='10');
const search=document.getElementById('search');search.value='560';search.dispatchEvent(new Event('input'));ok('search',document.querySelectorAll('.record').length===1);document.getElementById('reset').click();
const topic=document.getElementById('topic');topic.value='Linux';topic.dispatchEvent(new Event('change'));ok('topic filter',document.querySelectorAll('.record').length===2);document.getElementById('reset').click();
const status=document.getElementById('status');status.value='completed';status.dispatchEvent(new Event('change'));ok('status filter',document.querySelectorAll('.record').length===10);document.getElementById('reset').click();
document.querySelector('[data-date="2026-11-28"]').click();ok('date filter',document.querySelectorAll('.record').length===2);document.querySelector('[data-date="2026-11-28"]').click();ok('date toggle',document.querySelectorAll('.record').length===17);
document.querySelector('[data-date="2026-11-21"]').click();ok('missing evidence date',document.querySelectorAll('.record').length===0&&document.querySelector('.empty').textContent.includes('暂无可核实'));document.getElementById('reset').click();
const summary=document.querySelector('summary');summary.click();ok('expand evidence',summary.parentElement.open&&summary.parentElement.querySelector('a'));
search.value='no-match-test';search.dispatchEvent(new Event('input'));ok('empty results',document.querySelectorAll('.record').length===0);document.getElementById('reset').click();
const theme=document.getElementById('theme'),before=document.documentElement.classList.contains('dark');theme.click();ok('theme toggle',document.documentElement.classList.contains('dark')!==before);ok('theme persistence',localStorage.getItem('caige-journal-theme')===(before?'light':'dark'));theme.click();
let download='';const oldClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){download=this.download};document.getElementById('export').click();HTMLAnchorElement.prototype.click=oldClick;ok('export action',download==='caige-learning-journal.json');
ok('embedded JSON',JSON.parse(document.getElementById('journal-data').textContent).days.length===8);
ok('external dependencies absent',document.querySelectorAll('script[src],link[rel=stylesheet]').length===0);
JSON.stringify({passed:checks.length,checks,width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth})
