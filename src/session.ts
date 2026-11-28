import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { Roles, type ReplayMessage } from "./contracts.js";

export class InvalidLogLineError extends Error {
  constructor(readonly lineNumber: number) {
    super(`Invalid JSON on line ${lineNumber}.`);
  }
}

const asRecord = (value: unknown): Record<string, unknown> | undefined => {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
};

const isSessionContext = (text: string): boolean => {
  const content = text.trim();
  return (
    (content.startsWith("<environment_context>") && content.endsWith("</environment_context>")) ||
    (content.startsWith("# AGENTS.md instructions") &&
      content.includes("<INSTRUCTIONS>") &&
      content.includes("</INSTRUCTIONS>"))
  );
};

const readMessage = (value: unknown): ReplayMessage | undefined => {
  const entry = asRecord(value);
  if (entry?.type !== "response_item") return;

  const payload = asRecord(entry.payload);
  if (payload?.type !== "message" || !Array.isArray(payload.content)) return;

  const { role } = payload;
  if (role !== Roles.user && role !== Roles.assistant) return;

  const parts: string[] = [];
  for (const value of payload.content) {
    const part = asRecord(value);
    if (part?.type !== (role === Roles.user ? "input_text" : "output_text")) continue;
    if (typeof part.text !== "string" || !part.text.trim()) continue;
    if (role === Roles.user && isSessionContext(part.text)) continue;
    parts.push(part.text);
  }
  if (parts.length === 0) return;

  const timestamp = typeof entry.timestamp === "string" ? Date.parse(entry.timestamp) : NaN;
  return {
    role,
    text: parts.join("\n\n"),
    timestamp: Number.isFinite(timestamp) ? timestamp : null,
  };
};

const parseLine = (text: string, lineNumber: number): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidLogLineError(lineNumber);
  }
};

export const readCodexLog = async (filePath: string): Promise<ReplayMessage[]> => {
  const stream = createReadStream(filePath, { encoding: "utf8" });
  const lines = createInterface({ input: stream, crlfDelay: Infinity });
  const log = { lineNumber: 0, messages: [] as ReplayMessage[] };

  try {
    for await (const line of lines) {
      log.lineNumber += 1;
      const text = line.trim();
      if (!text) continue;

      const message = readMessage(parseLine(text, log.lineNumber));
      if (message) log.messages.push(message);
    }
    return log.messages;
  } finally {
    lines.close();
    stream.destroy();
  }
};
