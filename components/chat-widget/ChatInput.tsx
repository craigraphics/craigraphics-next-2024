'use client';

import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ChatInputProps {
  inputMessage: string;
  setInputMessage: (value: string) => void;
  onSendMessage: () => void;
  onReset: () => void;
  isLoading: boolean;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export const ChatInput = ({ inputMessage, setInputMessage, onSendMessage, onReset, isLoading, onKeyDown }: ChatInputProps) => {
  const t = useTranslations('chatWidget');

  return (
    <div className="p-6 border-t border-muted bg-background/40 dark:bg-background/60">
      <div className="flex space-x-3">
        <div className="flex-1 relative">
          <input
            type="text"
            id="chat-input"
            value={inputMessage}
            onChange={e => setInputMessage(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t('placeholder')}
            className="w-full px-4 py-3 rounded-2xl border border-muted bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            disabled={isLoading}
            maxLength={500}
            aria-label={t('placeholder') || 'Chat message input'}
            aria-describedby="chat-input-char-count"
          />
          <div id="chat-input-char-count" className="absolute bottom-1 right-2 text-xs text-muted-foreground opacity-50" aria-live="polite">
            {inputMessage.length}/500
          </div>
        </div>
        <Button
          onClick={onSendMessage}
          disabled={!inputMessage.trim() || isLoading}
          className="h-12 w-12 rounded-full bg-primary hover:bg-secondary disabled:opacity-50 transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
          aria-label="Send message"
        >
          <Send className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
        </Button>
      </div>

      <p className="text-xs mt-3 text-center text-muted-foreground">
        {t('disclaimer')}
        <button
          onClick={onReset}
          className="ml-1 text-primary hover:text-secondary underline"
        >
          {t('resetConversation')}
        </button>
      </p>
    </div>
  );
};
