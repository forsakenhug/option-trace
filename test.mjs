import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import {checkListbox} from './option-trace.mjs';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,headless:true});
try{
 const page=await browser.newPage();
 function html(s){
  return `<div id=items role=listbox tabindex=0 aria-activedescendant=row0><div role=option id=row0>One</div></div>
  <script>let n=0;const box=document.getElementById('items');
  box.onkeydown=e=>{if(e.key!=='ArrowDown')return; n++;
    ${s}};
  function render(n,role='option'){box.replaceChildren(Object.assign(document.createElement('div'),{id:'row'+n,textContent:'row '+n}));box.firstChild.setAttribute('role',role)}
  </script>`;
 }
 const cases=[
 ['windowed remount succeeds', "box.setAttribute('aria-activedescendant','row'+n);setTimeout(()=>render(n),50)",null],
 ['stale when selected row was virtualized','render(n)','unmounted-id'],
 ['keyboard selection never updates aria', '', 'unchanged-id'],
 ['target role must be option',"render(n,'presentation');box.setAttribute('aria-activedescendant','row'+n)",'not-option'],
 ['target id must be unique',"render(n);box.setAttribute('aria-activedescendant','row'+n);box.append(box.firstChild.cloneNode(true))",'duplicate-id']
 ];
 for(const [name,fn,issue] of cases){
   await page.goto("data:text/html;charset=utf-8,"+encodeURIComponent(html(fn)));
   const res=await checkListbox(page,'#items',{steps:2,settleMs:200});
   assert.equal(res.ok,!issue,name);assert.equal(res.rows[1].issue,issue,name);
   console.log('PASS',name);
 }
}finally{await browser.close()}
