import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  getUserProfile,
  getOrganization,
  loginUser,
  registerUser,
  logoutUser,
  resetPassword as sendResetEmail,
  RegisterParams,
  getLocalAuthSession,
  saveLocalAuthSession,
  DEFAULT_TEST_PROFILE,
  DEFAULT_TEST_ORG,
} from '../services/auth/authService';
import { UserProfile, Organization } from '../types';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: UserProfile | null;
  organization: Organization | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (params: RegisterParams) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
  switchToTestingDemo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const initialSession = getLocalAuthSession();
  const [user, setUser] = useState<AuthUser | null>({
    uid: initialSession.profile.uid,
    email: initialSession.profile.email,
    displayName: initialSession.profile.displayName,
  });
  const [profile, setProfile] = useState<UserProfile | null>(initialSession.profile);
  const [organization, setOrganization] = useState<Organization | null>(initialSession.organization);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUserData = async (u: AuthUser) => {
    try {
      const userProf = await getUserProfile(u.uid);
      setProfile(userProf || DEFAULT_TEST_PROFILE);

      if (userProf?.organizationId) {
        const org = await getOrganization(userProf.organizationId);
        setOrganization(org || DEFAULT_TEST_ORG);
      }
    } catch (err) {
      console.error('Error fetching user or organization profile:', err);
    }
  };

  useEffect(() => {
    const local = getLocalAuthSession();
    setProfile(local.profile);
    setOrganization(local.organization);
    setUser({
      uid: local.profile.uid,
      email: local.profile.email,
      displayName: local.profile.displayName,
    });
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const loggedUser = await loginUser(email, pass);
      setUser(loggedUser);
      await fetchUserData(loggedUser);
    } finally {
      setLoading(false);
    }
  };

  const register = async (params: RegisterParams) => {
    setLoading(true);
    try {
      const result = await registerUser(params);
      setUser(result.user);
      setProfile(result.profile);
      setOrganization(result.organization);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      const local = getLocalAuthSession();
      setUser(null);
      setProfile(local.profile);
      setOrganization(local.organization);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    await sendResetEmail(email);
  };

  const refreshUserData = async () => {
    if (user && user.uid) {
      await fetchUserData(user);
    }
  };

  const switchToTestingDemo = () => {
    saveLocalAuthSession(DEFAULT_TEST_PROFILE, DEFAULT_TEST_ORG);
    setProfile(DEFAULT_TEST_PROFILE);
    setOrganization(DEFAULT_TEST_ORG);
    setUser({
      uid: DEFAULT_TEST_PROFILE.uid,
      email: DEFAULT_TEST_PROFILE.email,
      displayName: DEFAULT_TEST_PROFILE.displayName,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        organization,
        loading,
        login,
        register,
        logout,
        resetPassword,
        refreshUserData,
        switchToTestingDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
