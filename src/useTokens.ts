import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  type Accessor,
} from "solid-js";
import type { Encoding, TokenRequest, TokenResponse } from "./tokenizer";

export function useTokens(
  input: Accessor<string>,
  encoding: Accessor<Encoding>,
  details = true,
) {
  const query = createMemo(() => ({
    input: input(),
    encoding: encoding(),
    details,
  }));
  const [completed, setCompleted] = createSignal<{
    query: ReturnType<typeof query>;
    response: TokenResponse;
  } | null>(null);
  const [failure, setFailure] = createSignal<TokenResponse | null>(null);
  let worker: Worker | undefined;
  let request = 0;
  let failed = false;
  function fail() {
    failed = true;
    worker?.terminate();
    worker = undefined;
    setFailure({
      request,
      ids: [],
      pieces: [],
      bytes: [],
      error: "Tokenizer worker could not load.",
    });
  }

  createEffect(query, (next) => {
    if (failed) return;
    try {
      worker ??= new Worker(new URL("./tokenizer.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onerror = fail;
      worker.onmessage = (event: MessageEvent<TokenResponse>) => {
        if (worker && event.data.request === request) {
          setCompleted({ query: next, response: event.data });
        }
      };
      worker.postMessage({
        request: ++request,
        ...next,
      } satisfies TokenRequest);
    } catch {
      fail();
    }
  });
  onSettled(() => () => {
    worker?.terminate();
    worker = undefined;
  });

  const result = createMemo(() => {
    const current = completed();
    return failure() ?? (current?.query === query() ? current.response : null);
  });
  return { result, loading: () => !result() };
}
