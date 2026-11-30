'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Message } from '../types';

let messageCounter = 0;
function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  messageCounter += 1;
  return `${Date.now()}-${messageCounter}`;
}

export const useChatMessages = (isTyping = false) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const t = useTranslations('chatWidget');

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    // Use requestAnimationFrame to avoid forced reflows
    const rafId = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(rafId);
  }, [messages]);

  // Abort any in-flight request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const sendMessage = async (message: string = inputMessage, onTypeWriter?: (text: string, callback?: () => void) => void) => {
    if (!message.trim() || isLoading || isTyping) return;

    const userMessage: Message = {
      id: createMessageId(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: message.trim() }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const text = await response.text();
        let errorMsg = t('errorMessage');
        try {
          const data = JSON.parse(text);
          errorMsg = data.error || errorMsg;
        } catch {
          // response was not JSON (e.g. Vercel 500 page) — use default message
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      if (controller.signal.aborted) return;

      if (onTypeWriter) {
        onTypeWriter(data.response, () => {
          if (controller.signal.aborted) return;
          const assistantMessage: Message = {
            id: createMessageId(),
            role: 'assistant',
            content: data.response,
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, assistantMessage]);
        });
      } else {
        const assistantMessage: Message = {
          id: createMessageId(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const errorMessage: Message = {
        id: createMessageId(),
        role: 'assistant',
        content: error instanceof Error ? error.message : t('errorMessage'),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const resetChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setMessages([]);
    setInputMessage('');
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return {
    messages,
    inputMessage,
    setInputMessage,
    isLoading,
    messagesEndRef,
    sendMessage,
    resetChat,
    handleKeyDown,
  };
};
