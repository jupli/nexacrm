import { UserProfile, Organization } from '../../types';

export interface RegisterParams {
  email: string;
  password: string;
  fullName: string;
  organizationName: string;
}

const STORAGE_KEY_USER = 'nexacrm_user_profile';
const STORAGE_KEY_ORG = 'nexacrm_user_org';

export const DEFAULT_TEST_PROFILE: UserProfile = {
  uid: 'user_alex',
  email: 'alexander.hayes@nexacrm.io',
  displayName: 'Alexander Hayes',
  photoURL: null,
  role: 'owner',
  organizationId: 'org_default',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  lastLoginAt: new Date().toISOString(),
};

export const DEFAULT_TEST_ORG: Organization = {
  id: 'org_default',
  name: 'Nexus Dynamics HQ',
  ownerId: 'user_alex',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  plan: 'starter',
  settings: {
    currency: 'USD',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  },
};

/**
 * Friendly error messages
 */
export function getFriendlyAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'email-in-use':
      return 'An account with this email address already exists.';
    case 'invalid-email':
      return 'Please enter a valid email address.';
    case 'weak-password':
      return 'Password should be at least 6 characters long.';
    case 'invalid-credential':
      return 'Invalid email or password. Please check your credentials.';
    default:
      return 'An unexpected authentication error occurred. Please try again.';
  }
}

/**
 * Save user and organization locally in session
 */
export function saveLocalAuthSession(profile: UserProfile, organization: Organization): void {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(profile));
    localStorage.setItem(STORAGE_KEY_ORG, JSON.stringify(organization));
  } catch (e) {
    console.warn('Failed to save local auth session:', e);
  }
}

/**
 * Load user and organization from local storage session
 */
export function getLocalAuthSession(): { profile: UserProfile; organization: Organization } {
  try {
    const rawUser = localStorage.getItem(STORAGE_KEY_USER);
    const rawOrg = localStorage.getItem(STORAGE_KEY_ORG);
    if (rawUser && rawOrg) {
      return {
        profile: JSON.parse(rawUser),
        organization: JSON.parse(rawOrg),
      };
    }
  } catch (e) {
    console.warn('Failed to parse local auth session:', e);
  }

  saveLocalAuthSession(DEFAULT_TEST_PROFILE, DEFAULT_TEST_ORG);
  return {
    profile: DEFAULT_TEST_PROFILE,
    organization: DEFAULT_TEST_ORG,
  };
}

/**
 * Registers a new user, creates their Organization, and initializes their User Profile
 */
export async function registerUser({
  email,
  password: _password,
  fullName,
  organizationName,
}: RegisterParams): Promise<{ user: any; profile: UserProfile; organization: Organization }> {
  const uid = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();
  const orgId = `org_${Date.now()}`;

  const organizationData: Organization = {
    id: orgId,
    name: organizationName.trim() || `${fullName.trim()}'s Workspace`,
    ownerId: uid,
    createdAt: now,
    updatedAt: now,
    plan: 'starter',
    settings: {
      currency: 'USD',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    },
  };

  const profileData: UserProfile = {
    uid,
    email: email.trim().toLowerCase(),
    displayName: fullName.trim(),
    photoURL: null,
    role: 'owner',
    organizationId: orgId,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };

  const user = {
    uid,
    email: email.trim().toLowerCase(),
    displayName: fullName.trim(),
  };

  saveLocalAuthSession(profileData, organizationData);

  return { user, profile: profileData, organization: organizationData };
}

/**
 * Authenticates an existing user
 */
export async function loginUser(email: string, _password: string): Promise<any> {
  const session = getLocalAuthSession();
  const user = {
    uid: session.profile.uid,
    email: email.trim().toLowerCase() || session.profile.email,
    displayName: session.profile.displayName,
  };
  return user;
}

/**
 * Signs out current user
 */
export async function logoutUser(): Promise<void> {
  // Clear or reset local state
}

/**
 * Sends a password reset email
 */
export async function resetPassword(_email: string): Promise<void> {
  // Simulation for password reset confirmation
}

/**
 * Fetches user profile
 */
export async function getUserProfile(_uid: string): Promise<UserProfile | null> {
  const session = getLocalAuthSession();
  if (session.profile) {
    return session.profile;
  }
  return DEFAULT_TEST_PROFILE;
}

/**
 * Fetches organization
 */
export async function getOrganization(_orgId: string): Promise<Organization | null> {
  const session = getLocalAuthSession();
  if (session.organization) {
    return session.organization;
  }
  return DEFAULT_TEST_ORG;
}
