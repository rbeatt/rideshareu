'use client';

import WithSpinner from '@components/common/with-spinner';
import apiClient from '@lib/api-client';
import { User } from '@lib/types/user-profile';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface AuthContextProps {
  user: User | undefined;
  isAuthenticated: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string }>;
  confirm: (
    token: string,
    type: string,
  ) => Promise<{ success: boolean; message?: string }>;
  signOut: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message?: string }>;
  checkAuthStatus: () => Promise<boolean>;
  getUser: () => Promise<{ success: boolean; user?: User }>;
  resetPassword: (
    email: string,
  ) => Promise<{ success: boolean; message?: string }>;
  changePassword: (
    newPassword: string,
  ) => Promise<{ success: boolean; message?: string }>;
  changeEmail: (
    newEmail: string,
  ) => Promise<{ success: boolean; message?: string }>;
  setSession: (
    accessToken: string,
    refreshToken: string,
  ) => Promise<{ success: boolean; message?: string }>;
  getSession: () => Promise<{ accessToken: string; refreshToken: string }>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User>();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuthStatus = async () => {
      const authStatus = await checkAuthStatus();
      setIsAuthenticated(authStatus);
      setIsLoading(false);
    };

    initializeAuthStatus().catch((error) => {
      console.error('Failed to initialize authentication status:', error);
      setIsLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuthenticated && !user) {
      getUser();
    }
  }, [isAuthenticated, user]);

  const resetPassword = async (email: string) => {
    try {
      const response = await apiClient.post(
        '/auth/reset-password',
        { email },
        { skipAuthRefresh: true },
      );

      if (response.status === 201) {
        return {
          success: true,
          message: 'Password reset email sent successfully.',
        };
      } else {
        return {
          success: false,
          message: 'Failed to send password reset email.',
        };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const changePassword = async (newPassword: string) => {
    try {
      const response = await apiClient.post('/auth/change-password', {
        newPassword,
      });

      if (response.status === 201) {
        return { success: true, message: 'Password updated successfully.' };
      } else {
        return { success: false, message: 'Failed to update password.' };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const changeEmail = async (newEmail: string) => {
    try {
      const response = await apiClient.post('/auth/change-email', { newEmail });
      if (response.status === 201) {
        return { success: true, message: 'Email updated successfully.' };
      } else if (response.status === 409) {
        return { success: false, message: 'Email already exists' };
      } else {
        return { success: false, message: 'Failed to update email.' };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const setSession = async (accessToken: string, refreshToken: string) => {
    try {
      const response = await apiClient.post('/auth/set-session', {
        accessToken,
        refreshToken,
      });

      if (response.status === 201) {
        setIsAuthenticated(true);
        return { success: true, message: 'Session established successfully.' };
      } else {
        setIsAuthenticated(false);
        return { success: false, message: 'Failed to establish session.' };
      }
    } catch (err) {
      setIsAuthenticated(false);
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await apiClient.post(
        '/auth/sign-in',
        {
          email,
          password,
        },
        { skipAuthRefresh: true },
      );

      if (response.status === 201) {
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, message: 'Failed to sign in' };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const confirm = async (token: string, type: string) => {
    try {
      const response = await apiClient.post(
        '/auth/confirm',
        {
          token,
          type,
        },
        { skipAuthRefresh: true },
      );

      if (response.status === 201) {
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, message: 'Failed to sign in' };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    }
  };

  const signOut = async () => {
    try {
      await apiClient.post('/auth/sign-out');
      setIsAuthenticated(false);
      router.push('/');
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const response = await apiClient.post(
        '/auth/sign-up',
        {
          email,
          password,
        },
        { skipAuthRefresh: true },
      );

      if (response.status === 201) {
        setIsAuthenticated(true);
        return { success: true };
      } else if (response.status === 409) {
        return { success: false, message: 'Email already exists' };
      } else {
        return { success: false, message: 'Failed to create account' };
      }
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error creating account, please try again.',
      };
    }
  };

  const checkAuthStatus = async (): Promise<boolean> => {
    try {
      await refreshToken();
      const response = await apiClient.get('/auth/status');
      const authStatus = response?.data?.authStatus?.isAuthenticated;
      setIsAuthenticated(authStatus);
      return authStatus;
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
      return false;
    }
  };

  const getUser = async (): Promise<{ success: boolean; user?: User }> => {
    try {
      const response = await apiClient.get('/auth/user');
      if (response.status != 200 || !response.data) {
        return {
          success: false,
        };
      }
      const user = {
        userId: response.data.user.userId,
        email: response.data.user.email,
      };
      setUser(user);
      return {
        success: true,
        user: user,
      };
    } catch (error) {
      console.error('Error checking getting user:', error);
      return {
        success: false,
      };
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await apiClient.post(
        '/auth/refresh',
        {},
        {
          skipAuthRefresh: true,
        },
      );

      if (response?.status === 200) {
        setIsAuthenticated(true);
        return true;
      } else {
        setIsAuthenticated(false);
        return false;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      setIsAuthenticated(false);
      return false;
    }
  };

  const getSession = async (): Promise<{
    accessToken: string;
    refreshToken: string;
  }> => {
    try {
      const response = await apiClient.get('/auth/session');
      return {
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      };
    } catch (error) {
      console.log(error);
      return { accessToken: '', refreshToken: '' };
    }
  };

  const handleLogoutEvent = () => {
    signOut();
  };

  useEffect(() => {
    window.addEventListener('logout', handleLogoutEvent);

    return () => {
      window.removeEventListener('logout', handleLogoutEvent);
    };
  });

  return (
    <WithSpinner isLoading={isLoading}>
      <AuthContext.Provider
        value={{
          user,
          isAuthenticated,
          signIn,
          signOut,
          signUp,
          checkAuthStatus,
          getUser,
          resetPassword,
          changePassword,
          changeEmail,
          setSession,
          confirm,
          getSession,
        }}
      >
        {children}
      </AuthContext.Provider>
    </WithSpinner>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
