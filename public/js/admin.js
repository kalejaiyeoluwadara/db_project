// public/js/admin.js
// Admin dashboard functionality

let currentEditId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadDashboardStats();
  loadReservations();
  loadRooms();
  loadGuests();
  loadPayments();
  
  // Set up forms
  document.getElementById('roomForm').addEventListener('submit', handleRoomSubmit);
  document.getElementById('guestForm').addEventListener('submit', handleGuestSubmit);
  
  // Refresh data every 30 seconds
  setInterval(() => {
    loadDashboardStats();
    const activeTab = document.querySelector('.tab-content.active').id;
    if (activeTab === 'reservationsTab') loadReservations();
    else if (activeTab === 'roomsTab') loadRooms();
    else if (activeTab === 'guestsTab') loadGuests();
    else if (activeTab === 'paymentsTab') loadPayments();
  }, 30000);
});

// Load dashboard statistics
async function loadDashboardStats() {
  try {
    const stats = await dashboardAPI.getStats();
    document.getElementById('statTotalRooms').textContent = stats.totalRooms;
    document.getElementById('statAvailableRooms').textContent = stats.availableRooms;
    document.getElementById('statOccupiedRooms').textContent = stats.occupiedRooms;
    document.getElementById('statTotalGuests').textContent = stats.totalGuests;
    document.getElementById('statTodayCheckIns').textContent = stats.todayCheckIns;
    document.getElementById('statTodayCheckOuts').textContent = stats.todayCheckOuts;
    document.getElementById('statActiveReservations').textContent = stats.activeReservations;
    document.getElementById('statMonthlyRevenue').textContent = formatCurrency(stats.monthlyRevenue);
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

// Tab switching
function switchTab(tabName) {
  // Update buttons
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Update content
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
  document.getElementById(tabName + 'Tab').classList.add('active');
  
  // Load data if needed
  if (tabName === 'reservations') loadReservations();
  else if (tabName === 'rooms') loadRooms();
  else if (tabName === 'guests') loadGuests();
  else if (tabName === 'payments') loadPayments();
}

// ============ RESERVATIONS ============

async function loadReservations() {
  try {
    const reservations = await reservationAPI.getAll();
    const tbody = document.getElementById('reservationsTableBody');
    
    if (reservations.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: var(--text-secondary);">No reservations found</td></tr>';
      return;
    }
    
    tbody.innerHTML = reservations.map(res => `
      <tr>
        <td>${res.reservation_id}</td>
        <td>${res.guest_name}</td>
        <td>${res.room_number}</td>
        <td>${formatDate(res.check_in_date)}</td>
        <td>${formatDate(res.check_out_date)}</td>
        <td>${res.num_guests}</td>
        <td>${formatCurrency(res.total_price)}</td>
        <td><span class="badge ${getStatusBadgeClass(res.status)}">${res.status}</span></td>
        <td>
          ${res.status === 'confirmed' ? `<button class="btn btn-sm btn-secondary" onclick="checkIn(${res.reservation_id})">Check-in</button>` : ''}
          ${res.status === 'checked_in' ? `<button class="btn btn-sm btn-secondary" onclick="checkOut(${res.reservation_id})">Check-out</button>` : ''}
          ${res.status === 'confirmed' ? `<button class="btn btn-sm btn-danger" onclick="cancelReservation(${res.reservation_id})">Cancel</button>` : ''}
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Failed to load reservations:', error);
    document.getElementById('reservationsTableBody').innerHTML = 
      '<tr><td colspan="9" class="alert alert-error">Failed to load reservations</td></tr>';
  }
}

async function checkIn(id) {
  if (!confirm('Check-in this reservation?')) return;
  
  try {
    await reservationAPI.checkIn(id);
    showAlert('Guest checked in successfully', 'success');
    loadReservations();
    loadDashboardStats();
  } catch (error) {
    showAlert('Failed to check-in', 'error');
  }
}

async function checkOut(id) {
  if (!confirm('Check-out this reservation?')) return;
  
  try {
    await reservationAPI.checkOut(id);
    showAlert('Guest checked out successfully', 'success');
    loadReservations();
    loadDashboardStats();
  } catch (error) {
    showAlert('Failed to check-out', 'error');
  }
}

async function cancelReservation(id) {
  if (!confirm('Cancel this reservation?')) return;
  
  try {
    await reservationAPI.cancel(id);
    showAlert('Reservation cancelled', 'success');
    loadReservations();
    loadDashboardStats();
  } catch (error) {
    showAlert('Failed to cancel reservation', 'error');
  }
}

// ============ ROOMS ============

async function loadRooms() {
  try {
    const rooms = await roomAPI.getAll();
    const tbody = document.getElementById('roomsTableBody');
    
    if (rooms.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No rooms found</td></tr>';
      return;
    }
    
    tbody.innerHTML = rooms.map(room => `
      <tr>
        <td><strong>${room.room_number}</strong></td>
        <td style="text-transform: capitalize;">${room.room_type}</td>
        <td>${formatCurrency(room.price_per_night)}</td>
        <td>👥 ${room.capacity}</td>
        <td><span class="badge ${getStatusBadgeClass(room.status)}">${room.status}</span></td>
        <td>
          <button class="btn btn-sm btn-primary" onclick="editRoom(${room.room_id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteRoom(${room.room_id})">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Failed to load rooms:', error);
    document.getElementById('roomsTableBody').innerHTML = 
      '<tr><td colspan="6" class="alert alert-error">Failed to load rooms</td></tr>';
  }
}

function openAddRoomModal() {
  currentEditId = null;
  document.getElementById('roomModalTitle').textContent = 'Add Room';
  document.getElementById('roomForm').reset();
  document.getElementById('roomId').value = '';
  document.getElementById('roomModal').classList.add('active');
}

async function editRoom(id) {
  try {
    const room = await roomAPI.getById(id);
    currentEditId = id;
    
    document.getElementById('roomModalTitle').textContent = 'Edit Room';
    document.getElementById('roomId').value = room.room_id;
    document.getElementById('roomNumber').value = room.room_number;
    document.getElementById('roomTypeInput').value = room.room_type;
    document.getElementById('roomPrice').value = room.price_per_night;
    document.getElementById('roomCapacity').value = room.capacity;
    document.getElementById('roomStatus').value = room.status;
    document.getElementById('roomDescription').value = room.description || '';
    
    document.getElementById('roomModal').classList.add('active');
  } catch (error) {
    showAlert('Failed to load room details', 'error');
  }
}

async function handleRoomSubmit(e) {
  e.preventDefault();
  
  const roomData = {
    room_number: document.getElementById('roomNumber').value,
    room_type: document.getElementById('roomTypeInput').value,
    price_per_night: parseFloat(document.getElementById('roomPrice').value),
    capacity: parseInt(document.getElementById('roomCapacity').value),
    status: document.getElementById('roomStatus').value,
    description: document.getElementById('roomDescription').value || null,
  };
  
  try {
    if (currentEditId) {
      await roomAPI.update(currentEditId, roomData);
      showAlert('Room updated successfully', 'success');
    } else {
      await roomAPI.create(roomData);
      showAlert('Room added successfully', 'success');
    }
    
    closeRoomModal();
    loadRooms();
    loadDashboardStats();
  } catch (error) {
    showAlert(error.message || 'Failed to save room', 'error');
  }
}

async function deleteRoom(id) {
  if (!confirm('Are you sure you want to delete this room?')) return;
  
  try {
    await roomAPI.delete(id);
    showAlert('Room deleted successfully', 'success');
    loadRooms();
    loadDashboardStats();
  } catch (error) {
    showAlert('Failed to delete room', 'error');
  }
}

function closeRoomModal() {
  document.getElementById('roomModal').classList.remove('active');
  document.getElementById('roomForm').reset();
  currentEditId = null;
}

// ============ GUESTS ============

async function loadGuests() {
  try {
    const guests = await guestAPI.getAll();
    const tbody = document.getElementById('guestsTableBody');
    
    if (guests.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No guests found</td></tr>';
      return;
    }
    
    tbody.innerHTML = guests.map(guest => `
      <tr>
        <td>${guest.guest_id}</td>
        <td><strong>${guest.name}</strong></td>
        <td>${guest.email}</td>
        <td>${guest.phone}</td>
        <td>${formatDate(guest.created_at)}</td>
        <td>
          <button class="btn btn-sm btn-primary" onclick="editGuest(${guest.guest_id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteGuest(${guest.guest_id})">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Failed to load guests:', error);
    document.getElementById('guestsTableBody').innerHTML = 
      '<tr><td colspan="6" class="alert alert-error">Failed to load guests</td></tr>';
  }
}

function openAddGuestModal() {
  currentEditId = null;
  document.getElementById('guestModalTitle').textContent = 'Add Guest';
  document.getElementById('guestForm').reset();
  document.getElementById('guestId').value = '';
  document.getElementById('guestModal').classList.add('active');
}

async function editGuest(id) {
  try {
    const guest = await guestAPI.getById(id);
    currentEditId = id;
    
    document.getElementById('guestModalTitle').textContent = 'Edit Guest';
    document.getElementById('guestId').value = guest.guest_id;
    document.getElementById('guestNameInput').value = guest.name;
    document.getElementById('guestEmailInput').value = guest.email;
    document.getElementById('guestPhoneInput').value = guest.phone;
    document.getElementById('guestAddressInput').value = guest.address || '';
    document.getElementById('guestIdNumberInput').value = guest.id_number || '';
    
    document.getElementById('guestModal').classList.add('active');
  } catch (error) {
    showAlert('Failed to load guest details', 'error');
  }
}

async function handleGuestSubmit(e) {
  e.preventDefault();
  
  const guestData = {
    name: document.getElementById('guestNameInput').value,
    email: document.getElementById('guestEmailInput').value,
    phone: document.getElementById('guestPhoneInput').value,
    address: document.getElementById('guestAddressInput').value || null,
    id_number: document.getElementById('guestIdNumberInput').value || null,
  };
  
  try {
    if (currentEditId) {
      await guestAPI.update(currentEditId, guestData);
      showAlert('Guest updated successfully', 'success');
    } else {
      await guestAPI.create(guestData);
      showAlert('Guest added successfully', 'success');
    }
    
    closeGuestModal();
    loadGuests();
    loadDashboardStats();
  } catch (error) {
    showAlert(error.message || 'Failed to save guest', 'error');
  }
}

async function deleteGuest(id) {
  if (!confirm('Are you sure you want to delete this guest? This will also delete all their reservations.')) return;
  
  try {
    await guestAPI.delete(id);
    showAlert('Guest deleted successfully', 'success');
    loadGuests();
    loadDashboardStats();
  } catch (error) {
    showAlert('Failed to delete guest', 'error');
  }
}

function closeGuestModal() {
  document.getElementById('guestModal').classList.remove('active');
  document.getElementById('guestForm').reset();
  currentEditId = null;
}

// ============ PAYMENTS ============

async function loadPayments() {
  try {
    const payments = await paymentAPI.getAll();
    const tbody = document.getElementById('paymentsTableBody');
    
    if (payments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-secondary);">No payments found</td></tr>';
      return;
    }
    
    tbody.innerHTML = payments.map(payment => `
      <tr>
        <td>${payment.payment_id}</td>
        <td>#${payment.reservation_id}</td>
        <td>${payment.guest_name}</td>
        <td><strong>${formatCurrency(payment.amount)}</strong></td>
        <td style="text-transform: capitalize;">${payment.payment_method.replace('_', ' ')}</td>
        <td>${formatDate(payment.payment_date)}</td>
        <td><span class="badge ${getStatusBadgeClass(payment.status)}">${payment.status}</span></td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Failed to load payments:', error);
    document.getElementById('paymentsTableBody').innerHTML = 
      '<tr><td colspan="7" class="alert alert-error">Failed to load payments</td></tr>';
  }
}

// Close modals on outside click
document.getElementById('roomModal').addEventListener('click', (e) => {
  if (e.target.id === 'roomModal') closeRoomModal();
});

document.getElementById('guestModal').addEventListener('click', (e) => {
  if (e.target.id === 'guestModal') closeGuestModal();
});

function openAddReservationModal() {
  showAlert('To create a reservation, please use the User Portal', 'info');
}

