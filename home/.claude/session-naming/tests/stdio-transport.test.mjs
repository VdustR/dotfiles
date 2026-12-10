import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("the stdio transport receives a message from a Node command", async () => {
  const message = { jsonrpc: "2.0", id: 1, result: { ok: true } };
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["-e", "console.log(process.argv[1])", JSON.stringify(message)],
  });
  const messages = [];
  const errors = [];
  transport.onmessage = (value) => messages.push(value);
  transport.onerror = (error) => errors.push(error);
  const closed = new Promise((resolve) => { transport.onclose = resolve; });
  await transport.start();
  await closed;
  assert.deepEqual(errors, []);
  assert.deepEqual(messages, [message]);
});

test("the stdio transport reports ENOENT for a missing executable", async () => {
  const transport = new StdioClientTransport({ command: `missing-command-${randomUUID()}` });
  const errors = [];
  transport.onerror = (error) => errors.push(error.code);
  const closed = new Promise((resolve) => { transport.onclose = resolve; });
  await transport.start().catch((error) => assert.equal(error.code, "ENOENT"));
  await closed;
  assert.deepEqual(errors, ["ENOENT"]);
});
