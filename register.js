if (window.isSecureContext && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('./service-worker.js', document.baseURI))
      .catch(error => console.warn('MORE! offline setup failed:', error));
  });
}
