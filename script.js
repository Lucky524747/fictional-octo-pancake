
document.addEventListener('DOMContentLoaded', function() {
  const proxyForm = document.getElementById('proxyForm');
  const urlInput = document.getElementById('urlInput');
  const proxyFrame = document.getElementById('proxyFrame');
  const proxyIframe = document.getElementById('proxyIframe');
  const currentUrl = document.getElementById('currentUrl');
  const backBtn = document.getElementById('backBtn');
  const closeBtn = document.getElementById('closeBtn');
  const quickLinks = document.querySelectorAll('.quick-link');

  // Handle form submission
  proxyForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let url = urlInput.value.trim();
    if (url) {
      loadProxyPage(url);
    }
  });

  // Handle quick links
  quickLinks.forEach(link => {
    link.addEventListener('click', function() {
      const url = this.getAttribute('data-url');
      urlInput.value = url;
      loadProxyPage(url);
    });
  });

  // Back and Close buttons
  backBtn.addEventListener('click', closeProxy);
  closeBtn.addEventListener('click', closeProxy);

  function loadProxyPage(url) {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    try {
      const encodedUrl = encodeURIComponent(url);
      proxyIframe.src = `/proxy/${encodedUrl}`;
      currentUrl.textContent = url;
      proxyFrame.classList.remove('hidden');

      proxyIframe.onload = () => {
        console.log('Page loaded successfully');
      };

      proxyIframe.onerror = () => {
        alert('Failed to load the website. It might block framing or require special permissions.');
        closeProxy();
      };
    } catch (error) {
      console.error('Error loading proxy page:', error);
      alert('Error loading the website. Please try again.');
    }
  }

  function closeProxy() {
    proxyFrame.classList.add('hidden');
    proxyIframe.src = '';
    currentUrl.textContent = '';
    urlInput.value = '';
  }
});
