import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { sendChatMessage, type ChatMessage as ChatMessageType } from '@/lib/api/chat';
import { CreditCard, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function ChatInterface() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: ChatMessageType = {
        id: 'welcome',
        role: 'assistant',
        content: t.welcomeMessage,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [t.welcomeMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessageType = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage({
        message: content,
        conversationHistory: messages,
        language: 'en',
      });

      const assistantMessage: ChatMessageType = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.message || t.errorNoAnswer,
        timestamp: new Date(),
        websiteUrls: response.websiteUrls,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessageType = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: t.errorSomethingWentWrong,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const isStartScreen = messages.length <= 1 && !isLoading;

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Minimal header */}
      <header className="flex-shrink-0 flex items-center justify-center gap-2 py-3 border-b border-border/50">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <CreditCard className="w-4 h-4 text-primary" />
        </div>
        <span className="font-semibold text-foreground text-sm">{t.title}</span>
        <Zap className="w-4 h-4 text-primary/70" />
      </header>

      {/* Centered content column */}
      <div className="flex-1 flex flex-col min-h-0 w-full max-w-3xl mx-auto px-4 sm:px-6">
        {isStartScreen ? (
          /* Claude-style: welcome + centered input + suggested questions */
          <div className="flex-1 flex flex-col items-center justify-center py-8 gap-8">
            <div className="w-full max-w-2xl space-y-2 text-center">
              <p className="text-base text-muted-foreground leading-relaxed">
                {messages[0]?.content}
              </p>
            </div>
            <div className="w-full max-w-2xl">
              <ChatInput
                onSend={handleSendMessage}
                isLoading={isLoading}
                placeholder={t.inputPlaceholder}
                centered
              />
            </div>
            <div className="w-full max-w-2xl space-y-3 pt-2">
              <p className="text-xs text-muted-foreground text-center">{t.popularQuestions}</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {t.suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    onClick={() => handleSuggestedQuestion(question)}
                    type="button"
                    className="px-4 py-2.5 text-sm bg-muted/80 hover:bg-muted text-foreground rounded-xl transition-colors border border-border/50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Conversation: scrollable messages + input at bottom */
          <>
            <div className="flex-1 overflow-y-auto py-6 space-y-6">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  role={message.role}
                  content={message.content}
                  websiteUrls={message.websiteUrls}
                  enableTyping={message.role === 'assistant' && message.id !== 'welcome'}
                />
              ))}
              {isLoading && (
                <ChatMessage
                  role="assistant"
                  content=""
                  isLoading
                  loadingMessages={t.loadingMessages}
                />
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="flex-shrink-0 py-4">
              <ChatInput
                onSend={handleSendMessage}
                isLoading={isLoading}
                placeholder={t.inputPlaceholder}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
