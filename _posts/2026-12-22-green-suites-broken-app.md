---
layout: blog_post
title: "Green suites, broken app"
description: "Twice, an AI agent's change to Bogha's data model looked finished: first it compiled, then it passed every test. Both were broken. Here's what caught it."
topics: [AI, Testing, Workflow]
image: /assets/img/social/green-suites-broken-app.png
date: 2026-12-22 06:00:00 +0000
---

An AI agent changed how Bogha, my archery training app, stores its data. The change compiled. Both test suites passed. The iPhone app launched and every screen worked.

It couldn't open a single database that already existed.

This is how one change got past three checks, and what the fourth one did differently. It's a close-up of an idea I wrote about in [Swiss cheese for AI agents](/2026/11/16/test-first-delivery-with-ai-agents): no check is perfect, so you stack several with their holes in different places.

<div class="flex justify-center my-6">
  <img src="/assets/img/blog-posts/green-suites-broken-app/swiss-cheese.svg" width="640" height="360" alt="Swiss cheese diagram with four slices: compiler, tests, app launch and old data. The first attempt gets past the compiler and is stopped by the tests. The second attempt gets past the compiler, the tests and the app launch, and is stopped by the old-data check." />
</div>

## A slow question

Bogha shows a bar for the session you're in the middle of. To decide whether to show it, the app fetched every scorecard and match ever recorded, then walked every arrow in them to answer one question: is anything in progress? It asked again on every change to the data. That gets slower with every round you record.

The fix sounds simple: keep each session's status somewhere a query can read it, and fetch only the sessions still in progress.

## Past the compiler

The first attempt filtered the query on each session's status:

```swift
filter: #Predicate { $0.status.rawValue == "inProgress" }
```

The query compiled, both apps built, and the test build passed. Then the app crashed on launch.

SwiftData stores that status as an encoded blob, not as text, so a query that reads it compiles and fails at runtime. Every test died before the runner could connect, and the change was reverted.

Compiling proves the code is well-formed. Nothing more.

## Past the tests

The second attempt needed a column a query could read. The agent's first design renamed the existing status property with `@Attribute(originalName:)`, SwiftData's built-in support for renaming. It compiled, and both test suites passed.

It also failed to open every existing store. Bogha syncs through CloudKit, and CloudKit won't accept the rename:

```text
Cannot migrate store in-place: Properties cannot be renamed
in stores that are used with CloudKit
```

The tests couldn't see that, because every test starts from a fresh, empty, in-memory store. There was nothing to migrate.

Green tests prove what the tests can see.

## Past the app itself

Then the iPhone app hid it. When its store wouldn't open, it quietly fell back to a temporary in-memory one and carried on. It launched, the screens worked, and nothing saved would survive a restart. With real users, an archer could have logged a full round and lost it with no sign that anything was wrong. Only the watch app crashed.

An app that looks healthy can be hiding a failure, by design.

## The slice that held

What caught it was a line in the plan. This was before I worked from cards, so the plan was a list of steps in a spec, written before any code. One step said to launch the app on a simulator that already held data from before the change, with the console attached, and look for store errors. It was there because the first attempt had skipped it.

That check ran, the console showed CloudKit's refusal, and the rename never made it into a commit. The final design leaves the old property alone, adds a new one beside it, and allows only one way to write either:

```swift
private(set) var status: ScoreStatus = .inProgress  // unchanged, still the truth
var statusValue: String? = nil                      // new, for queries

func setStatus(_ new: ScoreStatus) {
    status = new
    statusValue = new.rawValue
}
```

Then the same check ran again, on an iPhone and a watch simulator that both held old data. This time the stores opened.

## What changed

- Never rename or retype a stored property; CloudKit won't migrate it. Add a new property beside the old one instead.
- After any change to the data model, launch the app over an existing store with the console attached. The test suites can't see this failure, so they don't get a vote.
- A store that won't open is now fatal in release builds. The in-memory fallback only exists in debug builds, and it says so in the console.
- QA treats any change to the model or sync code as high risk, so it needs a real device before it merges.

The first two are written into the instructions every agent reads before it starts work on Bogha.

## What can't your tests see?

Every project has its own version of this. A few places to look:

- Migrations over real data, not a fresh database.
- Upgrades from the version your users have now.
- Real devices, real networks and real third-party services.
- Fallbacks and retries that turn a failure into something that looks like success.

An agent will tell you the change is done when the tests pass. It's right about the tests. Your job is to know where the tests stop.
