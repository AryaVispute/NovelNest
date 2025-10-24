/* app.js - Shared utilities and demo data */
export const DEMO = {
  books: [
    { 
      book_id: 1, 
      title: "Database Management Systems", 
      author: "Korth", 
      category: "CS", 
      quantity: 5, 
      isbn: "978-0072465631",
      published_year: 2020
    },
    { 
      book_id: 2, 
      title: "Introduction to Algorithms", 
      author: "Cormen", 
      category: "CS", 
      quantity: 2, 
      isbn: "978-0262033848",
      published_year: 2022
    },
    { 
      book_id: 3, 
      title: "Operating System Concepts", 
      author: "Silberschatz", 
      category: "CS", 
      quantity: 0, 
      isbn: "978-1119800363",
      published_year: 2021
    },
    { 
      book_id: 4, 
      title: "Computer Networks", 
      author: "Tanenbaum", 
      category: "CS", 
      quantity: 3, 
      isbn: "978-0132126953",
      published_year: 2023
    },
    { 
      book_id: 5, 
      title: "Web Development with React", 
      author: "Wes Bos", 
      category: "IT", 
      quantity: 4, 
      isbn: "978-1234567890",
      published_year: 2022
    },
    { 
      book_id: 6, 
      title: "Machine Learning Basics", 
      author: "Andrew Ng", 
      category: "AI-ML", 
      quantity: 2, 
      isbn: "978-0984567890",
      published_year: 2021
    }
  ],
  students: [
    {
      user_id: 1,
      full_name: "Teresa Nair",
      student_id: "ANIT2025001",
      email: "teresa@gmail.com",
      department: "AI-ML",
      phone: "+91 98765 43210",
      join_date: "2024-08-15"
    },
    { 
      user_id: 2, 
      full_name: "Arya Vispute", 
      student_id: "ANIT2025002", 
      email: "arya@gmail.com", 
      department: "CS",
      phone: "+91 98765 43211",
      join_date: "2024-08-15"
    },
    { 
      user_id: 3, 
      full_name: "Alex Johnson", 
      student_id: "ANIT2025003", 
      email: "alex@gmail.com", 
      department: "IT",
      phone: "+91 98765 43212",
      join_date: "2024-08-20"
    }
  ],
  issued: [
    {
      issue_id: 1,
      user_id: 1,
      book_id: 1,
      issue_date: "2025-10-01",
      due_date: "2025-10-15",
      return_date: null,
      status: "Issued",
      fine: 0
    },
    {
      issue_id: 2,
      user_id: 1,
      book_id: 2,
      issue_date: "2025-09-20",
      due_date: "2025-10-04",
      return_date: "2025-10-02",
      status: "Returned",
      fine: 0
    },
    {
      issue_id: 3,
      user_id: 2,
      book_id: 2,
      issue_date: "2025-09-25",
      due_date: "2025-10-09",
      return_date: null,
      status: "Issued",
      fine: 0
    }
  ],
  categories: ["CS", "IT", "AI-ML", "SE", "ECE", "ME", "CE"]
};

/* Modal helper */
export function showModal(title, content, onConfirm, onCancel = null) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <h3 class="modal-title">${title}</h3>
    <div class="modal-content">${content}</div>
    <div class="modal-actions">
      <button class="btn btn-outline" id="modal-cancel">Cancel</button>
      <button class="btn btn-primary" id="modal-confirm">Confirm</button>
    </div>
  `;
  
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  
  document.getElementById('modal-cancel').onclick = () => {
    if (onCancel) onCancel();
    document.body.removeChild(backdrop);
  };
  
  document.getElementById('modal-confirm').onclick = () => {
    if (onConfirm) onConfirm();
    document.body.removeChild(backdrop);
  };
  
  backdrop.onclick = (e) => {
    if (e.target === backdrop) {
      if (onCancel) onCancel();
      document.body.removeChild(backdrop);
    }
  };
}

/* CSV Export */
export function exportToCSV(data, filename = 'export.csv') {
  if (!data || !data.length) {
    if (window.modalSystem) {
      modalSystem.warning('No Data', 'No data to export');
    } else {
      alert('No data to export');
    }
    return;
  }
  
  const headers = Object.keys(data[0]);
  const csv = [headers.join(',')]
    .concat(data.map(row => 
      headers.map(field => 
        `"${String(row[field] || '').replace(/"/g, '""')}"`
      ).join(',')
    ))
    .join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* Date formatting */
export function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric' 
  });
}

/* Due date status */
export function getDueStatus(dueDate) {
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { status: 'Overdue', days: Math.abs(diffDays), class: 'badge-error' };
  } else if (diffDays <= 3) {
    return { status: 'Due Soon', days: diffDays, class: 'badge-warning' };
  } else {
    return { status: 'On Track', days: diffDays, class: 'badge-success' };
  }
}

/* Search utilities */
export function searchBooks(query, books) {
  if (!query) return books;
  const lowerQuery = query.toLowerCase();
  return books.filter(book => 
    book.title.toLowerCase().includes(lowerQuery) ||
    book.author.toLowerCase().includes(lowerQuery) ||
    book.category.toLowerCase().includes(lowerQuery)
  );
}

export function filterBooks(category, books) {
  if (!category) return books;
  return books.filter(book => book.category === category);
}

/* Auth simulation */
export const AuthDemo = {
  currentUser: null,
  login(email, password) {
    const user = DEMO.students.find(s => s.email === email);
    if (!user) throw new Error('Invalid credentials');
    this.currentUser = user;
    return user;
  },
  logout() {
    this.currentUser = null;
  }
};