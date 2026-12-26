document.addEventListener('DOMContentLoaded',()=>{
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const bookings=read('moonBookings',[]), feedback=read('moonFeedback',[]), profile=read('moonGuestProfile',{});
 const guests=new Set(bookings.map(b=>String(b.guest?.email||'').toLowerCase()).filter(Boolean));if(profile.email)guests.add(String(profile.email).toLowerCase());
 const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
 set('bookingCount',bookings.length);set('feedbackCount',feedback.length);set('guestCount',guests.size);
 const esc=s=>String(s??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rows=document.getElementById('bookingRows');
 if(rows) rows.innerHTML=bookings.length?bookings.map(b=>`<tr><td>${esc(b.guest?.name)}</td><td>${esc(b.search?.checkin)} – ${esc(b.search?.checkout)}</td><td>${esc(b.selection?.room)}</td><td>${esc(b.reference)}</td><td>${esc(b.status)}</td><td>$${Number(b.total||0).toLocaleString('en-US')}</td></tr>`).join(''):'<tr><td colspan="6">No booking requests yet</td></tr>';
 const feedbackRows=document.getElementById('feedbackRows');if(feedbackRows)feedbackRows.innerHTML=feedback.length?feedback.map(x=>`<p><b>${esc(x.name||'Guest')}</b> · ${esc(x.rating||'')}<br>${esc(x.comment||'')}</p>`).join(''):'No feedback yet.';
});
