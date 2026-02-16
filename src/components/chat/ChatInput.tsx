import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SendHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  /** Claude-style: prominent centered box (used on start screen) */
  centered?: boolean;
}

export function ChatInput({
  onSend,
  isLoading,
  placeholder = 'Ask about BritePayments API integration...',
  centered = false,
}: Readonly<ChatInputProps>) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (message.trim() && !isLoading) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, centered ? 200 : 120)}px`;
    }
  }, [message, centered]);

  if (centered) {
    return (
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-card shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50 transition-all">
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          className={cn(
            'min-h-[56px] max-h-[200px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 rounded-none py-4 pl-5 pr-4 text-base placeholder:text-muted-foreground'
          )}
          rows={1}
        />
        <Button
          onClick={handleSubmit}
          disabled={!message.trim() || isLoading}
          size="icon"
          className="h-10 w-10 rounded-xl flex-shrink-0 mr-2 mb-2 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <SendHorizontal className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2 items-end rounded-2xl border border-border bg-card px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50 transition-all">
      <Textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={isLoading}
        className="min-h-[48px] max-h-[120px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 rounded-none py-3 pl-4 pr-2 placeholder:text-muted-foreground"
        rows={1}
      />
      <Button
        onClick={handleSubmit}
        disabled={!message.trim() || isLoading}
        size="icon"
        className="h-10 w-10 rounded-xl flex-shrink-0 mb-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        <SendHorizontal className="w-5 h-5" />
      </Button>
    </div>
  );
}
