const landingUser = getStoredUser();
const landingLinks = document.querySelector('.landing-nav .nav-links');
if (landingUser && ['teacher', 'student'].includes(landingUser.role) && landingLinks) {
  const accountLink = document.createElement('a');
  accountLink.className = 'btn secondary';
  accountLink.href = landingUser.role === 'teacher'
    ? 'teacher-dashboard.html'
    : 'student-dashboard.html';
  accountLink.textContent = 'My Dashboard';
  landingLinks.prepend(accountLink);
}

document.querySelectorAll('[data-feature-dialog]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.featureDialog);
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
  });
});

document.querySelectorAll('.feature-dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});
