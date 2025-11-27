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
      alert('회사명을 입력해주세요.');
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
        alert('스크린샷 캡처 실패: ' + response.error);
      } else {
        onComplete();
      }
    } catch (error: any) {
      alert('저장 실패: ' + error.message);
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">구독 취소 기록 저장</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="capture-form">
            <div className="form-group">
              <label className="form-label">페이지 URL</label>
              <input
                type="text"
                className="form-input"
                value={currentTabInfo?.url || ''}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">회사/단체명 *</label>
              <input
                type="text"
                className="form-input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="예: Google, Netflix, Amazon"
              />
            </div>

            <div className="form-group">
              <label className="form-label">이메일 주소 (선택)</label>
              <input
                type="email"
                className="form-input"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="example@email.com"
              />
              {detectionResult?.emailAddress && !emailAddress && (
                <small style={{ color: '#999', fontSize: '12px' }}>
                  자동 감지: {detectionResult.emailAddress}
                </small>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">메모 (선택)</label>
              <textarea
                className="note-textarea"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="구독 취소 이유나 기타 메모..."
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
                <strong>감지 결과:</strong> {detectionResult.detected ? '✅ Unsubscribe 페이지로 감지됨' : '⚠️ 감지되지 않음'}
                {detectionResult.methods.length > 0 && (
                  <div>감지 방법: {detectionResult.methods.join(', ')}</div>
                )}
              </div>
            )}

            <div className="modal-actions">
              <button
                className="btn btn-success"
                onClick={handleCapture}
                disabled={isCapturing}
              >
                {isCapturing ? '저장 중...' : '스크린샷과 함께 저장'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isCapturing}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CaptureForm;
