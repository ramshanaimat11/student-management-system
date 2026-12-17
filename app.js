// Auth Guard
if (localStorage.getItem('sms_admin_logged_in') !== 'true') {
  window.location.href = 'login.html';
}

const API_URL = '/api/students';
const STORAGE_KEY = 'sms_students_v1';
const IS_LOCAL = window.location.protocol === 'file:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const defaultStudents = [
  { id: 1, roll_no: 'BCS-2023-001', full_name: 'Ali Ahmed', email: 'ali.ahmed@university.edu.pk', phone: '0300-1234567', gender: 'Male', dob: '2003-04-12', department: 'Computer Science', semester: '5th', cgpa: '3.65', address: 'Johar Town, Lahore' },
  { id: 2, roll_no: 'BCS-2023-002', full_name: 'Ayesha Khan', email: 'ayesha.khan@university.edu.pk', phone: '0321-9876543', gender: 'Female', dob: '2003-08-25', department: 'Software Engineering', semester: '5th', cgpa: '3.82', address: 'Gulberg III, Lahore' },
  { id: 3, roll_no: 'BIT-2024-014', full_name: 'Usman Tariq', email: 'usman.tariq@university.edu.pk', phone: '0333-4567890', gender: 'Male', dob: '2004-01-19', department: 'Information Technology', semester: '3rd', cgpa: '3.15', address: 'Model Town, Lahore' },
  { id: 4, roll_no: 'BCS-2022-045', full_name: 'Fatima Zahra', email: 'fatima.z@university.edu.pk', phone: '0345-1122334', gender: 'Female', dob: '2002-11-05', department: 'Data Science', semester: '7th', cgpa: '3.91', address: 'DHA Phase 5, Lahore' },
  { id: 5, roll_no: 'BEE-2024-008', full_name: 'Hamza Raza', email: 'hamza.raza@university.edu.pk', phone: '0301-7788990', gender: 'Male', dob: '2004-06-30', department: 'Electrical Engineering', semester: '3rd', cgpa: '2.95', address: 'Wapda Town, Lahore' }
];

function getLocalStudents() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStudents));
    return [...defaultStudents];
  }
  return JSON.parse(saved);
}

function saveLocalStudents(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function showAlert(message, type = 'success') {
  const icon = type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-triangle' : 'info-circle';
  $('#alertContainer').html(`
    <div class="alert alert-${type} alert-dismissible fade show shadow-sm rounded-3" role="alert">
      <i class="bi bi-${icon} me-2"></i>${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `);
  setTimeout(() => $('.alert').alert('close'), 3500);
}

function formatDate(dateVal) {
  return dateVal ? String(dateVal).split('T')[0] : '';
}

function escapeSql(str) {
  return String(str ?? '').replace(/'/g, "''");
}

function updateStats(list) {
  $('#statTotal').text(list.length);
  const avg = list.length ? list.reduce((sum, s) => sum + (parseFloat(s.cgpa) || 0), 0) / list.length : 0;
  $('#statAvgCgpa').text(avg.toFixed(2));
  const depts = new Set(list.map(s => s.department).filter(Boolean));
  $('#statDepts').text(depts.size);
  const honor = list.filter(s => parseFloat(s.cgpa) >= 3.5).length;
  $('#statHonor').text(honor);
}

$(document).ready(function () {
  const studentModal = new bootstrap.Modal(document.getElementById('studentModal'));
  const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
  let deleteTargetId = null;
  let currentStudents = [];

  // Show Mode Badge
  if (IS_LOCAL) {
    $('#modeBadge').html('<i class="bi bi-laptop me-1"></i> Local Demo Mode');
  } else {
    $('#modeBadge').html('<i class="bi bi-cloud-check me-1"></i> Neon Live DB');
  }

  // Logout
  $('#btnLogout').on('click', function () {
    localStorage.removeItem('sms_admin_logged_in');
    window.location.href = 'login.html';
  });

  // DataTable
  const table = $('#studentTable').DataTable({
    data: [],
    responsive: true,
    pageLength: 5,
    lengthMenu: [5, 10, 25, 50],
    columns: [
      { data: 'roll_no', className: 'fw-semibold text-primary' },
      { data: 'full_name', className: 'fw-medium' },
      { data: 'email' },
      { data: 'phone' },
      {
        data: 'gender',
        render: data => `<span class="badge bg-${data === 'Female' ? 'info-subtle text-info' : 'secondary-subtle text-secondary'} rounded-pill px-2">${data}</span>`
      },
      { data: 'dob', render: data => formatDate(data) },
      { data: 'department' },
      { data: 'semester' },
      {
        data: 'cgpa',
        render: data => {
          const val = parseFloat(data) || 0;
          const cls = val >= 3.5 ? 'bg-success-subtle text-success' : val >= 3.0 ? 'bg-primary-subtle text-primary' : 'bg-warning-subtle text-warning';
          return `<span class="badge ${cls} rounded-pill px-2">${val.toFixed(2)}</span>`;
        }
      },
      { data: 'address' },
      {
        data: null,
        orderable: false,
        searchable: false,
        className: 'text-center text-nowrap',
        render: (data, type, row) => `
          <button class="btn btn-sm btn-outline-primary rounded-2 btn-edit me-1" data-id="${row.id}" title="Edit">
            <i class="bi bi-pencil-square"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger rounded-2 btn-delete" data-id="${row.id}" title="Delete">
            <i class="bi bi-trash"></i>
          </button>
        `
      }
    ]
  });

  async function loadStudents() {
    if (IS_LOCAL) {
      currentStudents = getLocalStudents();
    } else {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('API Error');
        currentStudents = await res.json();
      } catch (err) {
        showAlert('Could not connect to Neon API. Showing local data.', 'warning');
        currentStudents = getLocalStudents();
      }
    }
    table.clear().rows.add(currentStudents).draw();
    updateStats(currentStudents);
  }

  loadStudents();

  // Add Modal
  $('#btnAddStudent').on('click', function () {
    $('#studentForm')[0].reset();
    $('#studentForm').removeClass('was-validated');
    $('#studentId').val('');
    $('#studentModalLabel').text('Add New Student');
    $('#btnSaveStudent').html('<i class="bi bi-save me-1"></i> Save Student');
    studentModal.show();
  });

  // Save (Create / Update)
  $('#studentForm').on('submit', async function (e) {
    e.preventDefault();
    if (!this.checkValidity()) {
      $(this).addClass('was-validated');
      return;
    }

    const id = $('#studentId').val();
    const payload = {
      id: id ? Number(id) : Date.now(),
      roll_no: $('#rollNo').val().trim(),
      full_name: $('#fullName').val().trim(),
      email: $('#email').val().trim(),
      phone: $('#phone').val().trim(),
      gender: $('#gender').val(),
      dob: $('#dob').val(),
      department: $('#department').val(),
      semester: $('#semester').val(),
      cgpa: parseFloat($('#cgpa').val()).toFixed(2),
      address: $('#address').val().trim()
    };

    if (IS_LOCAL) {
      const list = getLocalStudents();
      if (id) {
        const idx = list.findIndex(s => Number(s.id) === Number(id));
        if (idx !== -1) list[idx] = payload;
      } else {
        list.unshift(payload);
      }
      saveLocalStudents(list);
    } else {
      const res = await fetch(API_URL, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json();
        showAlert(`Error: ${err.error || 'Operation failed'}`, 'danger');
        return;
      }
    }

    await loadStudents();
    studentModal.hide();
    showAlert(id ? `Student <strong>${payload.full_name}</strong> updated!` : `Student <strong>${payload.full_name}</strong> added!`, id ? 'info' : 'success');
  });

  // Edit Modal
  $('#studentTable tbody').on('click', '.btn-edit', function () {
    const id = Number($(this).data('id'));
    const s = currentStudents.find(x => Number(x.id) === id);
    if (!s) return;

    $('#studentForm').removeClass('was-validated');
    $('#studentId').val(s.id);
    $('#rollNo').val(s.roll_no);
    $('#fullName').val(s.full_name);
    $('#email').val(s.email);
    $('#phone').val(s.phone);
    $('#gender').val(s.gender);
    $('#dob').val(formatDate(s.dob));
    $('#department').val(s.department);
    $('#semester').val(s.semester);
    $('#cgpa').val(s.cgpa);
    $('#address').val(s.address);

    $('#studentModalLabel').text('Edit Student Record');
    $('#btnSaveStudent').html('<i class="bi bi-arrow-repeat me-1"></i> Update Student');
    studentModal.show();
  });

  // Delete Modal
  $('#studentTable tbody').on('click', '.btn-delete', function () {
    deleteTargetId = Number($(this).data('id'));
    const s = currentStudents.find(x => Number(x.id) === deleteTargetId);
    if (!s) return;
    $('#deleteStudentName').text(`${s.full_name} (${s.roll_no})`);
    deleteModal.show();
  });

  // Confirm Delete
  $('#btnConfirmDelete').on('click', async function () {
    if (!deleteTargetId) return;

    if (IS_LOCAL) {
      const list = getLocalStudents().filter(s => Number(s.id) !== deleteTargetId);
      saveLocalStudents(list);
    } else {
      await fetch(`${API_URL}?id=${deleteTargetId}`, { method: 'DELETE' });
    }

    await loadStudents();
    deleteModal.hide();
    showAlert('Student record deleted.', 'danger');
    deleteTargetId = null;
  });

  // Export SQL
  $('#btnExportSql').on('click', function () {
    let sql = `CREATE TABLE IF NOT EXISTS students (\n  id SERIAL PRIMARY KEY,\n  roll_no VARCHAR(20) NOT NULL UNIQUE,\n  full_name VARCHAR(100) NOT NULL,\n  email VARCHAR(100) NOT NULL UNIQUE,\n  phone VARCHAR(20) NOT NULL,\n  gender VARCHAR(10) NOT NULL,\n  dob DATE NOT NULL,\n  department VARCHAR(50) NOT NULL,\n  semester VARCHAR(20) NOT NULL,\n  cgpa DECIMAL(3,2) NOT NULL,\n  address TEXT NOT NULL\n);\n\n`;
    currentStudents.forEach(s => {
      sql += `INSERT INTO students (roll_no, full_name, email, phone, gender, dob, department, semester, cgpa, address) VALUES ('${escapeSql(s.roll_no)}', '${escapeSql(s.full_name)}', '${escapeSql(s.email)}', '${escapeSql(s.phone)}', '${escapeSql(s.gender)}', '${formatDate(s.dob)}', '${escapeSql(s.department)}', '${escapeSql(s.semester)}', ${s.cgpa}, '${escapeSql(s.address)}');\n`;
    });
    const blob = new Blob([sql], { type: 'application/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_export.sql';
    a.click();
    URL.revokeObjectURL(url);
    showAlert('SQL file downloaded!', 'success');
  });
});