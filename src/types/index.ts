// Type definitions for Unsubscribe Tracker

export interface UnsubscribeRecord {
  id: string;
  url: string;
  domain: string;
  companyName: string;
  emailAddress?: string;
  timestamp: number;
  screenshotDataUrl?: string;
  note?: string;
  detectionMethod: DetectionMethod[];
  pageTitle?: string;
}

export type DetectionMethod =
  | 'url_pattern'
  | 'keyword'
  | 'manual';

export interface DetectionResult {
  detected: boolean;
  confidence: number;
  methods: DetectionMethod[];
  companyName: string;
  emailAddress?: string;
  pageTitle?: string;
}

export interface StorageData {
  records: UnsubscribeRecord[];
}

export interface MessagePayload {
  type: 'DETECTION' | 'CAPTURE' | 'SAVE' | 'UPDATE' | 'DELETE';
  data?: any;
}
