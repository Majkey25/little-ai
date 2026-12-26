import { Errored, Loading, lazy, onSettled, type Component } from "solid-js";
import { l, text } from "../content";
import type { DemoProps } from "../components";

const demos: Record<string, Component<DemoProps>> = {
  ai: lazy(() => import("./Foundations").then((m) => ({ default: m.AIDemo }))),
  neural: lazy(() =>
    import("./Foundations").then((m) => ({ default: m.NeuralDemo })),
  ),
  learning: lazy(() =>
    import("./Foundations").then((m) => ({ default: m.LearningDemo })),
  ),
  tokens: lazy(() =>
    import("./Foundations").then((m) => ({ default: m.TokensDemo })),
  ),
  embeddings: lazy(() =>
    import("./Inside").then((m) => ({ default: m.EmbeddingsDemo })),
  ),
  attention: lazy(() =>
    import("./Inside").then((m) => ({ default: m.AttentionDemo })),
  ),
  prediction: lazy(() =>
    import("./Inside").then((m) => ({ default: m.PredictionDemo })),
  ),
  context: lazy(() =>
    import("./Inside").then((m) => ({ default: m.ContextDemo })),
  ),
  retrieval: lazy(() =>
    import("./Beyond").then((m) => ({ default: m.RetrievalDemo })),
  ),
  hallucinations: lazy(() =>
    import("./Beyond").then((m) => ({ default: m.HallucinationsDemo })),
  ),
  tools: lazy(() => import("./Beyond").then((m) => ({ default: m.ToolsDemo }))),
  reasoning: lazy(() =>
    import("./Beyond").then((m) => ({ default: m.ReasoningDemo })),
  ),
  agents: lazy(() =>
    import("./Picture").then((m) => ({ default: m.AgentsDemo })),
  ),
  alignment: lazy(() =>
    import("./Picture").then((m) => ({ default: m.AlignmentDemo })),
  ),
  engineering: lazy(() =>
    import("./Picture").then((m) => ({ default: m.EngineeringDemo })),
  ),
  whole: lazy(() =>
    import("./Picture").then((m) => ({ default: m.WholeDemo })),
  ),
  images: lazy(() =>
    import("./Images").then((m) => ({ default: m.ImagesDemo })),
  ),
};

type SceneProps = DemoProps & { id: string; onReady: (ready: boolean) => void };

function LoadedScene(props: SceneProps) {
  const Scene = demos[props.id];
  onSettled(() => {
    props.onReady(true);
    return () => props.onReady(false);
  });
  return <Scene lang={props.lang} motion={props.motion} step={props.step} />;
}

export function Demo(props: SceneProps) {
  if (!demos[props.id]) return null;
  return (
    <Errored
      fallback={() => (
        <div class="storage-message" role="alert">
          <p>
            {text(
              l(
                "This scene could not load. Check your connection and reload.",
                "Scéna se nenačetla. Zkontroluj připojení a načti stránku znovu.",
              ),
              props.lang,
            )}
          </p>
          <button class="small-button" onClick={() => window.location.reload()}>
            {text(l("Reload chapter", "Načíst kapitolu znovu"), props.lang)}
          </button>
        </div>
      )}
    >
      <Loading
        fallback={
          <p role="status">
            {text(l("Loading the scene…", "Načítám scénu…"), props.lang)}
          </p>
        }
      >
        <LoadedScene {...props} />
      </Loading>
    </Errored>
  );
}
