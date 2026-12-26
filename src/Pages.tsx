import { Dynamic } from "@solidjs/web";
import {
  untrack,
  createMemo,
  createSignal,
  createEffect,
  onSettled,
} from "solid-js";
import {
  groups,
  lessons,
  l,
  sources,
  glossary,
  text,
  type Lang,
} from "./content";
import { Arrow, Icon, Network } from "./components";
import { isGameReady } from "./gameFrame";

export function Home(props: { lang: Lang }) {
  return (
    <div class="home-page">
      <section class="hero">
        <div>
          <h1>{text(l("How AI works.", "Jak funguje AI."), props.lang)}</h1>
          <p>
            {text(
              l(
                "Interactive explanations, from tokens to image generation.",
                "Interaktivní vysvětlení od tokenů po generování obrázků.",
              ),
              props.lang,
            )}
          </p>
          <a class="primary" href={`#/${lessons[0].id}`}>
            {text(
              l("Open the first chapter", "Otevři první kapitolu"),
              props.lang,
            )}
            <Arrow />
          </a>
        </div>
        <Network hero lang={props.lang} />
      </section>
      <CourseMap lang={props.lang} />
      <section class="game-band">
        <div>
          <h2>Little Clip Factory</h2>
          <a class="primary" href="#/game">
            {text(l("Play the game", "Zahraj si"), props.lang)}
            <Arrow />
          </a>
        </div>
      </section>
    </div>
  );
}

export function CourseMap(props: {
  lang: Lang;
  current?: string;
  heading?: "h1" | "h2";
}) {
  return (
    <section class="course-map">
      <Dynamic component={props.heading ?? "h2"}>
        {text(l("Chapters", "Kapitoly"), props.lang)}
      </Dynamic>
      <div class="course-groups">
        {groups.map((group, i) => (
          <section>
            <h3>
              <span class={`color-${i}`}>{String(i + 1).padStart(2, "0")}</span>
              {text(group, props.lang)}
            </h3>
            <div class="course-rows">
              {lessons
                .filter((lesson) => lesson.group === i)
                .map((lesson) => (
                  <a
                    href={`#/${lesson.id}`}
                    class="course-row"
                    aria-current={
                      props.current === lesson.id ? "page" : undefined
                    }
                  >
                    <span class={`chapter-icon color-${i}`}>
                      <Icon name={lesson.id} />
                    </span>
                    <span>
                      <strong>{text(lesson.name, props.lang)}</strong>
                      <small>{text(lesson.subtitle, props.lang)}</small>
                    </span>
                  </a>
                ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

export function Library(props: { lang: Lang }) {
  const [query, setQuery] = createSignal("");
  const year = (source: (typeof sources)[number]) =>
    typeof source.year === "string"
      ? source.year
      : text(source.year, props.lang);
  const search = () => query().trim().toLocaleLowerCase();
  const visible = createMemo(() =>
    sources.filter((source) =>
      `${source.id} ${source.title} ${source.author} ${year(source)} ${source.note[props.lang]}`
        .toLocaleLowerCase()
        .includes(search()),
    ),
  );
  return (
    <div class="library">
      <h1>{text(l("Sources", "Zdroje"), props.lang)}</h1>
      <p class="intro">
        {text(
          l(
            "Books, papers and documentation behind these chapters.",
            "Knihy, studie a dokumentace, ze kterých kapitoly vycházejí.",
          ),
          props.lang,
        )}
      </p>
      <label class="library-search">
        {text(l("Find a source", "Najdi zdroj"), props.lang)}
        <input
          type="search"
          maxlength={100}
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
          placeholder={text(
            l(
              "Try “tokens”, “RAG” or an author…",
              "Zkus „tokeny“, „RAG“ nebo autora…",
            ),
            props.lang,
          )}
        />
      </label>
      <p class="source-note">
        {text(
          l(
            "Sources checked 11 October 2026.",
            "Zdroje ověřeny 11. října 2026.",
          ),
          props.lang,
        )}
      </p>
      <div class="source-list">
        {visible().map((source, i) => (
          <a
            class="source-row"
            href={source.url}
            target="_blank"
            rel="noreferrer"
          >
            <span class={`source-index color-${i % 4}`}>
              <Icon name="sources" />
            </span>
            <span>
              <strong>{source.title}</strong>
              <small>
                {source.author} · {year(source)}
              </small>
              <p>{text(source.note, props.lang)}</p>
            </span>
            <Arrow />
          </a>
        ))}
      </div>
      {!visible().length && (
        <p>
          {text(
            l("No matching sources.", "Žádné odpovídající zdroje."),
            props.lang,
          )}
        </p>
      )}
      <section class="glossary">
        <h2>{text(l("Glossary", "Slovníček"), props.lang)}</h2>
        {glossary.map(([term, definition]) => (
          <details>
            <summary>{term}</summary>
            <p>{text(definition, props.lang)}</p>
          </details>
        ))}
      </section>
      <p>
        {text(l("Visual inspiration", "Vizuální inspirace"), props.lang)}:{" "}
        <a
          href="https://www.awwwards.com/websites/animation/"
          target="_blank"
          rel="noreferrer"
        >
          Awwwards animation gallery
        </a>{" "}
        ·{" "}
        <a
          href="https://poloclub.github.io/transformer-explainer/"
          target="_blank"
          rel="noreferrer"
        >
          Transformer Explainer
        </a>
        .
      </p>
    </div>
  );
}

function GameFrame(props: { url: string; lang: Lang; motion: boolean }) {
  const [ready, setReady] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  let frame!: HTMLIFrameElement;
  // Keep the iframe alive when preferences change. The game receives updates by message.
  const initialUrl = untrack(() => props.url);
  onSettled(() => {
    const timeout = window.setTimeout(() => setFailed(true), 15000);
    const receive = (event: MessageEvent) => {
      if (!isGameReady(event, frame?.contentWindow ?? null)) return;
      setReady(true);
      setFailed(false);
      window.clearTimeout(timeout);
    };
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      window.clearTimeout(timeout);
    };
  });
  createEffect(
    () => ready() && { lang: props.lang, motion: props.motion },
    (prefs) => {
      if (!prefs) return;
      // Sandboxed documents have an opaque origin; only these public preferences cross it.
      frame?.contentWindow?.postMessage(
        { type: "little-ai:preferences", ...prefs },
        "*",
      );
    },
  );
  return (
    <>
      {!ready() && (
        <p role="status">
          {text(
            failed()
              ? l(
                  "The factory has not started. Open the full game or reload.",
                  "Továrna se nespustila. Otevři celou hru nebo obnov stránku.",
                )
              : l("Loading the factory…", "Načítám továrnu…"),
            props.lang,
          )}
        </p>
      )}
      <iframe
        ref={(el) => {
          frame = el;
        }}
        src={initialUrl}
        title={text(
          l(
            "Little Clip Factory educational game",
            "Vzdělávací hra Little Clip Factory",
          ),
          props.lang,
        )}
        class="game-frame"
        sandbox="allow-scripts allow-popups"
      />
    </>
  );
}

export function GamePage(props: { lang: Lang; motion: boolean }) {
  const origin = import.meta.env.DEV
    ? "http://127.0.0.1:4174/"
    : "https://Majkey25.github.io/little-clip-factory/";
  const fullUrl = () =>
    `${origin}?lang=${props.lang}${props.motion ? "" : "&motion=off"}`;
  const url = () => `${fullUrl()}&embed=1`;
  return (
    <div class="game-page">
      <div class="game-page-heading">
        <div>
          <h1>Little Clip Factory</h1>
        </div>
        <a class="secondary" href={fullUrl()} target="_blank" rel="noreferrer">
          {text(l("Open full game", "Otevři celou hru"), props.lang)}
          <Arrow />
        </a>
      </div>
      <p role="note">
        {text(
          l(
            "Embedded progress is temporary. Open the full game to keep progress or continue an existing save.",
            "Postup ve vložené hře se neukládá. Celou hru otevři pro ukládání postupu nebo pokračování v uložené hře.",
          ),
          props.lang,
        )}
      </p>
      <p class="game-credit">
        {text(l("Inspired by", "Inspirováno hrou"), props.lang)}{" "}
        <a
          href="https://www.decisionproblem.com/paperclips/"
          target="_blank"
          rel="noreferrer"
        >
          Universal Paperclips
        </a>{" "}
        {text(l("by Frank Lantz.", "od Franka Lantze."), props.lang)}
      </p>
      <GameFrame url={url()} lang={props.lang} motion={props.motion} />
      <div class="game-links">
        <a href="#/alignment">
          {text(
            l("Connect the game to alignment", "Propoj hru se souladem cílů"),
            props.lang,
          )}
        </a>
        <a
          href="https://github.com/Majkey25/little-clip-factory"
          target="_blank"
          rel="noreferrer"
        >
          {text(l("Game source code", "Zdrojový kód hry"), props.lang)}
        </a>
      </div>
    </div>
  );
}
