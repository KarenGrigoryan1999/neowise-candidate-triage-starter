import { fork } from "node:child_process";
import { once } from "node:events";
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const port = 3100 + Math.floor(Math.random() * 1000);
const server = fork(fileURLToPath(new URL("./server.mjs", import.meta.url)), [], {
  env: { ...process.env, PORT: String(port) },
  stdio: "ignore",
});
const baseUrl = `http://127.0.0.1:${port}`;

after(() => server.kill());

test("provider failures return manual review without a draft", async () => {
  let response;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      response = await fetch(`${baseUrl}/api/triage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "[error]" }),
      });
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  assert.ok(response, "server did not start");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "manual_review",
    topic: null,
    draft: null,
  });
});
