/* Shared local booking data for the Kampala Nile Resort demo. */
(() => {
  const KEY = 'moonBookings';
  const DEFAULT_INVENTORY = { 'Deluxe Room': 5, 'Deluxe Twin': 4, 'State Suite': 2 };
  const inventory = () => ({ ...DEFAULT_INVENTORY, ...read('moonRoomInventory', {}) });
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const date = value => value ? new Date(`${value}T00:00:00`) : null;
  const overlaps = (aStart, aEnd, bStart, bEnd) => date(aStart) < date(bEnd) && date(bStart) < date(aEnd);
  const bookings = () => read(KEY, []);
  const active = b => !['cancelled', 'declined'].some(x => String(b.status || '').toLowerCase().startsWith(x));
  const occupied = (room, checkin, checkout) => bookings().filter(b => active(b) && b.selection?.room === room && b.search?.checkin && b.search?.checkout && overlaps(checkin, checkout, b.search.checkin, b.search.checkout)).reduce((n,b) => n + Math.max(1, Number(b.search?.rooms || 1)), 0);
  const availability = (room, checkin, checkout) => Math.max(0, (inventory()[room] || 0) - occupied(room, checkin, checkout));
  const saveBooking = booking => { const all = bookings(); all.unshift(booking); write(KEY, all); return all; };
  const updateBooking = (reference, patch) => { const all = bookings().map(b => b.reference === reference ? {...b, ...patch, updated: new Date().toISOString()} : b); write(KEY, all); return all.find(b => b.reference === reference); };
  window.MoonBookingData = { read, write, bookings, get inventory(){ return inventory(); }, availability, occupied, saveBooking, updateBooking };
})();
