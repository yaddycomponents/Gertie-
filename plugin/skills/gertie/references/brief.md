# The brief

How to run the conversation steps of the skill: the talk, the research, the treatment and the look test. A
film made from a guess gets rebuilt; ten minutes of talk up front is the cheapest part of
the whole job.

## How to talk

Every message in these steps is short enough to read on a phone without scrolling: a line
of acknowledgement at most, then the questions or the treatment, then one question. Say
only what the user needs in order to answer. Leave out how Gertie works, what you will do
next, and why you are asking; they see the process as it happens.

A first reply to "make a launch video for my app" looks like this, and no longer:

```
Happy to. Three things first:
1. What's the app, and who is it for? (one line)
2. Where will the film go? Social post / landing page / talk / other
3. What can you send? A link or screenshots of the key screen, your logo, a video you like the feel of
```

## Listening

If the user sent images, a design file or a video, absorb them before asking anything
(research.md, "When the user sends references"); the first reply plays back what you saw
and asks only what they leave open.

Start by getting the idea in the user's own words. If their first message is a single
line, ask what it is, who it is for and where the film will go. Once they answer, play
the idea back in one sentence before the next round, so a misreading surfaces early.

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

**A named look needs its reference.** When the request names a product, a brand, a
trend or an edition ("like Wrapped", "Apple-style", "glassmorphism", "like their launch
film"), it is asking for a look, not a structure. The first round asks for a screenshot,
a Figma link or a video of the exact version they mean, with "this year's edition" as the
default option. If they have none, research the current edition before proposing (search,
do not rely on memory: looks change every year), save what you find as images in
`references/`, and show those images, not adjectives. Take its qualities (how grounds,
accents, type and motion behave), never its logo, artwork or exact layouts.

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
- **References.** Build a reference board and take each reference apart, as
  [research.md](research.md) describes: twelve to twenty frames from three to five
  references (the named thing in its current edition, the best of the same kind, and one
  from outside the genre), shown to the user as one sheet, with notes on palette (sampled),
  type, layout per beat, motion and tempo. "Recaps use gradients" is not research.
- **Facts.** Every number, name and claim in the film traces to the user's material or a
  source you can name. List what you could not confirm and ask.
- **Brand.** Take colours and fonts from their files or site. Ask rather than guess.

- **Figma.** On a limited plan the Figma tools allow only a few calls. Spend the first on a
  page-level screenshot, which shows every frame at once, then the rest on the two or three
  most different frames (a big number, a list, a card). Or ask the user to export the
  frames as PNG into `references/`, which costs no calls.

Research is done when the user has seen the board, every beat of the treatment names the
device it borrows and from where, you can name the product moment, and every fact has a
source.

## The treatment

The proposal the user approves before any project or code exists. It is a list, not
prose: one line per field, at most twelve words a line, beats included. Twenty lines in
all is the ceiling.

| Field | Line |
|---|---|
| One line | the sentence a viewer should remember |
| For | who watches, where, on what screen |
| Format | length · landscape / vertical / square |
| Look | the direction sentence (design.md): palette, type, the reference it comes from |
| Sound | none / music / effects / voice, and who provides it |
| Beats | five to ten lines: `seconds · what is on screen` |
| Need | what you still need from them |
| Unsure | at most three short lines |

The first beat is the first three seconds; if the purpose is not clear in it, rework it
before sending. Edit choices (cuts, transitions) and the medium show up in the beats
themselves rather than in fields of their own.

```
Year in review: treatment

One line  We shipped twice as much, and support got faster.
For       Team all-hands, big screen, with sound
Format    ~60 s · landscape
Look      Ink-blue ground, one lime accent per card, wide sans (from your reference)
Sound     Your track; no effects

Beats
0–4    "Jan–Dec. Here's your year."
4–10   212 releases, counting up
10–17  Releases per quarter climb: 31 → 74
17–23  First reply time: 6 h → 40 min
23–30  The support inbox answering itself
30–36  One customer quote, full frame
36–44  Still chasing: uptime 99.7% vs 99.9%
44–60  "Thank you, team." + summary card

Need    Inbox screenshots · logo file
Unsure  Which quote · whether revenue can be shown
```

Then ask one question: build it as written, or change something? Done when the user
approves it. Their changes go into the treatment, and the treatment goes into the beat
sheet.

## The look test

The treatment settles what the film says; the look test settles how it looks, before the
whole film is built in a look the user has not seen. Rebuilding twelve scenes because the
look was wrong costs hours; showing two scenes first costs minutes.

Build the two most different beats with real words and real figures: usually one
big-number scene and one list scene (for a product film, the product moment and the
title). When the look is already fixed by a reference or a brand guide, build them in that
look. When it is open, build them in two or three candidate looks, each from one of the
treatment's directions. Run `npm run shots`, fix what the taste check and design.md find,
and show the user the sheet: the images, each look labelled with its direction sentence.
Ask which look, or what to change.

Done when the user picks one. Every later scene matches it; the losing looks are deleted.

## Showing work

- **An image at every decision point:** the look-test sheet, a filmstrip of a moving scene,
  frames pulled from the mp4. A picture answers in a second what a paragraph cannot.
- **Short words around it.** Say what changed and what you need from them, in a few lines.
- **Fix what they named, keep the thing.** "The list's entrance is not good" asks for a new
  entrance, not for the list to go. Remove a part only when they say to remove it.
- **Look for the same fault everywhere.** A note on one scene (text too far, cards colliding)
  is checked and fixed in every scene before you answer.
- **Too long means less in it.** Cut content first, then speed up a little: about 20% faster
  still feels calm, a crowded film does not.
- **Say what is left.** If a small fault remains, name it and its second. They will find it.
- **When the user is unhappy,** say in one or two lines what you will change, then show the
  result. Do not defend the last version.
- **Commit at each approved milestone** when the project is a git repository (the
  treatment, the look test, the built film, the recording), so an earlier pass can be
  brought back.
