'use client';

import { EmailResponse } from '@lib/types/email';
import axios from 'axios';
import { createContext, ReactNode, useContext } from 'react';

interface EmailContextProps {
  sendEmail(
    htmlContent: string,
    recipientEmail: string,
    subject: string,
  ): Promise<EmailResponse>;
  sendEmailReport(
    htmlContent: string,
    subject: string,
    senderEmail?: string,
  ): Promise<EmailResponse>;
}

const EmailContext = createContext<EmailContextProps | undefined>(undefined);

export const EmailProvider = ({ children }: { children: ReactNode }) => {
  const sendEmail = async (
    htmlContent: string,
    recipientEmail: string,
    subject: string,
  ): Promise<EmailResponse> => {
    try {
      const response = await fetch(`${process.env.BACKEND_URL}/email/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          htmlContent,
          recipientEmail,
          subject,
        }),
      });

      return await response.json();
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return { message: 'Error sending email', error: errorMessage };
    }
  };

  const sendEmailReport = async (
    htmlContent: string,
    recipientEmail: string,
    subject: string,
  ): Promise<EmailResponse> => {
    try {
      const response = await fetch(`${process.env.BACKEND_URL}/email/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          htmlContent,
          recipientEmail,
          subject,
        }),
      });

      return await response.json();
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return { message: 'Error sending email', error: errorMessage };
    }
  };

  return (
    <EmailContext.Provider
      value={{
        sendEmail,
        sendEmailReport,
      }}
    >
      {children}
    </EmailContext.Provider>
  );
};

export const useEmail = () => {
  const context = useContext(EmailContext);
  if (!context) {
    throw new Error('useEmail must be used within a CommuteProvider');
  }
  return context;
};
