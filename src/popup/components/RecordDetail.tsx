import { useState } from 'react';
import { UnsubscribeRecord } from '../../types';

interface RecordDetailProps {
  record: UnsubscribeRecord;
  onClose: () => void;
  onDelete: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onUpdateEmail: (id: string, email: string) => void;
}

function RecordDetail({ record, onClose, onDelete, onUpdateNote, onUpdateEmail }: RecordDetailProps) {
  const [note, setNote] = useState(record.note || '');
  const [email, setEmail] = useState(record.emailAddress || '');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);

  const handleSaveNote = () => {
    onUpdateNote(record.id, note);
    setIsEditingNote(false);
  };

  const handleSaveEmail = () => {
    onUpdateEmail(record.id, email);
    setIsEditingEmail(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{record.companyName}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="detail-section">
            <div className="detail-label">도메인</div>
            <div className="detail-value">{record.domain}</div>
          </div>

          <div className="detail-section">
            <div className="detail-label">날짜</div>
            <div className="detail-value">
              {new Date(record.timestamp).toLocaleString('ko-KR')}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-label">이메일 주소</div>
            {isEditingEmail ? (
              <div>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일 주소 입력"
                />
                <div className="modal-actions">
                  <button className="btn btn-success" onClick={handleSaveEmail}>
                    저장
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setEmail(record.emailAddress || '');
                      setIsEditingEmail(false);
                    }}
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="detail-value"
                style={{ cursor: 'pointer' }}
                onClick={() => setIsEditingEmail(true)}
              >
                {record.emailAddress || '(클릭하여 추가)'}
              </div>
            )}
          </div>

          <div className="detail-section">
            <div className="detail-label">URL</div>
            <div className="detail-value" style={{ wordBreak: 'break-all', fontSize: '12px' }}>
              <a href={record.url} target="_blank" rel="noopener noreferrer">
                {record.url}
              </a>
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-label">감지 방법</div>
            <div className="detail-value">
              {record.detectionMethod.map(method => {
                const labels: Record<string, string> = {
                  url_pattern: 'URL 패턴',
                  keyword: '키워드',
                  manual: '수동',
                };
                return labels[method] || method;
              }).join(', ')}
            </div>
          </div>

          {record.screenshotDataUrl && (
            <div className="detail-section">
              <div className="detail-label">스크린샷</div>
              <div className="screenshot-container">
                <img
                  src={record.screenshotDataUrl}
                  alt="Screenshot"
                  className="screenshot-img"
                />
              </div>
            </div>
          )}

          <div className="detail-section">
            <div className="detail-label">메모</div>
            {isEditingNote ? (
              <div>
                <textarea
                  className="note-textarea"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="메모를 입력하세요..."
                />
                <div className="modal-actions">
                  <button className="btn btn-success" onClick={handleSaveNote}>
                    저장
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setNote(record.note || '');
                      setIsEditingNote(false);
                    }}
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="detail-value"
                style={{ cursor: 'pointer', minHeight: '40px' }}
                onClick={() => setIsEditingNote(true)}
              >
                {record.note || '(클릭하여 메모 추가)'}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button
              className="btn btn-danger"
              onClick={() => onDelete(record.id)}
            >
              삭제
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecordDetail;
