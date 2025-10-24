/* student.js - Student functionality */
import { DEMO, showModal, formatDate, getDueStatus, searchBooks, filterBooks } from './app.js';
import { getCurrentUser, requireAuth } from './auth.js';

export function setGreeting(navId = 'navbar-greeting', welcomeId = 'welcome') {
  const user = getCurrentUser();
  const name = user?.full_name || 'Student';
  const navEl = document.getElementById(navId);
  if (navEl) navEl.textContent = `Hello, ${name.split(' ')[0]}`;
  const welcomeEl = document.getElementById(welcomeId);
  if (welcomeEl) welcomeEl.textContent = `Welcome back, ${name}`;
}

export function updateAvatar() {
  const user = getCurrentUser();
  const avatar = document.querySelector('.avatar');
  if (avatar && user) {
    avatar.textContent = user.full_name.charAt(0).toUpperCase();
  }
}

export function loadBooksTable(tableBodySelector = '#books-table tbody', books = DEMO.books) {
  const tbody = document.querySelector(tableBodySelector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  if (books.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center" style="padding: 40px; color: var(--text-muted);">
          No books found
        </td>
      </tr>
    `;
    return;
  }
  
  books.forEach(book => {
    const tr = document.createElement('tr');
    const available = book.quantity > 0;
    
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
        ${available ? 
          `<button class="btn btn-primary btn-sm btn-issue" 
                  data-id="${book.book_id}" 
                  data-title="${book.title}">
            Issue Book
          </button>` :
          `<button class="btn btn-outline btn-sm" disabled>
            Out of Stock
          </button>`
        }
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  // Add event listeners for issue buttons
  document.querySelectorAll('.btn-issue').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookId = Number(btn.dataset.id);
      const title = btn.dataset.title;
      
      if (!requireAuth()) return;
      
      showModal(
        `Issue "${title}"`,
        `<p>Are you sure you want to issue <strong>${title}</strong>?</p>
         <p style="color: var(--text-muted); font-size: 0.9rem;">
           You will have 14 days to return the book.
         </p>`,
        () => {
          const user = getCurrentUser();
          const issueId = DEMO.issued.length + 1;
          const today = new Date().toISOString().slice(0, 10);
          const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
          
          DEMO.issued.push({
            issue_id: issueId,
            user_id: user.user_id,
            book_id: bookId,
            issue_date: today,
            due_date: dueDate,
            return_date: null,
            status: 'Issued',
            fine: 0
          });
          
          const book = DEMO.books.find(b => b.book_id === bookId);
          if (book) book.quantity--;
          
          showModal(
            'Book Issued Successfully',
            `<p>You have successfully issued <strong>${title}</strong>.</p>
             <p style="color: var(--text-muted); font-size: 0.9rem;">
               Due date: ${formatDate(dueDate)}
             </p>`,
            () => {
              loadBooksTable(tableBodySelector, books);
            }
          );
        }
      );
    });
  });
}

export function loadMyIssued(tableSelector = '#issued-table tbody') {
  const user = getCurrentUser();
  const tbody = document.querySelector(tableSelector);
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  const userIssued = DEMO.issued.filter(issue => issue.user_id === user?.user_id);
  
  if (userIssued.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center" style="padding: 40px; color: var(--text-muted);">
          No books issued yet
        </td>
      </tr>
    `;
    return;
  }
  
  userIssued.forEach(issue => {
    const book = DEMO.books.find(b => b.book_id === issue.book_id) || {};
    const dueStatus = issue.status === 'Issued' ? getDueStatus(issue.due_date) : null;
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div>
          <strong>${book.title || 'Unknown Book'}</strong>
          <div class="small" style="color: var(--text-muted);">${book.author || 'Unknown Author'}</div>
        </div>
      </td>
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
          `<button class="btn btn-success btn-sm btn-return" 
                  data-id="${issue.issue_id}" 
                  data-title="${book.title}">
            Return
          </button>` :
          `<span style="color: var(--text-muted);">Returned on ${formatDate(issue.return_date)}</span>`
        }
      </td>
    `;
    
    tbody.appendChild(tr);
  });
  
  // Add event listeners for return buttons
  document.querySelectorAll('.btn-return').forEach(btn => {
    btn.addEventListener('click', () => {
      const issueId = Number(btn.dataset.id);
      const title = btn.dataset.title;
      const issue = DEMO.issued.find(i => i.issue_id === issueId);
      
      showModal(
        `Return "${title}"`,
        `<p>Are you sure you want to return <strong>${title}</strong>?</p>`,
        () => {
          issue.status = 'Returned';
          issue.return_date = new Date().toISOString().slice(0, 10);
          
          const book = DEMO.books.find(b => b.book_id === issue.book_id);
          if (book) book.quantity++;
          
          showModal(
            'Book Returned Successfully',
            `<p>You have successfully returned <strong>${title}</strong>.</p>`,
            () => {
              loadMyIssued(tableSelector);
            }
          );
        }
      );
    });
  });
}

export function setupSearchFilter(searchId, filterId, onUpdate) {
  const searchInput = document.getElementById(searchId);
  const filterSelect = document.getElementById(filterId);
  
  if (searchInput) {
    searchInput.addEventListener('input', onUpdate);
  }
  
  if (filterSelect) {
    filterSelect.addEventListener('change', onUpdate);
  }
}

export function getFilteredBooks() {
  const searchQuery = document.getElementById('search')?.value || '';
  const filterCategory = document.getElementById('filter')?.value || '';
  
  let filteredBooks = DEMO.books;
  
  if (searchQuery) {
    filteredBooks = searchBooks(searchQuery, filteredBooks);
  }
  
  if (filterCategory) {
    filteredBooks = filterBooks(filterCategory, filteredBooks);
  }
  
  return filteredBooks;
}