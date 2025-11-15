document.addEventListener('DOMContentLoaded', () => {
  if (!auth.isLoggedIn()) {
    window.location.href = './login.html';
    return;
  }

  const currentUser = auth.getCurrentUser();
  if (currentUser.role !== 'doctor') {
    window.location.href = './login.html';
    return;
  }

  const appointmentsList = document.getElementById('appointmentsList');
  const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
  const doctorAppointments = appointments.filter(a => a.doctorId === currentUser.id);

  function renderAppointments() {
    if (doctorAppointments.length === 0) {
      appointmentsList.innerHTML = '<p class="text-gray-600">No appointments scheduled.</p>';
      return;
    }

    appointmentsList.innerHTML = doctorAppointments.map(apt => `
      <div class="card flex justify-between items-center">
        <div>
          <h3 class="font-semibold">${apt.patientName}</h3>
          <p class="text-gray-600">${apt.date} at ${apt.time}</p>
          <p class="text-sm text-gray-500">Status: <span class="${apt.status === 'pending' ? 'text-blue-500' : apt.status === 'completed' ? 'text-green-500' : 'text-red-600'}">${apt.status}</span></p>
        </div>
        <div class="space-y-4">
          <button onclick="updateAppointmentStatus(${apt.id}, 'completed')" class="btn-primary">Complete</button>
          <button onclick="updateAppointmentStatus(${apt.id}, 'cancelled')" class="btn-secondary">Cancel</button>
        </div>
      </div>
    `).join('');
  }

  renderAppointments();
});

function updateAppointmentStatus(appointmentId, newStatus) {
  const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
  const appointment = appointments.find(a => a.id === appointmentId);
  
  if (appointment) {
    appointment.status = newStatus;
    localStorage.setItem('appointments', JSON.stringify(appointments));
    alert(`Appointment marked as ${newStatus}`);
    location.reload();
  }
}