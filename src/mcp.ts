/* A Model Context Protocol server over standard input and output, one JSON
   message a line. It offers a session as a single tool. */
import { createInterface } from "node:readline";
import { Session, asTool } from "./session";

const VERSIONS = ["2025-06-18", "2024-11-05", "2025-11-25"];
type Message = { jsonrpc: "2.0"; id?: string | number; method?: string; params?: Record<string, any> };

/** Answers one message. Notifications get no answer. */
export function answer(session: Session, m: Message): object | undefined {
  if (m.id === undefined) return undefined;
  const ok = (result: object) => ({ jsonrpc: "2.0", id: m.id, result });
  const no = (code: number, message: string) => ({ jsonrpc: "2.0", id: m.id, error: { code, message } });
  const tool = asTool(session);
  switch (m.method) {
    case "initialize": return ok({ protocolVersion: VERSIONS.includes(m.params?.protocolVersion) ? m.params!.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "peek", version: "0.1.0" } });
    case "ping": return ok({});
    case "tools/list": return ok({ tools: [{ name: tool.name, description: tool.description, inputSchema: tool.schema, annotations: { readOnlyHint: true } }] });
    case "tools/call": {
      if (m.params?.name !== tool.name) return no(-32602, `There is no tool called ${m.params?.name}.`);
      const { text, isError } = tool.run(m.params.arguments ?? {});
      return ok({ content: [{ type: "text", text }], isError });
    }
    default: return no(-32601, `This server does not know ${m.method}.`);
  }
}

export function serve(session: Session, refresh: () => void = () => {}): void {
  createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    let reply: object | undefined;
    try { refresh(); reply = answer(session, JSON.parse(line)); }
    catch (e) { reply = { jsonrpc: "2.0", id: null, error: { code: e instanceof SyntaxError ? -32700 : -32603, message: (e as Error).message } }; }
    if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
  });
}
