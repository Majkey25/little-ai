import { createMemo, createSignal } from "solid-js";
import { l, text } from "../content";
import { Arrow, Note, type DemoProps } from "../components";
import { documents, retrieve, queryVectors } from "../math";

export function RetrievalDemo(props: DemoProps) {
  const [country, setCountry] = createSignal("CZ");
  const [includeCzechia, setIncludeCzechia] = createSignal(true);
  const [filter, setFilter] = createSignal(false);
  const results = createMemo(() => retrieve(country(), includeCzechia(), filter()));
  const query = () => queryVectors[country()];
  const collection = createMemo(() => documents.filter((d) => includeCzechia() || d.id !== "cz"));
  const selected = () => results()[0];
  const supported = () => selected()?.country === country();
  const sourceControl = () => (
    <label class="check">
      <input
        type="checkbox"
        checked={includeCzechia()}
        onInput={(e) => setIncludeCzechia(e.currentTarget.checked)}
      />
      {text(l("Include the Czech source", "Zahrnout český zdroj"), props.lang)}
    </label>
  );
  const filterControl = () => (
    <label class="check">
      <input
        type="checkbox"
        checked={filter()}
        onInput={(e) => setFilter(e.currentTarget.checked)}
      />
      {text(l("Filter by country metadata", "Filtrovat podle metadat státu"), props.lang)}
    </label>
  );
  return (
    <div class={`demo retrieval-story story-beat-${props.step}`}>
      <div class="story-diagram retrieval-stage">
        {props.step === 0 ? (
          <div class="source-index-stage">
            <div class="source-stack">
              {collection().map((d) => (
                <div class="document">
                  <span>{d.origin}</span>
                  <strong>{d.capital[props.lang] || text(l("Recipe", "Recept"), props.lang)}</strong>
                </div>
              ))}
            </div>
            <span class="story-arrow"><Arrow /></span>
            <div class="index-node">
              <span class="vector-dots" aria-hidden="true">● ● ●</span>
              <strong>{collection().length}</strong>
              <span>{text(l("prepared chunks in the index", "připravené úryvky v indexu"), props.lang)}</span>
            </div>
          </div>
        ) : props.step === 1 ? (
          <div class="ranked-stage">
            <div class="question-bubble">
              {text(l("Question vector", "Vektor otázky"), props.lang)} · {country()}
            </div>
            <div class="retrieved-documents">
              {results().length ? results().map((d, i) => (
                <div class={`document ${i === 0 ? "top-document" : ""}`}>
                  <div class="document-heading">
                    <span>#{i + 1} · {d.capital[props.lang] || text(l("Recipe", "Recept"), props.lang)}</span>
                    <strong>{d.score.toFixed(4)}</strong>
                  </div>
                  <div class="document-score">
                    <span style={{ width: `${Math.max(0, d.score) * 100}%` }} />
                  </div>
                </div>
              )) : <div class="empty-state">{text(l("No matching source.", "Žádný odpovídající zdroj."), props.lang)}</div>}
            </div>
          </div>
        ) : (
          <div class="hallucination-flow evidence-stage">
            <div class="question-bubble">
              {text(l("Capital of", "Hlavní město"), props.lang)} · {country()}
            </div>
            <div class="document">
              <strong>{text(l("Top passage", "První úryvek"), props.lang)}</strong>
              <p>{selected() ? selected()[props.lang] : text(l("No matching source.", "Žádný odpovídající zdroj."), props.lang)}</p>
            </div>
            <div role="status" aria-atomic="true" class={`answer-bubble ${supported() ? "grounded" : "uncertain"}`}>
              <strong>{text(supported() ? l("Supported answer", "Podložená odpověď") : l("Evidence missing", "Chybí podklad"), props.lang)}</strong>
              <p>{supported() && selected() ? selected().capital[props.lang] : text(l("The passage does not support this country. Find another source.", "Úryvek nedokládá odpověď pro tento stát. Najdi jiný zdroj."), props.lang)}</p>
            </div>
          </div>
        )}
      </div>
      <div class="story-controls inline-controls">
        {props.step > 0 && (
          <label>
            {text(l("Ask about a capital", "Zeptej se na hlavní město"), props.lang)}
            <select
              value={country()}
              onInput={(e) => setCountry(e.currentTarget.value)}
            >
              <option value="CZ">{text(l("Czechia", "Česko"), props.lang)}</option>
              <option value="FR">{text(l("France", "Francie"), props.lang)}</option>
              <option value="DE">{text(l("Germany", "Německo"), props.lang)}</option>
            </select>
          </label>
        )}
        {props.step === 0 ? sourceControl() : props.step === 2 ? filterControl() : null}
      </div>
      <details class="demo-details">
        <summary>{text(l("Vectors, sources & controls", "Vektory, zdroje a ovládání"), props.lang)}</summary>
        <div class="inline-controls">
          {props.step > 0 && sourceControl()}
          {props.step < 2 && filterControl()}
        </div>
        <code class="formula">q = [{query().join(", ")}]</code>
        <div class="retrieved-documents">
          {results().length ? (
            results().map((d, i) => (
              <div
                class={`document ${i === 0 ? "top-document" : ""}`}
              >
                <div class="document-heading">
                  <span>
                    #{i + 1} · {d.origin}
                  </span>
                  <strong>{d.score.toFixed(4)}</strong>
                </div>
                <p>{d[props.lang]}</p>
                <code>
                  [{d.vector.join(", ")}] · country={d.country || "∅"}
                </code>
                <div class="document-score">
                  <span style={{ width: `${Math.max(0, d.score) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div class="empty-state">
              {text(
                l(
                  "No matching source. A useful system says evidence is missing.",
                  "Žádný odpovídající zdroj. Užitečný systém oznámí chybějící podklad.",
                ),
                props.lang,
              )}
            </div>
          )}
        </div>
        <Note>
          {text(l(
            "Fictional files, metadata and hand-made 3D vectors. The cosine scores measure similarity, not answer confidence. The app passes selected evidence into context; this does not change learned weights.",
            "Fiktivní soubory, metadata a ručně vytvořené 3D vektory. Kosinová skóre měří podobnost, ne jistotu odpovědi. Aplikace vloží vybrané podklady do kontextu; naučené váhy se tím nemění.",
          ), props.lang)}
        </Note>
      </details>
    </div>
  );
}

export function HallucinationsDemo(props: DemoProps) {
  const [source, setSource] = createSignal(false);
  const [check, setCheck] = createSignal(false);
  const [web, setWeb] = createSignal(false);
  const result = createMemo(() => retrieve("CZ", source(), false)[0]);
  const grounded = () => source() || web();
  const blocked = () => check() && !grounded();
  const answer = () => grounded()
    ? text(
        l(
          "Prague is the capital of Czechia.",
          "Praha je hlavní město České republiky.",
        ),
        props.lang,
      )
    : blocked()
      ? text(
          l(
            "The available source is about France. It does not answer the Czechia question.",
            "Dostupný zdroj je o Francii. Na otázku o Česku neodpovídá.",
          ),
          props.lang,
        )
      : text(
          l(
            "Paris is the capital of Czechia.",
            "Paříž je hlavní město České republiky.",
          ),
          props.lang,
        );
  return (
    <div class={`demo hallucination-story story-beat-${props.step}`}>
      <div class="story-diagram hallucination-flow">
        <div class="question-bubble">
          {text(
            l("What is the capital of Czechia?", "Jaké je hlavní město Česka?"),
            props.lang,
          )}
        </div>
        <div class="document">
          <div class="document-heading">
            <span>
              {text(web() && !source() ? l("Prepared web source", "Připravený webový zdroj") : l("Top retrieved passage", "První nalezený úryvek"), props.lang)}
            </span>
          </div>
          <p>{web() && !source() ? text(l("Prague is the capital of Czechia.", "Praha je hlavní město České republiky."), props.lang) : result()[props.lang]}</p>
        </div>
        {props.step > 0 && <div
          role="status"
          aria-atomic="true"
          class={`answer-bubble ${grounded() ? "grounded" : blocked() ? "uncertain" : "wrong"}`}
        >
          {props.step === 2 && <span class="support-gate">{text(check() ? grounded() ? l("Country support found", "Podklad ke státu nalezen") : l("Country support missing", "Podklad ke státu chybí") : l("Country check is off", "Kontrola státu je vypnutá"), props.lang)}</span>}
          <strong>
            {text(
              grounded()
                ? l("Supported", "Podložené")
                : blocked()
                  ? l("Evidence missing", "Chybí podklad")
                  : l("Wrong answer", "Chybná odpověď"),
              props.lang,
            )}
          </strong>
          <p>{answer()}</p>
        </div>}
      </div>
      <div class="story-controls inline-controls">
        {props.step !== 1 && <label class="check">
          <input
            type="checkbox"
            checked={source()}
            onInput={(e) => setSource(e.currentTarget.checked)}
          />
          {text(l("Add Czechia source", "Přidej zdroj o Česku"), props.lang)}
        </label>}
        {props.step > 0 && <label class="check">
          <input
            type="checkbox"
            checked={check()}
            onInput={(e) => setCheck(e.currentTarget.checked)}
          />
          {text(l("Require country support", "Vyžaduj podklad ke státu"), props.lang)}
        </label>}
        {props.step === 2 && <button
          class="secondary"
          onClick={() => {
            setWeb(!web());
            if (!web()) setCheck(true);
          }}
        >
          {text(
            web() ? l("Remove prepared web source", "Odeber připravený webový zdroj") : l(
              "Inspect prepared web result",
              "Prohlédni připravený výsledek webu",
            ),
            props.lang,
          )}
        </button>}
      </div>
      <details class="demo-details">
        <summary>{text(l("Source & limits", "Zdroj a omezení"), props.lang)}</summary>
        <code>{result().origin} · cosine={result().score.toFixed(4)}</code>
        <p>{result()[props.lang]}</p>
      {web() && (
        <div class="web-result">
          <strong>
            {text(
              l(
                "Prepared result, not a live search",
                "Připravený výsledek, ne živé hledání",
              ),
              props.lang,
            )}
          </strong>
          <p>
            {text(
              l(
                "Prague, the capital of the Czech Republic. Verify the linked page yourself.",
                "Praha, hlavní město České republiky. Ověř na odkazované stránce.",
              ),
              props.lang,
            )}
          </p>
          <a
            href="https://www.visitczechia.com/en-us/destinations/prague"
            target="_blank"
            rel="noreferrer"
          >
            VisitCzechia · Prague
          </a>
        </div>
      )}
        <Note>{text(l(
          "Similarity does not establish truth. This deliberately broken scripted rule copies the first capital without checking its country. A real model may know Prague from training even without a database; missing retrieval does not force Paris.",
          "Podobnost nedokazuje pravdu. Záměrně chybná připravená logika převezme první město bez kontroly státu. Skutečný model může znát Prahu z tréninku i bez databáze; chybějící zdroj nenutí odpověď Paříž.",
        ), props.lang)}</Note>
      </details>
    </div>
  );
}

export function ToolsDemo(props: DemoProps) {
  const [a, setA] = createSignal("24");
  const [b, setB] = createSignal("7");
  const [operation, setOperation] = createSignal("multiply");
  const [status, setStatus] = createSignal<"idle" | "result" | "error">("idle");
  const [answer, setAnswer] = createSignal<number | null>(null);
  const [error, setError] = createSignal<"input" | "division" | "overflow" | null>(
    null,
  );
  const run = () => {
    const x = Number(a()),
      y = Number(b());
    const invalidInput =
      !a().trim() ||
      !b().trim() ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      Math.abs(x) > 1e9 ||
      Math.abs(y) > 1e9;
    const result =
      operation() === "multiply" ? x * y : operation() === "add" ? x + y : x / y;
    const nextError = invalidInput
      ? "input"
      : operation() === "divide" && y === 0
        ? "division"
        : !Number.isFinite(result) || Math.abs(result) > Number.MAX_SAFE_INTEGER
          ? "overflow"
          : null;
    setError(nextError);
    setAnswer(nextError ? null : result);
    setStatus(nextError ? "error" : "result");
  };
  const reset = () => {
    setStatus("idle");
    setAnswer(null);
    setError(null);
  };
  const call = () => ({
    name: "calculate",
    arguments: {
      operation: operation(),
      a: a().trim() ? Number(a()) : null,
      b: b().trim() ? Number(b()) : null,
    },
  });
  const symbol = () => operation() === "multiply" ? "×" : operation() === "add" ? "+" : "÷";
  return (
    <div class={`demo tools-story story-beat-${props.step}`}>
      <div class="story-diagram tool-stage">
        {props.step === 0 ? (
          <div class="tool-call-stage">
            <div class="tool-node">
              <strong>{text(l("Request", "Požadavek"), props.lang)}</strong>
            </div>
            <span class="story-arrow"><Arrow /></span>
            <div class="tool-node">
              <code>calculate</code>
              <strong>{a().trim() || "?"} {symbol()} {b().trim() || "?"}</strong>
            </div>
          </div>
        ) : props.step === 1 ? (
          <div class="tool-application-stage">
            <span>{text(l("Application code", "Kód aplikace"), props.lang)}</span>
            <strong class="tool-expression">{a().trim() || "?"} {symbol()} {b().trim() || "?"}</strong>
            <span class={status() === "error" ? "warning" : ""}>{text(status() === "result" ? l("Executed", "Provedeno") : status() === "error" ? l("Rejected", "Odmítnuto") : l("Waiting for execution", "Čeká na spuštění"), props.lang)}</span>
          </div>
        ) : (
          <div class="tool-return-stage">
            <div class="tool-node">
              <span>{text(l("Observation", "Výsledek nástroje"), props.lang)}</span>
              <strong>{text(status() === "result" ? l("Result ready", "Výsledek připraven") : status() === "error" ? l("Tool error", "Chyba nástroje") : l("Not run yet", "Zatím nespuštěno"), props.lang)}</strong>
            </div>
            <span class="story-arrow"><Arrow /></span>
            <div class="tool-node"><strong>{text(l("Context", "Kontext"), props.lang)}</strong></div>
            <span class="story-arrow"><Arrow /></span>
            <div class="tool-node">
              <strong>{text(l("Model", "Model"), props.lang)}</strong>
              <span>{text(l("Answer or another call", "Odpověď nebo další volání"), props.lang)}</span>
            </div>
          </div>
        )}
      </div>
      <div class="story-controls calculator-input">
        <label>
          A
          <input
            type="number"
            value={a()}
            onInput={(e) => {
              if (e.currentTarget.value === a()) return;
              setA(e.currentTarget.value);
              reset();
            }}
          />
        </label>
        <label>
          {text(l("Operation", "Operace"), props.lang)}
          <select
            value={operation()}
            onInput={(e) => {
              if (e.currentTarget.value === operation()) return;
              setOperation(e.currentTarget.value);
              reset();
            }}
          >
            <option value="multiply">×</option>
            <option value="add">+</option>
            <option value="divide">÷</option>
          </select>
        </label>
        <label>
          B
          <input
            type="number"
            value={b()}
            onInput={(e) => {
              if (e.currentTarget.value === b()) return;
              setB(e.currentTarget.value);
              reset();
            }}
          />
        </label>
        <button class="primary" onClick={run}>
          {text(l("Execute local tool", "Spusť lokální nástroj"), props.lang)}
        </button>
      </div>
      <div class="tool-observation">
          <h3>{text(l("Application result", "Výsledek aplikace"), props.lang)}</h3>
          {status() === "result" ? (
              <div role="status" class="tool-result pop">
                {answer()}
              </div>
          ) : status() === "error" ? (
            <p role="alert" class="warning">
              {text(
                error() === "input"
                  ? l(
                      "Use finite numbers between −1 billion and 1 billion.",
                      "Použij konečná čísla mezi −1 miliardou a 1 miliardou.",
                    )
                  : error() === "division"
                    ? l(
                        "Division by zero is not allowed.",
                        "Dělení nulou není povoleno.",
                      )
                    : l(
                        "The result is too large or exceeds integer precision. Try smaller values or a larger divisor.",
                        "Výsledek je příliš velký nebo přesahuje přesnost celých čísel. Zkus menší hodnoty nebo větší dělitel.",
                      ),
                props.lang,
              )}
            </p>
          ) : (
            <div class="empty-state">
              {text(l("Waiting for execution.", "Čeká na spuštění."), props.lang)}
            </div>
          )}
      </div>
      <details class="demo-details">
        <summary>{text(l("Request JSON & validation", "JSON požadavku a kontrola"), props.lang)}</summary>
        <h3>{text(l("Structured request", "Strukturovaný požadavek"), props.lang)}</h3>
        <pre>{JSON.stringify(call(), null, 2)}</pre>
        {status() === "result" && <code>{JSON.stringify({ result: answer() })}</code>}
        <Note>
        {text(
          l(
            "The browser validates the arguments and calculates the result. The model request is a prepared example.",
            "Prohlížeč ověří argumenty a vypočítá výsledek. Požadavek modelu je připravený příklad.",
          ),
          props.lang,
        )}
        </Note>
      </details>
    </div>
  );
}

export function ReasoningDemo(props: DemoProps) {
  const [visible, setVisible] = createSignal(0);
  const [mistake, setMistake] = createSignal(false);
  const [verified, setVerified] = createSignal(false);
  const total = 3 * 4;
  const remaining = total - 5;
  const proposed = () => remaining + (mistake() ? 1 : 0);
  const stages = createMemo(() => [
    l(
      `3 boxes × 4 pencils = ${total} pencils`,
      `3 krabičky × 4 tužky = ${total} tužek`,
    ),
    l(`${total} − 5 = ${proposed()} pencils`, `${total} − 5 = ${proposed()} tužek`),
    verified() && proposed() !== remaining
      ? l(
          `Check failed. The correct result is ${remaining}.`,
          `Kontrola selhala. Správný výsledek je ${remaining}.`,
        )
      : verified()
        ? l(
            `Calculator check passed: ${remaining} pencils.`,
            `Kontrola kalkulačkou prošla: ${remaining} tužek.`,
          )
        : l(
            "A result still needs checking.",
            "Výsledek stále potřebuje kontrolu.",
          ),
  ]);
  return (
    <div class={`demo reasoning-demo reasoning-story story-beat-${props.step}`}>
      <div class="story-diagram reasoning-stage">
        {props.step < 2 ? <div class="pencil-scene">
        <div class="pencil-boxes">
          {[0, 1, 2].map((box) => (
            <div class="pencil-box">
              {[0, 1, 2, 3].map((pencil) => (
                <span
                  class={`pencil ${(props.step > 0 || visible() >= 2) && box * 4 + pencil < 5 ? "sold" : ""}`}
                />
              ))}
            </div>
          ))}
        </div>
        <p>
          {text(
            l(
              "3 boxes. 4 pencils in each. Sell 5.",
              "3 krabičky. V každé 4 tužky. Prodej 5.",
            ),
            props.lang,
          )}
        </p>
        <div class="reasoning-expression">
          {props.step === 0 ? <>
            <strong>3 × 4 {visible() > 0 ? `= ${total}` : "= ?"}</strong>
            {visible() > 1 && <span>{total} − 5 = {proposed()}</span>}
          </> : <>
            <span>{text(l("Proposed answer", "Navržená odpověď"), props.lang)}</span>
            <strong>{total} − 5 = {proposed()}</strong>
          </>}
        </div>
      </div> : <div class="outcome-training-stage">
        <div class="reasoning-node">
          <span>{text(l("Proposed", "Navrženo"), props.lang)}</span>
          <strong>{proposed()}</strong>
        </div>
        <span class="story-arrow"><Arrow /></span>
        <div class={`reasoning-node ${verified() ? proposed() === remaining ? "grounded" : "wrong" : "uncertain"}`}>
          <span>{text(l("Arithmetic check", "Kontrola výpočtem"), props.lang)}</span>
          <strong>{verified() ? remaining : "?"}</strong>
          <span>{text(verified() ? proposed() === remaining ? l("Matches", "Souhlasí") : l("Correction", "Oprava") : l("Not checked", "Neověřeno"), props.lang)}</span>
        </div>
        <span class="story-arrow"><Arrow /></span>
        <div class="reasoning-node">
          <strong>{text(l("Training outcome", "Výsledek pro trénink"), props.lang)}</strong>
          <span>{text(verified() ? l("Use checked solutions", "Použij ověřená řešení") : l("Check before using", "Před použitím ověř"), props.lang)}</span>
        </div>
      </div>}
      </div>
      <div class="story-controls inline-controls">
        {props.step === 0 ? <>
          <button
            class="primary"
            disabled={visible() >= 2}
            onClick={() => setVisible(visible() + 1)}
          >
            {text(l("Reveal a step", "Odhal krok"), props.lang)}
          </button>
          <button
            class="small-button"
            onClick={() => {
              setVisible(0);
              setVerified(false);
            }}
          >
            {text(l("Replay calculations", "Znovu výpočty"), props.lang)}
          </button>
        </> : <>
          <button
            class="primary"
            onClick={() => {
              setVerified(true);
              setVisible(3);
            }}
          >
            {text(l("Check with arithmetic", "Ověř výpočtem"), props.lang)}
          </button>
          <label class="check">
            <input
              type="checkbox"
              checked={mistake()}
              onInput={(e) => {
                setMistake(e.currentTarget.checked);
                setVerified(false);
              }}
            />
            {text(l("Insert a plausible mistake", "Vlož přesvědčivou chybu"), props.lang)}
          </label>
        </>}
      </div>
      <p role="status" class="reasoning-check">{verified() ? text(stages()[2], props.lang) : ""}</p>
      <details class="demo-details">
        <summary>{text(l("Steps & limits", "Postup a omezení"), props.lang)}</summary>
      <ol class="reasoning-steps">
        {stages().slice(0, props.step === 0 ? 2 : stages().length).map((line, i) => (
          <li class={visible() > i || props.step > 0 && i < 2 ? "visible-step" : ""}>
            <span class={`circle color-${i}`}>{i + 1}</span>
            <span>
              {visible() > i || props.step > 0 && i < 2
                ? text(line, props.lang)
                : text(l("Reveal the next step", "Odhal další krok"), props.lang)}
            </span>
          </li>
        ))}
      </ol>
      <Note>
        {text(
          l(
            "Scripted intermediate steps. The check computes 3 × 4 − 5. This is not a real model's hidden reasoning. A written explanation need not faithfully describe a model's internal computation.",
            "Připravené mezikroky. Kontrola vypočítá 3 × 4 − 5. Nejde o skryté uvažování skutečného modelu. Napsané vysvětlení nemusí věrně popisovat vnitřní výpočet modelu.",
          ),
          props.lang,
        )}
      </Note>
      </details>
    </div>
  );
}
