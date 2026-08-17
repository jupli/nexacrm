import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  getSheetsClient,
  getEffectiveSheetId,
  setRuntimeSheetConfig,
  ensureSpreadsheetStructure,
  readSheet,
  appendRow,
  updateRow,
  deleteRow,
  findRowById,
  SHEET_SCHEMAS,
} from './server/googleSheets.js';

const app = express();
const PORT = 3000;

// CORS & Preflight handling for dev/iframe environments
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-sheet-id, x-google-access-token, x-organization-id'
  );
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

// Helper to extract organizationId and credentials from request
function getRequestContext(req: Request) {
  const authHeader = req.headers.authorization as string | undefined;
  const customToken = req.headers['x-google-access-token'] as string | undefined;
  const headerSheetId = req.headers['x-sheet-id'] as string | undefined;
  const organizationId = (req.query.organizationId as string) || (req.headers['x-organization-id'] as string) || 'org_default';

  const sheetId = getEffectiveSheetId(headerSheetId);
  const sheetsClient = getSheetsClient(authHeader, customToken);

  return {
    organizationId,
    sheetId,
    sheetsClient,
    authHeader,
    customToken,
  };
}

/* =========================================================================
   CONFIG & STATUS ENDPOINTS
   ========================================================================= */

app.get('/api/config/sheets', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient } = getRequestContext(req);

  if (!sheetId) {
    return res.json({
      configured: false,
      sheetId: null,
      spreadsheetName: null,
      spreadsheetUrl: null,
      mode: 'in_memory',
    });
  }

  try {
    const meta = await sheetsClient.spreadsheets.get({
      spreadsheetId: sheetId,
      fields: 'properties.title,sheets.properties.title',
    });

    const sheets = (meta.data.sheets || []).map((s) => s.properties?.title).filter(Boolean);

    res.json({
      configured: true,
      sheetId,
      spreadsheetName: meta.data.properties?.title || 'NexaCRM Database',
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      sheets,
      mode: 'google_sheets',
    });
  } catch (err: any) {
    res.json({
      configured: true,
      sheetId,
      spreadsheetName: null,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      error: 'Unable to connect to CRM database.',
      details: err?.message || 'Access error',
      mode: 'google_sheets_error',
    });
  }
});

app.post('/api/config/set-sheet-id', async (req: Request, res: Response) => {
  const { sheetId, accessToken } = req.body;
  if (!sheetId) {
    return res.status(400).json({ error: 'Sheet ID is required' });
  }

  setRuntimeSheetConfig(sheetId, accessToken);
  const sheetsClient = getSheetsClient(undefined, accessToken);

  try {
    // Attempt to ensure sheets structure exists
    await ensureSpreadsheetStructure(sheetsClient, sheetId);
    res.json({
      success: true,
      message: 'Google Sheets CRM database connected successfully',
      sheetId,
    });
  } catch (err: any) {
    res.json({
      success: true,
      sheetId,
      notice: 'Connected, but schema setup will complete upon first write or permissions validation',
    });
  }
});

app.post('/api/sheets/init', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient } = getRequestContext(req);
  if (!sheetId) {
    return res.json({ success: true, message: 'Operating in local memory mode.' });
  }
  try {
    await ensureSpreadsheetStructure(sheetsClient, sheetId);
    res.json({ success: true, message: 'All 13 CRM sheets initialized successfully.' });
  } catch (err: any) {
    res.status(500).json({
      error: 'Unable to connect to CRM database.',
      details: err?.message,
    });
  }
});

/* =========================================================================
   DASHBOARD STATS (Live calculation from Google Sheets / Store)
   ========================================================================= */

app.get('/api/dashboard', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);

  try {
    // Read sheets in parallel
    const [contacts, leads, opportunities, tasks, activities] = await Promise.all([
      readSheet(sheetsClient, sheetId, 'Contacts', organizationId).catch(() => []),
      readSheet(sheetsClient, sheetId, 'Leads', organizationId).catch(() => []),
      readSheet(sheetsClient, sheetId, 'Opportunities', organizationId).catch(() => []),
      readSheet(sheetsClient, sheetId, 'Tasks', organizationId).catch(() => []),
      readSheet(sheetsClient, sheetId, 'Activities', organizationId).catch(() => []),
    ]);

    // Calculate real values
    const totalContacts = contacts.length;
    const openLeads = leads.filter(
      (l: any) => l.status !== 'won' && l.status !== 'lost' && l.status !== 'unqualified' && l.status !== 'converted'
    ).length;
    const openOpportunities = opportunities.filter(
      (o: any) => o.status !== 'won' && o.status !== 'lost' && o.stage !== 'won' && o.stage !== 'lost'
    ).length;
    const pipelineValue = opportunities
      .filter((o: any) => o.stage !== 'lost' && o.status !== 'lost')
      .reduce((sum: number, o: any) => sum + (Number(o.value) || 0), 0);

    res.json({
      stats: {
        totalContacts,
        openLeads,
        openOpportunities,
        pipelineValue,
      },
      contacts,
      leads,
      opportunities,
      tasks,
      activities: activities.slice(0, 15),
      configured: Boolean(sheetId),
    });
  } catch (err: any) {
    res.status(500).json({
      error: 'Unable to connect to CRM database.',
      details: err?.message,
    });
  }
});

/* =========================================================================
   CONTACTS CRUD
   ========================================================================= */

app.get('/api/contacts', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const contacts = await readSheet(sheetsClient, sheetId, 'Contacts', organizationId);
    res.json(contacts);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.get('/api/contacts/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const contact = await findRowById(sheetsClient, sheetId, 'Contacts', req.params.id, organizationId);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.post('/api/contacts', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const body = req.body;
  const now = new Date().toISOString();
  const id = `contact_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;

  const firstName = (body.firstName || '').trim();
  const lastName = (body.lastName || '').trim();
  const fullName = body.fullName || (lastName ? `${firstName} ${lastName}` : firstName);

  const newContact = {
    id,
    organizationId: body.organizationId || organizationId || 'org_default',
    firstName,
    lastName,
    fullName,
    email: (body.email || '').trim().toLowerCase(),
    phone: (body.phone || '').trim(),
    companyId: body.companyId || '',
    source: body.source || 'Direct',
    status: body.status || 'lead',
    tags: Array.isArray(body.tags) ? body.tags : [],
    assignedTo: body.assignedTo || '',
    notes: (body.notes || '').trim(),
    createdAt: now,
    updatedAt: now,
    lastActivityAt: now,
  };

  try {
    await appendRow(sheetsClient, sheetId, 'Contacts', newContact);

    // Also log activity
    const activityId = `act_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;
    await appendRow(sheetsClient, sheetId, 'Activities', {
      id: activityId,
      organizationId: newContact.organizationId,
      type: 'contact_created',
      title: `Created contact "${fullName}"`,
      description: `Added new contact ${fullName} (${newContact.status})`,
      contactId: id,
      opportunityId: '',
      userId: body.userId || '',
      createdAt: now,
    }).catch(() => {});

    res.status(201).json(newContact);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.put('/api/contacts/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;
  const updates = req.body;
  const now = new Date().toISOString();

  if (updates.firstName !== undefined || updates.lastName !== undefined) {
    const fn = updates.firstName || '';
    const ln = updates.lastName || '';
    updates.fullName = ln ? `${fn} ${ln}` : fn;
  }
  updates.updatedAt = now;
  updates.lastActivityAt = now;

  try {
    const success = await updateRow(sheetsClient, sheetId, 'Contacts', id, updates, organizationId);
    if (!success) return res.status(404).json({ error: 'Contact not found' });
    res.json({ success: true, id, updates });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.delete('/api/contacts/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;

  try {
    const success = await deleteRow(sheetsClient, sheetId, 'Contacts', id, organizationId);
    if (!success) return res.status(404).json({ error: 'Contact not found' });
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   LEADS CRUD
   ========================================================================= */

app.get('/api/leads', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const leads = await readSheet(sheetsClient, sheetId, 'Leads', organizationId);
    res.json(leads);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.post('/api/leads', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const body = req.body;
  const now = new Date().toISOString();
  const id = `lead_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;

  const newLead = {
    id,
    organizationId: body.organizationId || organizationId || 'org_default',
    contactId: body.contactId || '',
    name: (body.name || body.title || '').trim(),
    email: (body.email || '').trim().toLowerCase(),
    phone: (body.phone || '').trim(),
    source: body.source || 'Inbound',
    status: body.status || 'new',
    score: Number(body.score) || 0,
    assignedTo: body.assignedTo || '',
    pipelineId: body.pipelineId || '',
    stageId: body.stageId || '',
    value: Number(body.value) || 0,
    notes: (body.notes || '').trim(),
    createdAt: now,
    updatedAt: now,
  };

  try {
    await appendRow(sheetsClient, sheetId, 'Leads', newLead);
    res.status(201).json(newLead);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.put('/api/leads/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;
  const updates = req.body;
  updates.updatedAt = new Date().toISOString();

  try {
    const success = await updateRow(sheetsClient, sheetId, 'Leads', id, updates, organizationId);
    if (!success) return res.status(404).json({ error: 'Lead not found' });
    res.json({ success: true, id, updates });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.delete('/api/leads/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;

  try {
    const success = await deleteRow(sheetsClient, sheetId, 'Leads', id, organizationId);
    if (!success) return res.status(404).json({ error: 'Lead not found' });
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   COMPANIES CRUD
   ========================================================================= */

app.get('/api/companies', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const companies = await readSheet(sheetsClient, sheetId, 'Companies', organizationId);
    res.json(companies);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.post('/api/companies', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const body = req.body;
  const now = new Date().toISOString();
  const id = `company_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;

  const newCompany = {
    id,
    organizationId: body.organizationId || organizationId || 'org_default',
    name: (body.name || '').trim(),
    website: (body.website || '').trim(),
    email: (body.email || '').trim().toLowerCase(),
    phone: (body.phone || '').trim(),
    industry: body.industry || '',
    address: body.address || '',
    notes: (body.notes || '').trim(),
    createdAt: now,
    updatedAt: now,
  };

  try {
    await appendRow(sheetsClient, sheetId, 'Companies', newCompany);
    res.status(201).json(newCompany);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   OPPORTUNITIES CRUD
   ========================================================================= */

app.get('/api/opportunities', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const opps = await readSheet(sheetsClient, sheetId, 'Opportunities', organizationId);
    res.json(opps);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.post('/api/opportunities', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const body = req.body;
  const now = new Date().toISOString();
  const id = `opp_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;

  const newOpp = {
    id,
    organizationId: body.organizationId || organizationId || 'org_default',
    name: (body.name || body.title || '').trim(),
    contactId: body.contactId || '',
    companyId: body.companyId || '',
    pipelineId: body.pipelineId || 'pipe_default',
    stageId: body.stageId || body.stage || 'discovery',
    value: Number(body.value) || 0,
    status: body.status || 'open',
    assignedTo: body.assignedTo || '',
    expectedCloseDate: body.expectedCloseDate || '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await appendRow(sheetsClient, sheetId, 'Opportunities', newOpp);

    // Log Activity
    const activityId = `act_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;
    await appendRow(sheetsClient, sheetId, 'Activities', {
      id: activityId,
      organizationId: newOpp.organizationId,
      type: 'opportunity_created',
      title: `Created opportunity "${newOpp.name}"`,
      description: `Value: $${newOpp.value.toLocaleString()} in stage "${newOpp.stageId}"`,
      contactId: newOpp.contactId,
      opportunityId: id,
      userId: body.userId || '',
      createdAt: now,
    }).catch(() => {});

    res.status(201).json(newOpp);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.put('/api/opportunities/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;
  const updates = req.body;
  updates.updatedAt = new Date().toISOString();

  try {
    const success = await updateRow(sheetsClient, sheetId, 'Opportunities', id, updates, organizationId);
    if (!success) return res.status(404).json({ error: 'Opportunity not found' });
    res.json({ success: true, id, updates });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.delete('/api/opportunities/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;

  try {
    const success = await deleteRow(sheetsClient, sheetId, 'Opportunities', id, organizationId);
    if (!success) return res.status(404).json({ error: 'Opportunity not found' });
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   TASKS CRUD
   ========================================================================= */

app.get('/api/tasks', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const tasks = await readSheet(sheetsClient, sheetId, 'Tasks', organizationId);
    res.json(tasks);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.post('/api/tasks', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const body = req.body;
  const now = new Date().toISOString();
  const id = `task_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;

  const newTask = {
    id,
    organizationId: body.organizationId || organizationId || 'org_default',
    title: (body.title || '').trim(),
    description: (body.description || body.notes || '').trim(),
    assignedTo: body.assignedTo || '',
    contactId: body.contactId || '',
    opportunityId: body.opportunityId || '',
    dueDate: body.dueDate || new Date().toISOString().split('T')[0],
    priority: body.priority || 'medium',
    status: body.status || 'pending',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await appendRow(sheetsClient, sheetId, 'Tasks', newTask);
    res.status(201).json(newTask);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.put('/api/tasks/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;
  const updates = req.body;
  updates.updatedAt = new Date().toISOString();

  try {
    const success = await updateRow(sheetsClient, sheetId, 'Tasks', id, updates, organizationId);
    if (!success) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true, id, updates });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.delete('/api/tasks/:id', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  const id = req.params.id;

  try {
    const success = await deleteRow(sheetsClient, sheetId, 'Tasks', id, organizationId);
    if (!success) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   ACTIVITIES & PIPELINES
   ========================================================================= */

app.get('/api/activities', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const activities = await readSheet(sheetsClient, sheetId, 'Activities', organizationId);
    res.json(activities);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

app.get('/api/pipelines', async (req: Request, res: Response) => {
  const { sheetId, sheetsClient, organizationId } = getRequestContext(req);
  try {
    const pipelines = await readSheet(sheetsClient, sheetId, 'Pipelines', organizationId);
    res.json(pipelines);
  } catch (err: any) {
    res.status(500).json({ error: 'Unable to connect to CRM database.', details: err?.message });
  }
});

/* =========================================================================
   SERVER START & VITE MIDDLEWARE
   ========================================================================= */

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NexaCRM Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
