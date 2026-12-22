---
layout: blog_post
title: "A map of my agent skills"
description: "Seven roles my AI coding agents play at work, how they hand work to each other, and the points where nothing moves until a person says yes."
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

The boxes will be different for you. The four ideas holding them together are the part worth taking.

## Memory lives on disk, not in the chat

Sessions end. Context fills up. A decision that only exists in a conversation is lost with it.

So every ticket has a folder with its spec, the decisions made along the way, a log and the code. Any session can open that folder, see which step the ticket reached, and carry on. I can put a ticket down for a week and pick it up in a new session without explaining it again.

Bogha, my archery app, does the same inside its repo. Every piece of work is a markdown file with a dated log, and every area of the app has a document explaining why it works the way it does. A change in behaviour has to update that document in the same commit. When a document points at a line of code that no longer exists, the commit is refused.

## A gate is one exact question

Ticket stops for me four times. Each stop asks one question, such as "Approve this spec?", and only a reply to that question gets past it. An earlier "I'm in a hurry" doesn't count, and neither does a yes to something else. Agents are good at finding permission in things you said for other reasons.

Where there's no gate matters just as much. Once a pull request is open as a draft, an automated review can push its own fixes to it without asking me. Nobody else is relying on a draft, and marking it ready is still my decision. If every step needed my yes, I'd soon be saying it without reading.

Some rules are too important to leave to instructions at all. In Bogha, an agent that tries to change the app's code before writing a test gets this (trimmed):

```text
tdd-gate: ActiveSessionBar.swift is production Swift and no test
file has been edited since the last commit.
Write the failing test first, run it, watch it fail, then come back.
```

That's a hook, a script that runs before the edit and can refuse it. Ask an agent to write tests first and it will agree, then sometimes not do it. It can't agree its way past this.

There is a way around it, on purpose: write down the reason, and it's logged. Since late September, 595 commits have touched the app's production code, and 82 of them carry a reason for having no new test. The typical ones are dull: moving a file, or deleting code nothing used. The aim was never zero exceptions. It was that skipping a test leaves a note.

## Coordinate without taking over

The supervisor sees everything in a project: a new review comment, a failed build, a branch that needs rebasing. It's in the perfect position to just fix things, and it isn't allowed to. It writes no code, pushes nothing and posts no comments. It finds the session that made the change and sends it a brief.

That's because the session that built something knows why it's built that way. A supervisor resolving a conflict would be working from the code alone. The owning session has the spec, the decisions and the approach that didn't work. It also asks me the push question itself, so my yes goes to the one that knows what it's pushing.

I've since built a stricter one for Bogha, where hooks hold the supervisor to its role: it's refused the tools to edit a file. It can keep up to four builds going and answer housekeeping questions, like whether to carry on in a fresh session. For technical questions it writes down what it would have said, then asks me anyway. If its answers keep matching mine, I'll let it give some of them.

When it passes on an answer from me, it has to pass on my exact words. A summary of my yes isn't my yes. And it can't approve a merge at all.

It's new, and only two approvals have gone through it so far, so treat that one as a design, not a result.

## Test the comment before you fix the code

Tell an agent to address the review feedback and it will address all of it, including the comments that are wrong.

Feedback treats each comment as a claim. It checks the claim against the code as it is now and sorts it: it holds, it partly holds, it doesn't, or it can't tell. Each verdict comes with its evidence. I approve that list before anything gets built. A comment that doesn't hold gets a reply explaining why, instead of a change nobody needed.

Review works the same way in reverse. It rechecks its own findings before I see them, and I choose which ones get posted.

## Draw your own

I wouldn't copy my boxes. I'd start with these questions and see where they put the gates:

- **What does a merge release, and to whom?** Merging in Bogha ships nothing, so the merge can be the last gate. If every merge deploys, the gates have to come before it.
- **What can't your tests see?** Put a person or a real device there. [Green suites, broken app](/2026/12/22/green-suites-broken-app) is what happens when you find out late.
- **Who can say yes, and to what exactly?** If the answer is "whoever's around", the agent will find someone.
- **What does this session know that the next one will need?** Write that down before it ends.

None of this makes an agent right. [Stacking checks](/2026/11/16/test-first-delivery-with-ai-agents) is how you catch it being wrong. The map is how you know who was supposed to.

If your team is running agents and the gaps between them are getting harder to see, [get in touch](#contact-heading). I can help you draw the map, or build what's on it.
