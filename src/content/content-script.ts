import { detectUnsubscribePage, getDomain } from '../utils/detection';
import { checkDuplicateDomain } from '../utils/storage';

// Run detection when page loads
window.addEventListener('load', async () => {
  await analyzeCurrentPage();
});

// Also run on URL changes (for SPAs)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    analyzeCurrentPage();
  }
}).observe(document, { subtree: true, childList: true });

async function analyzeCurrentPage() {
  const url = window.location.href;
  const pageTitle = document.title;
  const bodyText = document.body.innerText;

  console.log('[Unsubscribe Tracker] Analyzing page:', url);

  // Detect if this is an unsubscribe page
  const detection = detectUnsubscribePage(url, pageTitle, bodyText);

  console.log('[Unsubscribe Tracker] Detection result:', detection);

  if (detection.detected) {
    const domain = getDomain(url);

    // Check if we've already recorded this domain
    const existingRecord = await checkDuplicateDomain(domain);

    if (existingRecord) {
      // Show warning about duplicate (English)
      showDuplicateWarning(existingRecord);
    }

    // Send detection result to background worker
    chrome.runtime.sendMessage({
      type: 'DETECTION',
      data: {
        url,
        domain,
        detection,
        isDuplicate: !!existingRecord,
        existingRecord,
      },
    });

    // Update badge
    chrome.runtime.sendMessage({
      type: 'UPDATE_BADGE',
      data: { text: '!' },
    });
  }
}

function showDuplicateWarning(existingRecord: any) {
  // Remove any existing warning
  const existingWarning = document.getElementById('unsubscribe-tracker-warning');
  if (existingWarning) {
    existingWarning.remove();
  }

  // Create warning banner
  const banner = document.createElement('div');
  banner.id = 'unsubscribe-tracker-warning';
  banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: #ff9800;
    color: white;
    padding: 12px 20px;
    text-align: center;
    font-family: Arial, sans-serif;
    font-size: 14px;
    z-index: 999999;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  `;

  const date = new Date(existingRecord.timestamp).toLocaleDateString('en-US');
  banner.innerHTML = `
    <strong>⚠️ Unsubscribe Tracker:</strong> 
    You already unsubscribed from this site on ${date}.
    <button id="unsubscribe-tracker-close" style="
      margin-left: 10px;
      background: white;
      color: #ff9800;
      border: none;
      padding: 4px 12px;
      border-radius: 3px;
      cursor: pointer;
      font-weight: bold;
    ">Close</button>
  `;

  document.body.prepend(banner);

  // Add close button handler
  const closeBtn = document.getElementById('unsubscribe-tracker-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      banner.remove();
    });
  }

  // Auto-hide after 10 seconds
  setTimeout(() => {
    if (banner.parentElement) {
      banner.remove();
    }
  }, 10000);
}
