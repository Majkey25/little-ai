import { For, createMemo, createSignal } from "solid-js";
import { l, text } from "../content";
import { Note, Slider, type DemoProps } from "../components";
import { cosine, attentionRow, attentionVectors, softmax } from "../math";
import { useTokens } from "../useTokens";

export function EmbeddingsDemo(props: DemoProps) {
  const [x, setX] = createSignal(0.8);
  const [y, setY] = createSignal(0.2);
  const [selected, setSelected] = createSignal(0);
  const points = [
    { name: l("Prague", "Praha"), v: [0.92, 0.18], labelY: 16 },
    { name: l("Paris", "Paříž"), v: [0.85, 0.3], labelY: 7 },
    { name: l("Berlin", "Berlín"), v: [0.72, 0.42], labelY: -2 },
    { name: l("Cake", "Koláč"), v: [0.12, 0.89], labelY: -7 },
    { name: l("Bread", "Chléb"), v: [0.28, 0.78], labelY: 7 },
  ];
  const ranked = createMemo(() => points
    .map((point) => ({ ...point, score: cosine([x(), y()], point.v) }))
    .sort((a, b) => b.score - a.score));
  const queryControls = () => (
    <div class="story-controls vector-controls">
      <Slider label="x" value={x()} min={0.01} onChange={setX} />
      <Slider label="y" value={y()} min={0.01} onChange={setY} />
    </div>
  );
  return (
    <div class={`demo embeddings-story story-beat-${props.step}`}>
      <svg
        class="vector-map story-visual"
        viewBox="0 0 400 400"
        role="img"
        aria-label={text(
          l("Hand-made 2D vectors on equally scaled axes", "Ručně vytvořené 2D vektory na stejně škálovaných osách"),
          props.lang,
        )}
      >
        <defs>
          <marker id="vector-arrow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M3 2l7 4-7 4" fill="none" stroke="#7273ed" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </marker>
        </defs>
        <text class="svg-label" x="45" y="40" fill="#60577c" font-size="20">
          {props.step === 0
            ? `${text(points[selected()].name, props.lang)} = [${points[selected()].v.join(", ")}]`
            : `q = [${x().toFixed(2)}, ${y().toFixed(2)}]`}
        </text>
        <path d="M45 75v255h255" stroke="#bbb5d4" fill="none" />
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <g stroke="#ded9eb" stroke-dasharray="3 6">
            <path d={`M45 ${330 - v * 255}H300`} />
            <path d={`M${45 + v * 255} 75V330`} />
          </g>
        ))}
        {points.map((point, i) => {
          if (props.step === 0 && selected() !== i) return null;
          const closest = props.step === 2 && point.name.en === ranked()[0].name.en;
          return (
            <g opacity={props.step === 2 && !closest ? 0.35 : 1}>
              <path
                d={`M45 330L${45 + point.v[0] * 255} ${330 - point.v[1] * 255}`}
                stroke={i > 2 ? "#79c5a3" : "#9c92e9"}
                stroke-width={closest || props.step === 0 ? 4 : 2}
                fill="none"
              />
              <circle cx={45 + point.v[0] * 255} cy={330 - point.v[1] * 255} r={closest ? 12 : 8} fill={i > 2 ? "#79c5a3" : "#9c92e9"} />
            </g>
          );
        })}
        {props.step > 0 && (
          <g>
            <path class="query-vector" d={`M45 330L${45 + x() * 255} ${330 - y() * 255}`} stroke="#7273ed" stroke-width="3" fill="none" marker-end="url(#vector-arrow)" />
            <circle cx={45 + x() * 255} cy={330 - y() * 255} r="12" fill="none" stroke="#7273ed" stroke-width="2" />
          </g>
        )}
        {points.map((point, i) => (props.step > 0 || selected() === i) && (
          <text class="svg-label" x={59 + point.v[0] * 255} y={330 - point.v[1] * 255 + point.labelY} fill="#46445e" font-size="20" paint-order="stroke" stroke="#ece9ff" stroke-width="4" stroke-linejoin="round" opacity={props.step === 2 && point.name.en !== ranked()[0].name.en ? 0.35 : 1}>
            {text(point.name, props.lang)}
          </text>
        ))}
        <g class="svg-label" fill="#66677e" font-size="20">
          <text x="315" y="335">x</text>
          <text x="64" y="78">y</text>
          <text x="45" y="368" text-anchor="middle">0</text>
          <text x="300" y="368" text-anchor="middle">1</text>
          <text x="32" y="81" text-anchor="end">1</text>
        </g>
      </svg>
      {props.step === 0 ? (
        <label class="story-controls">
          {text(l("Word vector", "Vektor slova"), props.lang)}
          <select value={selected()} onInput={(e) => setSelected(Number(e.currentTarget.value))}>
            {points.map((point, i) => <option value={i}>{text(point.name, props.lang)} · [{point.v.join(", ")}]</option>)}
          </select>
        </label>
      ) : (
        <>
          {props.step === 2 && <div class="story-result">
            <strong>{text(ranked()[0].name, props.lang)} · {ranked()[0].score.toFixed(3)}</strong>
            <span>{text(l("Closest direction. Still only a candidate.", "Nejbližší směr. Stále jen kandidát."), props.lang)}</span>
          </div>}
          {queryControls()}
        </>
      )}
      <details class="story-details">
        <summary>{text(l("Coordinates & cosine scores", "Souřadnice a kosinová skóre"), props.lang)}</summary>
        {props.step === 0 && queryControls()}
        <code class="formula">q = [{x().toFixed(2)}, {y().toFixed(2)}]<br />cos(a,b) = (a · b) / (‖a‖‖b‖)</code>
        <For each={ranked()} keyed={(point) => point.name.en}>
          {(point) => (
            <div class="score-row">
              <span>{text(point().name, props.lang)}</span>
              <div class="probability-track"><i style={{ width: `${Math.max(0, point().score) * 100}%` }} /></div>
              <strong>{point().score.toFixed(3)}</strong>
            </div>
          )}
        </For>
      </details>
    </div>
  );
}

export function AttentionDemo(props: DemoProps) {
  const [position, setPosition] = createSignal(2);
  const words = createMemo(() => props.lang === "cs"
    ? ["Praha", "je", "hlavní", "město", "Česka"]
    : ["Prague", "is", "the", "Czech", "capital"]);
  const row = createMemo(() => attentionRow(position()));
  const query = () => attentionVectors[position()];
  const scores = createMemo(() => attentionVectors.map((key) =>
    (query()[0] * key[0] + query()[1] * key[1]) / Math.sqrt(2),
  ));
  const values: [number, number][] = [
    [1, 0], [0, 1], [1, 1], [0.5, 0], [0, 0.5],
  ];
  const mixed = createMemo(() => [0, 1].map((dimension) =>
    row().reduce((sum, weight, i) => sum + weight * values[i][dimension], 0),
  ));
  return (
    <div class={`demo attention-story story-beat-${props.step}`}>
      {props.step === 0 ? (
        <svg class="attention-connections story-visual" viewBox="0 0 420 300" role="img" aria-label={text(l("Selected query compared with current and earlier keys", "Vybraný dotaz porovnaný s vlastním a předchozími klíči"), props.lang)}>
          {words().map((word, i) => (
            <g opacity={i > position() ? 0.35 : 1}>
              {i <= position() && <path class="story-flow" pathLength="100" d={`M190 ${40 + i * 52}Q270 ${40 + i * 52} 322 144`} stroke="#9c92e9" stroke-width="3" fill="none" />}
              <rect x="10" y={20 + i * 52} width="190" height="40" rx="16" fill={i === position() ? "#baedd5" : "#e9e3ff"} />
              <text class="svg-label" x="23" y={46 + i * 52} fill="#46445e" font-size="20">{word}</text>
              <text class="svg-label" x="130" y={46 + i * 52} fill="#60577c" font-size="20">K{i + 1}</text>
            </g>
          ))}
          <circle cx="350" cy="144" r="53" fill="#f7dc7b" />
          <text class="svg-label" x="350" y="130" text-anchor="middle" fill="#46445e" font-size="20">Q</text>
          <text class="svg-label" x="350" y="164" text-anchor="middle" fill="#46445e" font-size="20">{words()[position()]}</text>
        </svg>
      ) : props.step === 1 ? (
        <div class="attention-weights story-visual">
          <For each={row()} keyed={false}>
            {(weight, i) => (
              <div class={`score-row ${i > position() ? "masked" : ""}`}>
                <span>{words()[i]}</span>
                <div class="probability-track"><i style={{ width: `${weight() * 100}%` }} /></div>
                <strong>{i > position() ? "× 0%" : `${(weight() * 100).toFixed(1)}%`}</strong>
              </div>
            )}
          </For>
          <strong class="attention-total">Σ = {row().reduce((sum, weight) => sum + weight, 0).toFixed(3)}</strong>
          <Note>{text(l("× Future position: excluded.", "× Budoucí pozice: vyřazena."), props.lang)}</Note>
        </div>
      ) : (
        <div class="attention-mixture story-visual">
          <svg class="value-map" viewBox="0 0 400 300" role="img" aria-label={text(l("Value vectors and their calculated weighted mixture", "Vektory hodnot a jejich vypočítaná vážená směs"), props.lang)}>
            <path d="M45 35v210h210" stroke="#bbb5d4" fill="none" />
            {values.map((value, i) => (
              <g opacity={row()[i] === 0 ? 0.25 : 1}>
                {row()[i] > 0 && <path class="story-flow" pathLength="100" d={`M${45 + value[0] * 190} ${245 - value[1] * 190}L${45 + mixed()[0] * 190} ${245 - mixed()[1] * 190}`} stroke="#9c92e9" stroke-width={1 + row()[i] * 8} fill="none" />}
                <circle cx={45 + value[0] * 190} cy={245 - value[1] * 190} r="8" fill="#79c5a3" />
                <text class="svg-label" x={65 + value[0] * 190} y={239 - value[1] * 190} fill="#46445e" font-size="20">V{i + 1}</text>
              </g>
            ))}
            <circle cx={45 + mixed()[0] * 190} cy={245 - mixed()[1] * 190} r="13" fill="none" stroke="#7273ed" stroke-width="3" />
            <text class="svg-label" x="270" y="270" fill="#66677e" font-size="18">x</text>
            <text class="svg-label" x="25" y="30" fill="#66677e" font-size="18">y</text>
            <g class="svg-label" fill="#66677e" font-size="20">
              <text x="45" y="275" text-anchor="middle">0</text>
              <text x="235" y="275" text-anchor="middle">1</text>
              <text x="32" y="61" text-anchor="end">1</text>
            </g>
          </svg>
          <strong class="story-result">{text(l("Mixed value", "Smíchaná hodnota"), props.lang)} [{mixed().map((value) => value.toFixed(3)).join(", ")}]</strong>
        </div>
      )}
      <label class="story-controls">
        {text(l("Inspect this position", "Prohlédni tuto pozici"), props.lang)}
        <select value={position()} onInput={(e) => setPosition(Number(e.currentTarget.value))}>
          <For each={words()} keyed={false}>
            {(word, i) => <option value={i}>{i + 1}. {word()}</option>}
          </For>
        </select>
      </label>
      <details class="story-details">
        <summary>{text(l("Q / K / V & full matrix", "Q / K / V a celá matice"), props.lang)}</summary>
        <code class="formula">
          Q = [{query().join(", ")}]<br />
          {values.map((value, i) => <span>{words()[i]}: K = [{attentionVectors[i].join(", ")}], V = [{value.join(", ")}], Q·K / √2 = {scores()[i].toFixed(3)}<br /></span>)}
          {text(l("Σ weight · V", "Σ váha · V"), props.lang)} = [{mixed().map((value) => value.toFixed(3)).join(", ")}]
        </code>
        <div class="attention-matrix-scroll">
          <table class="attention-matrix">
            <caption>{text(l("Rows: queries. Columns: keys.", "Řádky: dotazy. Sloupce: klíče."), props.lang)}</caption>
            <thead>
              <tr>
                <th scope="col">Q / K</th>
                {words().map(word => <th scope="col">{word}</th>)}
              </tr>
            </thead>
            <tbody>
              {words().map((word, i) => (
                <tr>
                  <th scope="row">{word}</th>
                  {attentionRow(i).map((weight, j) => (
                    <td class={j > i ? "masked" : ""}>
                      {j > i ? "× 0" : weight.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note>{text(l("Word-sized toy positions; real tokenizers can split a word. Q and K use the same invented vectors here. V carries the information being mixed.", "Výukové pozice odpovídají slovům. Skutečný tokenizer je může rozdělit. Q a K zde používají stejné vymyšlené vektory. V nese míchané informace."), props.lang)}</Note>
      </details>
    </div>
  );
}

export function PredictionDemo(props: DemoProps) {
  const [temperature, setTemperature] = createSignal(0.8);
  const [mode, setMode] = createSignal("sample");
  const [choice, setChoice] = createSignal<number | null>(null);
  const [inspected, setInspected] = createSignal(0);
  const candidates = createMemo(() => props.lang === "cs"
    ? ["hlavní", "krásná", "velká", "historická", "pizza"]
    : ["the", "beautiful", "large", "historic", "pizza"]);
  const scores = [3.6, 2.8, 2.1, 1.8, 0.1];
  const probabilities = createMemo(() => softmax(scores, temperature()));
  const sample = () => {
    let index = 0;
    if (mode() === "sample") {
      const random = Math.random();
      let sum = 0;
      index = probabilities().findIndex((p) => {
        sum += p;
        return random < sum;
      });
      if (index < 0) index = probabilities().length - 1;
    }
    setChoice(index);
  };
  const probabilityRows = () => candidates().map((candidate, i) => (
    <div class={`score-row ${props.step === 0 && i === inspected() ? "selected" : ""}`}>
      <span>{candidate}</span>
      <div class="probability-track"><i style={{ width: `${(props.step === 0 ? scores[i] / scores[0] : probabilities()[i]) * 100}%` }} /></div>
      <strong>{props.step === 0 ? scores[i].toFixed(1) : `${(probabilities()[i] * 100).toFixed(1)}%`}</strong>
    </div>
  ));
  return (
    <div class={`demo prediction-story story-beat-${props.step}`}>
      <div class="sentence" role="status" aria-atomic="true">
        <span>{props.lang === "cs" ? "Praha je" : "Prague is"}</span>
        <For each={[choice()]}>{picked => (
          <span class={`next-piece ${props.step === 2 && picked !== null ? "pop" : ""}`}>{props.step === 2 && picked !== null ? candidates()[picked] : "…"}</span>
        )}</For>
      </div>
      {props.step < 2 && <div class="prediction-candidates story-visual">{probabilityRows()}</div>}
      {props.step === 0 ? (
        <label class="story-controls">
          {text(l("Inspect an invented score", "Prohlédni vymyšlené skóre"), props.lang)}
          <select value={inspected()} onInput={(e) => setInspected(Number(e.currentTarget.value))}>
            <For each={candidates()} keyed={false}>
              {(candidate, i) => <option value={i}>{candidate()} · {scores[i].toFixed(1)}</option>}
            </For>
          </select>
        </label>
      ) : props.step === 1 ? (
        <div class="story-controls"><Slider label={text(l("Temperature", "Teplota"), props.lang)} value={temperature()} min={0.1} max={2} step={0.1} onChange={setTemperature} /></div>
      ) : (
        <div class="story-controls"><button class="primary" onClick={sample}>{text(l("Choose a continuation", "Vyber pokračování"), props.lang)}</button></div>
      )}
      <details class="story-details">
        <summary>{text(l("Decoding options & calculation", "Volby dekódování a výpočet"), props.lang)}</summary>
        <label>
          {text(l("Choose with", "Způsob výběru"), props.lang)}
          <select value={mode()} onInput={(e) => setMode(e.currentTarget.value)}>
            <option value="sample">{text(l("Sampling", "Náhodný výběr"), props.lang)}</option>
            <option value="greedy">{text(l("Highest score", "Nejvyšší skóre"), props.lang)}</option>
          </select>
        </label>
        <code class="formula">pᵢ = exp(scoreᵢ / T) / Σ exp(scoreⱼ / T)<br />Σ p = {probabilities().reduce((sum, p) => sum + p, 0).toFixed(3)}</code>
        {props.step === 2 && probabilityRows()}
        {props.step !== 1 && <Slider label={text(l("Temperature", "Teplota"), props.lang)} value={temperature()} min={0.1} max={2} step={0.1} onChange={setTemperature} />}
        <button class="secondary" onClick={() => setChoice(null)}>{text(l("Clear", "Vymaž"), props.lang)}</button>
        <Note>{text(l("One choice from the same prefix. Scores are invented; words can require several tokens. Sampling can change the result, not verify it.", "Jeden výběr ze stejného začátku. Skóre jsou vymyšlená, slova mohou potřebovat více tokenů. Náhodný výběr mění výsledek, neověřuje ho."), props.lang)}</Note>
      </details>
    </div>
  );
}

export function ContextDemo(props: DemoProps) {
  const [notes, setNotes] = createSignal("Praha je hlavní město České republiky. Paris is the capital of France.");
  const [reserve, setReserve] = createSignal(20);
  const instructions = () => props.lang === "cs"
    ? "Odpovídej stručně a podle podkladů."
    : "Answer briefly using the supplied evidence.";
  const question = () => props.lang === "cs"
    ? "Jaké je hlavní město České republiky?"
    : "What is the capital of Czechia?";
  const input = createMemo(() => `${instructions()}\n\n${notes()}\n\n${question()}`);
  const { result, loading } = useTokens(input, () => "cl100k_base", false);
  const used = createMemo(() => {
    const response = result();
    return response && !response.error ? response.ids.length : null;
  });
  const total = () => (used() ?? 0) + reserve();
  const overflow = () => used() !== null && total() > 80;
  const addNote = () => setNotes((
    notes() + text(l(
      "\nOne more piece of information for the model.",
      "\nDalší informace pro model.",
    ), props.lang)
  ).slice(0, 1000));
  const editor = () => (
    <label>
      {text(l("Notes in the context", "Poznámky v kontextu"), props.lang)}
      <textarea maxlength={1000} rows={3} value={notes()} onInput={(e) => setNotes(e.currentTarget.value)} />
    </label>
  );
  const budget = () => (
    <div class={`context-window context-capacity ${overflow() ? "overflow" : ""}`}>
      <h3>{text(l("80-token teaching window", "Výukové okno 80 tokenů"), props.lang)}</h3>
      <div class={`budget-bar ${overflow() ? "overflow" : ""}`}>
        {used() !== null && <>
          <span style={{ width: `${(Math.min(used() ?? 0, 80) / 80) * 100}%` }} />
          <i style={{ width: `${(Math.min(reserve(), Math.max(0, 80 - (used() ?? 0))) / 80) * 100}%` }} />
        </>}
      </div>
      <div class="metric-row">
        <span>{text(l("Input", "Vstup"), props.lang)} <strong>{loading() ? "…" : (used() ?? "?")}</strong></span>
        <span>{text(l("Output reserve", "Rezerva odpovědi"), props.lang)} <strong>{reserve()}</strong></span>
      </div>
      {props.step === 2 && used() !== null && <div class={`context-fit story-result ${overflow() ? "warning" : "success-text"}`}>
        <strong>{used()} + {reserve()} {overflow() ? ">" : "≤"} 80</strong>
        <span>{text(l("Input + room for output", "Vstup a místo na odpověď"), props.lang)}</span>
      </div>}
    </div>
  );
  return (
    <div class={`demo context-story story-beat-${props.step}`}>
      {props.step === 0 ? (
        <div class="context-prompt story-visual">
          <div class="context-prompt-piece"><strong>{text(l("Instructions", "Instrukce"), props.lang)}</strong><p>{instructions()}</p></div>
          {editor()}
          <div class="context-prompt-piece"><strong>{text(l("Question", "Otázka"), props.lang)}</strong><p>{question()}</p></div>
        </div>
      ) : <div class="story-visual">{budget()}</div>}
      {props.step === 1 && <div class="story-controls"><button class="primary" disabled={notes().length >= 1000} onClick={addNote}>{text(l("Add a note", "Přidej poznámku"), props.lang)}</button></div>}
      {props.step === 2 && <div class="story-controls"><Slider label={text(l("Reserve output tokens", "Rezervuj tokeny odpovědi"), props.lang)} value={reserve()} min={5} max={50} step={1} onChange={setReserve} /></div>}
      <p role="status" class={used() === null ? "" : overflow() ? "warning" : "success-text"}>
        {loading() ? text(l("Counting…", "Počítám…"), props.lang)
          : used() === null ? text(l("Token count unavailable.", "Počet tokenů není dostupný."), props.lang)
          : overflow() ? text(l(`Tokens over budget: ${total() - 80}.`, `Tokeny nad limit: ${total() - 80}.`), props.lang)
          : text(l(`Tokens left: ${80 - total()}.`, `Zbývající tokeny: ${80 - total()}.`), props.lang)}
      </p>
      {!loading() && result()?.error && <p role="alert">{text(l("Token counting failed. Try reloading the page.", "Počítání tokenů selhalo. Zkus stránku načíst znovu."), props.lang)}</p>}
      <details class="story-details">
        <summary>{text(l("Change notes & inspect the budget", "Uprav poznámky a prohlédni rozpočet"), props.lang)}</summary>
        {props.step !== 0 && editor()}
        {props.step === 0 && budget()}
        {props.step !== 1 && <button class="secondary" disabled={notes().length >= 1000} onClick={addNote}>{text(l("Add a note", "Přidej poznámku"), props.lang)}</button>}
        <button class="secondary" onClick={() => setNotes("Praha je hlavní město České republiky.")}>{text(l("Replace notes with the example", "Nahraď poznámky ukázkou"), props.lang)}</button>
        {props.step !== 2 && <Slider label={text(l("Reserve output tokens", "Rezervuj tokeny odpovědi"), props.lang)} value={reserve()} min={5} max={50} step={1} onChange={setReserve} />}
        <Note>{text(l("Exact concatenated plain text in cl100k_base. API formatting is excluded. 80 is a teaching limit. Overflow is highlighted; your notes are not erased.", "Přesný spojený text v cl100k_base. Režie API není zahrnuta. 80 je výukový limit. Přebytek se zvýrazní, poznámky se nesmažou."), props.lang)}</Note>
      </details>
    </div>
  );
}
