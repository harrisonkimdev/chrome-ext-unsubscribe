# Unsubscribe Tracker

A Chrome extension that automatically detects and records email unsubscribe confirmation pages.

## Features

### Core Features
- 🔍 **Auto Detection**: Automatically detects unsubscribe pages using URL patterns and keywords
- 📸 **Screenshot Saving**: Captures and compresses unsubscribe confirmation pages automatically
- 📝 **Memo Function**: Record reasons for unsubscribing or other notes
- 🔄 **Revisit Alert**: Shows a warning when revisiting sites you've already unsubscribed from
- 📧 **Email Tracking**: Automatically parses or manually inputs the email address used for subscriptions
- 📊 **CSV Export**: Export all records as a CSV file

### Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite + CRXJS Plugin
- **Storage**: Chrome Storage API (local storage)
- **Manifest**: V3

## Installation & Usage

### 1. Install Dependencies
```bash
npm install
```

### 2. Build
```bash
npm run build
```

### 3. Load in Chrome
1. Open `chrome://extensions/` in Chrome
2. Enable "Developer mode" in the top right
3. Click "Load unpacked extension"
4. Select the `dist/` folder in your project

### 4. Development Mode (Hot Reload)
```bash
npm run dev
```

## How to Use

### Auto Detection
1. Click the "Unsubscribe" link in an email
2. When the confirmation page opens, the extension detects it automatically
3. The extension icon shows an orange badge (!)
4. If the site is already recorded, a warning banner appears at the top of the page

### Manual Save
1. Click the extension icon on the desired page
2. Click the "Save current page" button
3. Enter company name, email address, and notes
4. Click "Save with screenshot"

### View Records
1. Click the extension icon to open the popup
2. Check the list of saved records
3. Click a record to view details and screenshot
4. Add/edit notes or update the email address

### Export Data
1. Click the "Export CSV" button in the popup
2. Download the `unsubscribe-records-YYYY-MM-DD.csv` file

## Project Structure

```
chrome-ext-unsubscribe/
├── manifest.json              # Chrome extension settings
├── package.json
├── vite.config.ts
├── tsconfig.json
├── public/
│   └── icons/                 # Extension icons
├── src/
│   ├── types/
│   │   └── index.ts          # TypeScript type definitions
│   ├── utils/
│   │   ├── storage.ts        # Storage CRUD functions
│   │   ├── detection.ts      # Page detection logic
│   │   ├── screenshot.ts     # Screenshot capture/compression
│   │   └── export.ts         # CSV export
│   ├── content/
│   │   └── content-script.ts # Page analysis and detection
│   ├── background/
│   │   └── service-worker.ts # Background processing
│   └── popup/
│       ├── index.html
│       ├── main.tsx
│       ├── App.tsx           # Main app component
│       ├── styles.css
│       └── components/
│           ├── RecordList.tsx     # Record list
│           ├── RecordDetail.tsx   # Record details
│           └── CaptureForm.tsx    # Capture form
└── dist/                     # Build output
```

## Detection Logic

### URL Patterns
Detects URLs containing the following patterns:
- `/unsubscribe`
- `/opt-out`, `/opt_out`
- `/email-preferences`, `/email_preferences`
- `/preferences`
- `/subscription`
- `/manage-subscription`
- `/email-settings`
- `/notifications`
- `/remove`

### Keyword Detection
Searches the page body for these keywords:
- "unsubscribed"
- "successfully unsubscribed"
- "opt out", "opted out"
- "removed from list"
- "email preferences"
- "you've been unsubscribed"
- "no longer receive"
- "subscription removed"
- "successfully removed"
- "unsubscribe successful"

## Data Structure

```typescript
interface UnsubscribeRecord {
  id: string;                    // UUID
  url: string;                   // Page URL
  domain: string;                // Domain
  companyName: string;           // Company/Organization name
  emailAddress?: string;         // Email address
  timestamp: number;             // Save time
  screenshotDataUrl?: string;    // Screenshot (JPEG, compressed)
  note?: string;                 // Memo
  detectionMethod: string[];     // Detection methods
  pageTitle?: string;            // Page title
}
```

## Development

### Build Commands
```bash
npm run dev      # Development mode (Hot Reload)
npm run build    # Production build
npm run preview  # Preview build output
```

### TypeScript Settings
- Strict mode enabled
- Chrome API types included

## License

MIT

## Contributing

Issues and PRs are welcome!
