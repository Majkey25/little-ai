import {
  Show,
  createMemo,
  createSignal,
  createEffect,
  onSettled,
} from "solid-js";
import { l, lessons, text, type Lang } from "./content";
import { BrandMark, Icon } from "./components";
import { Home, CourseMap, Library, GamePage } from "./Pages";
import { Lesson } from "./Lesson";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function initialLanguage(): Lang {
  const supplied = new URLSearchParams(window.location.search).get("lang");
  if (supplied === "cs" || supplied === "en") return supplied;
  try {
    return localStorage.getItem("little-ai-language") === "cs" ? "cs" : "en";
  } catch {
    return "en";
  }
}
function routeFromHash(): string {
  return window.location.hash.replace(/^#\/?/, "").split("?")[0];
}

export default function App() {
  const [lang, setLang] = createSignal<Lang>(initialLanguage());
  let previousRoute = routeFromHash();
  const [route, setRoute] = createSignal(previousRoute);
  const [menu, setMenu] = createSignal(false);
  const [storageError, setStorageError] = createSignal(false);
  const [motion, setMotion] = createSignal(
    !window.matchMedia(reducedMotionQuery).matches,
  );
  let picker!: HTMLDivElement;
  let menuButton!: HTMLButtonElement;
  const lesson = createMemo(() => lessons.find((item) => item.id === route()));
  const index = createMemo(() =>
    lessons.findIndex((item) => item.id === route()),
  );
  const closeMenu = () => {
    setMenu(false);
  };
  const chooseLanguage = (next: Lang) => {
    setLang(next);
    // An explicit choice must survive reloads of a ?lang= link.
    const url = new URL(window.location.href);
    if (!url.searchParams.has("lang")) return;
    url.searchParams.set("lang", next);
    window.history.replaceState(window.history.state, "", url);
  };
  onSettled(() => {
    const update = () => {
      // Restore the menu trigger before the new route moves focus to main.
      setMenu(false);
      setRoute(routeFromHash());
      const supplied = new URLSearchParams(window.location.search).get("lang");
      if (supplied === "cs" || supplied === "en") setLang(supplied);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  });
  onSettled(() => {
    // Turning the system preference off must not override a manual motion-off choice.
    const query = window.matchMedia(reducedMotionQuery);
    const update = () => {
      if (query.matches) setMotion(false);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });
  createEffect(route, (next) => {
    if (previousRoute === next) return;
    previousRoute = next;
    document.getElementById("main")?.focus({ preventScroll: true });
  });
  createEffect(
    () => ({ language: lang(), chapter: lesson() }),
    ({ language, chapter }) => {
      document.documentElement.lang = language;
      document.title = chapter
        ? `${text(chapter.name, language)} · Little AI`
        : `Little AI · ${text(l("How AI works", "Jak funguje AI"), language)}`;
      try {
        localStorage.setItem("little-ai-language", language);
      } catch {
        setStorageError(true);
      }
    },
  );
  createEffect(menu, (open) => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        return;
      }
      if (event.key !== "Tab") return;
      const controls = picker?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (
        !picker?.contains(document.activeElement) ||
        (event.shiftKey && document.activeElement === first) ||
        (!event.shiftKey && document.activeElement === last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", close);
    (
      picker?.querySelector<HTMLElement>('[aria-current="page"]') ??
      picker?.querySelector("a")
    )?.focus();
    return () => {
      window.removeEventListener("keydown", close);
      menuButton?.focus();
    };
  });
  return (
    <div class={`app ${motion() ? "" : "motion-off"}`}>
      <a
        class="skip-link"
        href="#main"
        inert={menu()}
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {text(l("Skip to content", "Přejít k obsahu"), lang())}
      </a>
      <header class="topbar">
        <a class="topbar-brand" href="#/" inert={menu()}>
          <BrandMark size={26} />
          <span>little ai</span>
        </a>
        <button
          ref={(el) => {
            menuButton = el;
          }}
          inert={menu()}
          class="menu-button"
          aria-expanded={menu() ? "true" : "false"}
          aria-controls="chapter-picker"
          onClick={() => setMenu(!menu())}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
          <span class="control-label">
            {text(l("Chapters", "Kapitoly"), lang())}
          </span>
        </button>
        <div class="header-controls" inert={menu()}>
          <button
            class={`motion-button ${motion() ? "on" : ""}`}
            aria-pressed={motion() ? "true" : "false"}
            onClick={() => setMotion(!motion())}
          >
            <span class="control-label">
              {text(
                motion()
                  ? l("Animations on", "Animace zapnuté")
                  : l("Animations off", "Animace vypnuté"),
                lang(),
              )}
            </span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M3 9q3-4 6 0t6 0 6 0M3 16q3-4 6 0t6 0 6 0" />
            </svg>
          </button>
          <div
            role="group"
            class="language-switch"
            aria-label={text(l("Language", "Jazyk"), lang())}
          >
            <button
              aria-pressed={lang() === "en" ? "true" : "false"}
              class={lang() === "en" ? "selected" : ""}
              onClick={() => chooseLanguage("en")}
            >
              EN
            </button>
            <button
              aria-pressed={lang() === "cs" ? "true" : "false"}
              class={lang() === "cs" ? "selected" : ""}
              onClick={() => chooseLanguage("cs")}
            >
              CZ
            </button>
          </div>
        </div>
      </header>
      {menu() && (
        <>
          <button
            class="menu-backdrop"
            tabindex={-1}
            aria-label={text(l("Close chapters", "Zavři kapitoly"), lang())}
            onClick={closeMenu}
          />
          <div
            id="chapter-picker"
            ref={(el) => {
              picker = el;
            }}
            class="chapter-picker"
            role="dialog"
            aria-modal="true"
            aria-label={text(l("Chapters", "Kapitoly"), lang())}
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("a"))
                closeMenu();
            }}
          >
            <nav aria-label={text(l("Chapters", "Kapitoly"), lang())}>
              <CourseMap lang={lang()} current={route()} />
              <div class="picker-links">
                <a href="#/" aria-current={!route() ? "page" : undefined}>
                  <Icon name="home" />
                  {text(l("Home", "Úvod"), lang())}
                </a>
                <a
                  href="#/sources"
                  aria-current={route() === "sources" ? "page" : undefined}
                >
                  <Icon name="sources" />
                  {text(l("Source library", "Knihovna zdrojů"), lang())}
                </a>
                <a
                  href="#/game"
                  aria-current={route() === "game" ? "page" : undefined}
                >
                  <Icon name="ai" />
                  Little Clip Factory
                </a>
                <a
                  href="https://github.com/Majkey25/little-ai"
                  target="_blank"
                  rel="noreferrer"
                >
                  {text(
                    l("Source code on GitHub", "Zdrojový kód na GitHubu"),
                    lang(),
                  )}
                </a>
              </div>
            </nav>
            <button class="small-button picker-close" onClick={closeMenu}>
              {text(l("Close", "Zavřít"), lang())}
            </button>
          </div>
        </>
      )}
      <main id="main" class="main-content" tabindex={-1} inert={menu()}>
        {storageError() && (
          <p class="storage-message" role="status">
            {text(
              l(
                "Browser storage is unavailable. Your language choice lasts only until this page closes.",
                "Úložiště prohlížeče není dostupné. Volba jazyka vydrží jen do zavření stránky.",
              ),
              lang(),
            )}
          </p>
        )}
        {lesson() ? (
          <Show when={lesson()} keyed>
            {(chapter) => (
              <Lesson
                lesson={chapter}
                lang={lang()}
                previous={lessons[index() - 1]?.id}
                next={lessons[index() + 1]?.id}
                motion={motion() && !menu()}
              />
            )}
          </Show>
        ) : !route() ? (
          <Home lang={lang()} />
        ) : route() === "chapters" || route() === "progress" ? (
          <CourseMap lang={lang()} heading="h1" />
        ) : route() === "sources" ? (
          <Library lang={lang()} />
        ) : route() === "game" ? (
          <GamePage lang={lang()} motion={motion()} />
        ) : (
          <div>
            <h1>
              {text(l("Chapter not found.", "Kapitola nenalezena."), lang())}
            </h1>
            <a class="primary" href="#/chapters">
              {text(l("Show all chapters", "Ukaž všechny kapitoly"), lang())}
            </a>
          </div>
        )}
      </main>
      <footer class="site-footer" inert={menu()}>
        little ai
        <a href="#/sources">{text(l("Sources", "Zdroje"), lang())}</a>
      </footer>
    </div>
  );
}
