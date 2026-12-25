<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Petty, a language that checks your data: sticky notes on a pink fridge.">
</p>

<p align="center">
  <b>Checks your data. Is rude about it.</b><br>
  <sub>Rules that read like sentences, and a sticky note on the fridge for everything that breaks one.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/gibberish/petty/"><b>Open the fridge</b></a> &nbsp;·&nbsp; <a href="../README.md">Back to the street</a>
</p>

<p align="center">
  <sub>
    <a href="#overview">OVERVIEW</a> &nbsp;·&nbsp;
    <a href="#house-rules">HOUSE RULES</a> &nbsp;·&nbsp;
    <a href="#in-a-repo">IN A REPO</a> &nbsp;·&nbsp;
    <a href="#command-line">COMMAND LINE</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>READS</sub><br><b>CSV, TSV, JSON</b></td>
    <td><sub>RUNS IN</sub><br><b>Browser, terminal, GitHub</b></td>
    <td><sub>SERVER</sub><br><b>None</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>MERCY</sub><br><b>let row 3 go</b></td>
  </tr>
</table>

## Overview

```
everyone needs a name
email looks like an email
no two share an id
age is between 0 and 120
plan is one of "free", "pro" or "team"
ends is after starts
if plan is "pro" then ends is not blank
```

> Row 2: "omar.example.com" is not an email. *Bold of you to call that an email.*

> [!TIP]
> `be nice` keeps the checks and drops the attitude. Safe for work.

## House rules

| Write | Complains when |
|---|---|
| `name is not blank` | a box was left empty |
| `email looks like an email` | also link, date, phone, number, whole number, yes or no |
| `age is between 0 and 120` | also `over`, `under`, `at least`, `at most` |
| `no two share an id` | there are twins |
| `total equals qty * price` | the maths is off |
| `ends is after starts` | time runs backwards |
| `born is in the past` | also `in the future` |
| `code matches "^KA-[0-9]+$"` | also `starts with`, `ends with` |
| `title is under 40 letters` | someone went on a bit |
| `there are at least 5 rows` | the file is thin |

Blank cells only break the rules about being blank.

## In a repo

Petty can check files on every push. Each mistake shows up on the line that made it.

```yaml
- uses: actions/checkout@v4
- uses: kelyonn/gibberish/petty@main
  with:
    rules: house.petty
    data: |
      signups.csv
      bills.csv
```

## Command line

From the top folder of the repo, with Node 22 or newer:

```bash
node cli.js petty petty/examples/signups.petty petty/examples/signups.csv
```

It exits with 0 when all is well, 1 when there are complaints and 2 when it couldn't check. Add `--json` for a list a program can read.

## How it works

`petty.js` is the whole language. Each sentence becomes a function that looks at one row and either shrugs or complains. Sums go through a small calculator, so no rule can run code.

**It can't freeze the page.** Programs run in a worker. One that never ends is stopped, and everything you typed is still there.

**Nothing leaves your browser.** No server, no account. **Copy a link to this** packs the program into the link itself.

## Credits

The fonts are Yellowtail (Apache License 2.0), and Gochi Hand, Share Tech Mono and Figtree (SIL Open Font License).
