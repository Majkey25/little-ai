# Contributing to Little AI

Anyone can contribute code, tests, documentation and fixes. You do not need collaborator access.

## Before you start

Search existing issues and PRs. For a small fix, fork the repository, branch from `main`, and open a PR. For a new feature, a permission change or a substantial redesign, open an issue first and agree on the scope with a maintainer.

## Build and verify

Start with the [README](README.md) for the applicable setup and distribution. Test the changed behavior and check one nearby case that should stay the same. Add a regression test when practical.

Check a revised lesson in English and Czech. Use a deterministic input for the interactive demo and report what it actually computes, not what a production AI system might do.

### Project-specific checks and constraints

1. **Scope and accuracy boundaries:** Read the accuracy boundaries in `README.md`. Do not describe live model, search, or image-generation calls that the teaching app does not implement.

2. **Node and npm setup:** Use Node.js 24 to match `.github/workflows/pages.yml`. Install locked dependencies with `npm ci`.

3. **Local commands:** Run `npm run dev -- --port 4173` for development. The existing scripts also provide `npm test`, `npm run build`, and `npm run preview`.

4. **Source map:** Start with `src/main.tsx` and `src/App.tsx`. Page shells live in `src/Pages.tsx`, lesson controls in `src/Lesson.tsx`, and chapter visuals in `src/demos/`.

5. **Localized content helpers:** Use `Lang`, `Localized`, `l(en, cs)`, and `text(value, lang)` from `src/content.ts`. Keep user-facing content available in English and Czech.

6. **Lesson metadata:** Follow the `Lesson` type in `src/content.ts`. Keep its identity, group, localized copy, scenes, takeaway, details, and source IDs consistent.

7. **Demo registration:** Register chapter components in the `demos` mapping in `src/demos/index.tsx`. `Demo` selects a component by lesson ID and returns `null` for an unknown ID.

8. **Captions and technical details:** Put narration in `lesson.scenes[*].body`. `src/Lesson.tsx` renders captions separately from the details and sources panel.

9. **Original source attribution:** Add educational references to the `sources` entries in `src/content.ts`. Preserve original summaries and the external works' credits described in `README.md`.

10. **Hand-designed embeddings:** Treat `documents` and `queryVectors` in `src/math.ts` as curated teaching data. Do not present them as outputs from a trained embedding model.

11. **Training versus inference:** `train(...)` and `predict(...)` in `src/math.ts` demonstrate different operations. Keep learning weights distinct from running a model with existing weights.

12. **Tokenization encodings:** `src/tokenizer.ts` supports `cl100k_base` and `o200k_base`. Keep documentation consistent with those encodings and the controls in `src/demos/Foundations.tsx`.

13. **Plain-text token count limits:** These counts cover displayed text, not complete API message formatting or hidden reasoning. `src/tokenizer.ts` rejects inputs whose JavaScript `length` exceeds 3000.

14. **Tokenizer worker boundary:** `src/useTokens.ts` creates a module Web Worker from `src/tokenizer.worker.ts`. Keep heavy tokenization behind that browser worker boundary.

15. **Stale tokenizer replies:** `src/useTokens.ts` accepts only the current request ID. The worker keeps the newest pending request, but does not cancel tokenization already running.

16. **Token byte display:** `src/tokenBytes.ts` reconstructs token bytes for inspection in `src/demos/Foundations.tsx`. A token's bytes may be only part of a UTF-8 character.

17. **Context and retrieval distinctions:** The retrieval demos supply evidence to context. Keep this separate from changing model weights or claiming that every model performs vector search.

18. **Prepared tool and search simulations:** The flows in `src/demos/Beyond.tsx` use prepared examples and results. Preserve their simulation labels rather than implying a live external service.

19. **Image chapter limitations:** `src/demos/Images.tsx` and `src/imageMath.ts` illustrate movement toward prepared pixel templates. This is deterministic teaching code, not a trained diffusion sampler.

20. **Language persistence:** `src/App.tsx` checks a valid `?lang=` value before the `little-ai-language` storage preference. An explicit language choice updates that parameter when present.

21. **Animations and reduced motion:** Preserve the manual animation control and system reduced-motion handling in `src/App.tsx`. Related styles include `.motion-off` and the reduced-motion media query in `src/styles.css`.

22. **Keyboard and accessible controls:** Preserve the skip link, focus management, and chapter dialog's Escape and Tab handling. Keep controls labeled and status messages accessible.

23. **Embedded game ownership:** Little Clip Factory remains a separate project with its own save. `src/Pages.tsx` validates the iframe's readiness message before sending language and motion preferences.

24. **Tests, build, and publication:** Run `npm test` and `npm run build` before claiming readiness. The existing Pages workflow tests, builds, uploads `dist`, and deploys on pushes to `main`.

## Browser regression checks

Run these checks in the built guide. They depend on native number editing, CSS transitions and focus.

1. In `#/tools`, select all of A and type `-5` one key at a time. Repeat with `1e3` in B. Execute multiplication and check for `-5000`. Change A to `1e-3` and check for `1`. Pasting a complete value skips the intermediate input states.
2. With motion enabled, change Breadth in Agents scene 2 and move Autonomy across 40 in scene 3. Check that the bars and active step transition smoothly. In scene 2 of Attention, Embeddings and Retrieval, change the selected position, x coordinate and country respectively. Expand the details to check that the scores animate even when rows change order. Repeat with motion off and check for immediate updates.
3. Navigate between two chapters, open Chapters and use browser Back. Check that focus moves to `#main`. Reopen Chapters and press Escape. Focus should return to the Chapters button.

## What to put in the PR

Submit one reviewable change. Explain the problem, link the issue if there is one, and describe the observed result before and after the change. List commands or manual steps and their results, not just “tested.” Name anything you could not verify. Do not mix in unrelated refactors or generated files.

## Review and AI-assisted work

A human maintainer reviews external contributions and decides what merges. Passing checks alone is not approval. You are responsible for every line you submit, including AI-assisted changes: read the diff, run the relevant checks yourself and respond to review. Please do not send speculative bulk fixes or repeated variants of the same PR.

## Security and licensing

Do not disclose a security problem in a public issue or PR. Use private vulnerability reporting in the Security tab if it is available. If no private contact is listed, ask for a private channel without including any details.

Use synthetic or public fixtures. Remove credentials, signing files and personal data from logs and screenshots. Only submit material you have the right to contribute under the repository’s applicable terms. The [MIT license](LICENSE) covers the project’s original work; third-party code and assets keep their own licenses and attribution.
