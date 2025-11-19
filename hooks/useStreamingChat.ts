 'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Message, StreamingState } from '@/lib/types';
import {
  extractEventsFromPayload,
  initialStreamingState,
  updateStreamingState,
} from '@/lib/streamParser';

export const useStreamingChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingState, setStreamingState] = useState<StreamingState>(initialStreamingState);
  const [isStreaming, setIsStreaming] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const streamingStateRef = useRef<StreamingState>(initialStreamingState);
  const hasCommittedRef = useRef(false);

  useEffect(() => {
    streamingStateRef.current = streamingState;
  }, [streamingState]);

  const closeStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  const finalizeStream = useCallback(() => {
    if (hasCommittedRef.current) return;
    hasCommittedRef.current = true;
    closeStream();
    setIsStreaming(false);

    const finalState = streamingStateRef.current;
    if (!finalState.answer) return;

    const assistantMessage: Message = {
      id: `${Date.now()}-assistant`,
      role: 'assistant',
      content: finalState.answer,
      streamingState: finalState,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, assistantMessage]);
  }, [closeStream]);

  const resetStreamingState = useCallback(() => {
    hasCommittedRef.current = false;
    streamingStateRef.current = initialStreamingState;
    setStreamingState(initialStreamingState);
  }, []);

  const handleStreamEvents = useCallback(
    (payload: unknown) => {
      const events = extractEventsFromPayload(payload);
      if (!events.length) return;

      setStreamingState((prev) => {
        let nextState = prev;
        events.forEach((event) => {
          nextState = updateStreamingState(nextState, event);
        });
        streamingStateRef.current = nextState;
        return nextState;
      });

      if (events.some((event) => event.type === 'done')) {
        finalizeStream();
      }
    },
    [finalizeStream]
  );

  const sendMessage = useCallback(
    async (question: string) => {
      const trimmedQuestion = question.trim();
      if (!trimmedQuestion) return;

      const userMessage: Message = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: trimmedQuestion,
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);
      resetStreamingState();
      closeStream();

      try {
        const params = new URLSearchParams({ q: trimmedQuestion });
        const eventSource = new EventSource(`/api/stream?${params.toString()}`);
        eventSourceRef.current = eventSource;

        eventSource.onmessage = (event) => {
          if (!event.data) return;
          try {
            const payload = JSON.parse(event.data);
            handleStreamEvents(payload);
          } catch (error) {
            console.debug('Failed to parse SSE payload', error);
          }
        };

        eventSource.addEventListener('done', () => {
          finalizeStream();
        });

        eventSource.onerror = () => {
          closeStream();
          setIsStreaming(false);
          setStreamingState((prev) => ({
            ...prev,
            error: 'Failed to connect to stream',
            isComplete: true,
          }));
          hasCommittedRef.current = true;
        };
      } catch (error) {
        closeStream();
        setIsStreaming(false);
        setStreamingState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Unknown error',
          isComplete: true,
        }));
      }
    },
    [closeStream, finalizeStream, handleStreamEvents, resetStreamingState]
  );

  const newChat = useCallback(() => {
    closeStream();
    setMessages([]);
    resetStreamingState();
    setIsStreaming(false);
  }, [closeStream, resetStreamingState]);

  return {
    messages,
    isStreaming,
    streamingState,
    sendMessage,
    newChat,
  };
};

