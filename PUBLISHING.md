# How m19o publishes

This is the house style for posts on m19o.github.io. The idea in one line:
**every post makes something complex easy to see.** The writing explains, the
diagrams show, and a reader who only looks at the diagrams should still leave
with the main idea.

The portfolio at m19o.com uses the same diagram language in its own colours,
so a reader moving between the two sites recognises the drawings.

---

## 1. The shape of a post

Not every post needs every part, but research posts follow this order.

1. **At a glance.** A `glance` card right under the intro: target, bug class,
   impact, status. Four or five facts, no sentences.
2. **The story.** How you found it, in your own voice. Short paragraphs.
3. **The system, drawn.** Before the bug, show how the thing normally works:
   a `sequence`, `tree` or `chain`. Readers can't see what broke until they've
   seen it working.
4. **The finding.** What goes wrong, with your screenshots as evidence.
5. **The fix, drawn.** How a safe design behaves, as a diagram with tabs if
   there is more than one design.
6. **Disclosure.** Who you told, what they said, what changed.
7. **Takeaways.** Two or three lines a defender can act on.

Walkthroughs and CTF write-ups keep the same rhythm in a lighter form: a
`glance` card for the box or challenge, the methodology as a `chain`, then the
write-up.

## 2. Voice

- Write like you talk to a smart friend: direct, a little cheeky, never vague.
- Say what something is in plain words before naming it.
- One idea per paragraph. If a paragraph needs a diagram, add the diagram and
  cut the paragraph.
- Keep humour, drop filler. "Boss music" stays; "In today's fast-paced world"
  goes.
- Facts you didn't verify get a "likely" or "my guess is", the way the
  Phishing LLMs post explains why flooding worked.

## 3. Colour means something

The blog is a bench of instruments: dark everywhere, posts included. Signal
colours are never decoration.

| Colour | Means | Used for |
|---|---|---|
| Green | Normal flow, the signal | The current step, the system working as designed |
| Red | The crack: the attacker, or what goes wrong | Attacker lanes, the broken step, blocked gates |
| Gold | The fix, or a defence | Guard lanes, verified steps, the repair. Gold always means fixed |
| Amber | Partly, or a warning | "Needs a module", a caveat, an ACL to watch |

Headlines, interface and reading text are Schibsted Grotesk; code and readings
are Martian Mono. Corners are square.

## 4. Adding a diagram

1. Put the data in `src/data/viz/<post>.yml`. One file per post, one key per diagram.
2. Place it in the post where it belongs, on its own line with a blank line
   above and below:

```liquid
{% include viz.html post="meta-ai" id="maze" %}
```

The kit (`src/lib/m19o-viz.js` and `src/styles/m19o-viz.css`) is loaded on every
post. If the data file or the diagram id is missing, the build stops and says which.

### Fields every diagram has

```yaml
my-diagram:
  type: chain            # which kind of diagram (see below)
  title: "What this shows"
  kind: "Attack chain"   # a small label in the corner
  caption: "One line under the diagram. Say how to use it if it's interactive."
```

Text fields accept `` `code` `` and `**bold**`.
`tone` can be `bad`, `ok`, `warn`, or left out for the normal blue.

## 5. The diagram types

Every type is shown live, with its data, at `/figures/` on the site.

### `glance`: the facts of a finding

```yaml
glance:
  type: glance
  items:
    - { k: "Product", v: "All-in-One Video Gallery" }
    - { k: "Bug class", v: "Local file inclusion", tone: bad }
    - { k: "Status", v: "Fixed", tone: ok }
```

### `sequence`: who talks to whom, step by step

For anything with actors passing messages: agents and tools, browsers and
servers, a user and an API. Tabs (`modes`) compare the vulnerable flow with one
or more fixes. Readers step through with Next, or press Play.

```yaml
flow:
  type: sequence
  lanes:
    - { name: "User", kind: user }          # kinds: user, system, attacker, guard
    - { name: "AI agent", kind: system }
    - { name: "Tool", kind: system }
  modes:
    - name: "With verification"
      tone: fix                             # fix, attack, or leave out
      steps:
        - from: 0
          to: 1
          label: "Change my email"          # the text on the arrow
          title: "A normal request"         # the heading beside the diagram
          text: "What happens, in one or two sentences."
        - { from: 2, to: 0, label: "Email updated", tone: ok, note: "verified", title: "...", text: "..." }
```

`from` and `to` are lane numbers counted from 0. A step from a lane to itself
draws a loop. `note` adds a small pill under the arrow.

### `chain`: stages in order

For methodology, kill chains, learning paths and anything else that happens in
order. Wide screens show it across, phones show it down.

```yaml
path:
  type: chain
  word: "Stage"            # what the counter calls each step
  steps:
    - { title: "Enumerate", sub: "short line under the title", text: "Shown when selected.", code: "optional command" }
```

### `pipeline`: one request, many checks

For defence in depth: classifiers, policy engines, gates, filters. Each tab is
one request; the diagram shows which checks it passes and where it stops.

```yaml
gates:
  type: pipeline
  inputLabel: "Request"
  stages:
    - { name: "Gate 1", sub: "Privileged action?" }
    - { name: "Gate 2", sub: "Owns the account?" }
  scenarios:
    - name: "Someone else's account"
      tone: attack
      input: "Change the email for @target_user"
      path:                                   # one entry per stage; null = never reached
        - { result: pass, note: "Yes" }       # results: pass, ok, block, warn, info
        - { result: block, note: "Ownership failed" }
      outcome: { tone: ok, title: "Stopped and logged", text: "Optional detail." }
```

### `tree`: how something is organised

For hierarchies such as Active Directory, cloud services or an app's permission
model. Readers click a level to read about it.

```yaml
structure:
  type: tree
  nodes:
    - name: "Forest"
      tag: "top level"
      text: "What it is."
      code: "How to list it"
      children:
        - { name: "Domain", text: "..." }
```

### `matrix`: a comparison table

`yes`, `no` and `partial` become marks. Everything else is text.

```yaml
methods:
  type: matrix
  columns: ["Method", "Runs from", "Built in"]
  rows:
    - ["`DirectorySearcher`", "Windows", yes]
    - ["`ldapsearch`", "Linux", no]
```

### `bars`: numbers against a line

For scores, thresholds and timings.

```yaml
scores:
  type: bars
  max: 1
  threshold: { value: 0.75, label: "Block threshold" }
  items:
    - { label: "Plain email", value: 0.03, tone: ok }
```

### `curve`: a journey or trend

```yaml
journey:
  type: curve
  axes: { x: "Time", y: "Confidence" }
  points:
    - { x: 0, y: 0.1, label: "Day one", text: "Shown when clicked." }
```

`x` and `y` run from 0 to 1.

### `bytes`: numbers decoded into text

```yaml
decode:
  type: bytes
  text: "HELLO"          # or codes: [72, 69, 76, 76, 79]
```

### `map`: a system as zones, boxes and arrows

For trust boundaries, data paths and logging pipelines. Place boxes on a grid
with `col` and `row`; zones draw a dashed outline around their boxes. Each tab
(`modes`) recolours boxes and arrows: `tone`, `dim`, a `note` pill under a box,
or `cut: true` to cross out an arrow. Arrow labels that don't fit are numbered
with a key underneath. On phones the grid turns on its side.

```yaml
flow:
  type: map
  zones:
    - { id: src, name: "Sources" }
  nodes:
    - { id: api, name: "AWS API calls", sub: "users, roles", zone: src, col: 0, row: 0, text: "Shown when clicked." }
    - { id: ct, name: "CloudTrail", col: 1, row: 0 }
  edges:
    - { from: api, to: ct, label: "events" }
  modes:
    - { name: "How it records", text: "What this view shows." }
    - name: "What breaks"
      tone: bad
      nodes:
        ct: { tone: bad, note: "DeleteTrail", text: "Replaces the box's text in this tab." }
      edges:
        "api>ct": { cut: true }
```

### `stack`: what a model reads

Layers of a model's context, top to bottom. `trust` is `trusted`, `untrusted`
or `user`. `hidden: true` marks a layer the user can't see, `fenced: true` one a
fix passes as quoted data, `gone: true` one a fix leaves out.

```yaml
context:
  type: stack
  label: "Model context, top to bottom"
  modes:
    - name: "As found"
      tone: bad
      layers:
        - { name: "Summary template", source: "Comet", trust: trusted, text: "…" }
        - { name: "Highlighted text", source: "The page", trust: untrusted, hidden: true, text: "…" }
```

### `window`: a scanner that reads part of the input

A strip of cells with the part a scanner reads boxed. `kind` is `text`,
`fill` or `inj` (the instruction). Say in the caption if the limit is
illustrative.

```yaml
flood:
  type: window
  limit: 40
  scannerLabel: "Classifier reads"
  limitLabel: "token limit"
  modes:
    - name: "Flooded email"
      units: [{ n: 6, kind: text }, { n: 72, kind: fill }, { n: 4, kind: inj }]
      result: { tone: bad, title: "Missed", text: "…" }
```

### `anatomy`: a string, part by part

A filter, path, header or token split into clickable parts. Several
`examples` become tabs.

```yaml
filter:
  type: anatomy
  examples:
    - name: "Group filter"
      parts:
        - { t: "(&", tone: warn, label: "AND", text: "Every condition inside must match." }
        - { t: "(objectclass=group)", label: "Kind of object", text: "…" }
```

`pipeline` paths can also use `result: bad` for a step that happened but
shouldn't have (shown red, without stopping the run).

## 6. Code blocks

Code is part of the evidence, so it gets the same care as diagrams.

- Give long snippets a file name: ` ```python title="agent.py" `.
- Show a fix as a diff: ` ```diff ` with `+` and `-` lines, or mark lines with `ins={4} del={3}`.
  Removed lines show red, added lines gold, the same colours as the diagrams.
- Point at the line that matters with `{12}` instead of explaining where it is.
- Shell commands get a terminal frame automatically. Keep the prompt, cut the noise.
- Never paste real cookies, tokens or keys. Replace them with `<REDACTED>`.

## 7. Before you publish

- Does every diagram say something the text doesn't, or say it faster?
- Is red used only for the attacker and what breaks, green only for fixes?
- Did you click through every step, on a wide screen and on a phone?
- Are captions one line, and do they say how to use the diagram?
- No real secrets anywhere: no cookies, tokens, keys or internal hostnames in
  text, code blocks or screenshots.
