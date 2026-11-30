if (location.protocol === 'file:') {
  const status = document.querySelector('#save-status');
  status.textContent = 'Abrí SALDO desde localhost';
  status.classList.add('error');
  document.querySelector('.startup-file-help').hidden = false;
}
