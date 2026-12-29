'use strict';
const $=id=>document.getElementById(id);
const screens=['home','quiz','result'];
let step=0, answers=[], selected=null, animating=false, sharedResult=false;
function resultURL(id){const url=new URL(location.href);url.search='';url.hash='';if(id)url.searchParams.set('bird',id);return url.href;}
function setResultURL(id){history.replaceState(null,'',resultURL(id));}
function validBird(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(birds,id);}
function showScreen(name){
 for(const key of screens)$(key).hidden=key!==name;
 window.scrollTo({top:0,behavior:'instant'});
}
function start(){step=0;answers=[];selected=null;animating=false;sharedResult=false;setResultURL(null);document.title='Какая ты птица? — АртЛуга';showScreen('quiz');renderQuestion(true);}
function renderQuestion(focus=false){
 const q=questions[step];$('count').textContent=(step+1)+' из '+questions.length;
 $('progress').setAttribute('aria-valuemax',questions.length);
 $('progress').setAttribute('aria-valuenow',step+1);
 $('bar').style.width=(100*(step+1)/questions.length)+'%';
 $('question').textContent=q.q;
 const parent=$('answers');parent.replaceChildren();
 q.a.forEach((a,i)=>{
  const button=document.createElement('button');
  button.className='answer'+(answers[step]===i?' chosen':'');
  button.setAttribute('type','button');button.setAttribute('aria-pressed',answers[step]===i?'true':'false');
  const dot=document.createElement('span');dot.className='dot';dot.setAttribute('aria-hidden','true');
  const text=document.createElement('span');text.textContent=a[0];button.append(dot,text);
  button.addEventListener('click',()=>{
   if(animating)return;animating=true;answers[step]=i;
   [...parent.children].forEach((child,j)=>{child.classList.toggle('chosen',i===j);child.setAttribute('aria-pressed',i===j?'true':'false');child.disabled=true});
   window.setTimeout(()=>{
    animating=false;
    if(step===questions.length-1){openResult(scoreBird(answers),false);}
    else{step++;renderQuestion(true);window.scrollTo({top:0,behavior:'instant'});}
   },130);
  });
  parent.append(button);
 });
 if(focus)$('question').focus({preventScroll:true});
}
function goBack(){
 if(animating)return;
 if(step===0){showScreen('home');$('start').focus({preventScroll:true});return;}
 step--;renderQuestion(true);window.scrollTo({top:0,behavior:'instant'});
}
function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function openResult(id,fromLink){
 selected=id;sharedResult=fromLink;setResultURL(id);renderResult(id);showScreen('result');
 document.title=birds[id].name+' — Какая ты птица? · АртЛуга';
 $('bird-name').focus({preventScroll:true});
}
function renderResult(id){
 const b=birds[id],photo=b.photo;
 $('result-label').textContent=sharedResult?'Результат теста':'Твоя птица';
 $('restart').textContent=sharedResult?'Узнать свою птицу':'Пройти ещё раз';
 $('bird-name').textContent=b.name;
 $('latin').textContent=b.latin;
 $('archetype').textContent=b.archetype;
 $('bird-image').src='./assets/'+id+'.jpg';$('bird-image').alt=b.name+' — фотография вида';
 $('photo-caption').textContent='Фото: '+photo.author;
 $('traits').replaceChildren(...b.traits.map(t=>{let x=document.createElement('span');x.textContent=t;return x}));
 $('human').textContent=b.human;$('motto').textContent=b.motto;$('about').textContent=b.about;
 $('facts').replaceChildren(...b.facts.map(([k,v])=>{let x=document.createElement('div');x.className='fact';let l=document.createElement('b');l.textContent=k;x.append(l,document.createTextNode(v));return x}));
 $('reserve').textContent=b.reserve;$('local').hidden=!b.local;$('local-note').textContent=b.local||'';
 $('source-list').replaceChildren(...b.sources.map(([label,url])=>{const li=document.createElement('li');li.append(link(label,url));return li}));
 const fileURL='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(photo.file.replaceAll(' ','_'));
 $('photo-credit').replaceChildren(document.createTextNode('Фото вида, не обязательно сделанное на Артёмовских лугах: '),link(photo.author+' / Wikimedia Commons',fileURL),document.createTextNode(' · '),link(photo.license,photo.lic),document.createTextNode('. Изображение уменьшено по размеру.'));
 $('download-card').href='./assets/cards/'+id+'.jpg';
 $('download-card').download='ArtLuga-'+id+'.jpg';
 $('sources').open=false;$('share-status').textContent='';
}
async function share(){
 if(!selected)return;
 const b=birds[selected];const url=resultURL(selected);
 const title='Какая ты птица? — АртЛуга';
 const text=(sharedResult?'Результат теста — ':'Моя птица — ')+b.name+'! '+b.archetype+'. Посмотри результат и узнай свою птицу:';
 try{
  if(navigator.share){await navigator.share({title,text,url});return;}
  if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(text+' '+url);$('share-status').textContent='Результат и ссылка скопированы.';return;}
  throw new Error('Clipboard unavailable');
 }catch(e){
  if(e.name==='AbortError')return;
  const a=document.createElement('textarea');a.value=text+' '+url;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();
  const copied=document.execCommand('copy');a.remove();
  $('share-status').textContent=copied?'Результат и ссылка скопированы.':'Скопируй адрес этой страницы, чтобы поделиться тестом.';
 }
}
$('start').addEventListener('click',start);$('back').addEventListener('click',goBack);$('restart').addEventListener('click',start);$('share').addEventListener('click',share);
const incomingBird=new URL(location.href).searchParams.get('bird');
if(validBird(incomingBird)){openResult(incomingBird,true);}
else{if(incomingBird!==null)setResultURL(null);showScreen('home');}
