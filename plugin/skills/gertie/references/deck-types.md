# Deck types

Pick the type by what the audience should walk away with. Each lists its arc, the scene
archetypes it leans on (defined in [scenes.md](scenes.md)), the kit it is built from where
it is not plain slides ([kits.md](kits.md)), a usual length and the styles that suit it.

## Before → after story

*For a release, a migration, a redesign, a performance win.*

- **Arc:** title → the problem, felt → what was rebuilt, move by move → the payoff in
  numbers → who benefits → close.
- **Archetypes:** title, chapter card, bars, metric table, statement, close.
- **Length:** 60–120 s as a film; chapter cards every 4–6 scenes.
- **Styles:** ledger, slate, signal.
- **Craft:** "before" and "after" keep the same two colours from the first scene to the
  last. Show the two states at the same scale so the difference is visible, not asserted.

## One record, end to end

*For explaining how a system works to people who do not build it.*

- **Arc:** the thing a person does → follow one concrete example through every stage →
  "it is three mechanisms, not one" → timings → what is live now → open question.
- **Archetypes:** pipeline, annotated code, data table with one highlighted row, flow with a
  travelling light, mechanism cards, close.
- **Length:** 2–5 minutes, presenter-paced.
- **Styles:** neon, signal, ledger.
- **Craft:** choose one real example and ride it through the whole deck; the same id,
  timestamp or name reappears in every scene. Cut any scene that contradicts the example.
  If you use an analogy, write the mapping table first (analogy term → real component →
  what it actually does) and keep the analogy to the opening and the styling.

## Decision briefing

*For asking a group to decide something.*

- **Arc:** five chapters — what we need → what we have → what blocks us → what could go
  wrong → the plan and the decision.
- **Archetypes:** chapter card, layer stack, swimlane, claim-versus-evidence pair, stepped
  accordion, convergence diagram, staircase, numbered decision list, scoreboard.
- **Length:** 3–5 minutes; chapter cards are about 4 s each.
- **Styles:** signal, broadsheet.
- **Craft:** the slide performs the argument instead of stating it. Draw things as what they
  are: a flag as a switch, a widening rollout as a staircase. Give one dedicated scene to
  the finding that matters most to the person who has to say yes.

## Product feature demo

*For showing what a feature does without a screen recording.*

- **Arc:** title → the problem on a real-looking screen → the shift → what it covers → why
  it is safe → where it shows up → impact → close.
- **Kit:** interface (`kits/ui.jsx`). Start from `UiScene.jsx`.
- **Archetypes:** skeleton screen, composing → result, strike-through before → after,
  capability grid with toggles, scripted feed scroll, impact stats, logo end card.
- **Length:** 45–90 s as a film.
- **Styles:** signal, ledger, slate.
- **Craft:** build the product screen from skeleton bars and make only the story element
  real. Focus comes from contrast: one real badge among grey bars. Reserve one colour or
  gradient for "the new thing" and use it nowhere else.

## Year in review

*For a team recap, a milestone, a personal wrap-up.*

- **Arc:** cold open → one big volume number → top-five lists climbing to number one → an
  identity or "which one are you" beat → a warm payoff → a dense summary card.
- **Archetypes:** big number, top-five, bar race, quote, quiz with reveal, summary collage.
- **Length:** about 90 s. Budget per beat, in seconds: 5 / 8 / 10 / 8 / 8 / 10 / 10 / 12 / 10 / 9.
- **Styles:** recap, storybook.
- **Craft:** go wide → narrow → personal and end on warmth, not a statistic. One stat per
  frame. Frame numbers so they land: a rate ("one every N minutes"), a share ("% of all"),
  a playful unit, "more than every previous year combined". Tease the work, never the
  people. Every card should survive as a standalone screenshot.
- **Devices.** The arc alone produces twelve identical cards. Give each beat its own
  device, and never put two scenes with the same layout next to each other:
  - **data as texture:** one tile per item rains into a grid while a counter counts what
    landed (the volume beat);
  - **guess first:** a quiz with three decoys, a short countdown, then the reveal;
  - **race:** two lanes on a time-lapse clock, the leader changing once;
  - **reflowing list:** bars sized by value that re-sort as the period advances; a label
    too wide for its bar folds onto two lines instead of shrinking;
  - **countdown:** five to two arrive one at a time, small and quick, then number one holds
    alone at full size with its own figure (a top five is never five equal cards);
  - **trading card:** the number-one item as a collectible card, tilted in a camera move,
    with a sheen passing over it;
  - **lyric:** a quote landing word by word on the beat;
  - **club:** "which one are you", the team sorted into three or four named groups;
  - **one big number:** the year's headline figure alone, counting up, with its comparison.
- **Grounds.** Current recaps change the ground colour every scene and keep one accent per
  card on it (see "Grounds" in styles.md). Ask for the edition the user means (brief.md).

## Level film

*For a recap, a milestone or a launch told as a game level.*

- **Arc:** start screen → the hero runs → each stop gives up one fact (a block, a door, a
  sign) → one set piece in the middle (a bonus stage, a boss, a chase) → flag → a summary
  card and credits.
- **Kit:** world (`kits/world.jsx`, `kits/level.js`), with sound. Start from
  `WorldScene.jsx` and `world.level.js`.
- **Length:** 45–70 s. One long scene, or one scene per chapter of the level.
- **Styles:** any; the world takes the style's colours. `recap` and `ledger` suit it.
- **Craft:** write the level as a script first: stops, what each reveals, seconds at each.
  One fact per stop and only the winner, never a chart. Keep it moving: when a cut feels
  slow, halve the waits before removing content. Use the starter hero or the user's own
  character and tiles; invent the world rather than echo a famous game.

## 3D moment

*For a product reveal, a place, or one idea that deserves weight.*

- **Arc:** two or three flat scenes that explain → the 3D scene as the payoff → close.
- **Kit:** 3D (`kits/three.jsx`). Start from `SpaceScene.jsx`.
- **Length:** 8–12 s per 3D scene, with two to four camera shots.
- **Styles:** `storybook`, `neon`, `slate` for dark stages; any for light ones.
- **Craft:** explain flat, reveal in 3D. One subject, lit from the style, with slow camera
  moves and labels laid over the canvas in 2D. Use the user's model (`.glb`) when they have
  one, and plain shapes when they do not.

## Engineering session

*For "how we built it", told as work happening.*

- **Arc:** open on the tool → the request → the work, turn by turn → the result → sign-off.
- **Kit:** interface (`Window`, `Typed`, `Code`, `Diff`, `Progress`, `Cursor`).
- **Archetypes:** persistent app frame, typed prompt, inline diff, progress bar, file tree
  that grows, terminal output, one-word end card.
- **Length:** 60–110 s; beats of 1.5–3 s.
- **Styles:** slate.
- **Craft:** one frame stays on screen for the whole film and a focus region moves inside
  it. Write the film as data — an array of turns — and render the transcript up to the
  current turn, so only the newest line animates. Draw a generic editor and terminal of
  your own; leave real products' logos and layouts out.

## Live talk with demos

*For a speaker who wants to stop and type.*

- **Arc:** front page (title plus agenda) → one idea per page, each with something live.
- **Archetypes:** front page, side-by-side live inputs, annotated source beside a running
  demo, mock page ↔ payload map.
- **Length:** four to eight pages, manual pacing.
- **Styles:** broadsheet, signal.
- **Craft:** → and ← turn pages, ↓ and ↑ step beats within a page. Keys typed inside an
  input never reach deck navigation. Derive diagrams from the live state so nothing needs
  syncing. Highlight with one colour all talk; use the second colour once, for the thing to
  remember.

## Explainer cards for video

*For cards and lower thirds cut into talking-head footage.*

- **Arc:** none — each card is a self-contained clip of 6–12 s.
- **Archetypes:** sequential box list, single percentage bar, N-in-100 grid, big counter
  plus takeaway, struck-out model, checklist, lower third.
- **Styles:** ledger.
- **Craft:** one loud element per card, text in one colour. Fixed anatomy: kicker → title →
  figure → caption → source line. Render the animation plus a hold and trim in the edit.
  Keep every timing as a named constant in seconds so each element can be retimed to land
  on its spoken word.
