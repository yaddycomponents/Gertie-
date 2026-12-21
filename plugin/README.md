# Gertie

A skill for Claude Code that makes videos and decks as code. Describe the video you want
and Claude builds it scene by scene in React, screenshots its own frames to catch layout
problems, and records an mp4 with sound.

It covers slide decks, product-interface demos, data stories, game-style levels and 3D
scenes, in seven built-in styles or one derived from your brand colours. Every built-in
drawing can be replaced with your own images, models and audio.

## Install

```
/plugin install gertie --marketplace yaddycomponents/Gertie-
```

On Claude Code older than 2.1.275, add the marketplace first:

```
/plugin marketplace add yaddycomponents/Gertie-
/plugin install gertie@gertie
```

## Use

Ask for what you want:

> Make a 40-second launch film for our app.

Claude starts a project from the open-source `gertie` starter, then follows the skill's
guidance on deck types, styles, scene recipes, motion and review.

## What it needs

- Node.js 20.19 or later, and an internet connection the first time, to fetch the starter
  and a browser for screenshots and recording.
- Nothing else. The plugin is instructions only: it has no hooks, agents or servers and
  collects no data. Projects it creates live on your machine.

## What it connects to

The plugin itself sends nothing anywhere. The video project it creates runs on your
machine and contacts:

- the **npm registry**, to fetch the starter and its packages;
- **Google Fonts**, for the typefaces the styles use;
- the **Playwright download host**, once, for the browser that takes screenshots and
  records the video;
- **ElevenLabs**, only if you run the optional narration step with your own key, which
  sends the narration lines you wrote.

Details: [PRIVACY.md](PRIVACY.md).

## More

Source, the starter, and the full guide: https://github.com/yaddycomponents/Gertie-

MIT licensed.
