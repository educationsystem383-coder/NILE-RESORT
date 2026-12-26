(() => {
  const $ = id => document.getElementById(id);
  const data = window.MoonBookingData;
  const read = (key, fallback) => data.read(key, fallback);
  const save = (key, value) => data.write(key, value);
  let search = read('moonSearch', {});
  const nightsBetween = (a,b) => { if(!a||!b)return 1; const n=Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000); return Math.max(1,n||1); };
  const money = n => '$' + Number(n).toLocaleString('en-US');
  let nights = nightsBetween(search.checkin, search.checkout);
  if ($('searchSummary')) $('searchSummary').textContent = search.checkin && search.checkout ? `${search.destination || 'Kampala Nile Resort'} · ${search.checkin} to ${search.checkout} · ${nights} night${nights===1?'':'s'}` : 'Choose your room';
  if ($('searchGuests')) $('searchGuests').textContent = `${search.rooms || 1} room · ${search.adults || 2} adults · ${search.children || 0} children`;
  let chosen = read('moonCurrentSelection', null), guest = read('moonCurrentGuest', null);
  const roomList=$('bookingRoomList'), guestPanel=$('guestDetails'), reviewPanel=$('bookingReview'), confirmation=$('bookingConfirmation');
  const validDates = () => !!(search.checkin && search.checkout && search.checkout > search.checkin);
  const safe = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function roomAvailability(room){ return validDates() ? data.availability(room,search.checkin,search.checkout) : 0; }
  function refreshAvailability(){
    const notice=$('availabilityNotice');
    if(notice) notice.textContent = validDates() ? `Demo availability for ${search.checkin} to ${search.checkout}: inventory is checked against saved requests on this browser. Availability is not connected to the hotel's live reservation system.` : 'Please choose valid check-in and check-out dates on the homepage before selecting a room.';
    document.querySelectorAll('.booking-room').forEach(card=>{
      const room=card.dataset.room, remaining=roomAvailability(room), button=card.querySelector('.choose-rate');
      const guests=Number(search.adults||2)+Number(search.children||0), capacity=Number(card.dataset.maxOccupancy||2)*Number(search.rooms||1), fits=guests<=capacity;
      let label=card.querySelector('.availability-label');
      if(!label){label=document.createElement('p');label.className='availability-label';card.querySelector('.booking-room-info')?.append(label);}
      label.textContent=!validDates() ? 'Select dates to check availability' : (!fits ? `This room accommodates up to ${capacity} guest(s) for your selected room count` : (remaining >= Number(search.rooms||1) ? `${remaining} room(s) available in demo inventory` : 'Not available for these dates'));
      label.classList.toggle('unavailable',!validDates() || !fits || remaining < Number(search.rooms||1));
      if(button){button.disabled=!validDates() || !fits || remaining < Number(search.rooms||1);button.title=button.disabled?'Unavailable for the selected dates or room count':'';}
    });
  }
  function showStep(step){
    if(roomList) roomList.hidden=step!==1;
    if(guestPanel) guestPanel.hidden=step!==2;
    if(reviewPanel) reviewPanel.hidden=step!==3;
    if(confirmation) confirmation.hidden=step!==4;
    document.querySelectorAll('.booking-steps span').forEach((el,i)=>el.classList.toggle('current',i===step-1));
    if(step===2 && chosen) $('selectedRoomSummary').textContent=`${chosen.room} · ${chosen.rate} · ${money(chosen.price)} per night · ${nights} night(s) · Estimated total ${money(chosen.price*nights)}`;
    if(step===3 && chosen && guest){
      $('reviewContent').innerHTML=`<strong>${safe(chosen.room)}</strong><br>${safe(chosen.rate)}<br>${safe(search.checkin||'Dates not selected')} → ${safe(search.checkout||'Dates not selected')} (${nights} night(s))<br>${Number(search.rooms||1)} room · ${Number(search.adults||2)} adults · ${Number(search.children||0)} children<br><br><strong>Lead guest</strong><br>${safe(guest.name)}<br>${safe(guest.email)}<br>${safe(guest.phone)}<br>${safe(guest.country||'')}<br><br><strong>Estimated total: ${money(chosen.price*nights*Number(search.rooms||1))}</strong><br><small>Demo estimate only; taxes and fees may differ.</small>`;
    }
  }
  document.querySelectorAll('.booking-room').forEach(card=>{
    const more=card.querySelector('.more-rates'),extra=card.querySelector('.extra-rates');
    more?.addEventListener('click',()=>{extra.hidden=!extra.hidden;more.textContent=extra.hidden?'＋ MORE RATES':'− FEWER RATES';});
    card.querySelectorAll('.extra-rates button').forEach(btn=>btn.addEventListener('click',()=>choose(card,btn.dataset.rate,Number(btn.dataset.price))));
    card.querySelector('.choose-rate')?.addEventListener('click',()=>choose(card,'Bed & Breakfast',Number(card.dataset.price)));
  });
  function choose(card,rate,price){
    const remaining=roomAvailability(card.dataset.room), needed=Number(search.rooms||1);
    const guests=Number(search.adults||2)+Number(search.children||0), capacity=Number(card.dataset.maxOccupancy||2)*needed;
    if(!validDates() || remaining<needed || guests>capacity){alert('This room is not available for the selected dates, room count or guest count. Please change your search.');return;}
    chosen={room:card.dataset.room,rate,price,selectedAt:new Date().toISOString()}; save('moonCurrentSelection',chosen); showStep(2); guestPanel?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  const profile=read('moonGuestProfile',{});
  if(guest && $('guestName')) Object.entries(guest).forEach(([k,v])=>{const input=$(`[name="${k}"]`);if(input)input.value=v;});
  else if($('guestName')) Object.entries(profile).forEach(([k,v])=>{const input=$(`[name="${k}"]`);if(input)input.value=v;});
  $('guestDetailsForm')?.addEventListener('submit',e=>{e.preventDefault();if(!chosen){showStep(1);return;}guest=Object.fromEntries(new FormData(e.currentTarget).entries());save('moonCurrentGuest',guest);showStep(3);reviewPanel?.scrollIntoView({behavior:'smooth',block:'start'});});
  $('editGuest')?.addEventListener('click',()=>{showStep(2);guestPanel?.scrollIntoView({behavior:'smooth',block:'start'});});
  $('bookingAgree')?.addEventListener('change',e=>{$('confirmBooking').disabled=!e.target.checked;});
  $('confirmBooking')?.addEventListener('click',()=>{
    if(!$('bookingAgree').checked||!chosen||!guest)return;
    const remaining=roomAvailability(chosen.room), needed=Number(search.rooms||1);
    if(remaining<needed){alert('Availability has changed in this browser. Please choose another room or dates.');chosen=null;save('moonCurrentSelection',null);showStep(1);refreshAvailability();return;}
    const reference='MLH-'+Date.now().toString(36).toUpperCase();
    const record={reference,status:'Request saved locally — not confirmed',search,selection:chosen,guest,total:chosen.price*nights*needed,created:new Date().toISOString()};
    data.saveBooking(record);save('moonLastBooking',record);$('confirmationText').textContent=`Your local booking request reference is ${reference}. Estimated total: ${money(record.total)}. The request is stored in this browser only.`;
    save('moonCurrentSelection',null);save('moonCurrentGuest',null);chosen=null;guest=null;showStep(4);confirmation?.scrollIntoView({behavior:'smooth',block:'start'});
  });
  refreshAvailability();
  if(chosen && guest) showStep(3); else if(chosen) showStep(2); else showStep(1);
})();
