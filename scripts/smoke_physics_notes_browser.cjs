const {chromium}=require('playwright'),assert=require('node:assert/strict');
const capture=require('./visual_review_capture.cjs').createCapture(process.env.VISUAL_REVIEW_DIR);
(async()=>{const browser=await chromium.launch(),base=process.env.SITE_URL||'http://127.0.0.1:8765/';
try{for(const width of [390,1280]){const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);const catalog=await(await page.request.get(base+'catalog.json')).json();
for(const locale of ['en','ms','zh']){
 await page.locator('#locale').selectOption(locale);
 for(const lesson of catalog){await page.goto(base+'#lesson/'+lesson.id);const notes=page.locator('[data-physics-notes="'+lesson.id+'"]');await notes.waitFor();assert.equal(await notes.getAttribute('lang'),locale);const pilot=lesson.id==='chapter-8-section-8-3';if(pilot&&await notes.locator('.reading-toolbar>button').getAttribute('aria-pressed')!=='true')await notes.locator('.reading-toolbar>button').click();assert.equal(await notes.locator('.teaching-section').count(),pilot?10:11);assert.equal(await notes.locator('[data-note-answer]').count(),pilot?0:11);
  const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=='haha:study:preferences:v1')));
  for(const figure of await notes.locator('[data-physics-visual]').all()){
   await figure.locator('button.reveal').click();if(pilot)await figure.locator('.model-details summary').click();await figure.locator('dl').waitFor();const slider=figure.locator('input[type=range]');if(await slider.count()){await slider.fill(await slider.getAttribute('max'));await slider.focus();await page.keyboard.press('ArrowLeft');}
   const select=figure.locator('select');if(await select.count())await select.selectOption('1');assert(await figure.locator('dd').count()>0);
   if(['P9','P10'].includes(await figure.getAttribute('data-physics-visual'))){const vectors=await figure.locator('[data-vector]').evaluateAll(nodes=>nodes.slice(0,2).map(n=>[Number(n.getAttribute('x2'))-Number(n.getAttribute('x1')),Number(n.getAttribute('y2'))-Number(n.getAttribute('y1'))]));assert(Math.abs(vectors[0][0]*vectors[1][0]+vectors[0][1]*vectors[1][1])<1e-7,'Rendered outgoing vectors preserve their perpendicular geometry');}
   if(capture)await capture.capture(figure,{lessonId:lesson.id,visualId:await figure.getAttribute('data-physics-visual'),locale,viewportWidth:width,state:'revealed-after-control-exercise'});
   await figure.locator('.visual-reset').click();assert.equal(await figure.locator('dl').isVisible(),false);
  }
  const check=notes.locator(pilot?'.reasoning-check details':'[data-note-answer]').first();await check.locator('summary').focus();await page.keyboard.press('Enter');assert.equal(await check.getAttribute('open'),'');
  assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=='haha:study:preferences:v1'))),before,'Reading/checking notes cannot alter learning evidence or Mana');
  if(pilot){await notes.locator('.reading-toolbar details summary').click();await notes.locator('.reading-toolbar nav button').first().click();}else{await notes.locator('.notes-contents>summary').click();await notes.locator('.notes-toc a').first().click();}assert.equal(await page.locator('#physics-part-0').evaluate(el=>el===document.activeElement),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,lesson.id+' overflow '+locale);
 }
}
await page.reload();await page.locator('[data-physics-notes]').waitFor();await page.goBack();assert.deepEqual(errors,[]);await context.close();}
capture?.finish();
console.log('Physics notes browser passed: all 15 lessons × 3 languages × phone/desktop, visuals, keyboard checks, reset, deep links, no storage mutation, no overflow.');}
finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
