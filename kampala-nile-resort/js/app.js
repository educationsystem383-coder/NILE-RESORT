const slides=[
 ["UGANDA","A place to discover","A memorable stay begins with a warm welcome.","photo-1571896349842-33c89424de2d"],
 ["HOSPITALITY","A world of thoughtful hospitality","Discover comfort, culture and a sense of belonging.","photo-1566073771259-6a8506099945"],
 ["ACCOMMODATION","Spaces made for rest","Find your own place to pause, unwind and reconnect.","photo-1611892440504-42a792e24d32"],
 ["DINING","Flavours worth discovering","Gather around the table and savour every moment.","photo-1414235077428-338989a2e8c0"],
 ["WELLNESS","Restore. Relax. Reconnect.","Make time for yourself and find your balance.","photo-1540555700478-4be289fbecef"],
 ["MEETINGS & EVENTS","Moments made memorable","Bring people together in inspiring surroundings.","photo-1519167758481-83f550bb49b3"]
];
let slideIndex=0, slideTimer=null, guestCounts={rooms:1,adults:2,children:0};
try{const saved=JSON.parse(localStorage.getItem('moonSearch')||'null');if(saved){guestCounts={rooms:saved.rooms||1,adults:saved.adults||2,children:saved.children||0};}}catch(e){}
const imageUrl=id=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=2200&q=90`;
function showSlide(i){
 slideIndex=(i+slides.length)%slides.length;const s=slides[slideIndex];
 const img=document.getElementById('heroImg');if(img){let override=null;try{override=JSON.parse(localStorage.getItem('moonPageContent')||'{}')?.home?.heroSlides?.[slideIndex]||null;}catch(e){};let pageImage=null;try{pageImage=JSON.parse(localStorage.getItem('moonPageContent')||'{}')?.home?.img?.[0]||null;}catch(e){};const src=override?.src||(slideIndex===0?pageImage?.src:null)||imageUrl(s[3]);img.style.opacity='.35';window.setTimeout(()=>{img.src=src;img.alt=override?.alt||(slideIndex===0?pageImage?.alt:null)||s[1];img.onload=()=>img.style.opacity='1';},120);}
 const country=document.getElementById('heroCountry'),title=document.getElementById('heroTitle'),sub=document.getElementById('heroSub');
 let slideOverride=null;try{slideOverride=JSON.parse(localStorage.getItem('moonPageContent')||'{}')?.home?.heroSlides?.[slideIndex]||null;}catch(e){};if(country)country.textContent=slideOverride?.country||s[0];if(title)title.textContent=slideOverride?.title||s[1];if(sub)sub.textContent=slideOverride?.sub||s[2];
 document.querySelectorAll('[data-slide]').forEach((b,n)=>b.classList.toggle('active',n===slideIndex));
 const progress=document.getElementById('heroProgress');if(progress)progress.style.width=`${((slideIndex+1)/slides.length)*100}%`;
}
function startSlider(){if(slideTimer)clearInterval(slideTimer);slideTimer=setInterval(()=>showSlide(slideIndex+1),6500);}
function setDateDefaults(){
 const inDate=document.getElementById('checkin'),outDate=document.getElementById('checkout');if(!inDate||!outDate)return;
 const today=new Date();today.setHours(0,0,0,0);const tomorrow=new Date(today);tomorrow.setDate(tomorrow.getDate()+1);
 const fmt=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 inDate.min=fmt(today);outDate.min=fmt(tomorrow);let saved={};try{saved=JSON.parse(localStorage.getItem('moonSearch')||'{}');}catch(e){} if(!inDate.value)inDate.value=saved.checkin||fmt(today);if(!outDate.value)outDate.value=saved.checkout||fmt(tomorrow);
 [inDate,outDate].forEach(el=>el.addEventListener('change',()=>{try{localStorage.setItem('moonSearch',JSON.stringify({...JSON.parse(localStorage.getItem('moonSearch')||'{}'),checkin:inDate.value,checkout:outDate.value}));}catch(e){}}));
 inDate.addEventListener('change',()=>{const next=new Date(`${inDate.value}T00:00:00`);next.setDate(next.getDate()+1);outDate.min=fmt(next);if(!outDate.value||outDate.value<=inDate.value)outDate.value=fmt(next);});
}
document.addEventListener('DOMContentLoaded',()=>{
 const menuBtn=document.getElementById('menuBtn'),menuPanel=document.getElementById('menuPanel');
 const destinationsBtn=document.getElementById('destinationsBtn'),destinationsPanel=document.getElementById('destinationsPanel');
 const closeMenu=()=>{menuPanel?.classList.remove('show');menuBtn?.classList.remove('is-open');menuBtn?.setAttribute('aria-expanded','false');};
 const closeDestinations=()=>{destinationsPanel?.classList.remove('show');destinationsPanel?.setAttribute('aria-hidden','true');destinationsBtn?.setAttribute('aria-expanded','false');};
 menuBtn?.addEventListener('click',e=>{e.stopPropagation();const open=!menuPanel.classList.contains('show');closeDestinations();menuPanel.classList.toggle('show',open);menuBtn.classList.toggle('is-open',open);menuBtn.setAttribute('aria-expanded',String(open));});
 destinationsBtn?.addEventListener('click',e=>{e.stopPropagation();const open=!destinationsPanel.classList.contains('show');closeMenu();destinationsPanel?.classList.toggle('show',open);destinationsPanel?.setAttribute('aria-hidden',String(!open));destinationsBtn.setAttribute('aria-expanded',String(open));});
 document.addEventListener('click',e=>{if(menuPanel?.classList.contains('show')&&!menuPanel.contains(e.target)&&!menuBtn?.contains(e.target))closeMenu();if(destinationsPanel?.classList.contains('show')&&!destinationsPanel.contains(e.target)&&!destinationsBtn?.contains(e.target))closeDestinations();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeDestinations();}});
 document.getElementById('prev')?.addEventListener('click',()=>{showSlide(slideIndex-1);startSlider();});
 document.getElementById('next')?.addEventListener('click',()=>{showSlide(slideIndex+1);startSlider();});
 document.querySelectorAll('[data-slide]').forEach(b=>b.addEventListener('click',()=>{showSlide(Number(b.dataset.slide));startSlider();}));
 const hero=document.querySelector('.hero');hero?.addEventListener('mouseenter',()=>clearInterval(slideTimer));hero?.addEventListener('mouseleave',startSlider);startSlider();
 Object.entries(guestCounts).forEach(([k,v])=>{const el=document.getElementById(k);if(el)el.textContent=v;});
 document.querySelectorAll('[data-count]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.count;guestCounts[k]=Math.max(k==='rooms'?1:0,Math.min(8,guestCounts[k]+Number(b.dataset.delta)));const count=document.getElementById(k);if(count)count.textContent=guestCounts[k];try{localStorage.setItem('moonSearch',JSON.stringify({...JSON.parse(localStorage.getItem('moonSearch')||'{}'),...guestCounts}));}catch(e){}}));
 setDateDefaults();
 document.getElementById('bookingSearch')?.addEventListener('submit',e=>{
  e.preventDefault();const checkin=document.getElementById('checkin').value,checkout=document.getElementById('checkout').value;
  if(!checkin||!checkout||checkout<=checkin){alert('Please select a check-out date after your check-in date.');return;}
  const booking={destination:'Kampala Nile Resort · Namanve',hotelName:'Kampala Nile Resort',checkin,checkout,...guestCounts};
  try{localStorage.setItem('moonSearch',JSON.stringify(booking));}catch(err){}
  location.href='pages/booking.html';
 });
 const newsletter=document.getElementById('newsletterForm');newsletter?.addEventListener('submit',e=>{e.preventDefault();document.getElementById('newsletterMessage').textContent='Thank you for subscribing. You are on the list.';newsletter.reset();});
 document.getElementById('footerNewsletter')?.addEventListener('submit',e=>{e.preventDefault();alert('Thank you for subscribing.');e.target.reset();});
});

/* Shared guest profile, local demo authentication, splash and interaction feedback. */
(() => {
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const current=()=>read('moonCurrentUser',null);
 const profileModalHTML=`<div class="profile-modal" id="profileModal" aria-hidden="true"><div class="profile-backdrop" data-profile-close></div><section class="profile-card" role="dialog" aria-modal="true" aria-labelledby="profileModalTitle"><button class="profile-close" type="button" data-profile-close aria-label="Close">×</button><div class="profile-heading"><div class="profile-photo-wrap"><img id="profileModalPhoto" alt="Guest profile photo"><span id="profilePhotoFallback">♙</span></div><div><div class="eyebrow">YOUR KAMPALA NILE ACCOUNT</div><h2 id="profileModalTitle">Welcome</h2><p id="profileModalSubtitle">Sign in or create your guest account.</p></div></div><div class="profile-tabs" id="profileTabs"><button type="button" class="active" data-profile-tab="login">SIGN IN</button><button type="button" data-profile-tab="create">CREATE ACCOUNT</button></div><form id="profileLoginForm" class="profile-form"><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required minlength="6"></label><button class="primary" type="submit">SIGN IN</button></form><form id="profileCreateForm" class="profile-form" hidden><label>Full name<input name="name" autocomplete="name" required></label><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>Phone number<input name="phone" type="tel" autocomplete="tel"></label><label>Create password<input name="password" type="password" autocomplete="new-password" required minlength="6"></label><button class="primary" type="submit">CREATE MY ACCOUNT</button></form><div class="profile-signed-in" id="profileSignedIn" hidden><div class="profile-signed-info"><h3 id="profileSignedName"></h3><p id="profileSignedEmail"></p></div><div class="profile-photo-actions"><label class="outline upload-photo-label" for="profilePhotoInput">CHANGE PROFILE PHOTO</label><input id="profilePhotoInput" type="file" accept="image/*" hidden></div><form id="profileEditForm" class="profile-form"><label>Full name<input name="name" required></label><label>Phone number<input name="phone" type="tel"></label><button class="primary" type="submit">SAVE PROFILE</button></form><div class="profile-bookings"><h3>Your booking history</h3><div id="profileBookingList"></div></div><button type="button" class="outline profile-logout" id="profileLogout">SIGN OUT</button></div><p class="profile-message" id="profileMessage" role="status" aria-live="polite"></p><p class="profile-privacy-note">Demo account data is saved in this browser only. This is not secure production authentication.</p></section></div>`;
 function initProfile(){
  if(!document.getElementById('profileModal'))document.body.insertAdjacentHTML('beforeend',profileModalHTML);
  const modal=document.getElementById('profileModal');
  const message=document.getElementById('profileMessage');
  const say=t=>{message.textContent=t;message.classList.add('visible')};
  const setTab=tab=>{document.querySelectorAll('[data-profile-tab]').forEach(b=>b.classList.toggle('active',b.dataset.profileTab===tab));document.getElementById('profileLoginForm').hidden=tab!=='login';document.getElementById('profileCreateForm').hidden=tab!=='create';document.getElementById('profileTabs').hidden=false;document.getElementById('profileSignedIn').hidden=true;message.textContent='';message.classList.remove('visible')};
  const updateTriggers=()=>{const user=current();document.querySelectorAll('.profile-trigger').forEach(btn=>{const label=btn.querySelector('.profile-trigger-label');const icon=btn.querySelector('.profile-avatar-small');if(label)label.textContent=user?(user.name?.split(' ')[0]||'Profile'):'Sign in';if(icon){if(user?.photo){icon.innerHTML=`<img src="${user.photo}" alt="" class="nav-profile-photo">`}else icon.textContent='♙'}})};
  const renderBookings=()=>{const el=document.getElementById('profileBookingList');if(!el)return;const user=current();const bookings=read('moonBookings',[]).filter(b=>String(b.guest?.email||'').toLowerCase()===String(user?.email||'').toLowerCase());el.innerHTML=bookings.length?bookings.map(b=>`<article class="profile-booking-row"><strong>${esc(b.reference)}</strong><span>${esc(b.selection?.room||'Room booking')}</span><small>${esc(b.search?.checkin||'')} → ${esc(b.search?.checkout||'')}</small><small>${esc(b.status||'Request saved')} · $${Number(b.total||0).toLocaleString('en-US')}</small></article>`).join(''):'<p class="profile-empty">No bookings found for this account on this browser.</p>'};
  const showSignedIn=()=>{const user=current();document.getElementById('profileModalTitle').textContent=user?'Your profile':'Welcome';document.getElementById('profileModalSubtitle').textContent=user?'Manage your details and reservations.':'Sign in or create your guest account.';document.getElementById('profileTabs').hidden=!!user;document.getElementById('profileLoginForm').hidden=true;document.getElementById('profileCreateForm').hidden=true;document.getElementById('profileSignedIn').hidden=!user;if(user){document.getElementById('profileSignedName').textContent=user.name||'Guest';document.getElementById('profileSignedEmail').textContent=user.email||'';document.getElementById('profileModalPhoto').src=user.photo||'';document.getElementById('profileModalPhoto').style.display=user.photo?'block':'none';document.getElementById('profilePhotoFallback').style.display=user.photo?'none':'grid';const f=document.getElementById('profileEditForm');f.elements.name.value=user.name||'';f.elements.phone.value=user.phone||'';renderBookings()}else{document.getElementById('profileModalPhoto').style.display='none';document.getElementById('profilePhotoFallback').style.display='grid';setTab('login')}updateTriggers()};
  const open=()=>{modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');showSignedIn();modal.querySelector('.profile-close').focus()};
  const close=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')};
  document.addEventListener('click',e=>{if(e.target.closest('[data-profile-open]')){e.preventDefault();open()}if(e.target.closest('[data-profile-close]'))close();const tab=e.target.closest('[data-profile-tab]');if(tab)setTab(tab.dataset.profileTab)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))close()});
  const digest=async value=>{if(!crypto?.subtle)throw new Error('For account sign-in, please open the website through localhost or HTTPS.');const bytes=new TextEncoder().encode(value);const hash=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  document.getElementById('profileCreateForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),email=String(fd.get('email')).trim().toLowerCase();try{const accounts=read('moonAccounts',{});if(accounts[email])return say('An account with this email already exists. Please sign in.');const user={name:String(fd.get('name')).trim(),email,phone:String(fd.get('phone')||''),photo:''};accounts[email]={user,passwordHash:await digest(String(fd.get('password')))};write('moonAccounts',accounts);write('moonCurrentUser',user);localStorage.setItem('moonLastActivityAt',String(Date.now()));localStorage.removeItem('moonSessionExpired');say('Your account has been created.');showSignedIn()}catch(err){say(err.message||'We could not create your account.')}});
  document.getElementById('profileLoginForm').addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),email=String(fd.get('email')).trim().toLowerCase();try{const account=read('moonAccounts',{})[email];if(!account||account.passwordHash!==await digest(String(fd.get('password'))))return say('Email or password is incorrect.');write('moonCurrentUser',account.user);localStorage.setItem('moonLastActivityAt',String(Date.now()));localStorage.removeItem('moonSessionExpired');say('You are signed in.');showSignedIn()}catch(err){say(err.message||'We could not sign you in.')}});
  document.getElementById('profileEditForm').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget),user={...current(),name:String(fd.get('name')).trim(),phone:String(fd.get('phone')||'')};write('moonCurrentUser',user);const accounts=read('moonAccounts',{});if(accounts[user.email])accounts[user.email].user=user;write('moonAccounts',accounts);say('Your profile has been saved.');showSignedIn()});
  document.getElementById('profilePhotoInput').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>1200000)return say('Please choose an image smaller than 1.2 MB.');const reader=new FileReader();reader.onload=()=>{const user={...current(),photo:reader.result};write('moonCurrentUser',user);const accounts=read('moonAccounts',{});if(accounts[user.email])accounts[user.email].user=user;write('moonAccounts',accounts);showSignedIn();say('Profile photo updated.')};reader.readAsDataURL(file)});
  document.getElementById('profileLogout').addEventListener('click',()=>{localStorage.removeItem('moonCurrentUser');localStorage.removeItem('moonLastActivityAt');localStorage.removeItem('moonSessionExpired');showSignedIn();say('You have signed out.')});
  updateTriggers();if(document.getElementById('prestigeModal')){document.addEventListener('click',e=>{if(e.target.closest('[data-prestige-open]')){const m=document.getElementById('prestigeModal');m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.classList.add('modal-open')}if(e.target.closest('[data-close-prestige]')){const m=document.getElementById('prestigeModal');m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}})}
 }
 function initSplash(){const splash=document.getElementById('siteSplash');if(!splash)return;if(sessionStorage.getItem('moonSplashSeen')){splash.remove();return}sessionStorage.setItem('moonSplashSeen','1');window.addEventListener('load',()=>{setTimeout(()=>{splash.classList.add('splash-hidden');setTimeout(()=>splash.remove(),650)},650)},{once:true});setTimeout(()=>{if(splash.isConnected){splash.classList.add('splash-hidden');setTimeout(()=>splash.remove(),650)}},3500)}
 function initIdleSession(){
  const IDLE_LIMIT=10*60*1000, WARNING_AT=9*60*1000;
  const layer=document.createElement('div');layer.className='moon-session-layer';layer.id='moonSessionLayer';layer.setAttribute('aria-live','assertive');
  layer.innerHTML='<section class="moon-session-card" role="dialog" aria-modal="true" aria-labelledby="moonSessionTitle"><div class="moon-session-clock">◷</div><h2 id="moonSessionTitle">Your session is about to expire.</h2><p id="moonSessionMessage">For your security, please continue your session.</p><div class="moon-session-count" id="moonSessionCount"></div><div class="moon-session-actions" style="margin-top:24px"><button class="session-primary" id="moonSessionContinue" type="button">CONTINUE SESSION</button><button id="moonSessionSignIn" type="button">SIGN OUT</button></div></section>';
  document.body.appendChild(layer);
  let ticker=null,warning=false,expired=false;
  const signedIn=()=>!!current();
  const show=(isExpired)=>{expired=isExpired;warning=!isExpired;layer.classList.add('open');document.getElementById('moonSessionTitle').textContent=isExpired?'Your session has expired.':'Your session is about to expire.';document.getElementById('moonSessionMessage').textContent=isExpired?'Please sign in again to continue using your account.':'You have been inactive. Continue your session to stay signed in.';document.getElementById('moonSessionCount').textContent=isExpired?'Your account session has ended.':'You will be signed out in 60 seconds.';document.getElementById('moonSessionContinue').textContent=isExpired?'START OVER':'CONTINUE SESSION';document.getElementById('moonSessionSignIn').textContent=isExpired?'CLOSE':'SIGN OUT';};
  const close=()=>{layer.classList.remove('open');warning=false};
  const touch=()=>{if(!signedIn()||expired)return;localStorage.setItem('moonLastActivityAt',String(Date.now()));if(warning)close()};
  const expire=()=>{localStorage.removeItem('moonCurrentUser');localStorage.removeItem('moonLastActivityAt');localStorage.setItem('moonSessionExpired','1');show(true)};
  const check=()=>{if(!signedIn()){if(localStorage.getItem('moonSessionExpired')==='1')show(true);else close();return}let last=Number(localStorage.getItem('moonLastActivityAt')||0);if(!last){last=Date.now();localStorage.setItem('moonLastActivityAt',String(last))}const idle=Date.now()-last;if(idle>=IDLE_LIMIT){expire();return}if(idle>=WARNING_AT&&!warning)show(false);if(warning){const left=Math.max(0,Math.ceil((IDLE_LIMIT-idle)/1000));document.getElementById('moonSessionCount').textContent=`Signing out in ${left} seconds`;}};
  document.getElementById('moonSessionContinue').addEventListener('click',()=>{if(expired){localStorage.removeItem('moonSessionExpired');close();const trigger=document.querySelector('[data-profile-open]');trigger?.click();return}touch()});
  document.getElementById('moonSessionSignIn').addEventListener('click',()=>{if(expired){localStorage.removeItem('moonSessionExpired');close();return}localStorage.removeItem('moonCurrentUser');localStorage.removeItem('moonLastActivityAt');localStorage.removeItem('moonSessionExpired');close();document.querySelector('[data-profile-open]')?.click()});
  ['pointerdown','keydown','scroll','touchstart'].forEach(evt=>document.addEventListener(evt,()=>{if(!layer.classList.contains('open'))touch()},{passive:true}));
  window.addEventListener('storage',e=>{if(['moonCurrentUser','moonLastActivityAt','moonSessionExpired'].includes(e.key))check()});
  if(signedIn()&&!localStorage.getItem('moonLastActivityAt'))localStorage.setItem('moonLastActivityAt',String(Date.now()));
  check();ticker=setInterval(check,1000);
 }
 function initProcessing(){document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn||btn.disabled||btn.classList.contains('profile-close')||btn.hasAttribute('data-profile-close')||btn.hasAttribute('data-close-prestige'))return;btn.classList.add('button-working');setTimeout(()=>btn.classList.remove('button-working'),650)});if(!document.getElementById('pageProcessing'))document.body.insertAdjacentHTML('beforeend','<div class="page-processing" id="pageProcessing" aria-hidden="true"><div class="processing-box"><span class="processing-spinner"></span><span id="processingText">Loading...</span></div></div>');const overlay=document.getElementById('pageProcessing');let pending=false;document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.hash&&url.pathname===location.pathname||a.target==='_blank'||a.hasAttribute('download'))return;if(a.closest('.profile-modal,.prestige-modal'))return;e.preventDefault();if(pending)return;pending=true;overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');document.getElementById('processingText').textContent='Loading your page...';setTimeout(()=>location.href=url.href,260)});document.addEventListener('submit',e=>{const form=e.target;if(form.id==='profileLoginForm'||form.id==='profileCreateForm'||form.id==='profileEditForm')return;const btn=form.querySelector('[type="submit"]');if(btn&&!btn.disabled){btn.classList.add('is-processing');btn.dataset.originalText=btn.textContent.trim();btn.innerHTML='<span class="button-spinner"></span> Processing...';btn.disabled=true;setTimeout(()=>{if(btn.isConnected){btn.classList.remove('is-processing');btn.textContent=btn.dataset.originalText||'Submit';btn.disabled=false}},1800)}} ,true)}
 document.addEventListener('DOMContentLoaded',()=>{initProfile();initSplash();initProcessing();initIdleSession()});
})();

/* Mobile homepage booking sheet and scroll-responsive header. */
(()=>{
 const mq=matchMedia('(max-width:620px)'),sub=document.querySelector('.subnav'),top=document.querySelector('.home-page .topbar'),mb=document.getElementById('mBook'),bar=document.getElementById('bookingSearch'),close=document.getElementById('bookingClose'),menu=document.getElementById('menuBtn');
 if(menu&&!menu.getAttribute('aria-label'))menu.setAttribute('aria-label','Open menu');
 sub?.addEventListener('click',e=>{if(e.target===sub&&mq.matches){e.stopPropagation();menu?.click();}});
 const set=o=>{bar?.classList.toggle('open',o);document.body.classList.toggle('booking-sheet-open',o);if(mb){mb.setAttribute('aria-expanded',String(o));mb.textContent=o?'Close':'Book Now';mb.hidden=o;}};
 mb?.addEventListener('click',()=>set(!bar?.classList.contains('open')));
 close?.addEventListener('click',()=>set(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 bar?.addEventListener('click',e=>{if(e.target===bar&&mq.matches)set(false)});
 let lastY=window.scrollY;
 const updateHeader=()=>{
  if(!mq.matches)return;
  const y=window.scrollY, delta=y-lastY;
  if(y<35){top?.classList.remove('scroll-hidden');sub?.classList.remove('scroll-hidden');}
  else if(delta>4){top?.classList.remove('scroll-hidden');sub?.classList.remove('scroll-hidden');}
  else if(delta < -4){top?.classList.add('scroll-hidden');sub?.classList.add('scroll-hidden');}
  lastY=y;
 };
 window.addEventListener('scroll',updateHeader,{passive:true});
 mq.addEventListener('change',()=>{set(false);top?.classList.remove('scroll-hidden');sub?.classList.remove('scroll-hidden');menu?.classList.remove('is-open');});
})();
