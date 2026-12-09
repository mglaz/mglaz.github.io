---
title: "A floating mini-player for YouTube Music, built with Claude Code in a day"
categories: [side-projects, agentic-ai]
description: "A small Firefox extension that keeps YouTube Music's controls on top of every window, and what building it with Claude Code taught me about specs, spikes and testing what the AI can't see."
---

<!-- DRAFT for Maciej to read. Not published: files in _drafts/ never are.
     Before publishing: merge PR #5 in ytmusic-mini-player so the README
     matches, then move this file to _posts/ with a date in the name. -->

I listen to YouTube Music while I work, and I kept switching back to its tab just to skip a song, like one, or turn the volume down. Firefox already has picture-in-picture for videos: a small window that floats on top of everything. I wanted the same for the music player bar.

So I built it: a Firefox extension that "unpins" YouTube Music's player into a small floating window. It stays above every other app and shows the cover, title, artist, album and progress. It has all the controls: previous, play/pause, next, seek, like, dislike, shuffle, repeat, volume and mute. Change something in the mini-player and YouTube Music follows. Change it in YouTube Music and the mini-player follows.

The code is on GitHub: [mglaz/ytmusic-mini-player](https://github.com/mglaz/ytmusic-mini-player).

![The mini-player: cover, title, artist and album, progress, controls and a vertical volume bar, in a small floating Firefox window](/assets/img/ytmusic-mini-player.png)

It's a simple project, and I'll admit that up front. But it was very satisfying to go from "I wish this existed" to using it the next day. It was also a good way to practise working with an AI coding tool on something that isn't my day job.

## Where the idea came from, and what it fixes

The need is small but constant: music controls without leaving whatever I'm doing. The YouTube Music tab is a distraction every time I open it. A window that stays on top, like video picture-in-picture, removes that trip.

Firefox made it possible only recently. Version 151 (May 2026) shipped the Document Picture-in-Picture API, which lets a page open an always-on-top window and put its own controls in it. Without it, this would have needed a separate desktop app.

## How I ran it

I used the practices from my [earlier post on Claude Code](/agentic-ai/2026/12/08/claude-code-for-analytics/), adapted to a project where I'm not the one writing the code.

**Plan first, in a separate conversation.** Before any code, I wrote a spec with Claude: the goal, what's in and out of scope, how it should work, the layout, and a definition of done. "Done" meant a working demo on my machine: it floats over other apps, shows the right song, every control works both ways, it resizes cleanly, and it only asks for access to music.youtube.com. Setup and building then happened in fresh Claude Code sessions that started from the spec.

**Tell Claude what it can't see.** Claude Code doesn't have access to my YouTube Music account or my Firefox. I kept it that way on purpose, and did all the testing myself. YouTube Music's page structure also isn't documented and changes without notice. I wrote both in `CLAUDE.md`, so Claude planned around them. Instead of guessing how the real page behaves, it gave me exact test steps and told me what to send back. Every lookup into YouTube Music's page lives in one file, and if one stops working the mini-player says so ("Shuffle button not found") instead of quietly doing nothing.

**Guarantees in configuration, not just instructions.** Claude has to ask before pushing to GitHub, and it isn't allowed to read my Firefox profile folders, where cookies and logins live. Before it can say a task is finished, a hook runs lint, the extension linter and the tests, and sends it back to work if anything fails.

**Test the riskiest assumption first.** The whole idea depended on one thing: does the window really stay on top on my Linux desktop? So the first build step was a throwaway test (a "spike") that opened the window and tried everything I was unsure about. It stayed on top. It also answered questions the spec had left open, some of them with a no.

**A decision log.** Every real decision went into a `DECISIONS.md` file with its date, including the ones that changed the plan. This post is written from it.

**Branches and pull requests.** Claude worked on branches and opened pull requests, and I merged them. Small commits, each with a clear message.

## How it went

From the first spike to a finished MVP took one afternoon. It's about 700 lines of plain JavaScript, with no framework and no build step.

The interesting parts were the surprises, and almost all of them came from testing in the real browser:

- **The window's shape can't be locked.** Firefox only lets a page resize its window within a few seconds of a click inside it. So when you resize, the player keeps its proportions and black bars fill the rest, like video picture-in-picture.
- **The window can't be moved from code.** You move it by the title bar, or with Alt+drag on Linux desktops that support it.
- **Volume taught me the most.** Setting the volume directly on the audio worked, but YouTube Music's own volume slider stayed at 100%. The test log made that obvious at a glance. So the mini-player now goes through YouTube Music's own volume control, and the two stay in sync.
- **The toolbar button didn't make it.** Firefox only opens this kind of window after a click inside the web page. A click on an extension's toolbar icon doesn't count, so I dropped the toolbar button.
- **The shape changed twice.** It started about twice as wide as tall. I tried 4:1, then settled on 5:1, so it covers less of the screen.

The workflow that made this work: Claude built, I tested in Firefox and pasted back logs and screenshots, and Claude fixed what I'd found. Two bugs were fixed from a screenshot and a sentence of description: a volume bar sticking out of the player, and a click that also opened YouTube Music's full player.

## What I'd still like

A completely clean look. The window still has the operating system's title bar and Firefox's address strip. Browsers keep the strip on purpose, so a website can't open a window that pretends to be something else. Extensions can't remove it either. I looked for other extensions that had solved this; the closest one uses the same kind of window and has the same strip. There may be a workaround through Firefox's own style settings, but I'm not going to try it. I just wish it worked as elegantly as Firefox's picture-in-picture for YouTube videos.

## What's next

First, publishing it on the Firefox add-ons store. That means a proper name, a logo, and passing Mozilla's review, and I want to see what that review actually checks.

The bigger plan for version 2 is to make the YouTube Music tab disappear:

- **The tab becomes the mini-player.** Instead of a floating window next to a full tab, the tab itself shrinks into the compact player, with a button to pop it back out into a normal window.
- **Pick music from the extension:** saved playlists, and a box to paste a playlist link into.
- **Start a mix from a song you like** with one button, so it's seamless from there.

And a few more fun ones:

- Different layouts: even wider, square, or tall.
- An option to put the title, artist and album on one line that scrolls sideways when it doesn't fit.
- Designable backgrounds for the window: flowing colour that reacts to the cursor, to the music, or to the album cover.

If there's something you'd like to see in it, message me on [LinkedIn](https://www.linkedin.com/in/maciej-glazek). I'd like to hear it.
