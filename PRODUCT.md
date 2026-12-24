# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Fabio writes this blog mostly for himself: thinking in public, working out what he has learned and putting it into words. Readers are welcome guests rather than a target market. The guests who arrive are mostly fellow programmers, landing on a single post from a shared link or a search, and sometimes engineering managers and tech leads for the posts about leadership.

## Product Purpose

A personal blog at `elizandro.com.br` where Fabio Elizandro publishes long-form writing about software design, Go, testing practices, AI-assisted coding, and engineering management. It exists so that hard-won lessons get written down properly. Success is a post that is a pleasure to read from start to finish, on a site that feels unmistakably like its author's own place.

## Positioning

Real experience from someone who has been in the trenches since 2011: a Principal Software Engineer who was Head of Engineering and chose to return to hands-on work. The writing is first-person, practical, and opinionated, with working code. It is not a tutorial farm, a newsletter funnel, or a portfolio.

## Operating Context

- Posts are Markdown files in `content/posts/`, written and published by one person, a few times a year.
- Posts are long-form (roughly 650 to 1,700 words) and mix prose, Go code blocks, blockquotes with attributions, lists, and the occasional image.
- Readers usually arrive directly on a post, not on the home page. The home page says in one sentence who writes here and about what, then shows the posts, the newest one largest. There is one static page, About.
- Reading happens on both desktop and phone.

## Capabilities and Constraints

- Hugo static site, deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `main`. CI pins Hugo 0.148.1 extended; layouts must build on that version.
- The site owns its layouts, styles and scripts. The PaperMod theme remains installed as a git submodule only for its Open Graph, Twitter card and schema partials.
- No build step beyond Hugo: no Node toolchain, no bundler. Styles and scripts are plain files processed by Hugo Pipes.
- Fonts are self-hosted; the only third-party request is Google Analytics (`G-CYYDDN9JBE`).
- External links open in a new tab through a custom render hook.
- Two themes, light and dark, each designed in its own right. The system decides until the reader chooses; the choice is remembered in the browser and is there before the first paint.
- A page weighs no more than it must: styles arrive with the page, the script stays small, and the game is fetched only when a hand comes near it.
- What a reader chose or where they stopped is kept in their own browser and sent nowhere.
- A post needs nothing beyond its Markdown and front matter. Everything drawn from it, including the picture shown when its link is shared, is made at build time.
- English only.
- Not decided: tags or categories, search, comments. None exist today and none are requested.

## Brand Commitments

- Name: Fabio Elizandro. Domain: `elizandro.com.br`.
- Voice: first person, direct, warm, unpretentious. The home page states who writes here and about what, in one plain sentence; nothing on the site sells the author.
- The logo is a monogram of the author's initials: lowercase "fe" followed by a full stop. It stands alone in the header, closes every page, and is also the favicon.
- The full stop is the site's one recurring mark, and it always stands for something. A post is a run of sentences, each closed by a full stop; without the words, the full stops that are left are a picture of the piece. That picture, the score, is how a post is shown, navigated and measured everywhere on the site, and it is always true to the text.
- Violet on a quiet lavender ground, with no cards or sheets. One warm colour, the yellow of the yamabuki rose, belongs to a single dot: the reader. Code has its own syntax colours, chosen for legibility first.
- Clean and zen over decoration. The aesthetic comes from colour composition, typography and care in small details.
- The author's taste draws on simplicity, craftsmanship, art, zen and Japanese culture, and classical design meeting modern, abstract elements. These inform judgement; they are not motifs to illustrate.
- Motion says something: where a page went, what a dot stands for, that the text has ended. Nothing in the text moves while someone is reading it.
- The full stop is also the site's toy. It invites with a subtle movement, is released only by a deliberate gesture, never by accident, and can be played with as a small hidden game. The game has no rules to read; the only words on screen say how to stop, and the cursor changes while it is on. It is forgiving, not twitchy: a hit moves the full stop a sensible distance.
- The contents of a post are a valued way to move around it and must be easy to read, on a phone as much as beside the text on a wide screen.
- It must never look like a nerdy developer blog, a portfolio or anything salesy, or anything cute or childish.

## Evidence on Hand

- Three published posts and one draft in `content/posts/`, plus `content/about.md`.
- One image asset: `static/images/rick-rubin.jpeg`, used inside a post.
- Links: GitHub `@fabioelizandro`, LinkedIn `fabioelizandro`.
- There is no portrait, illustration, testimonial, or subscriber count. Future work must not invent any.

## Product Principles

1. Reading comes first. Every decision is judged by whether a post is easier and more pleasant to read to the end.
2. It is a place, not a pitch. Nothing on the site sells the author.
3. Simple by construction. A humble `main.go` attitude: no bloat, no machinery the content does not need.
4. Craft shows in the details. Care is demonstrated by how well small things are made, not by how many things there are.
5. Personality is found, not announced: it waits to be discovered and never competes with the text.

## Accessibility & Inclusion

Contrast and readability are a hard requirement. Body text and code meet WCAG AAA contrast (7:1 or better); secondary text and interface labels meet at least AA (4.5:1), in both themes. The site is fully usable by keyboard and by touch, and without JavaScript every page can still be read and moved around. All motion respects `prefers-reduced-motion`. The score is a second way in, never the only one: whatever a dot does, a link in words does too.
