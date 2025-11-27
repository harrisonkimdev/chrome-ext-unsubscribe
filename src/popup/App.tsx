import { useEffect, useState } from 'react';
import { UnsubscribeRecord } from '../types';
import { downloadCSV } from '../utils/export';
import { deleteRecord, getRecords, searchRecords, updateRecord } from '../utils/storage';
import CaptureForm from './components/CaptureForm';
import RecordDetail from './components/RecordDetail';
import RecordList from './components/RecordList';

function App() {
  const [records, setRecords] = useState<UnsubscribeRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<UnsubscribeRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<UnsubscribeRecord | null>(null);
  const [showCaptureForm, setShowCaptureForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTabInfo, setCurrentTabInfo] = useState<any>(null);

  useEffect(() => {
    loadRecords();
    loadCurrentTab();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      searchRecords(searchQuery).then(setFilteredRecords);
    } else {
      setFilteredRecords(records);
    }
  }, [searchQuery, records]);

  const loadRecords = async () => {
    const data = await getRecords();
    setRecords(data);
    setFilteredRecords(data);
  };

  const loadCurrentTab = async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      setCurrentTabInfo({
        url: tabs[0].url,
        title: tabs[0].title,
      });
    }
  };

  const handleExportCSV = () => {
    downloadCSV(records);
  };

  const handleDelete = async (id: string) => {
    if (confirm('이 기록을 삭제하시겠습니까?')) {
      await deleteRecord(id);
      await loadRecords();
      setSelectedRecord(null);
    }
  };

  const handleUpdateNote = async (id: string, note: string) => {
    await updateRecord(id, { note });
    await loadRecords();
    if (selectedRecord?.id === id) {
      setSelectedRecord({ ...selectedRecord, note });
    }
  };

  const handleUpdateEmail = async (id: string, emailAddress: string) => {
    await updateRecord(id, { emailAddress });
    await loadRecords();
    if (selectedRecord?.id === id) {
      setSelectedRecord({ ...selectedRecord, emailAddress });
    }
  };

  const handleCapture = () => {
    setShowCaptureForm(true);
  };

  const handleCaptureComplete = () => {
    setShowCaptureForm(false);
    loadRecords();
  };

  return (
    <div className="app">
      <div className="header">
        <h1>📧 Unsubscribe Tracker</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleCapture}>
            Save Current Page
          </button>
          <button className="btn btn-secondary" onClick={handleExportCSV}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="search-box">
        <input
          type="text"
          className="search-input"
          placeholder="Search by company, domain, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="content">
        {filteredRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p>No unsubscribe records yet.</p>
            <p style={{ fontSize: '13px', marginTop: '8px' }}>
              On an unsubscribe page, click "Save Current Page".
            </p>
          </div>
        ) : (
          <RecordList
            records={filteredRecords}
            onSelect={setSelectedRecord}
          />
        )}
      </div>

      {selectedRecord && (
        <RecordDetail
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onDelete={handleDelete}
          onUpdateNote={handleUpdateNote}
          onUpdateEmail={handleUpdateEmail}
        />
      )}

      {showCaptureForm && (
        <CaptureForm
          currentTabInfo={currentTabInfo}
          onClose={() => setShowCaptureForm(false)}
          onComplete={handleCaptureComplete}
        />
      )}
    </div>
  );
}

export default App;
