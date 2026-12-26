(() => {
  const modal = document.getElementById('prestigeModal');
  const trigger = document.getElementById('prestigeTrigger');
  const open = () => { if (!modal) return; modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.classList.add('modal-open'); modal.querySelector('.prestige-modal-close')?.focus(); };
  const close = () => { if (!modal) return; modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.classList.remove('modal-open'); trigger?.focus(); };
  trigger?.addEventListener('click', open);
  modal?.querySelectorAll('[data-close-prestige]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal?.classList.contains('open')) close(); });
  const search = (() => { try { return JSON.parse(localStorage.getItem('moonSearch') || '{}'); } catch { return {}; } })();
  const fmt = d => { if (!d) return 'Select dates'; const date = new Date(d + 'T00:00:00'); return date.toLocaleDateString('en-GB',{day:'2-digit',month:'short'}); };
  const date = document.getElementById('topDateSummary');
  if (date) date.textContent = search.checkin && search.checkout ? `${fmt(search.checkin)} – ${fmt(search.checkout)}` : 'Select dates';
  const guests = document.getElementById('topGuestSummary');
  if (guests) guests.textContent = `${search.rooms || 1} room${Number(search.rooms||1)>1?'s':''}  |  ${search.adults||2} adults`;
  document.getElementById('currencyButton')?.addEventListener('click', () => alert('Currency display is currently set to USD. Multi-currency conversion can be connected when live rates are added.'));
})();
