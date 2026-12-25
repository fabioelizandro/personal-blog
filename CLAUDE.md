# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server (with drafts)
hugo server -D

# Build site for production
hugo

# Create new post
hugo new posts/post-name.md

# Update theme submodule
git submodule update --init --recursive
```

## Architecture Overview

This is a Hugo static site blog, hosted on GitHub Pages with the custom domain `elizandro.com.br`. The site owns its layouts, styles and scripts; the PaperMod theme submodule is kept only for its Open Graph, Twitter card and schema partials.

### Key Structure
- **Content**: All posts are in `content/posts/` as Markdown files with frontmatter
- **Layouts**: `layouts/` holds every template: `_default/baseof.html`, `_default/single.html` (posts and About), `_default/list.html` (the index of posts), `_default/terms.html` (tags and categories), `index.html` (home), `404.html`, and partials (`header`, `head`, `mark`, `entry` for a post on the home page, `by-year` and `row` for posts as an index, `title` for a title and its full stop, `theme` for the switch, `end` for the foot of every page)
- **The score**: `layouts/partials/score/` draws a post as its sentences. `read.html` reads the page into marks, `score.html` and `line.html` set them, `longest.html` finds the size at which rows in a list can be compared, `picture.html` draws the share picture. `assets/js/site.js` cuts the rendered text into the same sentences by the same rule: change the rule in both places
- **Styles and scripts**: `assets/css/site.css` is inlined by `head.html`; `assets/js/head.js` (inline, before first paint: the theme, and what travels between pages), `site.js`, and `play.js` (the full-stop game, fetched when needed) are minified and fingerprinted by Hugo Pipes. There is no other build step
- **Share pictures**: `layouts/partials/_funcs/get-page-images.html` gives every page a picture for link previews, drawn at build time from the parts in `assets/social/`. A post with `images` in its front matter uses those instead
- **Static files**: self-hosted fonts in `static/fonts/`, the favicon and touch icon, and post images in `static/images/`
- **Theme**: PaperMod as a git submodule in `themes/PaperMod/`. A template missing from `layouts/` falls back to PaperMod's, which does not fit this site, so add ours when a new kind of page appears
- **Configuration**: Hugo settings in `hugo.toml` (site description, which is also the opening line of the home page, social links, menu, syntax highlighting with CSS classes)

### Design
- `PRODUCT.md` records who the site is for and what it must be. `DESIGN.md` records the visual system: read both before changing anything visual
- Two themes from one set of tokens in `site.css` (`light-dark()`), on a lavender ground with no cards or sheets. Yellow is only ever the reader's dot
- The monogram (`layouts/partials/mark.html`, lowercase "fe" and a full stop) is also the favicon; if the drawing changes, update `static/favicon.svg`, `static/apple-touch-icon.png` and `assets/social/ground.png` with it
- Body text and code must keep a contrast of 7:1 or better in both themes
- Motion must say something, and must have a still version under `prefers-reduced-motion`
- Design work uses the Impeccable plugin (`/impeccable:impeccable`); its project config and briefs live in `.impeccable/`

### Content Workflow
- Posts are created in `content/posts/` with descriptive filenames
- Use `draft: false` in frontmatter to publish
- Site rebuilds automatically on push to main branch
- Development server runs on http://localhost:1313

### MCP Integration
- Puppeteer MCP server configured in `mcp.json` for browser automation tasks