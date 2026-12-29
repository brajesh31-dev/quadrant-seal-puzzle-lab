const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/quadrant-seal-puzzle-lab/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.txt':'text/plain','.xml':'application/xml'};
const catalogue=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json')));
const witnesses=[
  [1,2,3,4,2,1,4,3,3,4,1,2,4,3,2,1],
  [1,4,2,3,4,2,3,1,3,1,4,2,2,3,1,4],
  [2,4,3,1,3,2,1,4,1,3,4,2,4,1,2,3],
  [4,2,3,1,2,4,1,3,3,1,4,2,1,3,2,4]
];
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
const cell=(page,i)=>page.locator(`#board .cell[data-index="${i}"]`);
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function board(page,expected) {
  assert.equal(await page.locator('#board .cell').count(),16);
  assert.deepEqual(await page.locator('#board .cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value))),expected);
}
async function receipt(page,filled,lines,conflicts,edits){
  await text(page,'filled',filled+'/16');await text(page,'lines',lines+'/8');
  await text(page,'conflicts',conflicts);await text(page,'edits',edits);
  assert.equal(await page.locator('#board .cell[data-conflict=true]').count(),conflicts);
  assert.equal(await page.locator('.line span[data-state=complete]').count(),lines);
}
async function overflow(page){
  const r=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.tagName)}));
  assert.ok(r.width<=r.viewport,JSON.stringify(r));
}
async function journey(browser,url,width,motion){
  const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
  assert.equal((await page.goto(url)).status(),200);
  await page.locator('#workspace').waitFor({state:'visible'});
  await receipt(page,7,0,0,0);await board(page,catalogue[0].clues);
  assert.equal(await page.locator('#board .cell[data-fixed=true]').count(),7);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  assert.equal(await page.locator('#board .cell[tabindex="0"]').count(),1);
  assert.equal(await cell(page,3).getAttribute('tabindex'),'0');
  await page.waitForFunction(()=>[...document.querySelectorAll('#board .cell img')].every(i=>i.complete&&i.naturalWidth>0));
  assert.equal(await page.locator('#board .cell img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
  await overflow(page);
  await cell(page,0).focus();await page.keyboard.press('4');
  await text(page,'status','Fixed clue cannot be changed.');await receipt(page,7,0,0,0);
  await page.keyboard.press('ArrowLeft');assert.equal(await page.locator(':focus').getAttribute('data-index'),'0');
  await page.keyboard.press('End');assert.equal(await page.locator(':focus').getAttribute('data-index'),'3');
  await page.keyboard.press('1');await receipt(page,8,0,3,1);
  assert.deepEqual(await page.locator('#board .cell[data-conflict=true]').evaluateAll(els=>els.map(e=>Number(e.dataset.index))),[0,3,15]);
  assert.equal(await page.locator('#line-0').textContent(),'Duplicate');
  assert.equal(await page.locator('#line-7').textContent(),'Duplicate');
  await page.keyboard.press('1');await text(page,'status','No change.');await receipt(page,8,0,3,1);
  await page.keyboard.press('Backspace');await receipt(page,7,0,0,2);
  await page.locator('#undo').click();await receipt(page,8,0,3,1);
  await page.locator('#undo').click();await receipt(page,7,0,0,0);
  // Native palette + touch/pointer places the genuine chosen seal.
  await page.locator('#palette button[data-seal="4"]').click();
  if(width<=390)await cell(page,3).tap();else await cell(page,3).click();
  await receipt(page,8,1,0,1);
  assert.equal(await cell(page,3).getAttribute('data-value'),'4');
  await page.locator('#reset').click();await receipt(page,7,0,0,0);
  for(const [level,clues] of catalogue.entries()){
    await page.locator('#level').selectOption({value:clues.id});
    await receipt(page,7,0,0,0);
    for(let i=0;i<16;i++)if(clues.clues[i]===0){
      await cell(page,i).focus();await page.keyboard.press(String(witnesses[level][i]));
    }
    await board(page,witnesses[level]);await receipt(page,16,8,0,9);
    await text(page,'win','Restored');
    assert.equal(await page.locator('#board .cell:disabled').count(),16);
    assert.equal(await page.locator(':focus').getAttribute('id'),'undo');
    // Native disabled click cannot dispatch an edit.
    await cell(page,3).evaluate(el=>el.click());await receipt(page,16,8,0,9);
    await page.locator('#undo').click();await receipt(page,15,6,0,8);
    assert.equal(await page.locator('#board .cell:disabled').count(),0);
    await page.locator('#reset').click();await board(page,clues.clues);await receipt(page,7,0,0,0);
  }
  await overflow(page);
  // Error and recovery use an invalid local fixture, not a real external request.
  await page.route('**/catalogue.json?*',route=>{
    const bad=structuredClone(catalogue);bad[0].clues[3]=1;
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(bad)});
  });
  await page.reload();await page.locator('#retry').waitFor({state:'visible'});
  assert.equal(await page.locator('#workspace').isVisible(),false);assert.equal(await page.locator('#level').isDisabled(),true);
  await page.unroute('**/catalogue.json?*');
  await page.locator('#retry').click();await page.locator('#workspace').waitFor({state:'visible'});
  await receipt(page,7,0,0,0);
  assert.equal((await page.goto(url+'absent')).status(),404);assert.match(await page.locator('h1').textContent(),/Missing/);
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await context.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
    await journey(browser,url,width,motion);console.log('Passed',width,motion);
  }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
