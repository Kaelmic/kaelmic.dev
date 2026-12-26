(() => {
  'use strict';
  const demo=window.WeddingDemo,view=document.querySelector('#view');
  const filters={search:'',status:'all'};
  let current='overview',lastDialogTrigger;
  function node(tag,className,text) {const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=String(text);return n;}
  function button(text,action,className='btn sm') {const n=node('button',className,text);n.type='button';n.addEventListener('click',action);return n;}
  function link(text,href,className='btn') {const n=node('a',className,text);n.href=href;return n;}
  function statusOf(guest) {return !guest.reply?'pending':guest.reply.attending?'attending':'declined';}
  function label(status) {return {pending:'Awaiting reply',attending:'Attending',declined:'Declined'}[status];}
  function badge(status) {return node('span','badge '+({pending:'warn',attending:'ok',declined:'muted'}[status]||''),label(status));}
  function header(title,description) {const block=node('div','page-head'),copy=node('div');copy.append(node('h1','',title),node('p','muted',description));block.append(copy);return block;}
  function stat(title,value,description,tone='') {const item=node('div','stat '+tone);item.append(node('span','stat-label',title),node('strong','stat-value',value),node('span','stat-unit',description));return item;}
  function notice(text) {const p=document.querySelector('#status');p.hidden=false;p.textContent=text;}
  function overview(snapshot) {
    view.append(header('Overview','A sample guest list, with the demo invitation included.'));
    const guests=snapshot.invitations,accepted=guests.filter(g=>statusOf(g)==='attending'),pending=guests.filter(g=>statusOf(g)==='pending'),declined=guests.filter(g=>statusOf(g)==='declined');
    const stats=node('div','stats four');stats.append(stat('Invitations',guests.length,'one per person or family'),stat('Accepted',accepted.length,'invitations','ok'),stat('Declined',declined.length,'invitations'),stat('Awaiting reply',pending.length,'invitations','warn'));view.append(stats);
    view.append(node('h2','section-title','People and messages'));
    const totals=node('div','stats two');totals.append(stat('People coming',accepted.reduce((sum,g)=>sum+g.reply.guest_count,0),'people across all accepted replies','ok'),stat('Messages',snapshot.messages.length,snapshot.messages.filter(n=>!n.approved).length+' hidden from the guest album'));view.append(totals);
    const panel=node('section','panel demo-info');panel.append(node('h2','section-title','Try the complete flow'),node('p','','Open the guest album and reply as Sam Taylor. Your response appears in Guest replies and changes the counts above. Leave a note to see it under Messages.'),node('p','','Hide or show a message here to change its visibility in the sample guest album. Everything uses local browser storage; no real wedding database is connected.'));
    const actions=node('div','btn-row overview-actions');const album=link('Open guest album','../','btn primary');album.target='_blank';album.rel='noopener noreferrer';actions.append(album,link('View guest replies','#replies'),link('View messages','#messages'));panel.append(actions);view.append(panel);
  }
  function filteredGuests() {return demo.snapshot().invitations.filter(g=>(filters.status==='all'||statusOf(g)===filters.status)&&[g.name,g.reply?.name,g.reply?.email,g.reply?.guest_names].filter(Boolean).join(' ').toLowerCase().includes(filters.search.toLowerCase().trim()));}
  function showReply(guest,trigger) {
    lastDialogTrigger=trigger;document.querySelector('#replyTitle').textContent=guest.name;
    const content=document.querySelector('#replyDetails');content.replaceChildren();content.append(badge(statusOf(guest)));
    const facts=node('dl','reply-facts');const reply=guest.reply;
    [['Places offered',guest.max_guests],['Reply name',reply?.name||'No reply yet'],['People attending',reply?reply.guest_count:'—'],['Guest names',reply?.guest_names||'—'],['Email',reply?.email||'—'],['Dietary needs',reply?.dietary||'—'],['Song request',reply?.song||'—'],['Edits used',reply?reply.edit_count+' of 3':'—']].forEach(([key,value])=>facts.append(node('dt','',key),node('dd','',value)));
    content.append(facts,node('p','muted small',guest.interactive?'This is the invitation you can try in the guest demo.':'This is a fictional example record.'));
    document.querySelector('#replyDialog').showModal();
  }
  function drawRows() {
    const body=document.querySelector('#replyRows');body.replaceChildren();const rows=filteredGuests();
    rows.forEach(guest=>{const tr=node('tr'),name=node('td'),strong=node('strong','guest-name',guest.name);name.append(strong);if(guest.interactive)name.append(node('span','row-hint','Interactive demo invitation'));const state=node('td');state.append(badge(statusOf(guest)));const action=node('td');const open=button('View reply',()=>showReply(guest,open));open.setAttribute('aria-label','View reply for '+guest.name);action.append(open);tr.append(name,state,node('td','',guest.max_guests),node('td','',guest.reply?guest.reply.guest_count:'—'),node('td','',guest.reply?.dietary||'—'),action);body.append(tr);});
    if(!rows.length){const tr=node('tr'),td=node('td','empty-row','No guests match your search.');td.colSpan=6;tr.append(td);body.append(tr);}
    document.querySelector('#replyCount').textContent=rows.length+' of '+demo.snapshot().invitations.length+' invitations';
  }
  function csvCell(value) {let text=String(value??'');if(/^[=+\-@\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';}
  function exportReplies() {
    const rows=[['Invitation','Status','Places offered','People attending','Reply name','Email','Guest names','Dietary needs','Song request'],...filteredGuests().map(g=>[g.name,label(statusOf(g)),g.max_guests,g.reply?.guest_count??'',g.reply?.name??'',g.reply?.email??'',g.reply?.guest_names??'',g.reply?.dietary??'',g.reply?.song??''])];
    const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='wedding-demo-replies.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Exported the filtered demo guest list.');
  }
  function replies() {
    const head=header('Guest replies','View each invitation, party size, and dietary needs.');const actions=node('div','page-actions');actions.append(button('Export CSV',exportReplies,'btn'));head.append(actions);view.append(head);
    const toolbar=node('div','toolbar'),searchLabel=node('label','field search-field');searchLabel.append(node('span','','Search guests'));const search=node('input');search.type='search';search.placeholder='Name or email';search.value=filters.search;search.addEventListener('input',()=>{filters.search=search.value;drawRows();});searchLabel.append(search);
    const statusLabel=node('label','field filter-field');statusLabel.append(node('span','','Reply status'));const select=node('select');[['all','All replies'],['attending','Attending'],['declined','Declined'],['pending','Awaiting reply']].forEach(([value,text])=>{const option=node('option','',text);option.value=value;select.append(option);});select.value=filters.status;select.addEventListener('change',()=>{filters.status=select.value;drawRows();});statusLabel.append(select);toolbar.append(searchLabel,statusLabel);view.append(toolbar);
    const wrapper=node('div','table-wrap'),table=node('table','table'),caption=node('caption');caption.id='replyCount';table.append(caption);const thead=node('thead'),titles=node('tr');['Invitation','Status','Places offered','People attending','Dietary needs','Details'].forEach(text=>{const th=node('th','',text);th.scope='col';titles.append(th);});thead.append(titles);const tbody=node('tbody');tbody.id='replyRows';table.append(thead,tbody);wrapper.append(table);view.append(wrapper);drawRows();
  }
  function messages(snapshot) {
    view.append(header('Messages','Sample guest notes, including the note you add in the guest demo.'));
    view.append(node('p','muted message-count',snapshot.messages.length+' messages · '+snapshot.messages.filter(note=>!note.approved).length+' hidden'));
    const list=node('div','message-list');snapshot.messages.forEach(note=>{const card=node('article','message-card'+(!note.approved?' hidden-message':'')),head=node('div','message-head');head.append(node('h2','',note.name),node('span','badge '+(note.approved?'ok':'muted'),note.approved?'Visible':'Hidden'));card.append(head,node('p','',note.message),node('p','muted small',note.id==='demo-note'?'Added in this browser.':'Fictional sample message.'));const actions=node('div','btn-row');const toggle=button(note.approved?'Hide message':'Show message',()=>{try{demo.setMessageVisibility(note.id,!note.approved);notice(note.approved?'Message hidden from the demo guest album.':'Message is visible in the demo guest album.');}catch(e){notice(e.userMessage||e.message);}});toggle.setAttribute('aria-label',(note.approved?'Hide':'Show')+' message from '+note.name);actions.append(toggle);card.append(actions);list.append(card);});view.append(list);
  }
  function render() {
    current=['overview','replies','messages'].includes(location.hash.slice(1))?location.hash.slice(1):'overview';
    document.querySelectorAll('[data-section]').forEach(a=>{if(a.dataset.section===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    view.replaceChildren();const snapshot=demo.snapshot();if(current==='overview')overview(snapshot);else if(current==='replies')replies();else messages(snapshot);
  }
  document.querySelectorAll('[data-reset]').forEach(button=>button.addEventListener('click',()=>{demo.reset();notice('Demo data reset. Sam Taylor has no reply or message.');}));
  document.querySelector('#closeReply').addEventListener('click',()=>document.querySelector('#replyDialog').close());
  document.querySelector('#replyDialog').addEventListener('close',()=>lastDialogTrigger?.isConnected&&lastDialogTrigger.focus());
  window.addEventListener('hashchange',()=>{render();document.querySelector('#main').focus();});window.addEventListener('wedding-demo:change',render);window.addEventListener('focus',render);render();
})();
