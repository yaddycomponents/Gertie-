# Privacy

Gertie is a skill for Claude Code: a set of instructions and reference files. This page
covers the plugin and the projects it creates.

## What the plugin collects

Nothing. The plugin has no server, no hooks, no agents and no analytics. Its author
receives no data from you or from Claude, so there is nothing to retain or delete.

## What a Gertie project connects to

When Claude follows the skill, it creates and runs a video project on your own machine.
That project contacts these services, and no others:

| Service | When | What is sent |
| --- | --- | --- |
| npm registry (`registry.npmjs.org`) | Creating the project and installing its packages | Ordinary package requests |
| Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) | Whenever the project is open in a browser or being recorded | Ordinary font requests |
| Playwright download host (`cdn.playwright.dev`) | Once, to fetch the browser used for screenshots and recording | An ordinary download request |
| ElevenLabs (`api.elevenlabs.io`) | Only if you run the optional narration step with your own ElevenLabs key | The narration lines you wrote |

Each of these services handles requests under its own privacy policy. Your scenes, images,
models, audio and recordings stay on your machine.

## Contact

Questions or concerns: https://github.com/yaddycomponents/Gertie-/issues
