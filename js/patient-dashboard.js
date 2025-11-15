document.addEventListener('DOMContentLoaded', () => {
  if (!auth.isLoggedIn()) {
    window.location.href = './login.html';
    return;
  }

  const currentUser = auth.getCurrentUser();
  if (currentUser.role !== 'patient') {
    window.location.href = './login.html';
    return;
  }

  const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiology', experience: 12, fees: 500 },
    { id: 2, name: 'Dr. James Wilson', specialization: 'Neurology', experience: 8, fees: 600 },
    { id: 3, name: 'Dr. Emily Brown', specialization: 'Orthopedics', experience: 15, fees: 550 },
    { id: 4, name: 'Dr. Michael Chen', specialization: 'Dermatology', experience: 10, fees: 450 },
    { id: 5, name: 'Dr. Lisa Anderson', specialization: 'Cardiology', experience: 18, fees: 700 },
    { id: 6, name: 'Dr. Robert Kumar', specialization: 'Neurology', experience: 20, fees: 750 }
  ];

  const appointments = JSON.parse(localStorage.getItem('appointments')) || [];

  const searchInput = document.getElementById('searchInput');
  const specializationFilter = document.getElementById('specializationFilter');
  const doctorsList = document.getElementById('doctorsList');

  function renderDoctors(filtered) {
    doctorsList.innerHTML = filtered.map(doctor => `
      <div class="card">
        <h3 class="font-semibold text-lg">${doctor.name}</h3>
        <p class="text-gray-600">${doctor.specialization}</p>
        <p class="text-sm text-gray-600">Experience: ${doctor.experience} years</p>
        <p class="font-bold text-blue-500 mt-2">₹${doctor.fees}</p>
        <button onclick="bookAppointment(${doctor.id}, '${doctor.name}')" class="btn-primary mt-4">Book Appointment</button>
      </div>
    `).join('');
  }

  function updateStats() {
    const userAppointments = appointments.filter(a => a.patientId === currentUser.id);
    document.getElementById('totalAppointments').textContent = userAppointments.length;
    document.getElementById('upcomingAppointments').textContent = userAppointments.filter(a => a.status === 'pending').length;
    document.getElementById('completedAppointments').textContent = userAppointments.filter(a => a.status === 'completed').length;
    document.getElementById('cancelledAppointments').textContent = userAppointments.filter(a => a.status === 'cancelled').length;
  }

  function filterDoctors() {
    const search = searchInput.value.toLowerCase();
    const spec = specializationFilter.value;
    
    const filtered = doctors.filter(d => 
      (d.name.toLowerCase().includes(search)) &&
      (spec === '' || d.specialization.toLowerCase() === spec.toLowerCase())
    );
    
    renderDoctors(filtered);
  }

  searchInput?.addEventListener('input', filterDoctors);
  specializationFilter?.addEventListener('change', filterDoctors);

  renderDoctors(doctors);
  updateStats();
});

function bookAppointment(doctorId, doctorName) {
  const appointmentDate = prompt('Enter appointment date (YYYY-MM-DD):');
  if (!appointmentDate) return;

  const appointmentTime = prompt('Enter appointment time (HH:MM):');
  if (!appointmentTime) return;

  const currentUser = auth.getCurrentUser();
  const appointment = {
    id: Date.now(),
    patientId: currentUser.id,
    patientName: currentUser.name,
    doctorId: doctorId,
    doctorName: doctorName,
    date: appointmentDate,
    time: appointmentTime,
    status: 'pending',
    bookedAt: new Date().toLocaleString()
  };

  const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
  appointments.push(appointment);
  localStorage.setItem('appointments', JSON.stringify(appointments));

  alert(`Appointment booked successfully!\n\nDoctor: ${doctorName}\nDate: ${appointmentDate}\nTime: ${appointmentTime}`);
  location.reload();
}