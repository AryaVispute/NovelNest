/* admin.js - Admin functionality */
import { DEMO, showModal, formatDate, getDueStatus, exportToCSV } from './app.js';

export function loadReports() {
  // Most issued books
  const bookCounts = {};
  DEMO.issued.forEach(issue => {
    bookCounts[issue.book_id] = (bookCounts[issue.book_id] || 0) + 1;
  });
  
  const mostIssuedBooks = Object.entries(bookCounts)
    .map(([bookId, count]) => {
      const book = DEMO.books.find(b => b.book_id === Number(bookId)) || {};
      return {
        title: book.title || 'Unknown Book',
        count: count
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Top students
  const studentCounts = {};
  DEMO.issued.forEach(issue => {
    studentCounts[issue.user_id] = (studentCounts[issue.user_id] || 0) + 1;
  });
  
  const topStudents = Object.entries(studentCounts)
    .map(([userId, count]) => {
      const student = DEMO.students.find(s => s.user_id === Number(userId)) || {};
      return {
        name: student.full_name || 'Unknown Student',
        count: count
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Update tables
  updateTable('#most-books tbody', mostIssuedBooks, 'title', 'count');
  updateTable('#top-students tbody', topStudents, 'name', 'count');
  updateTable('#most-books-2 tbody', mostIssuedBooks, 'title', 'count');
  updateTable('#top-students-2 tbody', topStudents, 'name', 'count');

  // Setup CSV export
  document.getElementById('export-csv')?.addEventListener('click', () => {
    exportToCSV(mostIssuedBooks, 'most_issued_books.csv');
  });
  
  document.getElementById('export-csv-2')?.addEventListener('click', () => {
    exportToCSV(mostIssuedBooks, 'library_reports.csv');
  });
}

function updateTable(selector, data, nameField, countField) {
  const tbody = document.querySelector(selector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  data.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item[nameField]}</td>
      <td class="text-right"><strong>${item[countField]}</strong></td>
    `;
    tbody.appendChild(tr);
  });
}

export function loadManageBooks(tbodySelector = '#admin-books tbody') {
  const tbody = document.querySelector(tbodySelector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  DEMO.books.forEach(book => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${book.book_id}</td>
      <td>
        <div>
          <strong>${book.title}</strong>
          <div class="small" style="color: var(--text-muted);">${book.author}</div>
        </div>
      </td>
      <td><span class="badge badge-primary">${book.category}</span></td>
      <td>${book.quantity}</td>
      <td>
        <div class="d-flex gap-1">
          <button class="btn btn-primary btn-sm btn-edit" data-id="${book.book_id}">
            Edit
          </button>
          <button class="btn btn-error btn-sm btn-delete" data-id="${book.book_id}">
            Delete
          </button>
        </div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  // Edit book
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookId = Number(btn.dataset.id);
      const book = DEMO.books.find(b => b.book_id === bookId);
      
      showModal(
        `Edit "${book.title}"`,
        `
        <div class="form-group">
          <label>Title</label>
          <input type="text" class="form-control" id="edit-title" value="${book.title}">
        </div>
        <div class="form-group">
          <label>Author</label>
          <input type="text" class="form-control" id="edit-author" value="${book.author}">
        </div>
        <div class="form-group">
          <label>Category</label>
          <select class="form-select" id="edit-category">
            ${DEMO.categories.map(cat => 
              `<option value="${cat}" ${cat === book.category ? 'selected' : ''}>${cat}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Quantity</label>
          <input type="number" class="form-control" id="edit-quantity" value="${book.quantity}" min="0">
        </div>
        `,
        () => {
          book.title = document.getElementById('edit-title').value;
          book.author = document.getElementById('edit-author').value;
          book.category = document.getElementById('edit-category').value;
          book.quantity = parseInt(document.getElementById('edit-quantity').value);
          
          showModal(
            'Book Updated',
            '<p>Book details have been updated successfully.</p>',
            () => loadManageBooks(tbodySelector)
          );
        }
      );
    });
  });
  
  // Delete book
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookId = Number(btn.dataset.id);
      const book = DEMO.books.find(b => b.book_id === bookId);
      
      showModal(
        `Delete "${book.title}"`,
        `<p>Are you sure you want to delete this book?</p>
         <p style="color: var(--error); font-size: 0.9rem;">This action cannot be undone.</p>`,
        () => {
          const index = DEMO.books.findIndex(b => b.book_id === bookId);
          DEMO.books.splice(index, 1);
          
          showModal(
            'Book Deleted',
            '<p>The book has been deleted successfully.</p>',
            () => loadManageBooks(tbodySelector)
          );
        }
      );
    });
  });
}

export function loadManageStudents(tbodySelector = '#admin-students tbody') {
  const tbody = document.querySelector(tbodySelector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  DEMO.students.forEach(student => {
    const issuedCount = DEMO.issued.filter(issue => issue.user_id === student.user_id).length;
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${student.user_id}</td>
      <td>
        <div>
          <strong>${student.full_name}</strong>
          <div class="small" style="color: var(--text-muted);">${student.email}</div>
        </div>
      </td>
      <td>${student.student_id}</td>
      <td><span class="badge badge-primary">${student.department}</span></td>
      <td>${issuedCount}</td>
      <td>
        <button class="btn btn-primary btn-sm btn-edit-student" data-id="${student.user_id}">
          Edit
        </button>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  // Edit student
  document.querySelectorAll('.btn-edit-student').forEach(btn => {
    btn.addEventListener('click', () => {
      const userId = Number(btn.dataset.id);
      const student = DEMO.students.find(s => s.user_id === userId);
      
      showModal(
        `Edit "${student.full_name}"`,
        `
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" class="form-control" id="edit-name" value="${student.full_name}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" class="form-control" id="edit-email" value="${student.email}">
        </div>
        <div class="form-group">
          <label>Department</label>
          <select class="form-select" id="edit-department">
            ${DEMO.categories.map(dept => 
              `<option value="${dept}" ${dept === student.department ? 'selected' : ''}>${dept}</option>`
            ).join('')}
          </select>
        </div>
        `,
        () => {
          student.full_name = document.getElementById('edit-name').value;
          student.email = document.getElementById('edit-email').value;
          student.department = document.getElementById('edit-department').value;
          
          showModal(
            'Student Updated',
            '<p>Student details have been updated successfully.</p>',
            () => loadManageStudents(tbodySelector)
          );
        }
      );
    });
  });
}

export function loadIssuedBooks(tbodySelector = '#admin-issued tbody') {
  const tbody = document.querySelector(tbodySelector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  DEMO.issued.forEach(issue => {
    const book = DEMO.books.find(b => b.book_id === issue.book_id) || {};
    const student = DEMO.students.find(s => s.user_id === issue.user_id) || {};
    const dueStatus = issue.status === 'Issued' ? getDueStatus(issue.due_date) : null;
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${issue.issue_id}</td>
      <td>
        <div>
          <strong>${book.title || 'Unknown Book'}</strong>
          <div class="small" style="color: var(--text-muted);">${book.author || 'Unknown Author'}</div>
        </div>
      </td>
      <td>${student.full_name || 'Unknown Student'}</td>
      <td>${formatDate(issue.issue_date)}</td>
      <td>${formatDate(issue.due_date)}</td>
      <td>
        ${issue.status === 'Issued' && dueStatus ?
          `<span class="badge ${dueStatus.class}">${dueStatus.status}</span>` :
          `<span class="badge ${issue.status === 'Returned' ? 'badge-success' : 'badge-primary'}">${issue.status}</span>`
        }
      </td>
      <td>
        ${issue.status === 'Issued' ?
          `<button class="btn btn-success btn-sm btn-return" data-id="${issue.issue_id}">
            Mark Returned
          </button>` :
          `<span style="color: var(--text-muted);">Returned</span>`
        }
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  // Mark as returned
  document.querySelectorAll('.btn-return').forEach(btn => {
    btn.addEventListener('click', () => {
      const issueId = Number(btn.dataset.id);
      const issue = DEMO.issued.find(i => i.issue_id === issueId);
      
      showModal(
        'Mark as Returned',
        '<p>Are you sure you want to mark this book as returned?</p>',
        () => {
          issue.status = 'Returned';
          issue.return_date = new Date().toISOString().slice(0, 10);
          
          const book = DEMO.books.find(b => b.book_id === issue.book_id);
          if (book) book.quantity++;
          
          showModal(
            'Book Returned',
            '<p>The book has been marked as returned.</p>',
            () => loadIssuedBooks(tbodySelector)
          );
        }
      );
    });
  });
}

export function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active class from all tabs and contents
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Add active class to clicked tab
      tab.classList.add('active');
      
      // Show corresponding content
      const tabId = tab.getAttribute('data-tab');
      const content = document.getElementById(tabId);
      if (content) content.classList.add('active');
    });
  });
}