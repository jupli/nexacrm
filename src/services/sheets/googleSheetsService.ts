import appletConfig from '../../../firebase-applet-config.json';
import {
  Contact,
  Lead,
  Opportunity,
  Task,
  Activity,
  Organization,
  UserProfile,
} from '../../types';

export interface GoogleSheetsConfig {
  accessToken: string | null;
  tokenExpiresAt: number | null;
  spreadsheetId: string | null;
  spreadsheetName: string | null;
  spreadsheetUrl: string | null;
  lastSyncedAt: string | null;
  userEmail: string | null;
  autoSync: boolean;
}

export interface SheetCRMData {
  contacts: Contact[];
  leads: Lead[];
  opportunities: Opportunity[];
  tasks: Task[];
  activities: Activity[];
}

const STORAGE_KEY_CONFIG = 'nexacrm_google_sheets_config';
const STORAGE_KEY_DATA = 'nexacrm_local_testing_data';

// Sheet names definition
export const SHEET_NAMES = {
  CONTACTS: 'Contacts',
  LEADS: 'Leads',
  OPPORTUNITIES: 'Opportunities',
  TASKS: 'Tasks',
  ACTIVITIES: 'Activities',
  SETTINGS: 'Settings',
} as const;

// Headers for each sheet
export const SHEET_HEADERS = {
  [SHEET_NAMES.CONTACTS]: [
    'id',
    'organizationId',
    'firstName',
    'lastName',
    'fullName',
    'email',
    'phone',
    'company',
    'source',
    'status',
    'tags',
    'assignedTo',
    'assignedToName',
    'notes',
    'createdAt',
    'updatedAt',
    'lastActivityAt',
  ],
  [SHEET_NAMES.LEADS]: [
    'id',
    'organizationId',
    'contactId',
    'contactName',
    'title',
    'value',
    'status',
    'source',
    'assignedTo',
    'notes',
    'createdAt',
    'updatedAt',
  ],
  [SHEET_NAMES.OPPORTUNITIES]: [
    'id',
    'organizationId',
    'contactId',
    'contactName',
    'title',
    'value',
    'stage',
    'probability',
    'expectedCloseDate',
    'assignedTo',
    'notes',
    'createdAt',
    'updatedAt',
  ],
  [SHEET_NAMES.TASKS]: [
    'id',
    'organizationId',
    'title',
    'dueDate',
    'priority',
    'status',
    'assignedTo',
    'contactId',
    'contactName',
    'notes',
    'createdAt',
    'updatedAt',
  ],
  [SHEET_NAMES.ACTIVITIES]: [
    'id',
    'organizationId',
    'type',
    'description',
    'performedBy',
    'performedByName',
    'entityId',
    'entityType',
    'createdAt',
  ],
  [SHEET_NAMES.SETTINGS]: ['key', 'value'],
};

/**
 * Retrieves the Google OAuth Client ID
 */
export function getOAuthClientId(): string {
  return (
    (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) ||
    appletConfig.oAuthClientId ||
    ''
  );
}

/**
 * Load Google Sheets configuration from local storage
 */
export function getSheetsConfig(): GoogleSheetsConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Failed to parse sheets config:', err);
  }

  return {
    accessToken: null,
    tokenExpiresAt: null,
    spreadsheetId: null,
    spreadsheetName: null,
    spreadsheetUrl: null,
    lastSyncedAt: null,
    userEmail: null,
    autoSync: true,
  };
}

/**
 * Save Google Sheets configuration to local storage
 */
export function saveSheetsConfig(updates: Partial<GoogleSheetsConfig>): GoogleSheetsConfig {
  const current = getSheetsConfig();
  const next = { ...current, ...updates };
  try {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(next));
  } catch (err) {
    console.warn('Failed to save sheets config:', err);
  }
  return next;
}

/**
 * Authenticate with Google via Google Identity Services (GIS) Token Client
 */
export async function requestGoogleAccessToken(): Promise<string> {
  const clientId = getOAuthClientId();
  if (!clientId) {
    throw new Error('Google OAuth Client ID is not configured.');
  }

  // Ensure GIS script is loaded
  if (typeof window === 'undefined' || !(window as any).google?.accounts?.oauth2) {
    await new Promise<void>((resolve, reject) => {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if ((window as any).google?.accounts?.oauth2) {
          clearInterval(interval);
          resolve();
        } else if (attempts > 30) {
          clearInterval(interval);
          reject(new Error('Google Identity Services script did not load. Please check your network or refresh the page.'));
        }
      }, 100);
    });
  }

  return new Promise((resolve, reject) => {
    try {
      const client = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
        callback: (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
            return;
          }

          if (response.access_token) {
            const expiresIn = Number(response.expires_in) || 3599;
            const expiresAt = Date.now() + expiresIn * 1000;
            saveSheetsConfig({
              accessToken: response.access_token,
              tokenExpiresAt: expiresAt,
            });
            resolve(response.access_token);
          } else {
            reject(new Error('No access token received from Google authentication.'));
          }
        },
      });

      client.requestAccessToken({ prompt: 'consent' });
    } catch (err: any) {
      reject(new Error(err?.message || 'Failed to initialize Google login.'));
    }
  });
}

/**
 * Disconnect Google Sheets integration
 */
export function disconnectGoogleSheets(): void {
  const current = getSheetsConfig();
  if (current.accessToken && (window as any).google?.accounts?.oauth2?.revoke) {
    try {
      (window as any).google.accounts.oauth2.revoke(current.accessToken, () => {});
    } catch (e) {
      console.warn('Revoke token warning:', e);
    }
  }

  saveSheetsConfig({
    accessToken: null,
    tokenExpiresAt: null,
  });
}

/**
 * Helper to execute authenticated Google Sheets REST API request
 */
async function sheetsFetch(endpoint: string, options: RequestInit = {}): Promise<any> {
  const config = getSheetsConfig();
  if (!config.accessToken) {
    throw new Error('Google Account is not connected. Please connect your Google account.');
  }

  const url = endpoint.startsWith('http') ? endpoint : `https://sheets.googleapis.com/v4/${endpoint}`;
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${config.accessToken}`);
  headers.set('Content-Type', 'application/json');

  const res = await fetch(url, { ...options, headers });
  
  if (res.status === 401) {
    // Token expired
    saveSheetsConfig({ accessToken: null, tokenExpiresAt: null });
    throw new Error('Google session expired. Please re-authenticate your Google account.');
  }

  if (!res.ok) {
    const errBody = await res.text();
    let message = `Google Sheets API Error (${res.status})`;
    try {
      const parsed = JSON.parse(errBody);
      message = parsed.error?.message || message;
    } catch {
      message = errBody || message;
    }
    throw new Error(message);
  }

  return res.json();
}

/**
 * Create a new testing database Spreadsheet in Google Sheets
 */
export async function createCRMSpreadsheet(title: string = 'NexaCRM - Testing Database'): Promise<{
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}> {
  const sheetsToCreate = Object.entries(SHEET_HEADERS).map(([sheetTitle, headers]) => ({
    properties: {
      title: sheetTitle,
      gridProperties: {
        frozenRowCount: 1,
      },
    },
    data: [
      {
        startRow: 0,
        startColumn: 0,
        rowData: [
          {
            values: headers.map((h) => ({
              userEnteredValue: { stringValue: h },
              userEnteredFormat: {
                backgroundColor: { red: 0.28, green: 0.35, blue: 0.95 },
                textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
              },
            })),
          },
        ],
      },
    ],
  }));

  const payload = {
    properties: {
      title,
    },
    sheets: sheetsToCreate,
  };

  const result = await sheetsFetch('spreadsheets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  saveSheetsConfig({
    spreadsheetId,
    spreadsheetName: title,
    spreadsheetUrl,
    lastSyncedAt: new Date().toISOString(),
  });

  return {
    spreadsheetId,
    spreadsheetUrl,
    title,
  };
}

/**
 * Verify and ensure tabs exist in an existing Google Spreadsheet
 */
export async function ensureCRMSpreadsheetTabs(spreadsheetId: string): Promise<void> {
  const meta = await sheetsFetch(`spreadsheets/${spreadsheetId}`);
  const existingTitles = new Set(
    (meta.sheets || []).map((s: any) => s.properties?.title)
  );

  const missingSheets: string[] = [];
  Object.keys(SHEET_HEADERS).forEach((sheetName) => {
    if (!existingTitles.has(sheetName)) {
      missingSheets.push(sheetName);
    }
  });

  if (missingSheets.length > 0) {
    const requests = missingSheets.map((sheetTitle) => ({
      addSheet: {
        properties: {
          title: sheetTitle,
          gridProperties: { frozenRowCount: 1 },
        },
      },
    }));

    await sheetsFetch(`spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      body: JSON.stringify({ requests }),
    });

    // Add headers to the new sheets
    for (const sheetName of missingSheets) {
      const headers = SHEET_HEADERS[sheetName as keyof typeof SHEET_HEADERS];
      await sheetsFetch(`spreadsheets/${spreadsheetId}/values/${sheetName}!A1:${String.fromCharCode(65 + headers.length - 1)}1?valueInputOption=USER_ENTERED`, {
        method: 'PUT',
        body: JSON.stringify({
          values: [headers],
        }),
      });
    }
  }
}

/**
 * Read all records from a specific sheet tab in Google Sheets
 */
export async function readSheetRecords<T>(
  spreadsheetId: string,
  sheetName: string
): Promise<T[]> {
  try {
    const range = `${sheetName}!A:Z`;
    const res = await sheetsFetch(`spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`);
    const rows: string[][] = res.values || [];
    if (rows.length <= 1) return [];

    const headers = rows[0].map((h) => (h || '').trim());
    const dataRows = rows.slice(1);

    return dataRows.map((row) => {
      const obj: any = {};
      headers.forEach((header, index) => {
        if (!header) return;
        const val = row[index] !== undefined ? row[index] : '';
        
        // Parse special types
        if (header === 'value' || header === 'probability') {
          obj[header] = Number(val) || 0;
        } else if (header === 'tags') {
          try {
            obj[header] = typeof val === 'string' && val.startsWith('[') ? JSON.parse(val) : val ? val.split(',').map((t) => t.trim()) : [];
          } catch {
            obj[header] = val ? [val] : [];
          }
        } else {
          obj[header] = val;
        }
      });
      return obj as T;
    });
  } catch (err) {
    console.warn(`Error reading sheet ${sheetName}:`, err);
    return [];
  }
}

/**
 * Append a record to a sheet in Google Sheets
 */
export async function appendSheetRecord(
  spreadsheetId: string,
  sheetName: string,
  record: any
): Promise<void> {
  const headers = SHEET_HEADERS[sheetName as keyof typeof SHEET_HEADERS];
  if (!headers) return;

  const rowValues = headers.map((key) => {
    const val = record[key];
    if (val === undefined || val === null) return '';
    if (Array.isArray(val)) return JSON.stringify(val);
    return String(val);
  });

  const range = `${sheetName}!A:A`;
  await sheetsFetch(
    `spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [rowValues],
      }),
    }
  );
}

/**
 * Full Sync: Overwrite Google Sheets with local state
 */
export async function syncAllToGoogleSheets(
  spreadsheetId: string,
  data: SheetCRMData
): Promise<void> {
  await ensureCRMSpreadsheetTabs(spreadsheetId);

  const writePromises = [
    // Contacts
    writeFullSheet(
      spreadsheetId,
      SHEET_NAMES.CONTACTS,
      SHEET_HEADERS[SHEET_NAMES.CONTACTS],
      data.contacts
    ),
    // Leads
    writeFullSheet(
      spreadsheetId,
      SHEET_NAMES.LEADS,
      SHEET_HEADERS[SHEET_NAMES.LEADS],
      data.leads
    ),
    // Opportunities
    writeFullSheet(
      spreadsheetId,
      SHEET_NAMES.OPPORTUNITIES,
      SHEET_HEADERS[SHEET_NAMES.OPPORTUNITIES],
      data.opportunities
    ),
    // Tasks
    writeFullSheet(
      spreadsheetId,
      SHEET_NAMES.TASKS,
      SHEET_HEADERS[SHEET_NAMES.TASKS],
      data.tasks
    ),
    // Activities
    writeFullSheet(
      spreadsheetId,
      SHEET_NAMES.ACTIVITIES,
      SHEET_HEADERS[SHEET_NAMES.ACTIVITIES],
      data.activities
    ),
  ];

  await Promise.all(writePromises);

  saveSheetsConfig({
    lastSyncedAt: new Date().toISOString(),
  });
}

/**
 * Helper to overwrite a full sheet with headers + data
 */
async function writeFullSheet(
  spreadsheetId: string,
  sheetName: string,
  headers: string[],
  records: any[]
): Promise<void> {
  // 1. Clear sheet values
  try {
    await sheetsFetch(`spreadsheets/${spreadsheetId}/values/${encodeURIComponent(`${sheetName}!A:Z`)}:clear`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  } catch (err) {
    console.warn(`Clear sheet warning for ${sheetName}:`, err);
  }

  // 2. Prepare all rows
  const allRows: (string | number)[][] = [headers];
  records.forEach((rec) => {
    const row = headers.map((key) => {
      const val = rec[key];
      if (val === undefined || val === null) return '';
      if (Array.isArray(val)) return JSON.stringify(val);
      return val;
    });
    allRows.push(row);
  });

  // 3. Write all rows
  const range = `${sheetName}!A1:${String.fromCharCode(65 + headers.length - 1)}${allRows.length}`;
  await sheetsFetch(
    `spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      body: JSON.stringify({
        values: allRows,
      }),
    }
  );
}

/**
 * Pull all records from Google Sheets into local testing storage
 */
export async function fetchAllFromGoogleSheets(
  spreadsheetId: string
): Promise<SheetCRMData> {
  await ensureCRMSpreadsheetTabs(spreadsheetId);

  const [contacts, leads, opportunities, tasks, activities] = await Promise.all([
    readSheetRecords<Contact>(spreadsheetId, SHEET_NAMES.CONTACTS),
    readSheetRecords<Lead>(spreadsheetId, SHEET_NAMES.LEADS),
    readSheetRecords<Opportunity>(spreadsheetId, SHEET_NAMES.OPPORTUNITIES),
    readSheetRecords<Task>(spreadsheetId, SHEET_NAMES.TASKS),
    readSheetRecords<Activity>(spreadsheetId, SHEET_NAMES.ACTIVITIES),
  ]);

  saveSheetsConfig({
    lastSyncedAt: new Date().toISOString(),
  });

  return {
    contacts,
    leads,
    opportunities,
    tasks,
    activities,
  };
}
