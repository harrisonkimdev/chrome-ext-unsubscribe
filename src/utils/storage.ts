import { StorageData, UnsubscribeRecord } from '../types';

const STORAGE_KEY = 'unsubscribe_records';

/**
 * Get all unsubscribe records from storage
 */
export async function getRecords(): Promise<UnsubscribeRecord[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const data = result[STORAGE_KEY] as StorageData;
      resolve(data?.records || []);
    });
  });
}

/**
 * Add a new unsubscribe record
 */
export async function addRecord(record: UnsubscribeRecord): Promise<void> {
  const records = await getRecords();
  records.unshift(record); // Add to beginning
  return saveRecords(records);
}

/**
 * Update an existing record
 */
export async function updateRecord(id: string, updates: Partial<UnsubscribeRecord>): Promise<void> {
  const records = await getRecords();
  const index = records.findIndex(r => r.id === id);

  if (index !== -1) {
    records[index] = { ...records[index], ...updates };
    return saveRecords(records);
  }
}

/**
 * Delete a record by ID
 */
export async function deleteRecord(id: string): Promise<void> {
  const records = await getRecords();
  const filtered = records.filter(r => r.id !== id);
  return saveRecords(filtered);
}

/**
 * Check if a domain already exists in records
 */
export async function checkDuplicateDomain(domain: string): Promise<UnsubscribeRecord | null> {
  const records = await getRecords();
  return records.find(r => r.domain === domain) || null;
}

/**
 * Save records to storage
 */
async function saveRecords(records: UnsubscribeRecord[]): Promise<void> {
  return new Promise((resolve) => {
    const data: StorageData = { records };
    chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
      resolve();
    });
  });
}

/**
 * Search records by query
 */
export async function searchRecords(query: string): Promise<UnsubscribeRecord[]> {
  const records = await getRecords();
  const lowerQuery = query.toLowerCase();

  return records.filter(r =>
    r.domain.toLowerCase().includes(lowerQuery) ||
    r.companyName.toLowerCase().includes(lowerQuery) ||
    r.emailAddress?.toLowerCase().includes(lowerQuery) ||
    r.note?.toLowerCase().includes(lowerQuery)
  );
}
