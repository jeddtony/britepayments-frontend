import { createContext, useContext, useMemo, ReactNode } from 'react';

export interface Translations {
  welcomeMessage: string;
  title: string;
  subtitle: string;
  popularQuestions: string;
  suggestedQuestions: string[];
  inputPlaceholder: string;
  errorNoAnswer: string;
  errorSomethingWentWrong: string;
  loadingMessages: string[];
}

const translations: Translations = {
  welcomeMessage: 'Hello! 👋 I\'m your BritePayments API integration assistant. I can help you with instant payments integration: displaying payment options, creating sessions, embedding the Brite Client, handling callbacks, and processing refunds. Ask me anything about the BritePayments API or integration steps.',
  title: 'BritePayments',
  subtitle: 'API integration assistant',
  popularQuestions: 'Popular questions',
  suggestedQuestions: [
    'How do I create a payment session?',
    'What is the difference between embedded and redirect integration?',
    'How do I handle transaction callbacks?',
  ],
  inputPlaceholder: 'Ask about BritePayments API integration...',
  errorNoAnswer: "I couldn't find an answer to your question.",
  errorSomethingWentWrong: 'Something went wrong. Please try again in a moment.',
  loadingMessages: [
    'Checking the API docs...',
    'Looking up integration steps...',
    'Finding callback handling details...',
    'Gathering endpoint information...',
    'Processing your request...',
    'Preparing integration guidance...',
    'Consulting technical documentation...',
    'Preparing a response...',
  ],
};

interface LanguageContextType {
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  readonly children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const value = useMemo<LanguageContextType>(() => ({ t: translations }), []);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
