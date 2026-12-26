(() => {
  const data=window.MoonBookingData;
  const read=(k,d)=>data.read(k,d);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const form=document.getElementById('localGuestProfile');
  const profile=read('moonGuestProfile',{});
  if(form) Object.entries(profile).forEach(([k,v])=>{const el=form.elements.namedItem(k);if(el)el.value=v;});
  function renderBookings(){
    const list=document.getElementById('guestBookingList'); if(!list)return;
    const current=read('moonGuestProfile',{}), email=String(current.email||'').trim().toLowerCase();
    const bookings=data.bookings().filter(b=>!email || String(b.guest?.email||'').trim().toLowerCase()===email);
    if(!bookings.length){list.innerHTML='<p>No booking requests match this guest profile on this browser. Save the same email address used during booking to see your history.</p>';return;}
    list.innerHTML=bookings.map(b=>{
      const cancelled=String(b.status||'').toLowerCase().startsWith('cancelled');
      const details=`<div class="guest-booking-details" id="details-${esc(b.reference)}" hidden><p><b>Guest:</b> ${esc(b.guest?.name)} · ${esc(b.guest?.email)}</p><p><b>Rate:</b> ${esc(b.selection?.rate||'—')}</p><p><b>Guests:</b> ${Number(b.search?.adults||2)} adults, ${Number(b.search?.children||0)} children · ${Number(b.search?.rooms||1)} room(s)</p><p><b>Created:</b> ${esc(b.created?new Date(b.created).toLocaleString():'—')}</p><p><b>Special requests:</b> ${esc(b.guest?.requests||'None')}</p></div>`;
      return `<article class="guest-booking-card"><div class="guest-booking-heading"><strong>${esc(b.reference)}</strong><span class="booking-status ${cancelled?'cancelled':'pending'}">${esc(b.status||'Saved locally')}</span></div><h4>${esc(b.selection?.room||'Room booking')}</h4><p>${esc(b.search?.checkin||'Dates not set')} → ${esc(b.search?.checkout||'Dates not set')}</p><p>${esc(b.selection?.rate||'')} · Estimated total: $${Number(b.total||0).toLocaleString('en-US')}</p><div class="guest-booking-actions"><button type="button" class="outline booking-detail-toggle" data-ref="${esc(b.reference)}">VIEW DETAILS</button>${!cancelled?`<button type="button" class="outline booking-cancel" data-ref="${esc(b.reference)}">CANCEL REQUEST</button>`:''}</div>${details}</article>`;
    }).join('');
    list.querySelectorAll('.booking-detail-toggle').forEach(btn=>btn.addEventListener('click',()=>{const el=document.getElementById(`details-${btn.dataset.ref}`);el.hidden=!el.hidden;btn.textContent=el.hidden?'VIEW DETAILS':'HIDE DETAILS';}));
    list.querySelectorAll('.booking-cancel').forEach(btn=>btn.addEventListener('click',()=>{if(!confirm('Cancel this locally saved booking request?'))return;data.updateBooking(btn.dataset.ref,{status:'Cancelled by guest'});renderBookings();}));
  }
  form?.addEventListener('submit',e=>{e.preventDefault();const old=read('moonGuestProfile',{}),next=Object.fromEntries(new FormData(form).entries());data.write('moonGuestProfile',next);const m=document.getElementById('profileMessage');if(m){m.textContent='Your guest profile has been saved on this browser. Booking history is matched by email address.';m.style.display='block';}renderBookings();});
  renderBookings();
})();
