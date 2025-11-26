// public/js/user.js
// User portal functionality

let selectedRoom = null;
let searchParams = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setMinDates();
  loadAllRooms();
  
  document.getElementById('searchForm').addEventListener('submit', handleSearch);
  document.getElementById('bookingForm').addEventListener('submit', handleBooking);
});

// Set minimum dates to today
function setMinDates() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('checkInDate').min = today;
  document.getElementById('checkOutDate').min = today;
  
  document.getElementById('checkInDate').addEventListener('change', (e) => {
    document.getElementById('checkOutDate').min = e.target.value;
  });
}

// Load all rooms
async function loadAllRooms() {
  try {
    const rooms = await roomAPI.getAll({ status: 'available' });
    displayRooms(rooms);
  } catch (error) {
    document.getElementById('roomsList').innerHTML = 
      '<div class="alert alert-error">Failed to load rooms. Please try again.</div>';
  }
}

// Handle search
async function handleSearch(e) {
  e.preventDefault();
  
  const checkIn = document.getElementById('checkInDate').value;
  const checkOut = document.getElementById('checkOutDate').value;
  const roomType = document.getElementById('roomType').value;

  if (!checkIn || !checkOut) {
    showAlert('Please select check-in and check-out dates', 'error');
    return;
  }

  if (new Date(checkOut) <= new Date(checkIn)) {
    showAlert('Check-out date must be after check-in date', 'error');
    return;
  }

  searchParams = { check_in: checkIn, check_out: checkOut };
  if (roomType) searchParams.room_type = roomType;

  try {
    document.getElementById('roomsList').innerHTML = '<div class="loading">Searching...</div>';
    const rooms = await roomAPI.getAvailable(searchParams);
    displayRooms(rooms);
    
    if (rooms.length === 0) {
      showAlert('No rooms available for selected dates', 'info');
    }
  } catch (error) {
    showAlert('Failed to search rooms', 'error');
    document.getElementById('roomsList').innerHTML = 
      '<div class="alert alert-error">Failed to search rooms. Please try again.</div>';
  }
}

// Display rooms
function displayRooms(rooms) {
  const container = document.getElementById('roomsList');
  
  if (rooms.length === 0) {
    container.innerHTML = '<div class="alert alert-info">No rooms available</div>';
    return;
  }

  const roomIcons = {
    single: '🛏️',
    double: '🛏️🛏️',
    suite: '✨',
    deluxe: '💎',
    presidential: '👑'
  };

  container.innerHTML = rooms.map(room => `
    <div class="room-card">
      <div class="room-card-image">
        ${roomIcons[room.room_type] || '🏨'}
      </div>
      <div class="room-card-body">
        <h3 class="room-card-title">Room ${room.room_number}</h3>
        <p class="room-card-type">${room.room_type}</p>
        <div class="room-card-price">${formatCurrency(room.price_per_night)}/night</div>
        <div class="room-card-details">
          <span>👥 ${room.capacity} guests</span>
          <span class="badge ${getStatusBadgeClass(room.status)}">${room.status}</span>
        </div>
        ${room.description ? `<p style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 1rem;">${room.description}</p>` : ''}
        <button class="btn btn-primary" style="width: 100%;" onclick="openBookingModal(${room.room_id})">
          Book Now
        </button>
      </div>
    </div>
  `).join('');
}

// Open booking modal
async function openBookingModal(roomId) {
  try {
    const room = await roomAPI.getById(roomId);
    selectedRoom = room;
    
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    
    if (!checkIn || !checkOut) {
      showAlert('Please select check-in and check-out dates first', 'warning');
      return;
    }

    // Calculate nights and total
    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    const total = room.price_per_night * nights;

    // Update modal
    document.getElementById('selectedRoomId').value = room.room_id;
    document.getElementById('selectedRoomInfo').innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h4 style="margin-bottom: 0.25rem;">Room ${room.room_number} - ${room.room_type}</h4>
          <p style="color: var(--text-secondary); font-size: 0.875rem; margin: 0;">
            ${formatDate(checkIn)} - ${formatDate(checkOut)} (${nights} night${nights > 1 ? 's' : ''})
          </p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.875rem; color: var(--text-secondary);">
            ${formatCurrency(room.price_per_night)} × ${nights} nights
          </div>
          <div style="font-size: 1.25rem; font-weight: 700; color: var(--primary-color);">
            ${formatCurrency(total)}
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('totalPrice').textContent = formatCurrency(total);
    document.getElementById('numGuests').max = room.capacity;
    
    document.getElementById('bookingModal').classList.add('active');
  } catch (error) {
    showAlert('Failed to load room details', 'error');
  }
}

// Close booking modal
function closeBookingModal() {
  document.getElementById('bookingModal').classList.remove('active');
  document.getElementById('bookingForm').reset();
  selectedRoom = null;
}

// Handle booking
async function handleBooking(e) {
  e.preventDefault();
  
  const checkIn = document.getElementById('checkInDate').value;
  const checkOut = document.getElementById('checkOutDate').value;
  const roomId = document.getElementById('selectedRoomId').value;
  
  // Guest data
  const guestData = {
    name: document.getElementById('guestName').value,
    email: document.getElementById('guestEmail').value,
    phone: document.getElementById('guestPhone').value,
    address: document.getElementById('guestAddress').value || null,
    id_number: document.getElementById('guestIdNumber').value || null,
  };

  try {
    // Create or find guest
    const guest = await guestAPI.create(guestData);
    const guestId = guest.guest_id;

    // Create reservation
    const reservationData = {
      guest_id: guestId,
      room_id: parseInt(roomId),
      check_in_date: checkIn,
      check_out_date: checkOut,
      num_guests: parseInt(document.getElementById('numGuests').value),
      special_requests: document.getElementById('specialRequests').value || null,
    };

    const reservation = await reservationAPI.create(reservationData);

    // Create payment
    const paymentData = {
      reservation_id: reservation.reservation_id,
      amount: reservation.total_price,
      payment_method: document.getElementById('paymentMethod').value,
      transaction_id: `TXN-${Date.now()}`,
    };

    await paymentAPI.create(paymentData);

    // Success
    showAlert('Booking confirmed successfully!', 'success');
    closeBookingModal();
    
    // Show confirmation
    setTimeout(() => {
      alert(`Booking Confirmed!\n\nReservation ID: ${reservation.reservation_id}\nTotal: ${formatCurrency(reservation.total_price)}\n\nThank you for choosing Grand Hotel!`);
      location.reload();
    }, 500);

  } catch (error) {
    showAlert(error.message || 'Booking failed. Please try again.', 'error');
  }
}

// Close modal on outside click
document.getElementById('bookingModal').addEventListener('click', (e) => {
  if (e.target.id === 'bookingModal') {
    closeBookingModal();
  }
});

