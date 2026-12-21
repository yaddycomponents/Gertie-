# The brief

How to run the conversation steps of the skill: the talk, the research, the treatment and the style frame. A
film made from a guess gets rebuilt; ten minutes of talk up front is the cheapest part of
the whole job.

## Listening

Start by getting the idea in the user's own words. If their first message is a single
line ("make a launch video for our app"), ask them to tell you about it: what it is, who
it is for, and what made them want a film now. Repeat the idea back in two sentences
before asking anything else, so a misreading surfaces early.

Collect what they already have, and ask for it by name:

- the product: a link, screenshots, a screen recording, a demo account;
- the brand: logo file, colours, fonts, an existing video or deck they like;
- the facts: launch notes, a changelog, figures and where each comes from;
- assets: a character, a 3D model, music they have the rights to;
- references: any film, ad or site whose feel they want, and what they like about it.

## Asking

Look before you ask. Read the files, links and screenshots they sent, and the product
itself, first: a question whose answer is on their website wastes their time. Never ask
again for something their messages already state; reread them before each round.

Ask in rounds, not in a stream, and early: every answer should arrive before the first
scene is written, because a wrong guess found after the build costs the build. A round is at most four questions, each with two to four
concrete options and your recommendation first, so the user can answer with a click or a
word. Use your client's question tool when it has one.

Ask only what changes the film. In order of weight:

1. **Purpose** — what should a viewer do or believe after watching, and what is the one
   action at the end? (try it, upgrade, book a demo, approve a budget, understand a change)
2. **Audience and moment** — who watches, how much they already know, and where: a post
   on LinkedIn or Instagram scrolled past on a phone, a page on the site, a live talk, an
   all-hands, a sales call. The platform sets the format, the length and whether it must
   work without sound.
3. **The one line** — the sentence a viewer should repeat afterwards. Offer two or three
   drafts rather than asking them to write it.
4. **Length and format** — e.g. 15–20 s for a social post, 30–60 s for a launch film,
   a few minutes for a walkthrough; vertical for phones, landscape otherwise.
5. **Look and references** — their brand colours and fonts, a built-in style, or a new
   direction. Ask whether they have references (a film, an ad, a site whose feel they
   want) and what they like about each; if they have none, offer to find three or four
   for them to choose from. Offer two or three directions in words, each with its palette
   and its source (see design.md), rather than asking "what colours?".
6. **Medium** — real product screens, slides, a playful world, 3D, or a mix.
7. **Sound** — silent with captions, a music bed, a few effects, a voice, or a mix. Ask
   whether they have music or effects of their own; if not, offer to search licensed
   libraries with them (editing.md, Sound). Nothing is added by default.
8. **Material** — what they will provide and what you should find: logo, photos, the real
   figures, screenshots, a character or model. For each missing piece, ask: "will you send
   it, or shall I look for it?" 
9. **Constraints** — a deadline, who signs it off, and what to avoid: jargon, a
   competitor's colours, unreleased features, customer names or real data on screen.

Skip any question their message, their files or your research already answers, and say
what you assumed instead. A question earns its place only when the answers would lead to
different films. Two rounds is usual, three at most: after that, take your best reading,
mark it in the treatment under Unsure, and let the treatment itself be the last question.

Probe claims gently. "Everyone hates the old way" or "it's three times faster" is a line
the film will repeat in public, so ask where it comes from before it goes on screen.

## Research

Research before proposing, and say what you looked at.

- **The product.** Open the site, the app, the docs or the screenshots they gave you. Note
  the real interface, the real words it uses, the one moment where the feature is visible.
  A product film recreates that moment; it does not invent a screen.
- **References.** When you can search the web, find three to five films of the same kind
  (product launch films, feature announcements, explainer reels for similar products).
  For each, note one thing worth taking: how fast the purpose lands, how the product is
  shown, how it ends. Prefer recent work from well-made products.
- **Facts.** Every number, name and claim in the film traces to the user's material or a
  source you can name. List what you could not confirm and ask.
- **Brand.** Take colours and fonts from their files or site. Ask rather than guess.

Research is done when you can name the product moment, two or three references with what
each one teaches, and a source for every fact.

## The treatment

The proposal the user approves before any project or code exists. Keep it to one screen:

```
Purpose      what the viewer does or believes afterwards
Audience     who, where, on what screen
One line     the sentence to remember
Format       length, landscape / vertical / square
Look         style, palette, type; the reference it borrows from
Medium       slides / interface / world / 3D, and where each is used
Sound        none / music / effects / voice, and who provides each
Direction    one sentence: the look and where it comes from (see design.md)
Edit         cuts or transitions, and where the music turns (see editing.md)
Beats        5–8 lines: seconds · what is on screen · the point it makes
From you     what you still need from them (logo file, real figures, screenshots)
Unsure       anything assumed or unconfirmed
```

Show the first three seconds in words: what the viewer sees and reads before anything
else. If the purpose is not clear by then, rework the opening before sending.

Then ask one question: build it as written, or change something? Done when the user
approves it. Their changes go into the treatment, and the treatment goes into the beat
sheet.

## The style frame

The treatment settles what the film says; the style frame settles how it looks, before
the whole film is built in a look the user has not seen.

Build one scene, the one that carries the most of the direction (usually the hero figure,
the product moment or the title), in the chosen style with real words and real figures.
Run `npm run shots -- <id>` and fix what the taste check and design.md find. Then show the
user the image with the direction sentence under it, and ask: this look for the whole
film, or change something? Offer the alternative directions from the treatment as one-line
options.

When the user is unsure between two directions, build the same scene in both and show
them side by side. Done when the user approves one frame; every later scene matches it.
