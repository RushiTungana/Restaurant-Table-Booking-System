const ALLOWED_SLOTS = ['12:00','13:00','14:00','18:00','19:00','20:00','21:00'];
exports.isValidSlot = value => ALLOWED_SLOTS.includes(value);
exports.isValidDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const date = new Date(`${value}T00:00:00`);
  const today = new Date(); today.setHours(0,0,0,0);
  return !Number.isNaN(date.getTime()) && date >= today;
};
