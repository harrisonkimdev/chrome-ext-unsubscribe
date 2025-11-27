
import { UnsubscribeRecord } from '../../types';

interface RecordListProps {
  records: UnsubscribeRecord[];
  onSelect: (record: UnsubscribeRecord) => void;
}

function RecordList({ records, onSelect }: RecordListProps) {
  return (
    <div className="record-list">
      {records.map((record) => (
        <div
          key={record.id}
          className="record-item"
          onClick={() => onSelect(record)}
        >
          <div className="record-header">
            <div className="record-company">{record.companyName}</div>
            <div className="record-date">
              {new Date(record.timestamp).toLocaleDateString('ko-KR')}
            </div>
          </div>
          <div className="record-domain">{record.domain}</div>
          {record.emailAddress && (
            <div className="record-email">📧 {record.emailAddress}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export default RecordList;
