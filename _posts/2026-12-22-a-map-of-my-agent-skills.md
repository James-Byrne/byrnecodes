---
layout: blog_post
title: "A map of my agent skills"
description: "Seven roles my AI coding agents play at work, the points where nothing moves until a person says yes, and how to grow a map of your own."
topics: [AI, Workflow]
image: /assets/img/social/a-map-of-my-agent-skills.png
date: 2026-12-22 07:00:00 +0000
---

Getting an agent to build a ticket is the easy part. Write down the steps, and it follows them and opens a pull request.

The hard part starts when you have several going at once. Which one owns this review comment? What did yesterday's session know that today's doesn't? Who said that could be pushed?

No single set of instructions answers those questions, because they're about what happens between the agents. So I drew that part.

## The map

A skill is a set of written instructions an agent loads for one kind of job. This is how mine fit together at work. The names are generic and I've left out a few specialist ones, but the shape is real.

<picture>
  <source media="(max-width: 639px)" srcset="/assets/img/blog-posts/a-map-of-my-agent-skills/map-narrow.svg" width="360" height="1010">
  <img src="/assets/img/blog-posts/a-map-of-my-agent-skills/map.svg" width="760" height="620" alt="Map of seven agent skills. The supervisor watches the code host, updates the status page and sends briefs to ticket sessions. The ticket skill moves through spec, build, review, QA, PR and ready, and stops for me four times: to approve the spec, give the QA result, open the PR and mark it ready. Review passes findings to feedback, which tests each one and builds the fixes that hold. Both keep their records in a ticket folder on disk. Staging is an optional place to run QA. Deploy checks a release is ready, and I run it. On a draft PR, an automated review can push its own fixes without asking." />
</picture>

Most of the work happens in one box. **Ticket** takes a ticket, writes a spec, builds it test-first, reviews its own work and opens a draft pull request. Around it:

- **Review** reads pull requests, mine and other people's.
- **Feedback** deals with what reviewers say about mine.
- **Supervisor** watches a whole project and sends each change to the session that owns it.
- **Status** keeps one page that says where the project is.
- **Staging** gives QA somewhere real to run, when a ticket needs it.
- **Deploy** checks a release is ready, then keeps me company while I run it.

The red diamonds are where it all stops and waits for me. "By rule" means the agents are told not to, not that something stops them.

## It didn't start as a map

I didn't design this. I built one skill, used it, built another, and only then began to chain them together.

I can date it in Bogha, my archery app. The first version was one skill that took a piece of work from plan to finished branch and stopped once for my approval. Review and QA came the next day. It was nearly two weeks before build handed over to QA by itself, and more than ten before there was a supervisor. It came last because until then there was nothing to supervise.

The boxes kept changing too. The review skill alone has been edited in about 90 commits since. An arrow is only worth drawing once the boxes at both ends work.

I have three of these maps now, and the core is the same in each: approve the plan, build it test-first, review it against the project's own rules, write down what happened. The edges are where they differ.

| Project | What it grew | Why |
|---|---|---|
| Work | Feedback, status, staging, deploy | Other people review it and rely on it |
| Bogha | Device checks, design audits | It runs on a phone and a watch |
| A client's online shop | Cutting a release | Merging doesn't deploy, releasing does |

The shop began with two skills copied from Bogha. The core travelled well. The release skill had to be grown there, because Bogha has nothing like it.

So don't copy my boxes. The four ideas below are the part worth taking.

## Memory lives on disk, not in the chat

Sessions end. Context fills up. A decision that only exists in a conversation is lost with it.

So every ticket has a folder with its spec, the decisions made along the way, a log and the code. Any session can open that folder, see which step the ticket reached, and carry on. I can put a ticket down for a week and pick it up in a new session without explaining it again.

Bogha does the same inside its repo. Every piece of work is a markdown file with a dated log, and every area of the app has a document explaining why it works the way it does. A change in behaviour has to update that document in the same commit. When a document points at a line of code that no longer exists, the commit is refused.

## A gate is one exact question

Ticket stops for me four times. Each stop asks one question, such as "Approve this spec?", and only a reply to that question gets past it. An earlier "I'm in a hurry" doesn't count, and neither does a yes to something else. Agents are good at finding permission in things you said for other reasons.

Where there's no gate matters just as much. Once a pull request is open as a draft, an automated review can push its own fixes to it without asking me. Nobody else is relying on a draft, and marking it ready is still my decision. If every step needed my yes, I'd soon be saying it without reading.

Some rules are too important to leave to instructions at all. In Bogha, an agent that tries to change the app's data or logic before writing a test gets this (trimmed):

```text
tdd-gate: Bogha/Shared/Entry.swift is production Swift and no
test file has been edited since the last commit.
Write the failing test first, run it, watch it fail, then come back.
```

That's a hook, a script that runs before the edit and can refuse it. Ask an agent to write tests first and it will agree, then sometimes not do it. It can't agree its way past this.

It doesn't cover everything. Most screens are exempt, because a simulator is a better judge of those. There's also a way around it, on purpose: write down the reason, and it's logged.

Since late September, 436 commits have touched code the rule covers. In 373 of them a test changed too, and 56 carry a written reason, usually a dull one like a moved file or a reworded comment. The other seven were tiny and got past with neither, all in the first two weeks. The aim was never zero exceptions. It was that skipping a test leaves a note.

## Coordinate without taking over

The supervisor sees everything in a project: a new review comment, a failed build, a branch that needs rebasing. It's in the perfect position to just fix things, and it isn't allowed to. It writes no code, pushes nothing and posts no comments. It finds the session that made the change and sends it a brief.

That's because the session that built something knows why it's built that way. A supervisor resolving a conflict would be working from the code alone. The owning session has the spec, the decisions and the approach that didn't work. It also asks me the push question itself, so my yes goes to the one that knows what it's pushing.

Bogha's is stricter. Hooks refuse it the tools to edit a file, and it can't approve a merge. It answers housekeeping questions itself, like whether to carry on in a fresh session. For technical ones it writes down what it would have said, then asks me anyway. When it passes on my answer it has to use my exact words, because a summary of my yes isn't my yes.

It's also new. Only two approvals have gone through it so far, so treat it as a design, not a result.

## Test the comment before you fix the code

Tell an agent to address the review feedback and it will address all of it, including the comments that are wrong.

Feedback treats each comment as a claim. It checks the claim against the code as it is now and sorts it: it holds, it partly holds, it doesn't, or it can't tell. Each verdict comes with its evidence. I approve that list before anything gets built. A comment that doesn't hold gets a reply explaining why, instead of a change nobody needed.

Review works the same way in reverse. It rechecks its own findings before I see them, and I choose which ones get posted.

## Grow your own

If I were starting again, I'd do it in the same order:

1. **Write one skill** for the job you repeat most, and use it on real work.
2. **When a run goes wrong, fix the skill**, not just the chat. The next run starts from the skill.
3. **When you keep carrying the same thing from one skill to the next, make that the hand-off.** That's your first arrow.
4. **When an instruction keeps being missed, make it a hook.**
5. **Add a supervisor last**, when there's enough going on to need one.

Then draw it. The core will probably look like mine. These questions find the edges:

- **What does a merge release, and to whom?** Merging in Bogha ships nothing, so the merge can be the last gate. If every merge deploys, the gates have to come before it.
- **What can't your tests see?** Put a person or a real device there. [Green suites, broken app](/2026/12/22/green-suites-broken-app) is what happens when you find out late.
- **Who can say yes, and to what exactly?** If the answer is "whoever's around", the agent will find someone.
- **What does this session know that the next one will need?** Write that down before it ends.

None of this makes an agent right. [Stacking checks](/2026/11/16/test-first-delivery-with-ai-agents) is how you catch it being wrong. The map is how you know who was supposed to.

If your team is running agents and the gaps between them are getting harder to see, [get in touch](#contact-heading). I can help you pick the first skill, or connect the ones you already have.
