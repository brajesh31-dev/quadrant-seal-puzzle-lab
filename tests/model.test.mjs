import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {catalogue,Game,inspect,solutions,adjacent} from '../site/model.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site');
const data=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json')));
const levels=catalogue(data);
function permutations(a){
  if(!a.length)return [[]];
  return a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(rest=>[v,...rest]));
}
const permutations4=permutations([1,2,3,4]);
const all=[];
for(const a of permutations4)for(const b of permutations4)for(const c of permutations4)for(const d of permutations4){
  const rows=[a,b,c,d];
  if([0,1,2,3].every(i=>new Set(rows.map(r=>r[i])).size===4))all.push(rows.flat());
}
function oracle(board){
  const bad=new Set(),complete=[],conflict=[];
  for(let group=0;group<8;group++){
    const positions=Array.from({length:4},(_,i)=>group<4?group*4+i:i*4+group-4);
    let wrong=false;
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
      const a=positions[i],b=positions[j];
      if(board[a]!==0&&board[a]===board[b]){bad.add(a);bad.add(b);wrong=true;}
    }
    conflict.push(wrong);
    complete.push(!wrong&&positions.every(i=>board[i]!==0));
  }
  const filled=board.filter(x=>x!==0).length;
  return {filled,empty:16-filled,conflicts:[...bad].sort((a,b)=>a-b),complete,conflict,
    lines:complete.filter(Boolean).length,solved:filled===16&&complete.every(Boolean)};
}
test('independent exhaustive row permutation product yields exactly 576 distinct Latin squares',()=>{
  assert.equal(all.length,576);
  assert.equal(new Set(all.map(a=>a.join(''))).size,576);
  for(const b of all)assert.deepEqual(inspect(b),oracle(b));
});
test('all four authored clue masks unique in exhaustive set and independent runtime backtracking agrees',()=>{
  assert.equal(levels.length,4);
  assert.equal(new Set(levels.map(x=>x.clues.map(Boolean).join(''))).size,4);
  for(const level of levels){
    const matches=all.filter(b=>level.clues.every((v,i)=>v===0||b[i]===v));
    assert.equal(matches.length,1,level.id);
    assert.deepEqual(solutions(level.clues),matches);
  }
});
test('every single-cell mutation across all 576 roots, including erase, matches separate pairwise oracle',()=>{
  let count=0;
  for(const b of all)for(let i=0;i<16;i++)for(let v=0;v<=4;v++){
    const next=b.slice();next[i]=v;
    assert.deepEqual(inspect(next),oracle(next));count++;
  }
  assert.equal(count,46080);
});
test('fixed rejection, duplicate receipts, no-op/erase and snapshot undo actual path',()=>{
  const g=new Game(levels[0].clues);
  assert.equal(inspect(g.board).filled,7);
  assert.equal(g.place(0,4),'Fixed clue cannot be changed.');
  assert.equal(g.place(3,0),'No change.');
  assert.equal(g.edits,0);
  assert.equal(g.place(3,1),'Seal updated.');
  assert.deepEqual(inspect(g.board).conflicts,[0,3,15]);
  assert.equal(g.edits,1);
  assert.equal(g.place(3,1),'No change.');
  g.place(3,0);assert.equal(inspect(g.board).filled,7);
  assert.equal(g.edits,2);g.undo();assert.deepEqual(inspect(g.board).conflicts,[0,3,15]);
  g.undo();assert.deepEqual(g.board,levels[0].clues);assert.equal(g.edits,0);
  assert.equal(g.undo(),false);
});
test('all four exact complete witnesses, solved lock, undo/reset',()=>{
  for(const level of levels){
    const g=new Game(level.clues),solution=all.find(b=>level.clues.every((v,i)=>v===0||v===b[i]));
    for(let i=0;i<16;i++)if(!level.clues[i])g.place(i,solution[i]);
    assert.equal(inspect(g.board).solved,true);assert.equal(g.edits,9);
    assert.deepEqual(g.board,solution);assert.equal(g.place(0,0),'Plate already restored.');
    g.undo();assert.equal(inspect(g.board).solved,false);assert.equal(g.edits,8);
    g.reset();assert.deepEqual(g.board,level.clues);assert.equal(g.edits,0);
  }
});
test('history bound, malformed and ambiguous catalogue rejected, invalid edits no-op',()=>{
  const g=new Game(levels[0].clues);
  assert.equal(g.place(-1,1),'Invalid cell or seal.');
  assert.equal(g.place(3,5),'Invalid cell or seal.');
  for(let i=0;i<70;i++)g.place(3,i%2+1);
  assert.equal(g.history.length,64);assert.equal(g.edits,70);
  for(let i=0;i<64;i++)assert.equal(g.undo(),true);
  assert.equal(g.edits,6);assert.equal(g.undo(),false);
  const bad=structuredClone(data);bad[0].clues[3]=1;
  assert.throws(()=>catalogue(bad));assert.throws(()=>catalogue([]));
  assert.equal(solutions(new Array(16).fill(0)).length,2);
  assert.throws(()=>new Game(new Array(16).fill(0)));
  assert.throws(()=>inspect([1]));assert.throws(()=>solutions(new Array(16).fill(0),3));
  const duplicate=structuredClone(data);duplicate[1].id=duplicate[0].id;assert.throws(()=>catalogue(duplicate));
});
test('all arrow neighbors and row boundaries have exact nonwrap behavior',()=>{
  for(let i=0;i<16;i++){
    const r=Math.floor(i/4),c=i%4;
    assert.equal(adjacent(i,'ArrowLeft'),4*r+Math.max(0,c-1));
    assert.equal(adjacent(i,'ArrowRight'),4*r+Math.min(3,c+1));
    assert.equal(adjacent(i,'ArrowUp'),4*Math.max(0,r-1)+c);
    assert.equal(adjacent(i,'ArrowDown'),4*Math.min(3,r+1)+c);
    assert.equal(adjacent(i,'Home'),r*4);assert.equal(adjacent(i,'End'),r*4+3);
  }
});
test('exact canonical, hash references, distinct original SVG and CSP',()=>{
  const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const canonical=index.match(/rel="canonical" href="([^"]+)"/);
  assert.equal(canonical[1],'https://brajesh31-dev.github.io/quadrant-seal-puzzle-lab/');
  assert.ok(index.includes("object-src 'none'"));
  const hashes=new Set();
  for(const f of fs.readdirSync(path.join(root,'art'))){
    const p=path.join(root,'art',f);hashes.add(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'));
  }
  assert.equal(hashes.size,5);
  const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').slice(0,12);
  for(const f of ['index.html','404.html']){
    const html=fs.readFileSync(path.join(root,f),'utf8');
    for(const match of html.matchAll(/(?:\.\/|\/quadrant-seal-puzzle-lab\/)([^"\s?]+)\?v=([a-f0-9]{12})/g))assert.equal(hash(match[1]),match[2]);
  }
  const app=fs.readFileSync(path.join(root,'app.mjs'),'utf8');
  assert.ok(app.includes('model.mjs?v='+hash('model.mjs')));
  assert.ok(app.includes('catalogue.json?v='+hash('catalogue.json')));
  for(const n of ['ring','crest','gate','ray'])assert.ok(app.includes(n+":'"+hash('art/'+n+'.svg')+"'"));
});
