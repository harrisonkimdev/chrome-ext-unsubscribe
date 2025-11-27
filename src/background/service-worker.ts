import { UnsubscribeRecord } from '../types';
import { captureAndCompressScreenshot } from '../utils/screenshot';
import { addRecord } from '../utils/storage';

// Listen for messages from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'DETECTION') {
    handleDetection(message.data, sender.tab?.id);
  } else if (message.type === 'CAPTURE_SCREENSHOT') {
    handleCaptureScreenshot(message.data)
      .then(sendResponse)
      .catch(error => sendResponse({ error: error.message }));
    return true; // Keep channel open for async response
  } else if (message.type === 'UPDATE_BADGE') {
    handleUpdateBadge(message.data, sender.tab?.id);
  }
});

/**
 * Handle detection from content script
 */
function handleDetection(data: any, tabId?: number) {
  if (tabId) {
    // Set badge to indicate detection
    chrome.action.setBadgeText({ text: '!', tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#ff9800', tabId });

    // Show notification if duplicate
    if (data.isDuplicate) {
      const date = new Date(data.existingRecord.timestamp).toLocaleDateString('en-US');
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'public/icons/icon128.png',
        title: 'Unsubscribe Tracker',
        message: `You already unsubscribed from ${data.domain} on ${date}.`,
        priority: 1,
      });
    }
  }
}

/**
 * Handle screenshot capture request
 */
async function handleCaptureScreenshot(data: any): Promise<{ record: UnsubscribeRecord }> {
  try {
    // Capture and compress screenshot
    const screenshotDataUrl = await captureAndCompressScreenshot();

    // Create record
    const record: UnsubscribeRecord = {
      id: crypto.randomUUID(),
      url: data.url,
      domain: data.domain,
      companyName: data.companyName,
      emailAddress: data.emailAddress,
      timestamp: Date.now(),
      screenshotDataUrl,
      note: data.note || '',
      detectionMethod: data.detectionMethod || ['manual'],
      pageTitle: data.pageTitle,
    };

    // Save to storage
    await addRecord(record);

    // Clear badge
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.id) {
      chrome.action.setBadgeText({ text: '', tabId: tabs[0].id });
    }

    return { record };
  } catch (error) {
    console.error('Failed to capture screenshot:', error);
    throw error;
  }
}

/**
 * Handle badge update
 */
function handleUpdateBadge(data: any, tabId?: number) {
  if (tabId) {
    chrome.action.setBadgeText({ text: data.text || '', tabId });
    if (data.color) {
      chrome.action.setBadgeBackgroundColor({ color: data.color, tabId });
    }
  }
}

// Clear badge when tab is updated
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    chrome.action.setBadgeText({ text: '', tabId });
  }
});
