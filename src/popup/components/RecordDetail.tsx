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
            <div className="detail-label">Domain</div>
            <div className="detail-value">{record.domain}</div>
          </div>

          <div className="detail-section">
            <div className="detail-label">Date</div>
            <div className="detail-value">
              {new Date(record.timestamp).toLocaleString('ko-KR')}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-label">Email Address</div>
            {isEditingEmail ? (
              <div>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                />
                <div className="modal-actions">
                  <button className="btn btn-success" onClick={handleSaveEmail}>
                    Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setEmail(record.emailAddress || '');
                      setIsEditingEmail(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="detail-value"
                style={{ cursor: 'pointer' }}
                onClick={() => setIsEditingEmail(true)}
              >
                {record.emailAddress || '(Click to add)'}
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
            <div className="detail-label">Detection Methods</div>
            <div className="detail-value">
              {record.detectionMethod.map(method => {
                const labels: Record<string, string> = {
                  url_pattern: 'URL Pattern',
                  keyword: 'Keyword',
                  manual: 'Manual',
                };
                return labels[method] || method;
              }).join(', ')}
            </div>
          </div>

          {record.screenshotDataUrl && (
            <div className="detail-section">
              <div className="detail-label">Screenshot</div>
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
            <div className="detail-label">Notes</div>
            {isEditingNote ? (
              <div>
                <textarea
                  className="note-textarea"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note..."
                />
                <div className="modal-actions">
                  <button className="btn btn-success" onClick={handleSaveNote}>
                    Save
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setNote(record.note || '');
                      setIsEditingNote(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="detail-value"
                style={{ cursor: 'pointer', minHeight: '40px' }}
                onClick={() => setIsEditingNote(true)}
              >
                {record.note || '(Click to add a note)'}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button
              className="btn btn-danger"
              onClick={() => onDelete(record.id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecordDetail;
