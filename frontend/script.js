const API_URL = 'http://localhost:5000/api';

// ====== Registration Form Logic ======
const form = document.getElementById('registrationForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      eventName: document.getElementById('eventName').value,
      organization: document.getElementById('organization').value.trim()
    };

    // Frontend validation
    if (!/^\d{10}$/.test(data.phone)) {
      showMessage('Phone must be 10 digits', 'error');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (result.success) {
        showMessage(result.message, 'success');
        form.reset();
      } else {
        showMessage(result.message, 'error');
      }
    } catch (err) {
      showMessage('Server error. Please try again.', 'error');
    }
  });
}

function showMessage(msg, type) {
  const div = document.getElementById('responseMessage');
  div.textContent = msg;
  div.className = type;
}

// ====== Admin Login Logic ======
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const result = await res.json();
      if (result.success) {
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        initAdminPanel();
      } else {
        document.getElementById('loginMessage').textContent = result.message;
        document.getElementById('loginMessage').style.color = 'red';
      }
    } catch (err) {
      document.getElementById('loginMessage').textContent = 'Server error. Please try again.';
      document.getElementById('loginMessage').style.color = 'red';
    }
  });
}

function initAdminPanel() {
  loadAttendees();
  document.getElementById('refreshBtn').addEventListener('click', loadAttendees);
}

async function loadAttendees() {
  const attendeeList = document.getElementById('attendeeList');
  try {
    const res = await fetch(`${API_URL}/participants`);
    const result = await res.json();
    document.getElementById('totalCount').textContent = result.count;

    attendeeList.innerHTML = '';
    result.data.forEach((p, index) => {
      const row = `
        <tr>
          <td>${index + 1}</td>
          <td>${p.fullName}</td>
          <td>${p.email}</td>
          <td>${p.phone}</td>
          <td>${p.eventName}</td>
          <td>${p.organization}</td>
          <td>${new Date(p.registeredAt).toLocaleString()}</td>
          <td><button class="delete-btn" onclick="deleteAttendee('${p._id}')">Delete</button></td>
        </tr>
      `;
      attendeeList.innerHTML += row;
    });
  } catch (err) {
    alert('Error loading attendees');
  }
}

async function deleteAttendee(id) {
  if (!confirm('Are you sure you want to delete this attendee?')) return;
  await fetch(`${API_URL}/participants/${id}`, { method: 'DELETE' });
  loadAttendees();
}