/**
 * Type definitions for streaming chat application
 */

export interface StreamingState {
  phase: 'plan' | 'urls' | 'answer' | 'citations' | 'idle';
  planText: string;
  urls: URLStatus[];
  answer: string;
  citations: Citation[];
  isComplete: boolean;
  error?: string;
}

export interface URLStatus {
  url: string;
  status: 'crawling' | 'found' | 'failed';
  title?: string;
  favicon?: string;
  description?: string;
}

export interface Citation {
  id: number;
  title: string;
  url: string;
  domain: string;
  favicon?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streamingState?: StreamingState;
  createdAt: Date;
}

export interface ChatContextType {
  messages: Message[];
  isStreaming: boolean;
  streamingState: StreamingState;
  sendMessage: (question: string) => Promise<void>;
  newChat: () => void;
}

export interface APIEvent {
  type:
    | 'plan'
    | 'search_urls'
    | 'url_status'
    | 'answer_chunk'
    | 'citations'
    | 'done'
    | 'response'
    | 'error';
  data: Record<string, unknown>;
}
