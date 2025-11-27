import { DetectionMethod, DetectionResult } from '../types';

// URL patterns that indicate unsubscribe pages
const URL_PATTERNS = [
  /unsubscribe/i,
  /opt-out/i,
  /opt_out/i,
  /email-preferences/i,
  /email_preferences/i,
  /preferences/i,
  /subscription/i,
  /manage-subscription/i,
  /email-settings/i,
  /notifications/i,
  /remove/i,
];

// Keywords that indicate successful unsubscription
const SUCCESS_KEYWORDS = [
  'unsubscribed',
  'successfully unsubscribed',
  'opt out',
  'opted out',
  'removed from list',
  'email preferences',
  "you've been unsubscribed",
  'no longer receive',
  'subscription removed',
  'successfully removed',
  'unsubscribe successful',
];

/**
 * Detect if current page is an unsubscribe confirmation page
 */
export function detectUnsubscribePage(url: string, pageTitle: string, bodyText: string): DetectionResult {
  const methods: DetectionMethod[] = [];
  let confidence = 0;

  // Check URL pattern
  const urlMatch = URL_PATTERNS.some(pattern => pattern.test(url));
  if (urlMatch) {
    methods.push('url_pattern');
    confidence += 50;
  }

  // Check keywords in body text
  const lowerBodyText = bodyText.toLowerCase();
  const keywordMatch = SUCCESS_KEYWORDS.some(keyword =>
    lowerBodyText.includes(keyword.toLowerCase())
  );

  if (keywordMatch) {
    methods.push('keyword');
    confidence += 40;
  }

  // Extract company name
  const companyName = extractCompanyName(url, pageTitle);

  // Extract email address from page
  const emailAddress = extractEmailAddress(bodyText);

  return {
    detected: confidence >= 50,
    confidence,
    methods,
    companyName,
    emailAddress,
    pageTitle,
  };
}

/**
 * Extract company name from URL or page title
 */
export function extractCompanyName(url: string, pageTitle: string): string {
  try {
    // Try to get from page title first
    const titleMatch = pageTitle.match(/^([^-|]+)/);
    if (titleMatch && titleMatch[1].trim().length > 0) {
      return titleMatch[1].trim();
    }

    // Fall back to domain name
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    const domainParts = domain.split('.');

    // Get the main domain (e.g., "example" from "www.example.com")
    if (domainParts.length >= 2) {
      const mainDomain = domainParts[domainParts.length - 2];
      // Capitalize first letter
      return mainDomain.charAt(0).toUpperCase() + mainDomain.slice(1);
    }

    return domain;
  } catch {
    return 'Unknown';
  }
}

/**
 * Extract email address from page text
 */
export function extractEmailAddress(text: string): string | undefined {
  // Look for email addresses in the format: user@domain.com
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const matches = text.match(emailRegex);

  if (matches && matches.length > 0) {
    // Return the first email found
    return matches[0];
  }

  return undefined;
}

/**
 * Get domain from URL
 */
export function getDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return '';
  }
}
