export const N=4;
export const SEALS=Object.freeze(['Empty','Ring','Crest','Gate','Ray']);
export function validBoard(board) {
  return Array.isArray(board)&&board.length===16&&board.every(v=>Number.isInteger(v)&&v>=0&&v<=4);
}
function lines() {
  return Array.from({length:8},(_,i)=>Array.from({length:4},(_,j)=>i<4?i*4+j:j*4+i-4));
}
const allLines=lines();
export function inspect(board) {
  if(!validBoard(board))throw Error('Invalid register.');
  const bad=new Set(),complete=[],conflict=[];
  for(const [i,line] of allLines.entries()) {
    const seen=new Map();
    for(const pos of line){
      const v=board[pos];
      if(v===0)continue;
      if(!seen.has(v))seen.set(v,[]);
      seen.get(v).push(pos);
    }
    const duplicates=[...seen.values()].filter(a=>a.length>1);
    for(const group of duplicates)for(const pos of group)bad.add(pos);
    conflict.push(duplicates.length>0);
    complete.push(seen.size===4&&duplicates.length===0);
  }
  const filled=board.filter(Boolean).length;
  return {filled,empty:16-filled,conflicts:[...bad].sort((a,b)=>a-b),complete,conflict,
    lines:complete.filter(Boolean).length,solved:filled===16&&complete.every(Boolean)};
}
// Bounded backtracking: stop after two witnesses, enough for uniqueness validation.
export function solutions(clues,limit=2) {
  if(!validBoard(clues)||!Number.isInteger(limit)||limit<1||limit>2)throw Error('Invalid catalogue search.');
  const board=clues.slice(),found=[];
  if(inspect(board).conflicts.length)return found;
  const allowed=(i,v)=>!allLines[Math.floor(i/4)].some(p=>board[p]===v)&&
    !allLines[4+i%4].some(p=>board[p]===v);
  function visit(){
    if(found.length>=limit)return;
    let pos=-1,options=null;
    for(let i=0;i<16;i++)if(board[i]===0){
      const candidates=[1,2,3,4].filter(v=>allowed(i,v));
      if(!candidates.length)return;
      if(options===null||candidates.length<options.length){pos=i;options=candidates;}
    }
    if(pos===-1){found.push(board.slice());return;}
    for(const v of options){
      board[pos]=v;visit();board[pos]=0;
      if(found.length>=limit)return;
    }
  }
  visit();return found;
}
export function catalogue(input) {
  if(!Array.isArray(input)||input.length!==4)throw Error('Expected four plates.');
  const ids=new Set();
  return input.map(item=>{
    if(!item||typeof item.id!=='string'||!/^[a-z]{1,16}$/.test(item.id)||ids.has(item.id)||
      typeof item.name!=='string'||item.name.length<1||item.name.length>64||
      typeof item.note!=='string'||item.note.length>180||!validBoard(item.clues)||
      item.clues.filter(Boolean).length!==7||solutions(item.clues).length!==1)throw Error('Invalid or nonunique plate.');
    ids.add(item.id);
    return Object.freeze({id:item.id,name:item.name,note:item.note,clues:Object.freeze(item.clues.slice())});
  });
}
export function adjacent(index,key) {
  if(!Number.isInteger(index)||index<0||index>15)throw Error('Invalid cell.');
  const r=Math.floor(index/4),c=index%4;
  if(key==='ArrowLeft')return c>0?index-1:index;
  if(key==='ArrowRight')return c<3?index+1:index;
  if(key==='ArrowUp')return r>0?index-4:index;
  if(key==='ArrowDown')return r<3?index+4:index;
  if(key==='Home')return 4*r;
  if(key==='End')return 4*r+3;
  return index;
}
export class Game {
  constructor(clues) {
    if(!validBoard(clues)||solutions(clues).length!==1)throw Error('Expected unique fixed clues.');
    this.clues=Object.freeze(clues.slice());this.reset();
  }
  reset(){this.board=this.clues.slice();this.history=[];this.edits=0;}
  place(index,value) {
    if(!Number.isInteger(index)||index<0||index>15||!Number.isInteger(value)||value<0||value>4)return 'Invalid cell or seal.';
    if(inspect(this.board).solved)return 'Plate already restored.';
    if(this.clues[index]!==0)return 'Fixed clue cannot be changed.';
    if(this.board[index]===value)return 'No change.';
    this.history.push({board:this.board.slice(),edits:this.edits});
    if(this.history.length>64)this.history.shift();
    this.board[index]=value;this.edits++;
    return inspect(this.board).solved?'Plate restored.':'Seal updated.';
  }
  undo(){
    if(!this.history.length)return false;
    const prior=this.history.pop();this.board=prior.board;this.edits=prior.edits;return true;
  }
}
