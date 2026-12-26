/* Local demonstration only. This module has no network operations. */
(() => {
  'use strict';
  const KEY = 'mj-wedding-demo:v1';
  let memory = null;
  const seed = () => ({reply:null,note:null,hiddenNoteIds:[]});
  function read() {
    try { const value = JSON.parse(localStorage.getItem(KEY)); if(value && typeof value === 'object') return {reply:value.reply || null,note:value.note || null,hiddenNoteIds:Array.isArray(value.hiddenNoteIds)?value.hiddenNoteIds.filter(id=>typeof id==='string'):[]}; } catch {}
    return memory ? structuredClone(memory) : seed();
  }
  function write(value) {
    memory = structuredClone(value);
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch {}
    notify();
  }
  function notify() { if(typeof window.dispatchEvent==='function') window.dispatchEvent(new Event('wedding-demo:change')); }
  window.addEventListener('storage', event => { if(event.key === KEY || event.key === null) {memory=null;notify();} });
  function fail(message) { const error = new Error(message); error.userMessage=message; throw error; }
  function invitation(value) {
    return {name:'Sam Taylor',max_guests:2,edits_remaining:Math.max(0,3-(value.reply?.edit_count || 0)),reply:value.reply};
  }
  function text(value,maximum) { return String(value || '').trim().slice(0,maximum); }
  const samples = [
    {id:'sample-1',name:'Morgan',message:'So happy for you both. Looking forward to celebrating together!',sample:true,approved:true},
    {id:'sample-2',name:'Riley',message:'Wishing you a wonderful day and many happy years ahead.',sample:true,approved:true}
  ];
  function allMessages(state) {
    return [...samples.map(note=>({...note,approved:!state.hiddenNoteIds.includes(note.id)})),...(state.note?[state.note]:[])];
  }
  function guestList(state) {
    const reply=(name,attending,guest_count,extra={})=>({name,attending,guest_count,email:null,guest_names:null,dietary:null,song:null,edit_count:0,...extra});
    return [
      {id:'demo-invitation',name:'Sam Taylor',max_guests:2,reply:state.reply,interactive:true},
      {id:'sample-morgan',name:'Morgan',max_guests:2,reply:reply('Morgan',true,2,{guest_names:'Alex Morgan'})},
      {id:'sample-riley',name:'Riley',max_guests:1,reply:reply('Riley',false,0)},
      {id:'sample-jordan',name:'Jordan Lee',max_guests:2,reply:null},
      {id:'sample-avery',name:'Avery Quinn',max_guests:3,reply:reply('Avery Quinn',true,3,{dietary:'One vegetarian meal'})},
      {id:'sample-casey',name:'Casey Brooks',max_guests:1,reply:reply('Casey Brooks',true,1)},
      {id:'sample-taylor',name:'Taylor Ellis',max_guests:2,reply:null},
      {id:'sample-robin',name:'Robin Lane',max_guests:2,reply:reply('Robin Lane',false,0)}
    ];
  }
  window.WeddingDemo = Object.freeze({
    messages() { return structuredClone(allMessages(read()).filter(note=>note.approved)); },
    snapshot() { const state=read();return structuredClone({invitations:guestList(state),messages:allMessages(state)}); },
    setMessageVisibility(id,visible) {
      const state=read();
      if(!allMessages(state).some(note=>note.id===id)) fail('This demo message could not be found.');
      if(typeof visible!=='boolean') fail('Choose whether the message is visible.');
      if(id===state.note?.id) state.note.approved=visible;
      else state.hiddenNoteIds=visible?state.hiddenNoteIds.filter(key=>key!==id):[...new Set([...state.hiddenNoteIds,id])];
      write(state);
    },
    reset() { memory=seed(); try { localStorage.removeItem(KEY); } catch {} notify(); },
    async rpc(fn,args={}) {
      const state=read();
      if(fn==='wedding_get_invitation') return invitation(state);
      if(fn==='wedding_get_note') return state.note;
      if(fn==='wedding_save_rsvp') {
        const name=text(args.p_name,60);
        if(!name) fail('Enter a sample guest name.');
        if(state.reply && state.reply.edit_count>=3) fail('All 3 demo edits have been used. Use Reset demo to try again.');
        if(typeof args.p_attending!=='boolean') fail('Choose whether you are attending.');
        const count=args.p_attending ? Number(args.p_guest_count) : 0;
        if(args.p_attending && (!Number.isInteger(count)||count<1||count>2)) fail('This demo invitation allows 1 or 2 people.');
        state.reply={id:'demo-reply',name,email:text(args.p_email,120)||null,attending:args.p_attending,guest_count:count,guest_names:args.p_attending?text(args.p_guest_names,300)||null:null,dietary:args.p_attending?text(args.p_dietary,200)||null:null,song:args.p_attending?text(args.p_song,120)||null:null,edit_count:state.reply?state.reply.edit_count+1:0,updated_at:new Date().toISOString()};
        write(state);return invitation(state);
      }
      if(fn==='wedding_save_note') {
        const name=text(args.p_name,60),message=text(args.p_message,500);
        if(!name||message.length<2) fail('Enter a sample name and a message of at least 2 characters.');
        const now=new Date().toISOString();
        state.note={id:'demo-note',name,message,approved:state.note?.approved!==false,created_at:state.note?.created_at || now,updated_at:now};
        write(state);return state.note;
      }
      fail('This action is unavailable in the demo.');
    }
  });
})();
