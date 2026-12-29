import {catalogue,Game,SEALS,inspect,adjacent} from './model.mjs?v=68bfe6a649c4';
const $=id=>document.getElementById(id);
const icons=['','ring','crest','gate','ray'];
const art={ring:'602309458ddd',crest:'b0c73b140dc6',gate:'86ac85f8c42d',ray:'13e0581b2dd1'};
let levels=[],game=null,selected=0,brush=1;
const buttons=[];
const set=(id,v)=>{$(id).textContent=String(v);};
function icon(v){
  if(!v)return document.createTextNode('·');
  const image=document.createElement('img');
  image.alt='';image.src='./art/'+icons[v]+'.svg?v='+art[icons[v]];
  image.width=44;image.height=44;return image;
}
function chooseBrush(v){
  brush=v;
  for(const b of $('palette').querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.seal)===v));
  set('brush',SEALS[v]);
}
function focusCell(index){
  selected=index;
  for(const [i,b] of buttons.entries())b.tabIndex=i===selected?0:-1;
  if(!buttons[index].disabled)buttons[index].focus();
}
function render(){
  const state=inspect(game.board);
  for(const [i,b] of buttons.entries()){
    const value=game.board[i],fixed=game.clues[i]!==0,bad=state.conflicts.includes(i);
    b.dataset.value=String(value);b.dataset.fixed=String(fixed);b.dataset.conflict=String(bad);
    b.disabled=state.solved;b.tabIndex=i===selected?0:-1;
    b.setAttribute('aria-label',`Row ${Math.floor(i/4)+1}, column ${i%4+1}, ${SEALS[value]}${fixed?', fixed clue':''}${bad?', duplicate conflict':''}`);
    b.replaceChildren(icon(value));
  }
  for(let i=0;i<8;i++){
    const el=$('line-'+i);
    el.dataset.state=state.conflict[i]?'conflict':state.complete[i]?'complete':'open';
    el.textContent=state.conflict[i]?'Duplicate':state.complete[i]?'Complete':'Open';
  }
  set('filled',state.filled+'/16');set('lines',state.lines+'/8');set('conflicts',state.conflicts.length);
  set('edits',game.edits);set('win',state.solved?'Restored':'In progress');
  $('undo').disabled=game.history.length===0;
}
function action(index,value){
  const message=game.place(index,value);render();set('status',message);
  if(inspect(game.board).solved)$('undo').focus();
}
function chooseLevel(id){
  const item=levels.find(x=>x.id===id);
  if(!item)return;
  game=new Game(item.clues);selected=game.clues.findIndex(v=>v===0);chooseBrush(1);
  set('plate-name',item.name);set('plate-note',item.note);
  render();set('status','New plate. Place one of each seal in every row and column.');
}
for(let i=0;i<16;i++){
  const b=document.createElement('button');b.type='button';b.className='cell';b.dataset.index=String(i);
  b.addEventListener('click',()=>{focusCell(i);action(i,brush);});
  b.addEventListener('focus',()=>{selected=i;for(const [j,c] of buttons.entries())c.tabIndex=j===i?0:-1;});
  b.addEventListener('keydown',e=>{
    if(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End'){e.preventDefault();focusCell(adjacent(i,e.key));}
    else if(['1','2','3','4','0','Backspace','Delete'].includes(e.key)){
      e.preventDefault();const value=['Backspace','Delete'].includes(e.key)?0:Number(e.key);chooseBrush(value);action(i,value);
    }
  });
  buttons.push(b);$('board').append(b);
}
for(const b of $('palette').querySelectorAll('button')){
  const v=Number(b.dataset.seal);b.prepend(icon(v));b.addEventListener('click',()=>chooseBrush(v));
}
$('undo').addEventListener('click',()=>{
  if(game.undo()){render();set('status','Previous edit restored.');focusCell(selected);}
});
$('reset').addEventListener('click',()=>{
  game.reset();selected=game.clues.findIndex(v=>v===0);chooseBrush(1);render();set('status','Opening clues restored.');
});
$('level').addEventListener('change',()=>chooseLevel($('level').value));
async function load(){
  $('workspace').hidden=true;$('level').disabled=true;$('retry').hidden=true;
  try{
    const response=await fetch('./catalogue.json?v=68e78586f394');if(!response.ok)throw Error('Unavailable catalogue.');
    levels=catalogue(await response.json());$('level').replaceChildren();
    for(const item of levels){const option=document.createElement('option');option.value=item.id;option.textContent=item.name;$('level').append(option);}
    chooseLevel(levels[0].id);$('workspace').hidden=false;$('level').disabled=false;set('load-status','Four verified clue plates loaded.');
  }catch{set('load-status','The plate catalogue could not be validated. Retry the original local file.');$('retry').hidden=false;}
}
$('retry').addEventListener('click',load);load();
