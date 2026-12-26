import { For, createSignal, createEffect, onSettled } from "solid-js";
import {
  l,
  text,
  sources,
  type Lesson as LessonData,
  type Lang,
} from "./content";
import { Arrow, Icon } from "./components";
import { Demo } from "./demos";

const sceneMilliseconds = 6000;

export function Lesson(props: {
  lesson: LessonData;
  lang: Lang;
  previous?: string;
  next?: string;
  motion: boolean;
}) {
  const [step, setStep] = createSignal(0);
  const [playing, setPlaying] = createSignal(false);
  const [ready, setReady] = createSignal(false);
  const [visible, setVisible] = createSignal(!document.hidden);
  const last = () => props.lesson.scenes.length - 1;
  const active = () => playing() && props.motion && ready() && visible();
  const pause = () => setPlaying(false);
  const show = (scene: number) => {
    setStep(scene);
    setPlaying(false);
  };
  createEffect(
    () => props.motion,
    (motion) => {
      if (!motion) setPlaying(false);
    },
  );
  onSettled(() => {
    const visibility = () => {
      setVisible(!document.hidden);
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  });
  createEffect(
    () => (active() ? step() : null),
    (scene) => {
      if (scene === null) return;
      const timer = window.setTimeout(() => {
        setStep(scene + 1);
        if (scene + 1 >= last()) setPlaying(false);
      }, sceneMilliseconds);
      return () => {
        window.clearTimeout(timer);
      };
    },
  );
  return (
    <article class="lesson-page">
      <header class="lesson-heading">
        <h1 class="lesson-title">
          <span class={`chapter-icon color-${props.lesson.group}`}>
            <Icon name={props.lesson.id} />
          </span>
          {text(props.lesson.name, props.lang)}
        </h1>
        <nav
          class="lesson-nav"
          aria-label={text(
            l("Chapter navigation", "Navigace kapitol"),
            props.lang,
          )}
        >
          <a class="secondary" href={`#/${props.previous ?? "chapters"}`}>
            <Arrow back />
            {text(
              props.previous
                ? l("Previous chapter", "Předchozí kapitola")
                : l("All chapters", "Všechny kapitoly"),
              props.lang,
            )}
          </a>
          <a class="primary" href={`#/${props.next ?? "chapters"}`}>
            {text(
              props.next
                ? l("Next chapter", "Další kapitola")
                : l("All chapters", "Všechny kapitoly"),
              props.lang,
            )}
            <Arrow />
          </a>
        </nav>
      </header>
      <details class="lesson-details" onToggle={pause} onFocusIn={pause}>
        <summary>
          <Icon name="sources" />
          {text(l("Details & sources", "Podrobnosti a zdroje"), props.lang)}
        </summary>
        <p class="detail-lead">{text(props.lesson.intro, props.lang)}</p>
        <div class="detail-content">
          {props.lesson.details.map((detail) => (
            <section>
              <h3>{text(detail.title, props.lang)}</h3>
              <p>{text(detail.body, props.lang)}</p>
            </section>
          ))}
          <section>
            <h3>{text(l("Key idea", "Hlavní myšlenka"), props.lang)}</h3>
            <p>{text(props.lesson.takeaway, props.lang)}</p>
          </section>
        </div>
        <div class="lesson-sources">
          <span>{text(l("Sources", "Zdroje"), props.lang)}</span>
          {sources
            .filter((source) => props.lesson.sources.includes(source.id))
            .map((source) => (
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
            ))}
        </div>
      </details>
      <div class="transport">
        <div class="transport-buttons">
          <button
            class="small-button"
            disabled={step() === 0}
            onClick={() => show(step() - 1)}
          >
            <Arrow back />
            <span class="control-label">
              {text(l("Previous", "Předchozí"), props.lang)}
            </span>
          </button>
          <button
            class="play-button"
            disabled={!props.motion || !ready()}
            onClick={() => {
              if (!active() && step() === last()) setStep(0);
              setPlaying(!active());
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              {active() ? (
                <path d="M3 2h3v12H3zm7 0h3v12h-3Z" />
              ) : (
                <path d="M4 2l9 6-9 6Z" />
              )}
            </svg>
            {text(
              active() ? l("Pause", "Pozastav") : l("Play", "Přehraj"),
              props.lang,
            )}
          </button>
          <button
            class="small-button"
            onClick={() => show(step() === last() ? 0 : step() + 1)}
          >
            <span class="control-label">
              {text(
                step() === last()
                  ? l("Start over", "Od začátku")
                  : l("Next", "Další"),
                props.lang,
              )}
            </span>
            <Arrow back={step() === last()} />
          </button>
        </div>
        <div
          role="group"
          class="scene-picker"
          aria-label={text(l("Scenes", "Scény"), props.lang)}
        >
          {props.lesson.scenes.map((scene, i) => (
            <button
              aria-label={`${text(l("Scene", "Scéna"), props.lang)} ${i + 1}: ${text(scene.title, props.lang)}`}
              aria-current={step() === i ? "step" : undefined}
              class={step() === i ? "active" : ""}
              onClick={() => show(i)}
            >
              <span>{i + 1}</span>
              <span class="scene-name">{text(scene.title, props.lang)}</span>
            </button>
          ))}
        </div>
      </div>
      <p class="scene-caption" aria-live={active() ? "off" : "polite"}>
        <For each={[step()]}>
          {(scene) => (
            <span>{text(props.lesson.scenes[scene].body, props.lang)}</span>
          )}
        </For>
      </p>
      <div
        class="lesson-stage"
        onPointerDown={pause}
        onFocusIn={pause}
        onClick={pause}
        onInput={pause}
        onKeyDown={(event) => {
          if (event.key !== "Tab") pause();
        }}
      >
        <Demo
          id={props.lesson.id}
          lang={props.lang}
          step={step()}
          motion={props.motion && visible()}
          onReady={setReady}
        />
      </div>
    </article>
  );
}
