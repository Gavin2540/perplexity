/**
 * Streaming API route for chat responses
 * Handles Server-Sent Events (SSE) to stream responses from the mock API
 * Extracts text content from Perplexity API response format
 */

function extractTextFromApiResponse(data: unknown): string {
  if (typeof data !== 'object' || data === null) return '';

  // Check if this is a blocks-based response with markdown content
  const blocks = (data as Record<string, unknown>).blocks;
  if (Array.isArray(blocks)) {
    for (const block of blocks) {
      if (
        block &&
        typeof block === 'object' &&
        (block as Record<string, unknown>).diff_block &&
        typeof (block as Record<string, unknown>).diff_block === 'object'
      ) {
        const patches = (block as Record<string, unknown>).diff_block as Record<string, unknown>;
        const patchList = Array.isArray(patches.patches) ? patches.patches : [];
        for (const patch of patchList) {
          if (!patch || typeof patch !== 'object') continue;
          const value = (patch as Record<string, unknown>).value;
          if (value && typeof value === 'object') {
            const possibleAnswer = (value as { answer?: unknown }).answer;
            if (typeof possibleAnswer === 'string') {
              return possibleAnswer;
            }
          }
          if (typeof value === 'string') {
            return value;
          }
        }
      }
    }
  }
  
  // Fallback: look for text field at root level
  if (data.text && typeof data.text === 'string') {
    return data.text;
  }
  
  return '';
}

function sendStreamEvent(
  controller: ReadableStreamController<Uint8Array>,
  type: string,
  content: unknown
) {
  try {
    const message = `data: ${JSON.stringify({ type, content })}\n\n`;
    controller.enqueue(new TextEncoder().encode(message));
  } catch (error) {
    console.debug('Failed to send stream event:', error);
  }
}

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const response = await fetch(
            'https://mock-askperplexity.piyushhhxyz.deno.net',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ question }),
            }
          );

          if (!response.ok) {
            throw new Error(`API responded with status ${response.status}`);
          }

          const reader = response.body?.getReader();
          if (!reader) {
            throw new Error('No response body');
          }

          const decoder = new TextDecoder();
          let buffer = '';
          let isClosed = false;

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              const chunk = decoder.decode(value, { stream: true });
              buffer += chunk;

              // Split by event boundaries (empty line between events)
              const parts = buffer.split('\n\n');
              buffer = parts[parts.length - 1]; // Keep incomplete part in buffer

              for (let i = 0; i < parts.length - 1; i++) {
                const part = parts[i].trim();
                if (!part) continue;

                const lines = part.split('\n');
                let eventType = '';
                let eventData = '';

                for (const line of lines) {
                  if (line.startsWith('event: ')) {
                    eventType = line.substring(7).trim();
                  } else if (line.startsWith('data: ')) {
                    eventData = line.substring(6).trim();
                  }
                }

                if (eventData && eventType === 'message') {
                  try {
                    const parsed = JSON.parse(eventData);
                    const text = extractTextFromApiResponse(parsed);
                    
                    // Send different event types based on content
                    if (text) {
                      sendStreamEvent(controller, 'answer_chunk', { text });
                    } else if (parsed.blocks) {
                      // Sending full response structure for UI to process
                      sendStreamEvent(controller, 'response', parsed);
                    }
                  } catch (e) {
                    console.debug('Failed to parse event data:', e);
                  }
                }
              }
            }

            // Process any remaining buffer
            if (buffer.trim()) {
              const lines = buffer.split('\n');
              let eventType = '';
              let eventData = '';

              for (const line of lines) {
                if (line.startsWith('event: ')) {
                  eventType = line.substring(7).trim();
                } else if (line.startsWith('data: ')) {
                  eventData = line.substring(6).trim();
                }
              }

              if (eventData && eventType === 'message') {
                try {
                  const parsed = JSON.parse(eventData);
                  const text = extractTextFromApiResponse(parsed);
                  if (text) {
                    sendStreamEvent(controller, 'answer_chunk', { text });
                  }
                } catch (e) {
                  console.debug('Failed to parse final event:', e);
                }
              }
            }

            // Send completion event
            sendStreamEvent(controller, 'done', { status: 'complete' });
            isClosed = true;
            controller.close();
          } catch (readError) {
            console.debug('Read error:', readError);
            if (!isClosed) {
              sendStreamEvent(controller, 'error', { error: 'Stream read failed' });
              try {
                controller.close();
              } catch (e) {
                console.debug('Error closing controller:', e);
              }
            }
          }
        } catch (error) {
          console.error('Stream start error:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          try {
            sendStreamEvent(controller, 'error', { error: errorMessage });
            controller.close();
          } catch (closeError) {
            console.debug('Failed to send error event:', closeError);
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('POST error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const question = searchParams.get('q') || 'Hello';

    const upstreamResponse = await fetch(
      'https://mock-askperplexity.piyushhhxyz.deno.net',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      }
    );

    if (!upstreamResponse.ok) {
      throw new Error(`API responded with status ${upstreamResponse.status}`);
    }

    if (!upstreamResponse.body) {
      throw new Error('Missing upstream body');
    }

    const upstreamReader = upstreamResponse.body.getReader();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await upstreamReader.read();
            if (done) {
              controller.enqueue(encoder.encode('event: done\ndata: {}\n\n'));
              break;
            }

            if (value) {
              controller.enqueue(value);
            }
          }
        } catch (error) {
          console.error('Stream proxy error:', error);
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({
                error: error instanceof Error ? error.message : 'Stream proxy failed',
              })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
      cancel() {
        upstreamReader.cancel().catch(() => undefined);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('GET error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
