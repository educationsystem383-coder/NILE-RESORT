// Check-in / check-out calendar for the booking page.
(() => {
  const strip = document.querySelector('.booking-search-strip');
  if (!strip) return;
  let search = {};
  try { search = JSON.parse(localStorage.getItem('moonSearch')) || {}; } catch {}
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const nice = s => new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const today = iso(new Date());
  let start = search.checkin >= today ? search.checkin : '', end = start ? search.checkout : '';
  let view = start ? new Date(start+'T00:00:00') : new Date();
  view = new Date(view.getFullYear(), view.getMonth(), 1);
  const box = document.createElement('div');
  box.className = 'date-cal';
  box.hidden = !!(start && end);
  strip.after(box);
  const month = first => {
    const y = first.getFullYear(), m = first.getMonth();
    let h = `<div><h4>${first.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h4><div class="cal-grid">` +
      ['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=>`<b>${d}</b>`).join('') + '<i></i>'.repeat((first.getDay()+6)%7);
    for (let n=1; n<=new Date(y,m+1,0).getDate(); n++) {
      const d = iso(new Date(y,m,n));
      const cls = d===start||d===end ? 'picked' : (start&&end&&d>start&&d<end ? 'between' : '');
      h += `<button type="button" data-d="${d}" class="${cls}" ${d<today?'disabled':''}>${n}</button>`;
    }
    return h + '</div></div>';
  };
  const draw = () => {
    box.innerHTML = `<div class="cal-nav"><button type="button" data-move="-1" aria-label="Previous month">‹</button><p>${!start?'Choose your check-in date':!end?`Check-in ${nice(start)}. Now choose check-out.`:`${nice(start)} to ${nice(end)}`}</p><button type="button" data-move="1" aria-label="Next month">›</button></div><div class="cal-months">${month(view)}${month(new Date(view.getFullYear(),view.getMonth()+1,1))}</div><button type="button" class="primary cal-apply" ${start&&end?'':'disabled'}>Apply dates</button>`;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.move) view = new Date(view.getFullYear(), view.getMonth()+Number(b.dataset.move), 1);
    else if (b.dataset.d) { const d=b.dataset.d; if (!start || end || d<=start) { start=d; end=''; } else end=d; }
    else {
      localStorage.setItem('moonSearch', JSON.stringify({...search, checkin:start, checkout:end}));
      ['moonCurrentSelection','moonCurrentGuest'].forEach(k=>localStorage.removeItem(k));
      location.reload(); return;
    }
    draw();
  });
  const open = e => { e.preventDefault(); box.hidden = !box.hidden && !!e.currentTarget.matches('.booking-search-summary'); box.scrollIntoView({behavior:'smooth',block:'nearest'}); };
  const dateButton = document.getElementById('topDateSummary')?.parentElement;
  if (dateButton) { dateButton.style.cursor='pointer'; dateButton.tabIndex=0; dateButton.setAttribute('role','button'); dateButton.addEventListener('click',open); dateButton.addEventListener('keydown',e=>{if(e.key==='Enter')open(e);}); }
  document.querySelector('.booking-toolbar a')?.addEventListener('click',open);
  draw();
})();
