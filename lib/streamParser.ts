/**
 * Stream parser utility for handling SSE events
 */

import { APIEvent, Citation, StreamingState, URLStatus } from './types';

type JsonRecord = Record<string, unknown>;

const isJsonRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null;

const asJsonArray = (value: unknown): JsonRecord[] =>
  Array.isArray(value) ? value.filter(isJsonRecord) : [];

const getPatches = (block: JsonRecord): JsonRecord[] => {
  const diffBlock = block.diff_block;
  if (!isJsonRecord(diffBlock)) return [];
  return asJsonArray(diffBlock.patches);
};

const getPlanText = (patches: JsonRecord[]): string | null => {
  for (let i = patches.length - 1; i >= 0; i -= 1) {
    const patchValue = patches[i]?.value;
    if (typeof patchValue === 'string') return patchValue;
    if (isJsonRecord(patchValue)) {
      const goals = patchValue.goals;
      if (Array.isArray(goals) && goals.length > 0) {
        const firstGoal = goals[0];
        if (isJsonRecord(firstGoal) && typeof firstGoal.description === 'string') {
          return firstGoal.description;
        }
      }
    }
  }
  return null;
};

const getUrlStatuses = (patches: JsonRecord[]): URLStatus[] => {
  const urls: URLStatus[] = [];
  patches.forEach((patch) => {
    const patchValue = patch.value;
    if (!isJsonRecord(patchValue)) return;
    const webResults = patchValue.web_results;
    if (!Array.isArray(webResults)) return;
    webResults.forEach((result) => {
      if (!isJsonRecord(result) || typeof result.url !== 'string') return;
      urls.push({
        url: result.url,
        title: typeof result.name === 'string' ? result.name : undefined,
        description: typeof result.snippet === 'string' ? result.snippet : undefined,
        status: 'found',
      });
    });
  });
  return urls;
};

const normalizeDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const getCitations = (patches: JsonRecord[]): Citation[] => {
  const citations: Citation[] = [];
  patches.forEach((patch, index) => {
    const patchValue = patch.value;
    if (!isJsonRecord(patchValue)) return;
    const webResult = patchValue.web_result;
    if (!isJsonRecord(webResult) || typeof webResult.url !== 'string') return;

    citations.push({
      id: index + 1,
      title: typeof webResult.name === 'string' ? webResult.name : 'Source',
      url: webResult.url,
      domain:
        (isJsonRecord(webResult.meta_data) && typeof webResult.meta_data.domain_name === 'string'
          ? webResult.meta_data.domain_name
          : normalizeDomain(webResult.url)),
    });
  });
  return citations;
};

const getAnswerChunk = (patches: JsonRecord[]): string => {
  const chunks: string[] = [];
  patches.forEach((patch) => {
    const patchValue = patch.value;
    if (typeof patchValue === 'string') {
      chunks.push(patchValue);
      return;
    }
    if (isJsonRecord(patchValue)) {
      const chunkList = patchValue.chunks;
      if (Array.isArray(chunkList)) {
        chunks.push(
          chunkList
            .map((chunk) => (typeof chunk === 'string' ? chunk : ''))
            .join('')
        );
        return;
      }
      if (typeof patchValue.answer === 'string') {
        chunks.push(patchValue.answer);
      }
    }
  });
  return chunks.join('');
};

export const extractEventsFromPayload = (payload: unknown): APIEvent[] => {
  if (!isJsonRecord(payload)) return [];
  const events: APIEvent[] = [];

  const blocks = asJsonArray(payload.blocks);
  blocks.forEach((block) => {
    const patches = getPatches(block);
    const intendedUsage =
      typeof block.intended_usage === 'string' ? block.intended_usage : undefined;
    switch (intendedUsage) {
      case 'plan':
      case 'pro_search_steps': {
        const text = getPlanText(patches);
        if (text) {
          events.push({ type: 'plan', data: { text } });
        }
        break;
      }
      case 'web_results': {
        const urls = getUrlStatuses(patches);
        if (urls.length) {
          events.push({ type: 'search_urls', data: { urls } });
        }
        break;
      }
      case 'sources_answer_mode': {
        const citations = getCitations(patches);
        if (citations.length) {
          events.push({ type: 'citations', data: { citations } });
          events.push({
            type: 'search_urls',
            data: {
              urls: citations.map((citation) => ({
                url: citation.url,
                title: citation.title,
                status: 'found',
              })),
            },
          });
        }
        break;
      }
      case 'ask_text': {
        const text = getAnswerChunk(patches);
        if (text) {
          events.push({ type: 'answer_chunk', data: { text } });
        }
        break;
      }
      default:
        break;
    }
  });

  const status = typeof payload.status === 'string' ? payload.status : undefined;
  const stepType = typeof payload.step_type === 'string' ? payload.step_type : undefined;
  if (status === 'COMPLETED' || stepType === 'FINAL') {
    events.push({ type: 'done', data: {} });
  }

  if (typeof payload.error === 'string') {
    events.push({ type: 'error', data: { error: payload.error } });
  }

  return events;
};

const isCitation = (value: unknown): value is Citation =>
  isJsonRecord(value) &&
  typeof value.url === 'string' &&
  typeof value.title === 'string' &&
  typeof value.id === 'number' &&
  typeof value.domain === 'string';

const isUrlStatusLike = (value: unknown): value is URLStatus =>
  isJsonRecord(value) &&
  typeof value.url === 'string' &&
  typeof value.status === 'string';

const mergeUrls = (existing: URLStatus[], incoming: URLStatus[]) => {
  const map = new Map(existing.map((url) => [url.url, url]));
  incoming.forEach((url) => {
    const current = map.get(url.url);
    map.set(url.url, { ...current, ...url });
  });
  return Array.from(map.values());
};

export const updateStreamingState = (
  currentState: StreamingState,
  event: APIEvent
): StreamingState => {
  switch (event.type) {
    case 'plan':
      const planText = typeof event.data.text === 'string' ? event.data.text : '';
      return {
        ...currentState,
        phase: 'plan',
        planText,
      };
    case 'search_urls': {
      const incoming = Array.isArray(event.data.urls)
        ? event.data.urls.filter(isUrlStatusLike)
        : [];
      const urls = mergeUrls(currentState.urls, incoming);
      return {
        ...currentState,
        phase: 'urls',
        urls,
      };
    }
    case 'answer_chunk':
      const answerChunk = typeof event.data.text === 'string' ? event.data.text : '';
      return {
        ...currentState,
        phase: 'answer',
        answer: currentState.answer + answerChunk,
      };
    case 'citations':
      const citations = Array.isArray(event.data.citations)
        ? event.data.citations.filter(isCitation)
        : [];
      return {
        ...currentState,
        phase: 'citations',
        citations,
      };
    case 'error':
      const errorMessage =
        typeof event.data.error === 'string' ? event.data.error : 'Unknown error occurred';
      return {
        ...currentState,
        error: errorMessage,
        isComplete: true,
      };
    case 'done':
      return {
        ...currentState,
        isComplete: true,
      };
    default:
      return currentState;
  }
};

export const initialStreamingState: StreamingState = {
  phase: 'idle',
  planText: '',
  urls: [],
  answer: '',
  citations: [],
  isComplete: false,
};
