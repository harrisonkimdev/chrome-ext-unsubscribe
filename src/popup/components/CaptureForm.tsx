import { useEffect, useState } from 'react';
import { detectUnsubscribePage, getDomain } from '../../utils/detection';

interface CaptureFormProps {
  currentTabInfo: any;
  onClose: () => void;
  onComplete: () => void;
}

function CaptureForm({ currentTabInfo, onClose, onComplete }: CaptureFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [note, setNote] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [detectionResult, setDetectionResult] = useState<any>(null);

  useEffect(() => {
    if (currentTabInfo) {
      // Try to auto-detect unsubscribe page
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        if (tabs[0]?.id) {
          try {
            const result = await chrome.scripting.executeScript({
              target: { tabId: tabs[0].id },
              func: () => document.body.innerText,
            });

            if (result[0]?.result) {
              const bodyText = result[0].result;
              const detection = detectUnsubscribePage(
                currentTabInfo.url,
                currentTabInfo.title,
                bodyText
              );

              setDetectionResult(detection);
              setCompanyName(detection.companyName);
              setEmailAddress(detection.emailAddress || '');
            }
          } catch (error) {
            console.error('Failed to detect page:', error);
          }
        }
      });
    }
  }, [currentTabInfo]);

  const handleCapture = async () => {
    if (!companyName) {
      alert('Please enter a company name.');
      return;
    }

    setIsCapturing(true);

    try {
      const domain = getDomain(currentTabInfo.url);

      // Send capture request to background worker
      const response = await chrome.runtime.sendMessage({
        type: 'CAPTURE_SCREENSHOT',
        data: {
          url: currentTabInfo.url,
          domain,
          companyName,
          emailAddress: emailAddress || undefined,
          note,
          detectionMethod: detectionResult?.methods || ['manual'],
          pageTitle: currentTabInfo.title,
        },
      });

      if (response.error) {
        alert('Failed to capture screenshot: ' + response.error);
      } else {
        // Close the modal to provide clear feedback
        onComplete();
      }
    } catch (error: any) {
      alert('Save failed: ' + error.message);
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Save Unsubscribe Record</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="capture-form">
            <div className="form-group">
              <label className="form-label">Page URL</label>
              <input
                type="text"
                className="form-input"
                value={currentTabInfo?.url || ''}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company / Organization *</label>
              <input
                type="text"
                className="form-input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Google, Netflix, Amazon"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (optional)</label>
              <input
                type="email"
                className="form-input"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="example@email.com"
              />
              {detectionResult?.emailAddress && !emailAddress && (
                <small style={{ color: '#999', fontSize: '12px' }}>
                  Auto-detected: {detectionResult.emailAddress}
                </small>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea
                className="note-textarea"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Reason for unsubscribing or any memo..."
              />
            </div>

            {detectionResult && (
              <div style={{
                background: '#f0f0f0',
                padding: '12px',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#666'
              }}>
                <strong>Detection:</strong> {detectionResult.detected ? '✅ Unsubscribe page detected' : '⚠️ Not detected'}
                {detectionResult.methods.length > 0 && (
                  <div>Methods: {detectionResult.methods.join(', ')}</div>
                )}
              </div>
            )}

            <div className="modal-actions">
              <button
                className="btn btn-success"
                onClick={handleCapture}
                disabled={isCapturing}
              >
                {isCapturing ? 'Saving...' : 'Save with Screenshot'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isCapturing}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CaptureForm;
