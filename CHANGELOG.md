# gertie

## 0.2.5

### Patch Changes

- 0960475: The package now includes `CHANGELOG.md`, so what changed in each version is readable from npm and from `node_modules/gertie`.

## 0.2.4

### Patch Changes

- Published from GitHub Actions with npm trusted publishing: no npm token is stored, and every version carries a signed provenance statement.

## 0.2.3

### Patch Changes

- The skill now starts a new film as a conversation. It gets the idea in the user's words, asks a few rounds of questions with suggested answers, researches the product, reference films and a source for every fact, and shows a one-screen treatment for approval before any project or code exists. New `references/brief.md`.

## 0.2.2

### Patch Changes

- The Claude plugin lives in `plugin/` and holds instructions only, ready for the plugin directory. Adds a privacy page, a "what it connects to" section, and support and documentation links.

## 0.2.0

### Minor Changes

- First release as Gertie: `npx gertie init` scaffolds a film or deck project with seven built-in styles, `gertie theme` makes a style from brand colours, and the `gertie` skill and Claude Code plugin teach the agent how to plan, build, review and export.
