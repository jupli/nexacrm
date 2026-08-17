import { getSheetsConfig } from './googleSheetsService';

export interface ApiError {
  error: string;
  details?: string;
  configured?: boolean;
}

/**
 * Base fetcher communicating strictly with server-side Express runtime
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  retries = 2
): Promise<T> {
  const config = getSheetsConfig();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  // Forward client-side connected sheet ID or token to server if present
  if (config.spreadsheetId) {
    headers['x-sheet-id'] = config.spreadsheetId;
  }
  if (config.accessToken) {
    headers['Authorization'] = `Bearer ${config.accessToken}`;
    headers['x-google-access-token'] = config.accessToken;
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(endpoint, {
        ...options,
        headers,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 400 && data?.error?.includes('not configured')) {
          throw new Error('Google Sheet database is not configured.');
        }
        throw new Error(data?.error || data?.message || 'Unable to connect to CRM database.');
      }

      return data as T;
    } catch (err: any) {
      if (attempt < retries && (err?.message === 'Failed to fetch' || err?.name === 'TypeError')) {
        // Wait briefly and retry once
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
      if (err.message === 'Google Sheet database is not configured.' || err.message === 'Failed to fetch') {
        throw err.message === 'Failed to fetch' ? new Error('Unable to connect to CRM database.') : err;
      }
      throw new Error(err?.message || 'Unable to connect to CRM database.');
    }
  }

  throw new Error('Unable to connect to CRM database.');
}
