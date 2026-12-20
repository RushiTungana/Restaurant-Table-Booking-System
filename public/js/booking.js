const dateInput = document.getElementById('bookingDate');
const timeSelect = document.getElementById('bookingTime');
const availability = document.getElementById('availability');
if (dateInput) {
  const today = new Date(); dateInput.min = new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  dateInput.addEventListener('change', async () => {
    if (!dateInput.value) return;
    availability.textContent = 'Checking available seatings…';
    try {
      const response = await fetch(`/api/availability?date=${encodeURIComponent(dateInput.value)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not check availability.');
      [...timeSelect.options].forEach(option => {
        if (option.value) option.disabled = !data.available.includes(option.value);
      });
      availability.textContent = data.available.length
        ? `Available: ${data.available.join(' · ')}`
        : 'No seatings are available on this date. Please choose another date.';
    } catch (e) { availability.textContent = e.message; }
  });
}
