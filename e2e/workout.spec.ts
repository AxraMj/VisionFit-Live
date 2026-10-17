import { test, expect, type Page, type Locator } from '@playwright/test';
test('native cloud coaching requires consent and preserves offline history on authentication failure',async({page})=>{
  await page.addInitScript(()=>{
    const requests:{id:string;type:string;payload?:unknown}[]=[];
    Object.defineProperty(window,'__cloudRequests',{value:requests});
    window.VisionFitNative={postMessage:(message:string)=>{
      const request=JSON.parse(message);requests.push(request);
      setTimeout(()=>window.visionfitNativeResponse!(request.id,null,'Temporary AWS authentication failed by QA stub.'),0);
    }};
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Start session'}).click();
  await page.getByRole('button',{name:'Finish & view summary'}).click();
  await expect(page.getByText('Local rule-based summary',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Get Bedrock coaching'})).toHaveCount(0);
  const requests=()=>page.evaluate(()=>(window as unknown as {__cloudRequests:unknown[]}).__cloudRequests.length);
  expect(await requests()).toBe(0);
  await page.getByRole('button',{name:'Preferences',exact:true}).click();
  const consent=page.getByRole('switch',{name:'Allow AWS cloud coaching'});
  await expect(consent).toHaveAttribute('aria-checked','false');await consent.click();
  await expect(consent).toHaveAttribute('aria-checked','true');expect(await requests()).toBe(0);
  await page.getByRole('button',{name:'Progress',exact:true}).click();await page.locator('.history-row').click();
  const historyBefore=await page.evaluate(()=>localStorage.getItem('visionfit.sessions.v1'));
  await page.getByRole('button',{name:'Get Bedrock coaching'}).click();
  await expect(page.getByText('Temporary AWS authentication failed by QA stub.',{exact:true})).toBeVisible();
  await expect(page.getByText('Local rule-based summary',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Get Bedrock coaching'})).toBeEnabled();
  expect(await requests()).toBe(1);
  expect(await page.evaluate(()=>localStorage.getItem('visionfit.sessions.v1'))).toBe(historyBefore);
});
test('remote navigation, demo completion, persistence and export',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();await page.goto('/');
  await expect(page.getByRole('heading',{name:'Your movement, understood.'})).toBeVisible();
  await page.clock.runFor(200); // Settle the existing initial-focus timer before directional input.
  await page.getByRole('button',{name:'Start session'}).focus();await page.keyboard.press('ArrowUp');await expect(page.getByRole('button',{name:'Demo mode',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Preferences',exact:true}).click();await page.getByRole('button',{name:'6',exact:true}).click();
  await page.getByRole('button',{name:'Workout',exact:true}).click();await page.getByRole('button',{name:'Start session'}).click();
  await page.clock.runFor(12000);await expect(page.getByRole('button',{name:'Pause session'})).toBeVisible();
  await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Resume session'})).toBeVisible();
  const count=await page.locator('.rep-number').innerText();await page.clock.runFor(5000);expect(await page.locator('.rep-number').innerText()).toBe(count);
  await page.getByRole('button',{name:'Resume session'}).click();await page.clock.runFor(20000);
  await expect(page.getByText('SESSION COMPLETE',{exact:true})).toBeVisible();await expect(page.getByText('6 of 6 target reps completed.',{exact:false})).toBeVisible();
  await expect(page.getByText('SIMULATED DATA',{exact:true})).toBeVisible();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export summary'}).click();expect((await download).suggestedFilename()).toMatch(/^visionfit-.*.json$/);
  await page.reload();await page.getByRole('button',{name:'Progress',exact:true}).click();await expect(page.locator('.history-row')).toHaveCount(1);
  await page.locator('.history-row').click();await expect(page.getByText('SESSION COMPLETE',{exact:true})).toBeVisible();expect(errors).toEqual([]);
});
test('camera denial recovers, settings persist, help contains focus, history clears',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>Promise.reject(new Error('Camera permission denied by test'))},configurable:true});});
  await page.goto('/');await page.getByRole('button',{name:'Camera',exact:true}).click();await page.getByRole('button',{name:'Start session'}).click();
  await expect(page.getByRole('alert')).toContainText('Camera permission denied');await expect(page.getByRole('button',{name:'Start session'})).toBeEnabled();
  await page.getByRole('button',{name:'Preferences',exact:true}).click();await page.getByRole('switch',{name:'Spoken rep counts'}).click();await page.reload();await page.getByRole('button',{name:'Preferences',exact:true}).click();await expect(page.getByRole('switch',{name:'Spoken rep counts'})).toHaveAttribute('aria-checked','false');await expect(page.getByRole('switch',{name:'Allow AWS cloud coaching'})).toBeDisabled();
  await page.getByRole('button',{name:'Help and remote controls'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('button',{name:'Ready to move'}).focus();await page.keyboard.press('ArrowUp');expect(await page.evaluate(()=>document.activeElement?.closest('[role=dialog]')!==null)).toBe(true);await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button',{name:'Workout',exact:true}).click();await page.getByRole('button',{name:'Demo mode',exact:true}).click();await page.getByRole('button',{name:'Start session'}).click();await page.getByRole('button',{name:'Finish & view summary'}).click();await page.getByRole('button',{name:'Progress',exact:true}).click();await page.getByRole('button',{name:'Clear history',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Clear history',exact:true}).click();await expect(page.locator('.history-row')).toHaveCount(0);
});
test('TV and mobile views have no horizontal overflow',async({page})=>{for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){await page.setViewportSize(viewport);await page.goto('/');if(viewport.width===1920){await page.evaluate(()=>document.documentElement.classList.add('native-tv'));const start=await page.getByRole('button',{name:'Start session'}).boundingBox();expect(start!.y+start!.height).toBeLessThan(1037);}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(page.getByRole('button',{name:'Start session'})).toBeVisible();}});

test('real WASM camera pipeline initializes, reports inference and releases tracks',async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(()=>{const streams:MediaStream[]=[];Object.defineProperty(window,'__visionfitStreams',{value:streams});Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const context=canvas.getContext('2d')!;context.fillStyle='#223322';context.fillRect(0,0,640,480);const stream=canvas.captureStream(10);setInterval(()=>context.fillRect(0,0,640,480),100);streams.push(stream);return stream;}}});});
  await page.goto('/');await page.getByRole('button',{name:'Camera',exact:true}).click();await page.getByRole('button',{name:'Start session'}).click();await expect(page.getByRole('button',{name:'Pause session'})).toBeVisible({timeout:45000});await expect(page.getByText(/\d+ ms inference/)).toBeVisible({timeout:15000});await page.getByRole('button',{name:'Pause session'}).click();expect(await page.evaluate(()=>(window as unknown as {__visionfitStreams:MediaStream[]}).__visionfitStreams.every(stream=>stream.getTracks().every(track=>track.readyState==='ended')))).toBe(true);await page.getByRole('button',{name:'Resume session'}).click();await expect(page.getByRole('button',{name:'Pause session'})).toBeVisible({timeout:45000});await page.evaluate(()=>window.dispatchEvent(new Event('visionfit:background')));await expect(page.getByRole('button',{name:'Resume session'})).toBeVisible();expect(await page.evaluate(()=>(window as unknown as {__visionfitStreams:MediaStream[]}).__visionfitStreams.every(stream=>stream.getTracks().every(track=>track.readyState==='ended')))).toBe(true);await page.getByRole('button',{name:'Resume session'}).click();await expect(page.getByRole('button',{name:'Pause session'})).toBeVisible({timeout:45000});await page.getByRole('button',{name:'Finish & view summary'}).click();await expect(page.getByText('CAMERA MEASUREMENTS',{exact:true})).toBeVisible();
});

async function expectFullyInTVFrame(control:Locator){
  await expect(control).toBeVisible();
  await expect(control).toBeInViewport({ratio:1});
}
async function expectTVTrainingFrame(page:Page,action:string){
  for(const selector of ['.training-page .page-heading','.pose-stage','.pose-stage canvas','.rep-card','.metric-grid','.angle-card']){
    await expectFullyInTVFrame(page.locator(selector));
  }
  await expectFullyInTVFrame(page.getByRole('button',{name:action}));
  expect(await page.evaluate(()=>({x:scrollX,y:scrollY,overflow:document.documentElement.scrollWidth>innerWidth}))).toEqual({x:0,y:0,overflow:false});
}
for(const viewport of [{width:960,height:540},{width:1920,height:1080}]){
  test('native TV framing, controls and contained history scrolling at '+viewport.width+'x'+viewport.height,async({page})=>{
    await page.setViewportSize(viewport);
    await page.addInitScript(()=>{window.VisionFitNative={postMessage:()=>{}};});
    await page.clock.install();await page.goto('/');await page.clock.runFor(200);
    await expect(page.getByRole('button',{name:'Start session'})).toBeFocused();
    await expectTVTrainingFrame(page,'Start session');
    expect(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--tv-height'))).toBe(viewport.height+'px');

    await page.keyboard.press('Enter');await page.clock.runFor(12000);
    await expectTVTrainingFrame(page,'Pause session');
    await expectFullyInTVFrame(page.getByRole('button',{name:'Finish & view summary',exact:true}));
    await page.keyboard.press('Escape');await expectTVTrainingFrame(page,'Resume session');
    const reps=await page.locator('.rep-number').innerText();await page.clock.runFor(3000);
    expect(await page.locator('.rep-number').innerText()).toBe(reps);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('button',{name:'Finish & view summary',exact:true})).toBeFocused();
    expect(await page.evaluate(()=>getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');await page.clock.runFor(200);
    await expectFullyInTVFrame(page.getByRole('heading',{name:'A stronger you, one rep closer.'}));
    await expectFullyInTVFrame(page.getByRole('button',{name:'Train again',exact:true}));
    expect(await page.evaluate(()=>scrollY)).toBe(0);

    await page.evaluate(()=>{
      const saved=JSON.parse(localStorage.getItem('visionfit.sessions.v1')!)[0];
      const sessions=Array.from({length:20},(_,i)=>({...saved,date:new Date(Date.now()-i*86400000).toISOString(),metrics:{...saved.metrics,session_id:saved.metrics.session_id+'-layout-'+i}}));
      localStorage.setItem('visionfit.sessions.v1',JSON.stringify(sessions));
    });
    await page.reload();await page.clock.runFor(200);
    await page.getByRole('button',{name:'Progress',exact:true}).click();await page.clock.runFor(200);
    await expect(page.locator('.history-row')).toHaveCount(20);
    await expectFullyInTVFrame(page.getByRole('heading',{name:'Consistency looks good on you.'}));
    await expect(page.locator('.history-row').first()).toBeFocused();
    for(let i=0;i<12;i++)await page.keyboard.press('ArrowDown');
    await expect(page.locator('.history-row').nth(12)).toBeFocused();
    await expectFullyInTVFrame(page.locator('.history-row').nth(12));
    expect(await page.locator('.history-list').evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>scrollY)).toBe(0);
    await expectFullyInTVFrame(page.getByRole('heading',{name:'Consistency looks good on you.'}));

    await page.keyboard.press('Escape');await page.clock.runFor(200);
    await expectTVTrainingFrame(page,'Start session');
    const resized=viewport.height===540?{width:1920,height:1080}:{width:960,height:540};
    await page.setViewportSize(resized);
    await expect.poll(()=>page.evaluate(()=>document.documentElement.style.getPropertyValue('--tv-height'))).toBe(resized.height+'px');
    await expectTVTrainingFrame(page,'Start session');
  });
}
