/** Audit an in-tree listbox after one or more ArrowDown presses.
 * This checks the DOM contract, not any specific screen reader's spoken output.
 */
export async function checkListbox(page, selector, {steps=2, settleMs=400}={}) {
  const el=page.locator(selector);
  await el.focus();
  const snapshot=()=>el.evaluate(box=>{
    const result={focused:box.getRootNode().activeElement===box,id:box.getAttribute("aria-activedescendant")||null,issue:null};
    if(box.getAttribute("role")!=="listbox"){result.issue="not-listbox";return result}
    if(!result.focused){result.issue="focus-left-listbox";return result}
    if(!result.id){result.issue="missing-id";return result}
    const refs=[...box.getRootNode().querySelectorAll("[id]")].filter(e=>e.id===result.id);
    if(refs.length!==1){result.issue=refs.length?"duplicate-id":"unmounted-id";return result}
    const row=refs[0];
    if(!box.contains(row)){result.issue="outside-listbox";return result}
    if(row.getAttribute("role")!=="option"){result.issue="not-option";return result}
    if(row.closest('[hidden],[aria-hidden="true"],[inert]')||!row.getClientRects().length||getComputedStyle(row).visibility!=="visible")result.issue="hidden-option";
    return result;
  });
  let last=await snapshot(), rows=[{step:0,...last}];
  for(let i=1;i<=steps;i++){
    await el.press("ArrowDown");
    const stop=Date.now()+settleMs;
    let next;
    do {
      next=await snapshot();
      if(!next.issue&&next.id!==last.id)break;
      if(Date.now()>=stop)break;
      await new Promise(r=>setTimeout(r,20));
    } while(true);
    if(!next.issue&&next.id===last.id)next.issue="unchanged-id";
    rows.push({step:i,...next});last=next;
  }
  return {ok:rows.every(r=>!r.issue),rows};
}
