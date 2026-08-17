import { google, sheets_v4 } from 'googleapis';

export interface SheetDefinition {
  name: string;
  columns: string[];
}

export const SHEET_SCHEMAS: Record<string, string[]> = {
  Users: ['id', 'email', 'displayName', 'photoURL', 'role', 'organizationId', 'createdAt', 'updatedAt', 'lastLoginAt'],
  Organizations: ['id', 'name', 'ownerId', 'plan', 'currency', 'timezone', 'createdAt', 'updatedAt'],
  Contacts: [
    'id',
    'organizationId',
    'firstName',
    'lastName',
    'fullName',
    'email',
    'phone',
    'companyId',
    'source',
    'status',
    'tags',
    'assignedTo',
    'notes',
    'createdAt',
    'updatedAt',
    'lastActivityAt',
  ],
  Leads: [
    'id',
    'organizationId',
    'contactId',
    'name',
    'email',
    'phone',
    'source',
    'status',
    'score',
    'assignedTo',
    'pipelineId',
    'stageId',
    'value',
    'notes',
    'createdAt',
    'updatedAt',
  ],
  Companies: [
    'id',
    'organizationId',
    'name',
    'website',
    'email',
    'phone',
    'industry',
    'address',
    'notes',
    'createdAt',
    'updatedAt',
  ],
  Opportunities: [
    'id',
    'organizationId',
    'name',
    'contactId',
    'companyId',
    'pipelineId',
    'stageId',
    'value',
    'status',
    'assignedTo',
    'expectedCloseDate',
    'createdAt',
    'updatedAt',
  ],
  Pipelines: ['id', 'organizationId', 'name', 'description', 'createdAt', 'updatedAt'],
  PipelineStages: ['id', 'organizationId', 'pipelineId', 'name', 'position', 'probability', 'createdAt', 'updatedAt'],
  Tasks: [
    'id',
    'organizationId',
    'title',
    'description',
    'assignedTo',
    'contactId',
    'opportunityId',
    'dueDate',
    'priority',
    'status',
    'createdAt',
    'updatedAt',
  ],
  Activities: [
    'id',
    'organizationId',
    'type',
    'title',
    'description',
    'contactId',
    'opportunityId',
    'userId',
    'createdAt',
  ],
  Notes: [
    'id',
    'organizationId',
    'contactId',
    'opportunityId',
    'leadId',
    'content',
    'authorId',
    'authorName',
    'createdAt',
    'updatedAt',
  ],
  Tags: ['id', 'organizationId', 'name', 'color', 'createdAt'],
  Settings: ['key', 'value', 'organizationId', 'updatedAt'],
};

// In-Memory Data Store for local fallback
const inMemoryStore: Record<string, any[]> = {
  Users: [],
  Organizations: [
    {
      id: 'org_default',
      name: 'Default Workspace',
      ownerId: 'user_default',
      plan: 'pro',
      currency: 'USD',
      timezone: 'UTC',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  Contacts: [],
  Leads: [],
  Companies: [],
  Opportunities: [],
  Pipelines: [
    {
      id: 'pipe_default',
      organizationId: 'org_default',
      name: 'Standard Sales Pipeline',
      description: 'Default sales cycle',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  PipelineStages: [
    { id: 'stage_1', organizationId: 'org_default', pipelineId: 'pipe_default', name: 'Discovery', position: 1, probability: 20 },
    { id: 'stage_2', organizationId: 'org_default', pipelineId: 'pipe_default', name: 'Proposal', position: 2, probability: 50 },
    { id: 'stage_3', organizationId: 'org_default', pipelineId: 'pipe_default', name: 'Negotiation', position: 3, probability: 75 },
    { id: 'stage_4', organizationId: 'org_default', pipelineId: 'pipe_default', name: 'Closed Won', position: 4, probability: 100 },
  ],
  Tasks: [],
  Activities: [],
  Notes: [],
  Tags: [],
  Settings: [],
};

// Dynamic in-memory runtime config fallback if not in env
let runtimeSheetId: string | null = process.env.GOOGLE_SHEET_ID || null;
let runtimeAccessToken: string | null = null;

export function setRuntimeSheetConfig(sheetId?: string, accessToken?: string) {
  if (sheetId) runtimeSheetId = sheetId.trim();
  if (accessToken) runtimeAccessToken = accessToken.trim();
}

export function getEffectiveSheetId(headerSheetId?: string): string | null {
  return (
    (headerSheetId && headerSheetId.trim()) ||
    runtimeSheetId ||
    process.env.GOOGLE_SHEET_ID ||
    process.env.GOOGLE_SPREADSHEET_ID ||
    null
  );
}

function parseServiceAccountKey(rawKey: string | undefined): any | null {
  if (!rawKey || typeof rawKey !== 'string') return null;
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed.length < 10) return null;

  // Try direct JSON parse if it looks like JSON
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.client_email || parsed.private_key || parsed.type === 'service_account')) {
        return parsed;
      }
    } catch {
      // ignore invalid json
    }
  }

  // Try base64 decoded JSON parse
  try {
    const decoded = Buffer.from(trimmed, 'base64').toString('utf-8').trim();
    if (decoded.startsWith('{') && decoded.endsWith('}')) {
      const parsed = JSON.parse(decoded);
      if (parsed && (parsed.client_email || parsed.private_key || parsed.type === 'service_account')) {
        return parsed;
      }
    }
  } catch {
    // ignore invalid base64
  }

  return null;
}

/**
 * Build Google Sheets API client using environment service account or provided OAuth token
 */
export function getSheetsClient(authHeader?: string, customToken?: string): sheets_v4.Sheets {
  const token =
    customToken ||
    (authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null) ||
    runtimeAccessToken;

  if (token) {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: token });
    return google.sheets({ version: 'v4', auth: oauth2Client });
  }

  // Check service account json in environment safely
  if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    const credentials = parseServiceAccountKey(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
    if (credentials) {
      try {
        const auth = new google.auth.GoogleAuth({
          credentials,
          scopes: [
            'https://www.googleapis.com/auth/spreadsheets',
            'https://www.googleapis.com/auth/drive.file',
          ],
        });
        return google.sheets({ version: 'v4', auth });
      } catch {
        // silently fallback
      }
    }
  }

  // Standard Google Auth fallback
  const auth = new google.auth.GoogleAuth({
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive.file',
    ],
  });
  return google.sheets({ version: 'v4', auth });
}

/**
 * Checks and initializes all required sheets with their respective header rows
 */
export async function ensureSpreadsheetStructure(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string
): Promise<void> {
  if (!spreadsheetId) return;

  try {
    const response = await sheetsClient.spreadsheets.get({
      spreadsheetId,
      fields: 'sheets.properties.title',
    });

    const existingSheetNames = new Set(
      (response.data.sheets || []).map((s) => s.properties?.title).filter(Boolean)
    );

    const sheetsToAdd: sheets_v4.Schema$Request[] = [];
    const requiredSheets = Object.keys(SHEET_SCHEMAS);

    for (const sheetName of requiredSheets) {
      if (!existingSheetNames.has(sheetName)) {
        sheetsToAdd.push({
          addSheet: {
            properties: {
              title: sheetName,
              gridProperties: {
                frozenRowCount: 1,
              },
            },
          },
        });
      }
    }

    if (sheetsToAdd.length > 0) {
      await sheetsClient.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: sheetsToAdd,
        },
      });
    }

    // Ensure header rows
    for (const [sheetName, columns] of Object.entries(SHEET_SCHEMAS)) {
      const headerCheck = await sheetsClient.spreadsheets.values.get({
        spreadsheetId,
        range: `'${sheetName}'!1:1`,
      });

      const currentHeaders = headerCheck.data.values?.[0] || [];
      if (currentHeaders.length === 0) {
        await sheetsClient.spreadsheets.values.update({
          spreadsheetId,
          range: `'${sheetName}'!A1`,
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: [columns],
          },
        });
      }
    }
  } catch (err: any) {
    console.error('Error in ensureSpreadsheetStructure:', err?.message || err);
    throw err;
  }
}

/**
 * Read from Google Sheets if spreadsheetId is available, otherwise read from in-memory database
 */
export async function readSheet<T = Record<string, any>>(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string | null | undefined,
  sheetName: string,
  organizationId?: string
): Promise<T[]> {
  if (!inMemoryStore[sheetName]) {
    inMemoryStore[sheetName] = [];
  }

  if (!spreadsheetId) {
    const list = inMemoryStore[sheetName] || [];
    return (organizationId
      ? list.filter((item: any) => !item.organizationId || item.organizationId === organizationId || item.organizationId === 'org_default')
      : list) as T[];
  }

  try {
    const response = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `'${sheetName}'!A:ZZ`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) {
      return [];
    }

    const headers = rows[0] as string[];
    const dataRows = rows.slice(1);

    const items: any[] = [];

    for (let rowIndex = 0; rowIndex < dataRows.length; rowIndex++) {
      const row = dataRows[rowIndex];
      if (!row || row.length === 0 || !row[0]) continue;

      const item: Record<string, any> = { _sheetRowNumber: rowIndex + 2 };
      for (let colIndex = 0; colIndex < headers.length; colIndex++) {
        const header = headers[colIndex];
        let val = row[colIndex] ?? '';

        if (typeof val === 'string' && (val.startsWith('[') || val.startsWith('{'))) {
          try {
            val = JSON.parse(val);
          } catch {
            // keep as string
          }
        }
        if (header === 'value' || header === 'score' || header === 'probability' || header === 'position') {
          val = val !== '' && !isNaN(Number(val)) ? Number(val) : 0;
        }

        item[header] = val;
      }

      if (!organizationId || item.organizationId === organizationId || item.organizationId === 'org_default') {
        items.push(item);
      }
    }

    // Sync to memory
    inMemoryStore[sheetName] = items;
    return items as T[];
  } catch (err: any) {
    console.warn(`Fallback to local store for sheet ${sheetName}:`, err?.message || err);
    const list = inMemoryStore[sheetName] || [];
    return (organizationId
      ? list.filter((item: any) => !item.organizationId || item.organizationId === organizationId || item.organizationId === 'org_default')
      : list) as T[];
  }
}

/**
 * Append row to Google Sheets and in-memory store
 */
export async function appendRow(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string | null | undefined,
  sheetName: string,
  rowData: Record<string, any>
): Promise<void> {
  const schema = SHEET_SCHEMAS[sheetName];
  if (!schema) {
    throw new Error(`Schema not defined for sheet ${sheetName}`);
  }

  // Always update in-memory store
  if (!inMemoryStore[sheetName]) {
    inMemoryStore[sheetName] = [];
  }
  inMemoryStore[sheetName].push({ ...rowData });

  if (!spreadsheetId) {
    return;
  }

  const valuesRow: any[] = schema.map((columnKey) => {
    let val = rowData[columnKey];
    if (val === undefined || val === null) {
      return '';
    }
    if (typeof val === 'object') {
      return JSON.stringify(val);
    }
    return String(val);
  });

  try {
    await sheetsClient.spreadsheets.values.append({
      spreadsheetId,
      range: `'${sheetName}'!A:A`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [valuesRow],
      },
    });
  } catch (err: any) {
    console.warn(`Could not append row to Google Sheets ${sheetName}, saved in local memory:`, err?.message || err);
  }
}

/**
 * Update row in Google Sheets and in-memory store
 */
export async function updateRow(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string | null | undefined,
  sheetName: string,
  id: string,
  updates: Record<string, any>,
  organizationId?: string
): Promise<boolean> {
  // Update in-memory store first
  if (inMemoryStore[sheetName]) {
    const memIndex = inMemoryStore[sheetName].findIndex((item: any) => item.id === id);
    if (memIndex !== -1) {
      inMemoryStore[sheetName][memIndex] = {
        ...inMemoryStore[sheetName][memIndex],
        ...updates,
        updatedAt: updates.updatedAt || new Date().toISOString(),
      };
    }
  }

  if (!spreadsheetId) {
    return true;
  }

  const schema = SHEET_SCHEMAS[sheetName];
  if (!schema) return true;

  try {
    const response = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `'${sheetName}'!A:ZZ`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) return true;

    const headers = rows[0] as string[];
    const idColIndex = headers.indexOf('id');
    const orgColIndex = headers.indexOf('organizationId');

    if (idColIndex === -1) return true;

    let targetRowIndex = -1;
    let existingRow: any[] = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row && row[idColIndex] === id) {
        if (
          !organizationId ||
          orgColIndex === -1 ||
          row[orgColIndex] === organizationId ||
          row[orgColIndex] === 'org_default'
        ) {
          targetRowIndex = i + 1;
          existingRow = row;
          break;
        }
      }
    }

    if (targetRowIndex === -1) return true;

    const updatedRowData = [...existingRow];
    for (const [key, value] of Object.entries(updates)) {
      const colIndex = headers.indexOf(key);
      if (colIndex !== -1) {
        updatedRowData[colIndex] =
          typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '');
      }
    }

    const updatedAtCol = headers.indexOf('updatedAt');
    if (updatedAtCol !== -1 && !updates.updatedAt) {
      updatedRowData[updatedAtCol] = new Date().toISOString();
    }

    const endColLetter = String.fromCharCode(65 + Math.min(headers.length - 1, 25));
    await sheetsClient.spreadsheets.values.update({
      spreadsheetId,
      range: `'${sheetName}'!A${targetRowIndex}:${endColLetter}${targetRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [updatedRowData],
      },
    });

    return true;
  } catch (err: any) {
    console.warn(`Update Google Sheets row fallback:`, err?.message || err);
    return true;
  }
}

/**
 * Delete row in Google Sheets and in-memory store
 */
export async function deleteRow(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string | null | undefined,
  sheetName: string,
  id: string,
  organizationId?: string
): Promise<boolean> {
  // Update in-memory store
  if (inMemoryStore[sheetName]) {
    inMemoryStore[sheetName] = inMemoryStore[sheetName].filter((item: any) => item.id !== id);
  }

  if (!spreadsheetId) {
    return true;
  }

  try {
    const metadata = await sheetsClient.spreadsheets.get({
      spreadsheetId,
    });

    const sheet = metadata.data.sheets?.find((s) => s.properties?.title === sheetName);
    if (!sheet || sheet.properties?.sheetId === undefined) {
      return true;
    }

    const sheetNumericId = sheet.properties.sheetId;

    const response = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `'${sheetName}'!A:B`,
    });

    const rows = response.data.values || [];
    if (rows.length < 2) return true;

    let targetZeroBasedRowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row && row[0] === id) {
        if (!organizationId || !row[1] || row[1] === organizationId || row[1] === 'org_default') {
          targetZeroBasedRowIndex = i;
          break;
        }
      }
    }

    if (targetZeroBasedRowIndex === -1) return true;

    await sheetsClient.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: sheetNumericId,
                dimension: 'ROWS',
                startIndex: targetZeroBasedRowIndex,
                endIndex: targetZeroBasedRowIndex + 1,
              },
            },
          },
        ],
      },
    });

    return true;
  } catch (err: any) {
    console.warn(`Delete Google Sheets row fallback:`, err?.message || err);
    return true;
  }
}

/**
 * Find row by ID
 */
export async function findRowById<T = any>(
  sheetsClient: sheets_v4.Sheets,
  spreadsheetId: string | null | undefined,
  sheetName: string,
  id: string,
  organizationId?: string
): Promise<T | null> {
  const allRows = await readSheet<T>(sheetsClient, spreadsheetId, sheetName, organizationId);
  return allRows.find((item: any) => item.id === id) || null;
}
