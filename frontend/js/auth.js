function getStoredUser() {
  try { return JSON.parse(localStorage.getItem('oes_user')); } catch (_) { return null; }
}

function requireAuth(requiredRole) {
  const user = getStoredUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'teacher' ? 'teacher-dashboard.html' : 'student-dashboard.html';
    return null;
  }
  return user;
}

function logout() {
  localStorage.removeItem('oes_token');
  localStorage.removeItem('oes_user');
  window.location.href = 'login.html';
}
