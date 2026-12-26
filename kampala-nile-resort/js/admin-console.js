(()=>{
 const $=id=>document.getElementById(id),read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 const DEFAULT_INVENTORY={'Deluxe Room':5,'Deluxe Twin':4,'State Suite':2};
 const safe=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bookings=()=>read('moonBookings',[]),accounts=()=>read('moonAccounts',{}),messages=()=>read('moonMessages',[]),feedback=()=>read('moonFeedback',[]);
 const money=v=>'$'+Number(v||0).toLocaleString('en-US');
 let activeChatId=null;
 function enter(){ $('adminLogin').hidden=true;$('adminApp').hidden=false;render(); }
 if(sessionStorage.getItem('moonAdminSession')==='active')enter();
 $('adminLoginForm').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget);if(fd.get('username')==='admin'&&fd.get('pin')==='MOON2026'){sessionStorage.setItem('moonAdminSession','active');$('loginError').textContent='';enter()}else $('loginError').textContent='The administrator ID or demo access code is incorrect.'});
 $('adminLogout').addEventListener('click',()=>{sessionStorage.removeItem('moonAdminSession');$('adminApp').hidden=true;$('adminLogin').hidden=false});
 const sectionNames={overview:'Dashboard overview',reservations:'Reservation requests',guests:'Guest accounts',inventory:'Room inventory',feedback:'Feedback & enquiries',livechat:'Live guest chat',content:'Website content editor'};
 function go(name){document.querySelectorAll('.admin-section').forEach(s=>s.classList.toggle('active',s.id==='section-'+name));document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',b.dataset.section===name));$('sectionTitle').textContent=sectionNames[name]||sectionNames.overview;}
 document.querySelectorAll('[data-section]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.section)));document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
 function render(){const all=bookings(),users=accounts(),feedbackItems=feedback(),msgs=messages(),guestEmails=new Set([...Object.keys(users),...all.map(b=>(b.guest?.email||'').toLowerCase())].filter(Boolean));$('statBookings').textContent=all.length;$('statGuests').textContent=guestEmails.size;$('statPending').textContent=all.filter(b=>/saved locally|pending|requested/i.test(b.status||'')).length;$('statMessages').textContent=feedbackItems.length+msgs.length;renderAnalytics();renderAdminChats();
 const rows=all.slice(0,8).map(b=>`<tr><td>${safe(b.reference)}</td><td>${safe(b.guest?.name)}</td><td>${safe((b.search?.checkin||'')+' → '+(b.search?.checkout||''))}</td><td>${safe(b.selection?.room)}</td><td>${safe(b.status)}</td><td>${money(b.total)}</td></tr>`).join('')||'<tr><td colspan="6">No reservations have been saved yet.</td></tr>';$('recentRows').innerHTML=rows;
 $('bookingRows').innerHTML=all.map((b,i)=>`<tr><td><b>${safe(b.reference)}</b></td><td>${safe(b.guest?.name)}</td><td>${safe(b.guest?.email)}</td><td>${safe(b.search?.checkin)} → ${safe(b.search?.checkout)}</td><td>${safe(b.selection?.room)}<br><small>${safe(b.selection?.rate)}</small></td><td>${money(b.total)}</td><td><select class="status-select" data-booking-index="${i}"><option ${/saved locally|pending|requested/i.test(b.status||'')?'selected':''} value="Request saved locally — not confirmed">Request saved</option><option ${/^confirmed$/i.test(b.status||'')?'selected':''} value="Confirmed in demo">Confirmed (demo)</option><option ${/^declined$/i.test(b.status||'')?'selected':''} value="Declined">Declined</option><option ${/^cancelled$/i.test(b.status||'')?'selected':''} value="Cancelled">Cancelled</option></select></td></tr>`).join('')||'<tr><td colspan="7">No reservation requests yet.</td></tr>';
 document.querySelectorAll('[data-booking-index]').forEach(sel=>sel.addEventListener('change',()=>{const updated=bookings();updated[Number(sel.dataset.bookingIndex)].status=sel.value;updated[Number(sel.dataset.bookingIndex)].updated=new Date().toISOString();write('moonBookings',updated);render()}));
 const accountEntries=Object.entries(users);$('guestRows').innerHTML=accountEntries.map(([email,a])=>{const u=a.user||{};const count=all.filter(b=>(b.guest?.email||'').toLowerCase()===email).length;return `<tr><td>${safe(u.name)}</td><td>${safe(email)}</td><td>${safe(u.phone)}</td><td>${count}</td><td>${safe(u.createdAt||'—')}</td></tr>`}).join('')||'<tr><td colspan="5">No guest accounts registered on this browser yet.</td></tr>';
 const inventory={...DEFAULT_INVENTORY,...read('moonRoomInventory',{})};$('inventoryForm').innerHTML=Object.entries(inventory).map(([room,count])=>`<div class="inventory-item"><label>${safe(room)}<input type="number" name="${safe(room)}" min="0" max="500" value="${Number(count)||0}" required></label></div>`).join('');
 const cards=[...msgs.map(x=>({...x,kind:'Enquiry',body:x.message||''})),...feedbackItems.map(x=>({...x,kind:'Feedback',body:x.comment||''}))];$('messageList').innerHTML=cards.map(x=>`<article class="message-card"><small>${safe(x.kind)} · ${safe(x.created||'')}</small><br><strong>${safe(x.name||'Guest')}</strong><p>${safe(x.body)}</p><small>${safe(x.email||'')} ${x.rating?' · '+safe(x.rating):''}</small></article>`).join('')||'<p class="panel-intro">No messages or feedback have been submitted yet.</p>';
 }
 // Live browser-demo analytics: activity is recorded by the public homepage.
 function renderAnalytics(){
  const now=new Date(),days=[];for(let i=6;i>=0;i--){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);days.push(d)}
  const visits=read('moonAnalytics',[]),all=bookings();const dayKey=d=>d.toISOString().slice(0,10);
  const points=days.map(d=>{const key=dayKey(d);return {label:d.toLocaleDateString('en',{weekday:'short'}),visits:visits.filter(v=>String(v.created||'').slice(0,10)===key).length,bookings:all.filter(b=>String(b.created||b.createdAt||b.updated||'').slice(0,10)===key).length}});
  const max=Math.max(1,...points.flatMap(x=>[x.visits,x.bookings]));
  const X=i=>40+i*90,Y=v=>150-v/max*135;
  const line=(key,color,name)=>`<polyline fill="none" stroke="${color}" stroke-width="3" points="${points.map((p,i)=>X(i)+','+Y(p[key])).join(' ')}"/>`+points.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p[key])}" r="4" fill="${color}"><title>${p[key]} ${name}</title></circle>`).join('');
  $('analyticsChart').innerHTML=`<svg viewBox="0 0 600 180" style="width:100%;height:100%" font-size="10" fill="#8a8078">${[0,Math.ceil(max/2),max].map(v=>`<line x1="30" x2="590" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8e2da"/><text x="4" y="${Y(v)+3}">${v}</text>`).join('')}${line('visits','#bd751f','visits')}${line('bookings','#4f7d63','reservations')}${points.map((p,i)=>`<text x="${X(i)}" y="172" text-anchor="middle">${p.label}</text>`).join('')}</svg>`;
 }
 function chatThreads(){return read('moonLiveChats',[])}
 function renderAdminChats(){
  const chats=chatThreads().sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')));
  const unread=chats.reduce((n,c)=>n+(c.messages||[]).filter(m=>m.sender==='guest'&&!m.readByAdmin).length,0);
  $('chatNavCount').textContent=unread;$('chatNavCount').hidden=!unread;
  $('adminChatList').innerHTML=chats.map(c=>{const last=(c.messages||[]).at(-1);const count=(c.messages||[]).filter(m=>m.sender==='guest'&&!m.readByAdmin).length;return `<button class="admin-chat-person ${c.id===activeChatId?'selected':''}" type="button" data-chat-id="${safe(c.id)}"><b>${safe(c.guestName||'Website guest')}</b><small>${safe(last?.text||'New conversation')}</small><time>${safe(last?.created?new Date(last.created).toLocaleString(): '')}</time>${count?`<i>${count}</i>`:''}</button>`}).join('')||'<p class="panel-intro">No guest conversations yet. New messages from guest information pages will appear here.</p>';
  document.querySelectorAll('[data-chat-id]').forEach(b=>b.addEventListener('click',()=>openAdminChat(b.dataset.chatId)));
  const current=chats.find(c=>c.id===activeChatId);if(current)renderAdminThread(current);else if(!chats.length){$('adminChatTitle').textContent='Choose a guest';$('adminChatThread').innerHTML='<div class="content-empty">Guest conversations will appear here.</div>';}
 }
 function openAdminChat(id){activeChatId=id;const chats=chatThreads(),c=chats.find(x=>x.id===id);if(!c)return;c.messages=(c.messages||[]).map(m=>m.sender==='guest'?{...m,readByAdmin:true}:m);write('moonLiveChats',chats);renderAdminChats();$('adminReplyText').disabled=false;$('adminReplySend').disabled=false;}
 function renderAdminThread(c){$('adminChatTitle').textContent=c.guestName||'Website guest';$('adminChatStatus').textContent='Guest conversation';$('adminChatThread').innerHTML=(c.messages||[]).map(m=>`<div class="admin-chat-bubble ${m.sender==='admin'?'from-admin':'from-guest'}"><span>${m.sender==='admin'?'ADMIN':'GUEST'}</span><p>${safe(m.text)}</p><time>${safe(m.created?new Date(m.created).toLocaleString():'')}</time></div>`).join('')||'<p class="panel-intro">No messages in this conversation yet.</p>';$('adminChatThread').scrollTop=$('adminChatThread').scrollHeight;}
 $('adminChatReply').addEventListener('submit',e=>{e.preventDefault();const textValue=$('adminReplyText').value.trim();if(!textValue||!activeChatId)return;const chats=chatThreads(),c=chats.find(x=>x.id===activeChatId);if(!c)return;c.messages=c.messages||[];c.messages.push({sender:'admin',text:textValue,created:new Date().toISOString()});c.updated=new Date().toISOString();write('moonLiveChats',chats);$('adminReplyText').value='';renderAdminChats();});

 $('inventoryForm').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget),next={};for(const [k,v] of fd.entries())next[k]=Math.max(0,Math.min(500,Number(v)||0));write('moonRoomInventory',next);$('inventoryMessage').textContent='Inventory saved. The public booking page will use these numbers.';});
 $('resetInventory').addEventListener('click',()=>{localStorage.removeItem('moonRoomInventory');render();$('inventoryMessage').textContent='Default demo inventory restored.'});
 $('exportBookings').addEventListener('click',()=>{const rows=[['Reference','Guest','Email','Check-in','Check-out','Room','Rate','Total','Status'],...bookings().map(b=>[b.reference,b.guest?.name,b.guest?.email,b.search?.checkin,b.search?.checkout,b.selection?.room,b.selection?.rate,b.total,b.status])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='kampala-nile-reservations.csv';a.click();URL.revokeObjectURL(a.href)});


 // Website content manager: enumerate every real image, inline background image,
 // image description and editable text block from the selected public page.
 const contentPages={home:{label:'Homepage',file:'index.html'},about:{label:'About Us',file:'pages/about.html'},rooms:{label:'Rooms',file:'pages/rooms.html'},destinations:{label:'Destinations',file:'pages/destinations.html'},experiences:{label:'Experiences',file:'pages/experiences.html'},wellness:{label:'Wellness',file:'pages/wellness.html'},meetings:{label:'Meetings & Events',file:'pages/meetings.html'},offers:{label:'Offers',file:'pages/offers.html'},gallery:{label:'Gallery',file:'pages/gallery.html'},news:{label:'News',file:'pages/news.html'},sustainability:{label:'Sustainability',file:'pages/sustainability.html'},contact:{label:'Contact',file:'pages/contact.html'},feedback:{label:'Feedback',file:'pages/feedback.html'},account:{label:'Guest Account',file:'pages/account.html'},booking:{label:'Booking',file:'pages/booking.html'}};
 let activeContentPage=null, activeContentItems=[];
 const contentKey='moonPageContent';
 const readContent=()=>read(contentKey,{});
 const pageUrl=key=>contentPages[key].file;
 const imageDescription=(el)=>el.getAttribute('alt')||el.getAttribute('title')||el.closest('figure')?.querySelector('figcaption')?.textContent?.trim()||'';
 async function openContentPage(key){
  if(!contentPages[key])return; activeContentPage=key; go('content');
  document.querySelectorAll('[data-content-page]').forEach(b=>b.classList.toggle('selected',b.dataset.contentPage===key));
  $('contentPageTitle').textContent=contentPages[key].label; $('previewContentPage').href=pageUrl(key);
  $('contentEditor').innerHTML='<div class="content-loading">Loading page content…</div>'; $('savePageContent').disabled=true; $('contentSaveMessage').textContent='';
  try{
   const bundledSource=window.MOON_PAGE_SOURCES?.[key];
   if(!bundledSource?.html)throw new Error('The bundled page content is missing. Please re-extract the complete project ZIP.');
   const doc=new DOMParser().parseFromString(bundledSource.html,'text/html'); activeContentItems=[];
   // Include every image element, including those inside cards, galleries and hidden responsive variants.
   Array.from(doc.querySelectorAll('img')).forEach((el,index)=>{
    activeContentItems.push({kind:'img',index,type:'image',value:el.getAttribute('src')||el.getAttribute('data-src')||'',alt:imageDescription(el),label:el.getAttribute('alt')||el.getAttribute('title')||`Image ${index+1}`});
   });
   // Include hero/banner images applied through inline CSS background-image.
   Array.from(doc.querySelectorAll('[style*="background"]')).forEach((el,index)=>{
    const style=el.getAttribute('style')||'',match=style.match(/background(?:-image)?\s*:[^;]*url\((['"]?)(.*?)\1\)/i);
    if(match){const text=el.querySelector('h1,h2,h3,p')?.textContent?.trim()||el.getAttribute('aria-label')||`Background image ${index+1}`;
     activeContentItems.push({kind:'background',index,type:'image',value:match[2],alt:el.getAttribute('aria-label')||text,label:`Banner / background · ${text.slice(0,65)}`});
    }
   });
   // Also inspect the page's linked CSS for background images (section banners,
   // feature panels, decorative photo backgrounds), not just <img> elements.
   const cssSeen=new Set();
   for(const cssText of (bundledSource.styles||[])){
    const rulePattern=/([^{}]+)\{([^{}]*)\}/g;let rule;
    while((rule=rulePattern.exec(cssText))){
     const body=rule[2],bg=body.match(/background(?:-image)?\s*:[^;]*url\((['"]?)(.*?)\1\)/i);
     if(!bg||!bg[2]||!/^https?:|^\//i.test(bg[2]))continue;
     const selectors=rule[1].split(',').map(x=>x.trim()).filter(x=>x&&!x.includes('::')&&!x.startsWith('@'));
     for(const selector of selectors){
      let matches=[];try{matches=Array.from(doc.querySelectorAll(selector))}catch(e){}
      matches.forEach((el,matchIndex)=>{
       const identity=`${selector}|${matchIndex}|${bg[2]}`;if(cssSeen.has(identity))return;cssSeen.add(identity);
       const heading=el.querySelector('h1,h2,h3,p')?.textContent?.trim()||el.getAttribute('aria-label')||selector;
       activeContentItems.push({kind:'cssBackground',index:activeContentItems.filter(x=>x.kind==='cssBackground').length,type:'image',value:bg[2],alt:el.getAttribute('aria-label')||heading,label:`CSS background · ${heading.slice(0,65)}`,selector,matchIndex});
      });
     }
    }
   }
   // Editable headings and descriptions remain in the same order as the public page.
   ['h1','h2','h3','p'].forEach(tag=>Array.from(doc.querySelectorAll(tag)).forEach((el,index)=>{
    const value=el.textContent.trim(); if(value)activeContentItems.push({kind:tag,index,type:'text',value,alt:'',label:`${tag.toUpperCase()} · ${value.slice(0,72)}`});
   }));
   const saved=readContent()[key]||{};
   activeContentItems.forEach(item=>{
    const override=item.kind==='img'?(saved.img||{})[item.index]:item.kind==='background'?(saved.background||{})[item.index]:(saved[item.kind]||{})[item.index];
    if(override){if(item.type==='image'){item.value=override.src??item.value;item.alt=override.alt??item.alt;}else item.value=override.text??item.value;}
   });
   // Homepage hero is a rotating image sequence maintained in app.js; expose all six slides here.
   if(key==='home'){
    const heroDefaults=[
     ['UGANDA','A place to discover','A memorable stay begins with a warm welcome.','photo-1571896349842-33c89424de2d'],
     ['HOSPITALITY','A world of thoughtful hospitality','Discover comfort, culture and a sense of belonging.','photo-1566073771259-6a8506099945'],
     ['ACCOMMODATION','Spaces made for rest','Find your own place to pause, unwind and reconnect.','photo-1611892440504-42a792e24d32'],
     ['DINING','Flavours worth discovering','Gather around the table and savour every moment.','photo-1414235077428-338989a2e8c0'],
     ['WELLNESS','Restore. Relax. Reconnect.','Make time for yourself and find your balance.','photo-1540555700478-4be289fbecef'],
     ['MEETINGS & EVENTS','Moments made memorable','Bring people together in inspiring surroundings.','photo-1519167758481-83f550bb49b3']
    ];
    const slides=saved.heroSlides||[];
    heroDefaults.forEach((slide,i)=>activeContentItems.push({kind:'heroSlide',index:i,type:'image',value:slides[i]?.src||`https://images.unsplash.com/${slide[3]}?auto=format&fit=crop&w=2200&q=90`,alt:slides[i]?.alt||slide[1],label:`Homepage rotating banner ${i+1} · ${slide[1]}`,slideTitle:slide[1],slideSub:slide[2],slideCountry:slide[0]}));
   }
   renderContentEditor(); $('savePageContent').disabled=false;
  }catch(err){$('contentEditor').innerHTML=`<div class="content-empty">${safe(err.message)}</div>`;}
 }
 function renderContentEditor(){
  $('contentEditor').innerHTML=activeContentItems.map((item,i)=>`<article class="content-item"><div class="content-item-top"><span class="content-type">${item.type==='image'?'IMAGE & DESCRIPTION':'TEXT CONTENT'}</span><span class="content-number">${i+1}</span></div><label class="content-field-label">${safe(item.label)}</label>${item.type==='image'?`<div class="content-image-preview">${item.value?`<img src="${safe(item.value)}" alt="Preview" onerror="this.style.display='none'">`:''}</div><label>Image URL<input type="url" data-content-value="${i}" value="${safe(item.value)}" placeholder="https://…"></label><label>Image description<input type="text" data-content-alt="${i}" value="${safe(item.alt)}" placeholder="Describe this image"></label>${item.kind==='heroSlide'?`<label>Slide heading<input type="text" data-slide-title="${i}" value="${safe(item.slideTitle)}"></label><label>Slide subtitle<textarea rows="2" data-slide-sub="${i}">${safe(item.slideSub)}</textarea></label><label>Slide eyebrow<input type="text" data-slide-country="${i}" value="${safe(item.slideCountry)}"></label>`:''}`:`<textarea rows="3" data-content-value="${i}">${safe(item.value)}</textarea>`}</article>`).join('')||'<div class="content-empty">No editable content was found on this page.</div>';
 }
 $('uploadToggle')?.addEventListener('click',()=>{const menu=$('uploadSubmenu'),open=menu.hidden;menu.hidden=!open;$('uploadToggle').setAttribute('aria-expanded',String(open));$('uploadToggle').classList.toggle('expanded',open)});
 document.querySelectorAll('[data-content-page]').forEach(b=>b.addEventListener('click',()=>openContentPage(b.dataset.contentPage)));
 $('savePageContent')?.addEventListener('click',()=>{
  if(!activeContentPage)return;const all=readContent(),page=all[activeContentPage]||{};
  activeContentItems.forEach((item,i)=>{
   const value=$(`[data-content-value="${i}"]`),alt=$(`[data-content-alt="${i}"]`),title=$(`[data-slide-title="${i}"]`),sub=$(`[data-slide-sub="${i}"]`),country=$(`[data-slide-country="${i}"]`);
   if(item.kind==='heroSlide'){page.heroSlides=page.heroSlides||[];page.heroSlides[item.index]={src:value?.value||'',alt:alt?.value||'',title:title?.value||'',sub:sub?.value||'',country:country?.value||''};}
   else {page[item.kind]=page[item.kind]||{};if(item.type==='image')page[item.kind][item.index]={src:value?.value||'',alt:alt?.value||'',selector:item.selector||'',matchIndex:item.matchIndex??0};else page[item.kind][item.index]={text:value?.value||''};}
  });
  all[activeContentPage]=page;write(contentKey,all);$('contentSaveMessage').textContent='Saved to this browser. Refresh the public page to see the changes.';
 });
 window.addEventListener('storage',e=>{if(['moonBookings','moonAccounts','moonFeedback','moonMessages','moonRoomInventory','moonAnalytics','moonLiveChats'].includes(e.key))render()});setInterval(()=>{if(!$('adminApp').hidden){renderAnalytics();renderAdminChats()}},2500);
})();
