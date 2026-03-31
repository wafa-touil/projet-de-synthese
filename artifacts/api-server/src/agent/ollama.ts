const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434";
const DEFAULT_OLLAMA_MODEL = "qwen2.5:3b";
const DEFAULT_OLLAMA_TIMEOUT_MS = 45_000;

export class OllamaUnavailableError extends Error {
  readonly name = "OllamaUnavailableError";

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface OllamaChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function getOllamaConfig() {
  const rawTimeout = Number(process.env["OLLAMA_TIMEOUT_MS"] ?? DEFAULT_OLLAMA_TIMEOUT_MS);
  const rawNumPredict = Number(process.env["OLLAMA_NUM_PREDICT"] ?? 160);

  return {
    baseUrl: (process.env["OLLAMA_BASE_URL"] ?? DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, ""),
    model: process.env["OLLAMA_MODEL"] ?? DEFAULT_OLLAMA_MODEL,
    timeoutMs: Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : DEFAULT_OLLAMA_TIMEOUT_MS,
    numPredict: Number.isFinite(rawNumPredict) && rawNumPredict > 0 ? rawNumPredict : 160,
  };
}

export async function chatWithOllama(messages: OllamaChatMessage[]): Promise<string> {
  const config = getOllamaConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: config.model,
        stream: false,
        format: "json",
        messages,
        options: {
          temperature: 0.2,
          num_predict: config.numPredict,
        },
      }),
    });
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof Error && error.name === "AbortError") {
      throw new OllamaUnavailableError(
        `Ollama request timed out after ${config.timeoutMs} ms for model ${config.model}.`,
      );
    }

    throw new OllamaUnavailableError(
      error instanceof Error
        ? `Unable to reach Ollama at ${config.baseUrl}: ${error.message}`
        : `Unable to reach Ollama at ${config.baseUrl}.`,
    );
  }
  clearTimeout(timeout);

  if (!response.ok) {
    const detail = await response.text();
    throw new OllamaUnavailableError(
      `Ollama request failed (${response.status} ${response.statusText}): ${detail || "no detail"}`,
    );
  }

  const payload = (await response.json()) as {
    message?: {
      content?: string;
    };
  };

  const content = payload.message?.content?.trim();
  if (!content) {
    throw new OllamaUnavailableError("Ollama returned an empty response body.");
  }

  return content;
}
