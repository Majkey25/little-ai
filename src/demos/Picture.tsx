import { For, createMemo, createSignal } from "solid-js";
import { l, text } from "../content";
import {
  Arrow,
  Flow,
  Note,
  Slider,
  LineChart,
  type DemoProps,
} from "../components";

export function AgentsDemo(props: DemoProps) {
  const [breadth, setBreadth] = createSignal(25);
  const [skill, setSkill] = createSignal(60);
  const [autonomy, setAutonomy] = createSignal(30);
  const [reliability, setReliability] = createSignal(0.95);
  const [labelled, setLabelled] = createSignal(0);
  const roles = [
    l("Language", "Jazyk"),
    l("Planning", "Plánování"),
    l("Learning new tasks", "Učení nových úloh"),
    l("Problem solving", "Řešení problémů"),
  ];
  return (
    <div class={`demo agents-demo story-beat-${props.step}`}>
      {props.step === 0 ? (
        <>
          <div class="story-stage agent-loop-stage">
            <Flow
              labels={[
                text(l("Observe", "Pozoruj"), props.lang),
                text(l("Act", "Jednej"), props.lang),
                text(l("Check / stop", "Ověř / zastav"), props.lang),
              ]}
              active={labelled() === 0 ? 0 : labelled() < 3 ? 1 : 2}
            />
            <div class="parcel-row" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <svg width="100" height="100" viewBox="0 0 100 100" class={`parcel ${i < labelled() ? "labelled" : ""}`}>
                  <rect x="12" y="20" width="76" height="68" rx="12" fill={i < labelled() ? "#b8dfcb" : "#f3c8a7"} />
                  <path d="M50 20V45M12 45H88" stroke="#876d61" stroke-width="4" fill="none" />
                  <rect x="30" y="56" width="40" height="22" rx="5" fill="#fffdf8" />
                  {i < labelled() && <path d="M40 66L47 72L60 61" stroke="#43795f" stroke-width="4" fill="none" />}
                </svg>
              ))}
            </div>
            <p class="metric-row" role="status">
              {text(l("Labelled parcels", "Označené balíky"), props.lang)} <strong>{labelled()}/3</strong>
            </p>
            <p>{text(l("Goal: label 3 parcels. Budget: 3 actions.", "Cíl: označit 3 balíky. Rozpočet: 3 akce."), props.lang)}</p>
          </div>
          <div class="story-controls inline-controls">
            <button class="primary" disabled={labelled() === 3} onClick={() => setLabelled(Math.min(3, labelled() + 1))}>
              {text(l("Label the next parcel", "Označ další balík"), props.lang)}
            </button>
            <button class="small-button" onClick={() => setLabelled(0)}>
              {text(l("Reset this example", "Resetuj příklad"), props.lang)}
            </button>
          </div>
        </>
      ) : props.step === 1 ? (
        <>
          <div class="story-stage capability-stage">
            <div class="capability-map">
            {roles.map((role, i) => {
              const score = () => i === 0 ? skill() : (skill() * breadth()) / 100;
              return (
                <div>
                  <span>{text(role, props.lang)}</span>
                  <div
                    class="probability-track"
                    role="meter"
                    aria-label={`${text(role, props.lang)}: ${text(l("Illustrative score", "Ilustrační skóre"), props.lang)}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={score()}
                  >
                    <i
                      style={{
                        width: `${score()}%`,
                        background: ["#7273ed", "#75bd9c", "#e79c77", "#d5b549"][
                          i
                        ],
                      }}
                    />
                  </div>
                </div>
              );
            })}
            </div>
          </div>
          <div class="story-controls demo-controls">
            <Slider
              label={text(l("Breadth", "Šíře schopností"), props.lang)}
              value={breadth()}
              max={100}
              step={1}
              onChange={setBreadth}
            />
            <Slider
              label={text(l("Performance", "Úroveň schopností"), props.lang)}
              value={skill()}
              max={100}
              step={1}
              onChange={setSkill}
            />
          </div>
        </>
      ) : (
        <>
          <div class="story-stage autonomy-stage">
            <Flow
              labels={[
                text(autonomy() < 40 ? l("Human approval", "Schválení člověkem") : l("Bounded task", "Omezené zadání"), props.lang),
                text(l("Agent acts", "Agent jedná"), props.lang),
                text(l("Check / stop", "Ověř / zastav"), props.lang),
              ]}
              active={autonomy() < 40 ? 0 : 1}
            />
            <div class="agent-reliability-chain" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => (
                <span style={{ height: `${reliability() ** (i + 1) * 100}%` }} />
              ))}
            </div>
            <div class="reliability-result">
              <strong>{(reliability() ** 20 * 100).toFixed(1)}%</strong>
              <span>{text(l("chance all 20 independent actions succeed", "šance na úspěch všech 20 nezávislých kroků"), props.lang)}</span>
              <code>{reliability().toFixed(2)}²⁰</code>
            </div>
          </div>
          <div class="story-controls demo-controls">
          <Slider
            label={text(l("Autonomy", "Samostatnost"), props.lang)}
            value={autonomy()}
            max={100}
            step={1}
            onChange={setAutonomy}
          />
          <p>
            {text(
              autonomy() < 40
                ? l(
                    "Human approves each action.",
                    "Člověk schvaluje každou akci.",
                  )
                : autonomy() < 75
                  ? l(
                      "Agent acts within a bounded task.",
                      "Agent jedná v omezeném zadání.",
                    )
                  : l(
                      "Greater autonomy needs stronger oversight and limits.",
                      "Větší samostatnost potřebuje silnější dohled a omezení.",
                    ),
              props.lang,
            )}
          </p>
          </div>
          <details class="demo-details">
            <summary>{text(l("Change the reliability", "Změň spolehlivost"), props.lang)}</summary>
            <Slider
              label={text(
                l("Success per independent action", "Úspěch jednoho nezávislého kroku"),
                props.lang,
              )}
              value={reliability()}
              min={0.7}
              max={1}
              step={0.01}
              onChange={setReliability}
            />
          </details>
      <Note>
        {text(
          l(
            "The probability calculation assumes independent failures. Real systems may have correlated failures.",
            "Výpočet předpokládá nezávislé chyby. Ve skutečných systémech mohou chyby souviset.",
          ),
          props.lang,
        )}
      </Note>
        </>
      )}
    </div>
  );
}

export function AlignmentDemo(props: DemoProps) {
  const [safe, setSafe] = createSignal(false);
  const [world, setWorld] = createSignal(100);
  const [clips, setClips] = createSignal(0);
  const [history, setHistory] = createSignal([100]);
  const produce = () => {
    const used = Math.min(10, Math.max(0, world() - (safe() ? 60 : 0)));
    setWorld(world() - used);
    setClips(clips() + used * 5);
    setHistory([...history().slice(-19), world() - used]);
  };
  return (
    <div class={`demo alignment-demo story-beat-${props.step}`}>
      <div class="story-stage">
        <div class="metric-row">
          <span>{text(l("World resources", "Zdroje světa"), props.lang)} <strong>{world()}/100</strong></span>
          <span>{text(l("Paperclips", "Sponky"), props.lang)} <strong>{clips()}</strong></span>
        </div>
        {props.step === 1 ? (
          <LineChart
            values={history()}
            max={100}
            label={text(l("World resources after each batch", "Zdroje světa po každé dávce"), props.lang)}
            color="#79bf9d"
          />
        ) : (
          <>
        {props.step === 0 ? (
          <svg class="production-diagram" viewBox="0 0 500 190" role="img" aria-label={text(l(`Production converts resources to paperclips. ${world()} resources remain; ${clips()} clips produced.`, `Výroba mění zdroje na sponky. Zbývá ${world()} zdrojů; vyrobeno ${clips()} sponek.`), props.lang)}>
            <g fill="none" stroke="#8b9fb1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M110 88h60m-7-7 7 7-7 7M320 88h65m-7-7 7 7-7 7" />
              <rect x="34" y="35" width="72" height="105" rx="3" />
              <rect x="180" y="35" width="135" height="105" rx="3" fill="#e6edf4" />
              <path d="M180 58h135M198 120h99" />
              <circle cx="215" cy="88" r="12" />
              <circle cx="280" cy="88" r="12" />
            </g>
            <rect class="resource-level" x="40" y={134 - world() * 0.92} width="60" height={world() * 0.92} fill={world() < 60 ? "#ed9098" : "#79bf9d"} />
            <For each={[clips()]}>{count => (
            <g class={count > 0 ? "produced-clip" : undefined} fill="none" stroke="#6059d5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M410 103V54a17 17 0 0 1 34 0v65a26 26 0 0 1-52 0V56m39 47V57a4 4 0 0 0-8 0v62" />
            </g>
            )}</For>
            <g fill="#4c496c" font-size="15" font-weight="600" text-anchor="middle">
              <text x="70" y="175">{text(l("Resources", "Zdroje"), props.lang)}</text>
              <text x="248" y="175">{text(l("Production", "Výroba"), props.lang)}</text>
              <text x="419" y="175">{text(l("Paperclips", "Sponky"), props.lang)}</text>
            </g>
          </svg>
        ) : <Flow
          labels={[
            text(l("Objective", "Cíl"), props.lang),
            text(l("Action guard", "Kontrola akce"), props.lang),
            text(l("World", "Svět"), props.lang),
          ]}
          active={safe() ? 1 : 0}
        />}
          <div class="world-meter">
            <div class="output-gauge" role="meter" aria-label={text(l("World resources", "Zdroje světa"), props.lang)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={world()}>
              <span
                style={{
                  width: `${world()}%`,
                  background: world() < 60 ? "#ed9098" : "#79bf9d",
                }}
              />
              {props.step === 2 && safe() && <i class="constraint-marker" style={{ left: "60%" }} aria-hidden="true" />}
            </div>
            {props.step === 2 && <p>{text(safe() ? l("Enforced floor: 60/100", "Vynucená hranice: 60/100") : l("Protection off. No resource floor.", "Ochrana vypnutá. Bez spodní hranice zdrojů."), props.lang)}</p>}
          </div>
          </>
        )}
      </div>
      <div class="story-controls demo-controls">
        {props.step > 0 ? <div class="policy-switch">
          <button class={!safe() ? "selected" : ""} aria-pressed={!safe() ? "true" : "false"} onClick={() => setSafe(false)}>
            {text(l("Maximize clips", "Maximum sponek"), props.lang)}
          </button>
          <button class={safe() ? "selected" : ""} aria-pressed={safe() ? "true" : "false"} onClick={() => setSafe(true)}>
            {text(l("Protect the world", "Chraň svět"), props.lang)}
          </button>
        </div> : <span>{text(safe() ? l("Policy: protect", "Zásada: chránit") : l("Policy: maximize", "Zásada: maximum"), props.lang)}</span>}
        <div class="inline-controls">
          <button
            class="primary"
            disabled={world() <= (safe() ? 60 : 0)}
            onClick={produce}
          >
            {text(l("Produce one batch", "Vyrob jednu dávku"), props.lang)}
          </button>
          <button
            class="small-button"
            onClick={() => {
              setWorld(100);
              setClips(0);
              setHistory([100]);
            }}
          >
            {text(l("Reset this example", "Resetuj příklad"), props.lang)}
          </button>
        </div>
          <p role="status">
            {world() === 0
              ? text(
                  l(
                    "The narrow objective consumed the whole resource pool.",
                    "Úzký cíl spotřeboval celý fond zdrojů.",
                  ),
                  props.lang,
                )
              : safe() && world() <= 60
                ? text(
                    l(
                      "Resources are at or below the 60 floor. Protected production is blocked; switching policy cannot restore used resources.",
                      "Zdroje jsou na hranici 60 nebo pod ní. Chráněná výroba je blokována; změna zásady nevrátí spotřebované zdroje.",
                    ),
                    props.lang,
                  )
                : text(
                    l(
                      "Each batch uses 10 resources and makes 50 clips.",
                      "Dávka spotřebuje 10 zdrojů a vyrobí 50 sponek.",
                    ),
                    props.lang,
                  )}
          </p>
      </div>
      {props.step === 2 && <a class="secondary game-link" href="#/game">
        {text(
          l(
            "Play the full Little Clip Factory game",
            "Zahraj celou hru Little Clip Factory",
          ),
          props.lang,
        )}
        <Arrow />
      </a>}
      <details class="demo-details">
        <summary>{text(l("Batch arithmetic", "Výpočet dávky"), props.lang)}</summary>
        <code>{`used = min(10, max(0, ${world()} − ${safe() ? 60 : 0})); clips += used × 5`}</code>
        <p>{text(l("The implemented limit prevents the next batch from consuming protected resources. Changing policy does not restore past damage. You can stop making batches or change policy at any time.", "Naprogramovaný limit zabrání další dávce spotřebovat chráněné zdroje. Změna zásady nevrátí minulé škody. Dávky můžeš přestat vyrábět nebo kdykoli změnit zásadu."), props.lang)}</p>
      </details>
    </div>
  );
}

const engineeringCases = [[10, 2, 20], [10, 0, 0], [2.5, 3, 7.5]] as const;

export function EngineeringDemo(props: DemoProps) {
  const [example, setExample] = createSignal(0);
  const [broken, setBroken] = createSignal(true);
  const [checked, setChecked] = createSignal(false);
  const [released, setReleased] = createSignal(false);
  const exampleCase = () => engineeringCases[example()] ?? engineeringCases[0];
  const actual = createMemo(() => engineeringCases.map(([price, quantity]) =>
    broken() ? price + quantity : price * quantity,
  ));
  const passed = createMemo(() => actual().every((result, i) => result === engineeringCases[i][2]));
  const bugControl = () => (
    <label class="check">
      <input
        type="checkbox"
        checked={broken()}
        onInput={(e) => {
          setBroken(e.currentTarget.checked);
          setChecked(false);
          setReleased(false);
        }}
      />
      {text(l("Include an arithmetic bug", "Vlož početní chybu"), props.lang)}
    </label>
  );
  return (
    <div class={`demo engineering-demo story-beat-${props.step}`}>
      <div class="story-stage">
        {props.step === 0 ? (
          <div class="contract-receipt">
            <div class="receipt-items" aria-hidden="true">
              {Array.from({ length: exampleCase()[1] }, () => (
                <svg width="64" height="64" viewBox="0 0 64 64">
                  <rect x="8" y="20" width="48" height="36" rx="9" fill="#c5c2f2" />
                  <path d="M22 23V18a10 10 0 0 1 20 0v5" fill="none" stroke="#6c64b5" stroke-width="4" />
                </svg>
              ))}
            </div>
            <span>{text(l("Price × quantity", "Cena × počet"), props.lang)}</span>
            <div class="contract-equation"><span>{exampleCase()[0]} × {exampleCase()[1]}</span><strong>= {exampleCase()[2]}</strong></div>
            <p>{text(l("This is the behavior the change must preserve.", "Toto chování musí změna zachovat."), props.lang)}</p>
          </div>
        ) : props.step === 1 ? (
          <div class="engineering-check">
          <div>
          <pre>{`function total(price, quantity) {\n  return price ${broken() ? "+" : "*"} quantity;\n}`}</pre>
          </div>
          <div>
          <h3>
            {text(l("Expected versus actual", "Očekávané a skutečné"), props.lang)}
          </h3>
          {engineeringCases.map(([price, quantity, expected], i) => (
            <div class="acceptance-case">
              <span>
                {price} × {quantity}
              </span>
              <span>
                {text(l("Expected", "Očekáváno"), props.lang)} {expected}
              </span>
              <strong
                class={checked() && actual()[i] !== expected ? "warning" : ""}
              >
                {checked() ? actual()[i] : "?"}
              </strong>
            </div>
          ))}
          </div>
          </div>
        ) : (
          <div class={`release-stage ${released() ? "released" : checked() && passed() ? "ready" : "blocked"}`}>
            <Flow
              labels={[
                text(l("Checks", "Kontroly"), props.lang),
                text(l("Illustrated release", "Ukázkové vydání"), props.lang),
                text(l("Observe / rollback", "Sledování / návrat"), props.lang),
              ]}
              active={released() ? 2 : checked() && passed() ? 1 : 0}
            />
            <strong class="release-signal" aria-hidden="true">{released() ? "✓" : checked() && passed() ? <Arrow /> : "×"}</strong>
          </div>
        )}
      </div>
      <div class="story-controls">
        {props.step === 0 ? (
          <div class="policy-switch">
            {[l("Two items", "Dvě položky"), l("No items", "Žádná položka"), l("Decimal price", "Desetinná cena")].map((name, i) => (
              <button class={example() === i ? "selected" : ""} aria-pressed={example() === i ? "true" : "false"} onClick={() => setExample(i)}>{text(name, props.lang)}</button>
            ))}
          </div>
        ) : (
          <>
            {props.step === 1 && bugControl()}
            <div class="inline-controls">
              <button class={props.step === 1 ? "primary" : "secondary"} onClick={() => setChecked(true)}>
                {text(l("Run acceptance checks", "Spusť kontrolu kritérií"), props.lang)}
              </button>
              {props.step === 2 && <button class="primary" disabled={!checked() || !passed() || released()} onClick={() => setReleased(checked() && passed())}>
                {text(released() ? l("Demo released", "Ukázka vydána") : l("Release this example", "Vydej tuto ukázku"), props.lang)}
              </button>}
            </div>
          <p role="status">
            {released() ? text(l("Example released.", "Ukázka vydána."), props.lang) : checked()
              ? text(
                  passed()
                    ? l(
                        "Checks passed.",
                        "Kontroly prošly.",
                      )
                    : l(
                        "Checks failed. Do not deliver this change.",
                        "Kontroly selhaly. Tuto změnu nedoručuj.",
                      ),
                  props.lang,
                )
              : text(
                  l(
                    "Run the checks to inspect behavior.",
                    "Spusť kontroly chování.",
                  ),
                  props.lang,
                )}
          </p>
          </>
        )}
      </div>
      <details class="demo-details">
        <summary>{text(props.step === 2 ? l("Change the proposed code", "Změň navržený kód") : l("Implementation and real releases", "Implementace a skutečné vydání"), props.lang)}</summary>
        {props.step === 2 && bugControl()}
        <p>{text(l("An agent needs relevant files, interfaces and constraints. Its proposed diff shows work, not correctness. Compile, check types, test important cases and inspect the real workflow.", "Agent potřebuje relevantní soubory, rozhraní a omezení. Navržená změna dokládá práci, ne správnost. Sestav aplikaci, ověř typy, otestuj důležité případy a projdi skutečný průchod."), props.lang)}</p>
        <p>{text(l("CI runs checks; publication is a separate action. Release small reviewed changes with a rollback plan. Monitor user results, errors and latency, then use that evidence in the next change.", "CI spouští kontroly; publikace je samostatná akce. Vydávej malé zkontrolované změny s možností návratu. Sleduj výsledky uživatelů, chyby a odezvu. Důkazy použij při další změně."), props.lang)}</p>
      </details>
    </div>
  );
}

export function WholeDemo(props: DemoProps) {
  const [rag, setRag] = createSignal(true);
  const [tools, setTools] = createSignal(true);
  const [selected, setSelected] = createSignal<[string, string, string]>(["input", "model", "answer"]);
  const [prompt, setPrompt] = createSignal("");
  const allNodes = [
    {
      id: "input",
      name: l("Your question", "Tvoje otázka"),
      description: l(
        "Text is converted to token IDs with a tokenizer.",
        "Tokenizer převede text na ID tokenů.",
      ),
      lesson: "tokens",
    },
    {
      id: "rag",
      name: l("Retrieve", "Vyhledej"),
      description: l(
        "The app searches an external index and checks the selected documents.",
        "Aplikace prohledá externí index a ověří vybrané dokumenty.",
      ),
      lesson: "retrieval",
    },
    {
      id: "context",
      name: l("Pack context", "Slož kontext"),
      description: l(
        "Instructions, history and evidence share a limited token budget.",
        "Instrukce, historie a podklady sdílejí omezený rozpočet tokenů.",
      ),
      lesson: "context",
    },
    {
      id: "model",
      name: l("Run the model", "Spusť model"),
      description: l(
        "Token representations flow through Transformer blocks to next-token scores.",
        "Reprezentace tokenů projdou bloky Transformeru až ke skóre dalších tokenů.",
      ),
      lesson: "attention",
    },
    {
      id: "tools",
      name: l("Optional tools", "Volitelné nástroje"),
      description: l(
        "The model can request a tool. The app runs it and returns the result to context.",
        "Model může požádat o nástroj. Aplikace jej spustí a vrátí výsledek do kontextu.",
      ),
      lesson: "tools",
    },
    {
      id: "answer",
      name: l("Check the answer", "Ověř odpověď"),
      description: l(
        "Inspect support and correctness. Missing evidence can justify abstention.",
        "Zkontroluj podklady a správnost. Chybějící důkazy mohou odůvodnit odmítnutí odpovědi.",
      ),
      lesson: "hallucinations",
    },
  ];
  const visible = createMemo(() => props.step === 0 ? ["input", "context"] : props.step === 1 ? ["context", "model", "answer"] : ["input", ...(rag() ? ["rag"] : []), "context", "model", ...(tools() ? ["tools"] : []), "answer"]);
  const nodes = createMemo(() => allNodes.filter((node) => visible().includes(node.id)));
  const current = () => nodes().find((n) => n.id === selected()[props.step]) ?? nodes().find((n) => n.id === ["input", "model", "answer"][props.step]) ?? nodes()[0];
  return (
    <div class={`demo whole-demo story-beat-${props.step}`}>
      <div class="story-stage">
        {props.step === 0 && <div class="question-bubble">{prompt() || text(l("How many pencils are left?", "Kolik tužek zbývá?"), props.lang)}</div>}
        <div class="whole-flow">
          {nodes().map((node, i) => (
            <button
              class={`whole-node ${node.id === "model" ? "model-node" : ""} ${current().id === node.id ? "selected" : ""}`}
              aria-pressed={current().id === node.id ? "true" : "false"}
              onClick={() => setSelected([
                props.step === 0 ? node.id : selected()[0],
                props.step === 1 ? node.id : selected()[1],
                props.step === 2 ? node.id : selected()[2],
              ])}
            >
              <span class={`circle color-${i % 4}`}>{i + 1}</span>
              <span>{text(node.name, props.lang)}</span>
              {props.step === 1 && node.id === "model" && <span class="model-layers" aria-hidden="true">
                <i>{text(l("Embeddings", "Embeddingy"), props.lang)}</i><i>{text(l("Attention", "Pozornost"), props.lang)}</i><i>{text(l("Feed-forward", "Dopředné vrstvy"), props.lang)}</i>
              </span>}
            </button>
          ))}
        </div>
        {props.step === 2 && tools() && <p class="tool-return">
          <span>{text(l("Tool result", "Výsledek nástroje"), props.lang)}</span><Arrow />
          <span>{text(l("Context", "Kontext"), props.lang)}</span><Arrow />
          <span>{text(l("Next model turn", "Další krok modelu"), props.lang)}</span>
        </p>}
        <For each={[current()]}>{node => <p class="whole-explanation">{text(node.description, props.lang)}</p>}</For>
      </div>
      <div class="story-controls">
        {props.step === 0 && <label class="demo-controls">
          {text(l("Change the question", "Změň otázku"), props.lang)}
          <input value={prompt()} maxlength={120} placeholder={text(l("How many pencils are left?", "Kolik tužek zbývá?"), props.lang)} onInput={(e) => setPrompt(e.currentTarget.value)} />
        </label>}
        {props.step === 2 && <div class="inline-controls">
        <label class="check">
          <input
            type="checkbox"
            checked={rag()}
            onInput={(e) => setRag(e.currentTarget.checked)}
          />
          RAG
        </label>
        <label class="check">
          <input
            type="checkbox"
            checked={tools()}
            onInput={(e) => setTools(e.currentTarget.checked)}
          />
          {text(l("Tools", "Nástroje"), props.lang)}
        </label>
        </div>}
      </div>
      <details class="demo-details">
        <summary>{text(l("Component details", "Podrobnosti o části systému"), props.lang)}</summary>
        <p>{text(l("Retrieval and tools are optional. An LLM can generate without a vector database. Tool outputs can cause another model turn.", "Vyhledávání a nástroje jsou volitelné. LLM může generovat bez vektorové databáze. Výstup nástroje může vyvolat další krok modelu."), props.lang)}</p>
        <a class="small-button" href={`#/${current().lesson}`}>
          {text(l("Revisit this idea", "Vrať se k této myšlence"), props.lang)}
        </a>
      </details>
    </div>
  );
}
