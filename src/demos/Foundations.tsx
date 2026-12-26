import { Show, For, createMemo, createSignal } from "solid-js";
import { l, text } from "../content";
import {
  Flow,
  Network,
  Note,
  Slider,
  LineChart,
  type DemoProps,
} from "../components";
import {
  sigmoid,
  train,
  loss,
  predict,
  orExamples,
  type Weights,
} from "../math";
import { useTokens } from "../useTokens";
import { tokenPage, tokenPreview } from "../tokenPage";
import type { Encoding } from "../tokenizer.worker";

export function AIDemo(props: DemoProps) {
  const [light, setLight] = createSignal(0);
  const [level, setLevel] = createSignal(1);
  const [languagePhase, setLanguagePhase] = createSignal(0);
  const names = [
    l("Artificial intelligence", "Umělá inteligence"),
    l("Machine learning", "Strojové učení"),
    l("Deep learning", "Hluboké učení"),
    l("Large language models", "Velké jazykové modely"),
  ];
  const short = ["AI", "ML", "DL", "LLM"];
  const lightNames = [
    l("Red", "Červená"),
    l("Yellow", "Žlutá"),
    l("Green", "Zelená"),
  ];
  const languageLabels = [
    l("Text", "Text"),
    l("Numbers", "Čísla"),
    l("Next token", "Další token"),
  ];
  const ring = (i: number) =>
    `map-ring ring-${short[i].toLowerCase()} ${level() === i ? "active" : ""}`;
  const definitions = [
    l(
      "Planning a route, following a strategy, or learning from examples.",
      "Plánování cesty, volba strategie nebo učení z příkladů.",
    ),
    l(
      "Examples teach a model. People still choose the data and objective.",
      "Příklady učí model. Člověk stále vybírá data a cíl.",
    ),
    l(
      "Many neural layers learn useful representations.",
      "Mnoho neuronových vrstev se učí užitečné reprezentace.",
    ),
    l(
      "A language model generates text. GPT is one family of Transformers.",
      "Jazykový model generuje text. GPT je jedna rodina transformerů.",
    ),
  ];
  return (
    <div
      class={`demo foundations-story foundations-ai story-beat-${props.step}`}
    >
      <div class="story-visual">
        {props.step === 0 ? (
          <div class="traffic-row traffic-story">
            <div
              class="traffic-light"
              aria-label={text(l("Traffic light", "Semafor"), props.lang)}
            >
              {["#f17c88", "#f7dc7b", "#75cfaa"].map((color, i) => (
                <span
                  style={{
                    background: color,
                    opacity: light() === i ? 1 : 0.18,
                  }}
                />
              ))}
            </div>
            <div>
              <strong>
                {text(l("Written rules", "Napsaná pravidla"), props.lang)}
              </strong>
              <p role="status" aria-live="polite">
                {text(l("Current state", "Aktuální stav"), props.lang)}:{" "}
                <strong>{text(lightNames[light()], props.lang)}</strong>
              </p>
              <Flow
                labels={lightNames.map((name) => text(name, props.lang))}
                active={light()}
              />
            </div>
          </div>
        ) : props.step === 1 ? (
          <div class="ai-map">
            <div class={ring(0)}>
              AI
              <div class={ring(1)}>
                ML
                <div class={ring(2)}>
                  DL<div class={ring(3)}>LLM</div>
                </div>
              </div>
            </div>
            <p>{text(definitions[level()], props.lang)}</p>
          </div>
        ) : (
          <div class={`language-story language-phase-${languagePhase()}`}>
            <Network hero lang={props.lang} />
            <Flow
              labels={languageLabels.map((label) => text(label, props.lang))}
              active={languagePhase()}
            />
          </div>
        )}
      </div>
      <div class="story-controls">
        {props.step === 0 ? (
          <button class="primary" onClick={() => setLight((light() + 1) % 3)}>
            {text(l("Next state", "Další stav"), props.lang)}
          </button>
        ) : props.step === 1 ? (
          <div class="option-list">
            {names.map((name, i) => (
              <button
                class={level() === i ? "selected" : ""}
                aria-pressed={level() === i ? "true" : "false"}
                onClick={() => setLevel(i)}
              >
                <span class={`circle color-${i}`}>{short[i]}</span>
                {text(name, props.lang)}
              </button>
            ))}
          </div>
        ) : (
          <div class="option-list">
            {languageLabels.map((label, i) => (
              <button
                class={languagePhase() === i ? "selected" : ""}
                aria-pressed={languagePhase() === i ? "true" : "false"}
                onClick={() => setLanguagePhase(i)}
              >
                {text(label, props.lang)}
              </button>
            ))}
          </div>
        )}
      </div>
      <details class="story-details">
        <summary>
          {text(l("Rules and AI names", "Pravidla a názvy AI"), props.lang)}
        </summary>
        <p>
          {text(
            l(
              "State + event = next state. This automaton follows rules without training.",
              "Stav + událost = další stav. Tento automat dodržuje pravidla bez tréninku.",
            ),
            props.lang,
          )}
        </p>
        <dl>
          {names.map((name, i) => (
            <div>
              <dt>
                {short[i]} · {text(name, props.lang)}
              </dt>
              <dd>{text(definitions[i], props.lang)}</dd>
            </div>
          ))}
        </dl>
        <Note>
          {text(
            l(
              "The nested map shows the learned-model branch of AI. Symbolic AI exists outside ML.",
              "Vnořená mapa ukazuje větev AI s učením. Symbolická AI existuje i mimo ML.",
            ),
            props.lang,
          )}
        </Note>
      </details>
    </div>
  );
}

export function NeuralDemo(props: DemoProps) {
  const [x, setX] = createSignal(0.8);
  const [y, setY] = createSignal(0.4);
  const [w, setW] = createSignal(1.5);
  const [bias, setBias] = createSignal(-0.5);
  const z = () => x() * w() + y() * 0.8 + bias();
  const result = createMemo(() => sigmoid(z()));
  return (
    <div
      class={`demo foundations-story foundations-neural story-beat-${props.step}`}
    >
      <div class="story-visual">
        <svg
          class="neuron-story-svg"
          viewBox="0 0 400 300"
          role="img"
          aria-label={text(
            [
              l(
                `Inputs x₁ ${x().toFixed(3)} and x₂ ${y().toFixed(3)} enter one neuron.`,
                `Vstupy x₁ ${x().toFixed(3)} a x₂ ${y().toFixed(3)} vstupují do jednoho neuronu.`,
              ),
              l(
                `Weighted inputs ${(x() * w()).toFixed(3)} and ${(y() * 0.8).toFixed(3)} plus bias ${bias().toFixed(2)} give z ${z().toFixed(3)}.`,
                `Vážené vstupy ${(x() * w()).toFixed(3)} a ${(y() * 0.8).toFixed(3)} s posunem ${bias().toFixed(2)} dávají z ${z().toFixed(3)}.`,
              ),
              l(
                `Sigmoid transforms z ${z().toFixed(3)} into output ${result().toFixed(3)}.`,
                `Sigmoid převádí z ${z().toFixed(3)} na výstup ${result().toFixed(3)}.`,
              ),
            ][props.step],
            props.lang,
          )}
        >
          <g
            font-family="inherit"
            text-anchor="middle"
            fill="#333052"
            font-size="20"
            font-weight="800"
          >
            {props.step < 2 ? (
              <>
                {[70, 220].map((cy, i) => (
                  <g>
                    <path
                      class="signal-path"
                      pathLength="100"
                      d={`M115 ${cy} Q185 ${cy} 235 145`}
                      fill="none"
                      stroke="#9691e8"
                      stroke-width="3"
                    />
                    <path
                      class="signal-pulse"
                      pathLength="100"
                      d={`M115 ${cy} Q185 ${cy} 235 145`}
                      fill="none"
                      stroke="#9691e8"
                      stroke-width="3"
                    />
                    <circle
                      cx="70"
                      cy={cy}
                      r="43"
                      fill={i ? "#baedd5" : "#f7dc7b"}
                    />
                    <text x="70" y={cy - 5}>
                      {props.step === 0 ? `x${i + 1}` : `x${i + 1} × w${i + 1}`}
                    </text>
                    <text x="70" y={cy + 22}>
                      {(props.step === 0
                        ? i
                          ? y()
                          : x()
                        : i
                          ? y() * 0.8
                          : x() * w()
                      ).toFixed(3)}
                    </text>
                    {props.step === 1 && (
                      <text x="160" y={cy - 15}>
                        +
                      </text>
                    )}
                  </g>
                ))}
                <circle cx="280" cy="145" r="50" fill="#b6aff8" />
                <text x="280" y="138">
                  {props.step === 0 ? "Σ" : "z"}
                </text>
                <text x="280" y="166">
                  {props.step === 0
                    ? text(l("neuron", "neuron"), props.lang)
                    : z().toFixed(3)}
                </text>
                {props.step === 1 && (
                  <>
                    <path
                      d="M280 235V196"
                      fill="none"
                      stroke="#b8967f"
                      stroke-width="3"
                    />
                    <rect
                      x="223"
                      y="237"
                      width="114"
                      height="42"
                      rx="16"
                      fill="#ffd5b8"
                    />
                    <text x="280" y="264">
                      b = {bias().toFixed(2)}
                    </text>
                  </>
                )}
              </>
            ) : (
              <>
                <path
                  class="signal-path"
                  pathLength="100"
                  d="M132 145H270"
                  fill="none"
                  stroke="#9691e8"
                  stroke-width="3"
                />
                <path
                  class="signal-pulse"
                  pathLength="100"
                  d="M132 145H270"
                  fill="none"
                  stroke="#9691e8"
                  stroke-width="3"
                />
                <circle cx="80" cy="145" r="50" fill="#b6aff8" />
                <text x="80" y="137">
                  z
                </text>
                <text x="80" y="165">
                  {z().toFixed(3)}
                </text>
                <text x="200" y="122">
                  σ(z)
                </text>
                <circle cx="320" cy="145" r="50" fill="#baedd5" />
                <text x="320" y="137">
                  {text(l("Output", "Výstup"), props.lang)}
                </text>
                <text x="320" y="165">
                  {result().toFixed(3)}
                </text>
                <text x="30" y="240">
                  0
                </text>
                <rect
                  x="45"
                  y="225"
                  width="310"
                  height="20"
                  rx="10"
                  fill="#ddd7f4"
                />
                <rect
                  x="45"
                  y="225"
                  width={310 * result()}
                  height="20"
                  rx="10"
                  fill="#75cfaa"
                />
                <text x="375" y="240">
                  1
                </text>
              </>
            )}
          </g>
        </svg>
      </div>
      <div class="story-controls neuron-story-controls">
        {props.step === 1 ? (
          <>
            <Slider
              label={text(l("Weight w₁", "Váha w₁"), props.lang)}
              value={w()}
              min={-3}
              max={3}
              onChange={setW}
            />
            <Slider
              label={text(l("Bias b", "Posun b"), props.lang)}
              value={bias()}
              min={-3}
              max={3}
              onChange={setBias}
            />
          </>
        ) : (
          <>
            <Slider label="x₁" value={x()} onChange={setX} />
            {props.step === 0 && (
              <Slider label="x₂" value={y()} onChange={setY} />
            )}
          </>
        )}
      </div>
      <details class="story-details">
        <summary>
          {text(
            l(
              "Exact calculation and other controls",
              "Přesný výpočet a další ovládání",
            ),
            props.lang,
          )}
        </summary>
        <div class="result-equation">
          <span>
            {x().toFixed(2)} × {w().toFixed(2)} + {y().toFixed(2)} × 0.8 +{" "}
            {bias().toFixed(2)}
          </span>
          <strong>z = {z().toFixed(3)}</strong>
          <span>
            σ(z) = <b>{result().toFixed(3)}</b>
          </span>
        </div>
        <div class="demo-controls">
          {props.step === 1 && (
            <Slider label="x₁" value={x()} onChange={setX} />
          )}
          {props.step !== 0 && (
            <Slider label="x₂" value={y()} onChange={setY} />
          )}
          {props.step !== 1 && (
            <>
              <Slider
                label={text(l("Weight w₁", "Váha w₁"), props.lang)}
                value={w()}
                min={-3}
                max={3}
                onChange={setW}
              />
              <Slider
                label={text(l("Bias b", "Posun b"), props.lang)}
                value={bias()}
                min={-3}
                max={3}
                onChange={setBias}
              />
            </>
          )}
        </div>
        <Network signal={result()} lang={props.lang} />
        <Note>
          {text(
            l(
              "The calculation is for one neuron. This larger network illustrates possible connections. Sigmoid keeps the calculated output between 0 and 1.",
              "Výpočet patří jednomu neuronu. Větší síť ilustruje možné propojení. Sigmoid drží vypočítaný výstup mezi 0 a 1.",
            ),
            props.lang,
          )}
        </Note>
      </details>
    </div>
  );
}

export function LearningDemo(props: DemoProps) {
  const [weights, setWeights] = createSignal<Weights>([0, 0, 0]);
  const [epoch, setEpoch] = createSignal(0);
  const [rate, setRate] = createSignal(0.5);
  const [history, setHistory] = createSignal([loss([0, 0, 0])]);
  const [example, setExample] = createSignal(0);
  const sample = () => orExamples[example()];
  const prediction = createMemo(() =>
    predict(weights(), sample()[0], sample()[1]),
  );
  const run = () => {
    const next = train(weights(), 25, rate());
    setWeights(next);
    setEpoch(epoch() + 25);
    setHistory([...history().slice(-39), loss(next)]);
  };
  const reset = () => {
    setWeights([0, 0, 0]);
    setEpoch(0);
    setHistory([loss([0, 0, 0])]);
  };
  const table = () => (
    <div class="truth-table">
      {orExamples.map(([x, y, expected]) => (
        <div>
          <span>
            {x} OR {y}
          </span>
          <span class={`target color-${expected ? 0 : 2}`}>{expected}</span>
          <div class="probability-track">
            <i style={{ width: `${predict(weights(), x, y) * 100}%` }} />
          </div>
          <strong>{predict(weights(), x, y).toFixed(3)}</strong>
        </div>
      ))}
    </div>
  );
  const chart = () => (
    <LineChart
      values={history()}
      start={epoch() - (history().length - 1) * 25}
      end={epoch()}
      label={text(
        l("Cross-entropy every 25 steps", "Křížová entropie každých 25 kroků"),
        props.lang,
      )}
      max={0.75}
    />
  );
  return (
    <div
      class={`demo foundations-story foundations-learning story-beat-${props.step}`}
    >
      <div class="story-visual">
        {props.step === 0 ? (
          <div class="learning-example-stage">
            <div class="learning-example-inputs">
              <span class="circle color-0">{sample()[0]}</span>
              <strong>OR</strong>
              <span class="circle color-2">{sample()[1]}</span>
            </div>
            <Flow
              labels={[
                text(l("Inputs", "Vstupy"), props.lang),
                text(l("Neuron", "Neuron"), props.lang),
                text(l("Prediction", "Odhad"), props.lang),
              ]}
              active={2}
            />
            <div class="learning-example-output">
              <span>
                {text(l("Target", "Cíl"), props.lang)}{" "}
                <strong>{sample()[2]}</strong>
              </span>
              <span>
                {text(l("Prediction", "Odhad"), props.lang)}{" "}
                <strong>{prediction().toFixed(3)}</strong>
              </span>
            </div>
            <div class="output-gauge">
              <span style={{ width: `${prediction() * 100}%` }} />
            </div>
          </div>
        ) : props.step === 1 ? (
          <div class="learning-loss-stage">
            {chart()}
            <div class="metric-row">
              <span>
                {text(l("Loss", "Chyba"), props.lang)}{" "}
                <strong>{loss(weights()).toFixed(4)}</strong>
              </span>
              <span>
                {text(l("Training steps", "Tréninkové kroky"), props.lang)}{" "}
                <strong>{epoch()}</strong>
              </span>
            </div>
          </div>
        ) : (
          <div class="learning-results-stage">
            {table()}
            <Note>
              {text(
                l(
                  "Target / prediction. These are training examples; unseen data still needs testing.",
                  "Cíl / odhad. Toto jsou tréninkové příklady; nové příklady stále potřebují ověření.",
                ),
                props.lang,
              )}
            </Note>
          </div>
        )}
      </div>
      <div class="story-controls">
        {props.step === 0 ? (
          <div class="option-list">
            {orExamples.map(([x, y], i) => (
              <button
                aria-pressed={example() === i ? "true" : "false"}
                class={example() === i ? "selected" : ""}
                onClick={() => setExample(i)}
              >
                {x} OR {y}
              </button>
            ))}
          </div>
        ) : (
          <>
            <button class="primary" onClick={run} disabled={epoch() >= 2000}>
              {text(l("Train 25 steps", "Trénuj 25 kroků"), props.lang)}
            </button>
            <button class="secondary" onClick={reset}>
              {text(l("Reset model", "Resetuj model"), props.lang)}
            </button>
          </>
        )}
      </div>
      <details class="story-details">
        <summary>
          {text(
            l(
              "Learning rate and exact values",
              "Rychlost učení a přesné hodnoty",
            ),
            props.lang,
          )}
        </summary>
        <Slider
          label={text(l("Learning rate", "Rychlost učení"), props.lang)}
          value={rate()}
          min={0.05}
          max={2}
          step={0.05}
          onChange={setRate}
        />
        {props.step === 0 && (
          <div class="inline-controls">
            <button class="primary" onClick={run} disabled={epoch() >= 2000}>
              {text(l("Train 25 steps", "Trénuj 25 kroků"), props.lang)}
            </button>
            <button class="secondary" onClick={reset}>
              {text(l("Reset model", "Resetuj model"), props.lang)}
            </button>
          </div>
        )}
        <code class="formula">
          w₁ = {weights()[0].toFixed(3)} · w₂ = {weights()[1].toFixed(3)} · b ={" "}
          {weights()[2].toFixed(3)}
        </code>
        {props.step !== 1 && chart()}
        {props.step !== 2 && table()}
        <Note>
          {text(
            l(
              "Real gradient descent in your browser. Four examples cannot demonstrate real-world generalization.",
              "Skutečný gradientní sestup v prohlížeči. Čtyři příklady neukazují zobecnění na skutečný svět.",
            ),
            props.lang,
          )}
        </Note>
      </details>
    </div>
  );
}

export function TokensDemo(props: DemoProps) {
  const [input, setInput] = createSignal(
    "Praha je hlavní město České republiky.",
  );
  const [encoding, setEncoding] = createSignal<Encoding>("cl100k_base");
  const [selected, setSelected] = createSignal<number | null>(null);
  const { result, loading } = useTokens(input, encoding);
  const bytes = createMemo(() => new TextEncoder().encode(input()));
  const countUnavailable = () => loading() || Boolean(result()?.error);
  const inspected = () => selected() ?? 0;
  const page = createMemo(() => tokenPage(result()?.ids ?? [], inspected()));
  const editor = () => (
    <label class="grow">
      {text(l("Try some text", "Zkus vlastní text"), props.lang)}
      <textarea
        aria-label={text(l("Try some text", "Zkus vlastní text"), props.lang)}
        maxlength={1000}
        rows={2}
        value={input()}
        onInput={(e) => {
          setInput(e.currentTarget.value);
          setSelected(null);
        }}
      />
    </label>
  );
  const encodingControl = () => (
    <label>
      {text(l("Encoding", "Slovník"), props.lang)}
      <select
        value={encoding()}
        onInput={(e) => {
          setEncoding(e.currentTarget.value as Encoding);
          setSelected(null);
        }}
      >
        <option>cl100k_base</option>
        <option>o200k_base</option>
      </select>
    </label>
  );
  const presets = () => (
    <div class="preset-row">
      {["Praha je …", "Prague is the capital of Czechia.", "Ahoj 👋!"].map(
        (preset) => (
          <button
            class="small-button"
            aria-pressed={input() === preset ? "true" : "false"}
            onClick={() => {
              setInput(preset);
              setSelected(null);
            }}
          >
            {preset}
          </button>
        ),
      )}
    </div>
  );
  const tokenCount = () => (
    <strong
      aria-label={
        countUnavailable()
          ? text(
              l("Token count unavailable", "Počet tokenů není k dispozici"),
              props.lang,
            )
          : undefined
      }
    >
      {countUnavailable() ? "—" : result()?.ids.length}
    </strong>
  );
  const countStatus = () => (
    <span role="status">
      {loading() || !result() ? (
        text(l("Loading the tokenizer…", "Načítám tokenizer…"), props.lang)
      ) : (
        <>
          {text(l("Tokens", "Tokeny"), props.lang)}: {tokenCount()}
        </>
      )}
    </span>
  );
  return (
    <div
      class={`demo foundations-story foundations-tokens story-beat-${props.step}`}
    >
      {props.step === 0 && (
        <div class="story-visual token-story-stage">
          <div class="token-text-stage">
            {editor()}
            <div class="token-byte-preview">
              <span>
                {text(l("UTF-8 bytes", "Bajty UTF-8"), props.lang)}:{" "}
                <strong>{bytes().length}</strong>
              </span>
              {countStatus()}
              <code
                aria-label={text(
                  l("First 12 UTF-8 bytes", "Prvních 12 bajtů UTF-8"),
                  props.lang,
                )}
              >
                {[...bytes().slice(0, 12)]
                  .map((byte) => byte.toString(16).padStart(2, "0"))
                  .join(" ")}
                {bytes().length > 12 ? " …" : ""}
              </code>
            </div>
          </div>
        </div>
      )}
      {props.step < 2 && (
        <div class="story-controls">
          {props.step === 0 ? presets() : encodingControl()}
        </div>
      )}
      <Flow
        labels={[
          text(l("Text", "Text"), props.lang),
          "UTF-8",
          text(l("Tokens", "Tokeny"), props.lang),
          "ID",
        ]}
        active={props.step === 0 ? 1 : props.step + 1}
      />
      <details class="story-details">
        <summary>
          {text(
            l("Text, encoding and exact bytes", "Text, slovník a přesné bajty"),
            props.lang,
          )}
        </summary>
        {props.step !== 0 && (
          <>
            {editor()}
            {presets()}
          </>
        )}
        {props.step !== 1 && encodingControl()}
        <div class="token-stats">
          <div>
            {tokenCount()}
            <span>{text(l("Tokens", "Tokeny"), props.lang)}</span>
          </div>
          <div>
            <strong>{[...input()].length}</strong>
            <span>{text(l("Code points", "Kódové body"), props.lang)}</span>
          </div>
          <div>
            <strong>{bytes().length}</strong>
            <span>{text(l("UTF-8 bytes", "Bajty UTF-8"), props.lang)}</span>
          </div>
        </div>
        <code class="token-all-bytes">
          UTF-8 hex:{" "}
          {[...bytes()]
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join(" ") || "∅"}
        </code>
        <Note>
          {text(
            l(
              "Plain text only. One visible symbol can contain several code points. Joining the token bytes restores the original text.",
              "Pouze prostý text. Jeden viditelný znak může mít více kódových bodů. Spojení bajtů tokenů obnoví původní text.",
            ),
            props.lang,
          )}
        </Note>
      </details>
      {result()?.error && (
        <p role="alert">
          {text(
            l(
              "Token counting failed. Reload to try again.",
              "Počítání tokenů selhalo. Obnov stránku a zkus to znovu.",
            ),
            props.lang,
          )}
        </p>
      )}
      {props.step !== 0 && (
        <div class="story-visual token-story-stage">
          <div class="token-count-readout">{countStatus()}</div>
          <Show when={!countUnavailable() && result()} keyed>
            {(tokens) => (
              <>
                {page().length < tokens.ids.length && (
                  <Slider
                    label={text(
                      l("Token position", "Pořadí tokenu"),
                      props.lang,
                    )}
                    value={inspected() + 1}
                    min={1}
                    max={tokens.ids.length}
                    step={1}
                    suffix={` / ${tokens.ids.length}`}
                    onChange={(position) => setSelected(position - 1)}
                  />
                )}
                {props.step === 2 && tokens.ids[inspected()] !== undefined && (
                  <div
                    class="byte-inspector token-inspector-stage"
                    role="status"
                    aria-atomic="true"
                  >
                    <span class={`token color-${inspected() % 4}`}>
                      <span>{tokenPreview(tokens.pieces[inspected()])}</span>
                    </span>
                    <strong>#{tokens.ids[inspected()]}</strong>
                    <For each={[inspected()]}>
                      {(index) => <code>UTF-8 hex: {tokens.bytes[index]}</code>}
                    </For>
                  </div>
                )}
                <div class="token-list">
                  <For each={page()} keyed={(token) => token.index}>
                    {(token) => (
                      <button
                        class={`token color-${token().index % 4} ${inspected() === token().index ? "selected" : ""}`}
                        aria-pressed={
                          inspected() === token().index ? "true" : "false"
                        }
                        title={text(
                          l("Inspect bytes", "Prohlédni bajty"),
                          props.lang,
                        )}
                        onClick={() => setSelected(token().index)}
                      >
                        <span>
                          {tokenPreview(tokens.pieces[token().index])}
                        </span>
                        {props.step === 2 && <small>{token().id}</small>}
                      </button>
                    )}
                  </For>
                </div>
                {tokens.ids.length === 0 && (
                  <p>
                    {text(
                      l(
                        "Empty text has 0 tokens.",
                        "Prázdný text má 0 tokenů.",
                      ),
                      props.lang,
                    )}
                  </p>
                )}
                <Note>
                  {input().includes("\t") &&
                    text(l("⇥ is a tab. ", "⇥ je tabulátor. "), props.lang)}
                  {text(
                    l(
                      "␣ is a space. � can preview part of a UTF-8 character.",
                      "␣ je mezera. � může zobrazovat část UTF-8 znaku.",
                    ),
                    props.lang,
                  )}
                </Note>
              </>
            )}
          </Show>
        </div>
      )}
    </div>
  );
}
