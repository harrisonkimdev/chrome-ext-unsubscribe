import { UnsubscribeRecord } from '../types';

/**
 * Export records to CSV format
 */
export function exportToCSV(records: UnsubscribeRecord[]): string {
  // CSV headers
  const headers = [
    'Date',
    'Company Name',
    'Domain',
    'Email Address',
    'URL',
    'Note',
    'Detection Method',
  ];

  // Convert records to CSV rows
  const rows = records.map(record => {
    const date = new Date(record.timestamp).toLocaleString('ko-KR');
    return [
      date,
      escapeCSV(record.companyName),
      escapeCSV(record.domain),
      escapeCSV(record.emailAddress || ''),
      escapeCSV(record.url),
      escapeCSV(record.note || ''),
      record.detectionMethod.join(', '),
    ];
  });

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');

  return csvContent;
}

/**
 * Escape CSV field
 */
function escapeCSV(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

/**
 * Download CSV file
 */
export function downloadCSV(records: UnsubscribeRecord[]): void {
  const csv = exportToCSV(records);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const timestamp = new Date().toISOString().split('T')[0];
  link.href = url;
  link.download = `unsubscribe-records-${timestamp}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}
