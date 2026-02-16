import { ReactNode, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import { User, Bot, ExternalLink, Copy, Check } from 'lucide-react';
import { useRotatingMessage } from '@/hooks/use-rotating-message';
import { useTypewriter } from '@/hooks/use-typewriter';

/**
 * Normalize API content so markdown renders correctly:
 * - Strip <code> and </code> that wrap fenced code blocks (```...```)
 *   so the parser sees raw markdown and renders our code-block UI.
 * - Convert any remaining <code>...</code> to markdown so they get code styling
 *   (inline backticks or fenced block if content has newlines).
 */
function normalizeMarkdownContent(content: string): string {
  let out = content
    .replace(/<code>\s*\n\s*(?=```)/g, '')
    .replace(/```\s*\n\s*<\/code>/g, '```');

  // Convert remaining <code>...</code> to markdown for code styling
  out = out.replace(/<code>([\s\S]*?)<\/code>/g, (_match, inner: string) => {
    const trimmed = inner.trim();
    if (trimmed.includes('\n')) {
      return '```\n' + trimmed + '\n```';
    }
    const escaped = trimmed.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
    return '`' + escaped + '`';
  });

  return out;
}

function CopyButton({ text }: Readonly<{ text: string }>) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 rounded transition-colors"
      title="Copy code"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-green-500" />
          <span className="text-green-600 dark:text-green-400">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

function CodeBlockWrapper({ children }: Readonly<{ children: ReactNode }>) {
  const codeChild = Array.isArray(children) ? children[0] : children;
  const codeProps = (codeChild as React.ReactElement)?.props ?? {};
  let rawCode: string;
  if (typeof codeProps.children === 'string') {
    rawCode = codeProps.children;
  } else if (Array.isArray(codeProps.children)) {
    rawCode = codeProps.children.join('');
  } else {
    rawCode = String(codeProps.children ?? '');
  }
  const langMatch = /language-(\w+)/.exec((codeProps.className as string) ?? '');
  const lang = langMatch?.[1] ?? '';

  return (
    <div className="not-prose my-3 rounded-lg border border-border bg-zinc-950 dark:bg-zinc-950 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-zinc-900/80 dark:bg-zinc-900/80 border-b border-border">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {lang || 'code'}
        </span>
        <CopyButton text={rawCode} />
      </div>
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed m-0">
        <code className={cn('font-mono text-zinc-100', codeProps.className)}>{rawCode}</code>
      </pre>
    </div>
  );
}

function MarkdownCode({
  className,
  children,
  ...props
}: Readonly<React.ComponentPropsWithoutRef<'code'>>) {
  const isBlock = typeof className === 'string' && /language-\w+/.test(className);
  if (isBlock) {
    return <code className={className} {...props}>{children}</code>;
  }
  return (
    <code className="markdown-inline-code" {...props}>
      {children}
    </code>
  );
}

interface ChatMessageProps {
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly isLoading?: boolean;
  readonly websiteUrls?: string[];
  readonly loadingMessages?: string[];
  readonly enableTyping?: boolean;
}

export function ChatMessage({ role, content, isLoading, websiteUrls, loadingMessages = [], enableTyping = false }: ChatMessageProps) {
  const isUser = role === 'user';
  const rotatingMessage = useRotatingMessage(loadingMessages, 2000, isLoading);
  
  // Use typewriter effect for assistant messages when enabled
  const shouldType = !isUser && !isLoading && enableTyping && content.length > 0;
  const { displayedText, isTyping } = useTypewriter({
    text: content,
    speed: 1,
    autoStart: shouldType,
  });
  
  // Use typed text when typing is enabled, otherwise use full content
  const rawContent = shouldType ? displayedText : content;
  const displayContent = useMemo(
    () => normalizeMarkdownContent(rawContent),
    [rawContent]
  );

  return (
    <div
      className={cn(
        'flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <div
        className={cn(
          'flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'
        )}
      >
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-primary text-primary-foreground rounded-tr-sm'
            : 'bg-muted text-foreground rounded-tl-sm'
        )}
      >
        {isLoading ? (
          <div className="flex items-center gap-2 py-1">
            <div className="flex gap-1.5">
              <span className="w-2 h-2 rounded-full bg-current animate-bounce [animation-delay:-0.3s] opacity-60" />
              <span className="w-2 h-2 rounded-full bg-current animate-bounce [animation-delay:-0.15s] opacity-60" />
              <span className="w-2 h-2 rounded-full bg-current animate-bounce opacity-60" />
            </div>
            {rotatingMessage && (
              <span className="text-sm text-muted-foreground animate-in fade-in duration-300">
                {rotatingMessage}
              </span>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed prose-p:my-2 prose-headings:my-3 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 [&_.markdown-inline-code]:rounded [&_.markdown-inline-code]:bg-muted [&_.markdown-inline-code]:px-1.5 [&_.markdown-inline-code]:py-0.5 [&_.markdown-inline-code]:font-mono [&_.markdown-inline-code]:text-xs">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  pre: CodeBlockWrapper,
                  code: MarkdownCode,
                }}
              >
                {displayContent}
              </ReactMarkdown>
              {shouldType && isTyping && (
                <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse" />
              )}
            </div>
            {websiteUrls && websiteUrls.length > 0 && !isTyping && (
              <div className="pt-2 border-t border-border/50 space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Related articles:</p>
                <div className="flex flex-col gap-1.5">
                  {websiteUrls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1.5 transition-colors group"
                    >
                      <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                      <span className="truncate">{url}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
