import assert from "node:assert/strict";
import test from "node:test";
import { createRoot, createSignal, flush } from "solid-js";
import type {
  Encoding,
  TokenRequest,
  TokenResponse,
} from "../src/tokenizer.ts";
import { useTokens } from "../src/useTokens.ts";

test("token views discard stale replies and release their worker on navigation", (t) => {
  const requests: TokenRequest[] = [];
  let terminated = false;
  let worker: TestWorker;
  class TestWorker {
    onmessage!: (event: { data: TokenResponse }) => void;
    constructor() {
      worker = this;
    }
    postMessage(request: TokenRequest) {
      requests.push(request);
    }
    terminate() {
      terminated = true;
    }
  }

  const original = Object.getOwnPropertyDescriptor(globalThis, "Worker");
  Object.defineProperty(globalThis, "Worker", {
    value: TestWorker,
    configurable: true,
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "Worker", original);
    else Reflect.deleteProperty(globalThis, "Worker");
  });

  const [input, setInput] = createSignal("first");
  const [encoding, setEncoding] = createSignal<Encoding>("cl100k_base");
  const view = createRoot((dispose) => ({
    dispose,
    ...useTokens(input, encoding),
  }));
  flush();
  const reply = (request: number) => {
    worker.onmessage({
      data: { request, ids: [request], pieces: [], bytes: [] },
    });
    flush();
  };

  assert.equal(view.loading(), true);
  reply(1);
  assert.deepEqual(view.result()?.ids, [1]);
  setInput("second");
  flush();
  assert.equal(view.result(), null);
  setEncoding("o200k_base");
  flush();
  assert.deepEqual(requests[2], {
    request: 3,
    input: "second",
    encoding: "o200k_base",
    details: true,
  });
  reply(2);
  assert.equal(view.loading(), true);
  reply(3);
  assert.deepEqual(view.result()?.ids, [3]);
  reply(2);
  assert.deepEqual(view.result()?.ids, [3]);
  view.dispose();
  assert.equal(terminated, true);
});
