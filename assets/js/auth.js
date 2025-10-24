/* auth.js - Authentication helpers */
import { authService } from './supabase-config.js';

export async function handleStudentLogin(email, password) {
  try {
    const { data, error } = await authService.studentSignIn(email, password);
    if (error) throw error;
    
    if (data && data.user) {
      const userData = {
        id: data.user.id,
        email: data.user.email,
        name: data.student?.full_name || data.user.email.split('@')[0],
        studentId: data.student?.student_id,
        department: data.student?.department,
        userType: 'student'
      };
      sessionStorage.setItem('lms_user', JSON.stringify(userData));
      return userData;
    }
    throw new Error('Login failed');
  } catch (error) {
    throw error;
  }
}

export async function handleAdminLogin(email, password) {
  try {
    const { data, error } = await authService.adminSignIn(email, password);
    if (error) throw error;
    
    if (data && data.user) {
      const userData = {
        id: data.user.id,
        email: data.user.email,
        username: data.admin?.username,
        userType: 'admin'
      };
      sessionStorage.setItem('lms_user', JSON.stringify(userData));
      return userData;
    }
    throw new Error('Login failed');
  } catch (error) {
    throw error;
  }
}

export function getCurrentUser() {
  const user = sessionStorage.getItem('lms_user');
  return user ? JSON.parse(user) : null;
}

export async function logout() {
  try {
    await authService.signOut();
    sessionStorage.removeItem('lms_user');
    sessionStorage.removeItem('student');
    sessionStorage.removeItem('admin');
  } catch (error) {
    console.error('Logout error:', error);
    // Clear local storage anyway
    sessionStorage.removeItem('lms_user');
    sessionStorage.removeItem('student');
    sessionStorage.removeItem('admin');
  }
}

export function isLoggedIn() {
  return !!getCurrentUser();
}

export function isAdmin() {
  const user = getCurrentUser();
  return user && user.userType === 'admin';
}

export function isStudent() {
  const user = getCurrentUser();
  return user && user.userType === 'student';
}

export function requireAuth(redirectUrl = 'student_login.html') {
  if (!isLoggedIn()) {
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

export function requireAdmin(redirectUrl = 'admin_login.html') {
  if (!isAdmin()) {
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

export function requireStudent(redirectUrl = 'student_login.html') {
  if (!isStudent()) {
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

// Check authentication status on page load
export async function checkAuthStatus() {
  try {
    const { user } = await authService.getCurrentUser();
    if (user) {
      // User is authenticated, refresh session data
      const userData = getCurrentUser();
      if (!userData) {
        // Session expired, redirect to login
        await logout();
        return false;
      }
      return true;
    } else {
      // No authenticated user
      sessionStorage.removeItem('lms_user');
      sessionStorage.removeItem('student');
      sessionStorage.removeItem('admin');
      return false;
    }
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
}