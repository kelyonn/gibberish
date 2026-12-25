<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Oddsock, a language that does laundry: words tumbling in a washing machine.">
</p>

<p align="center">
  <b>A language that does laundry.</b><br>
  <sub>Messy text in, clean text out. One word per step, and you see what each one changed.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/gibberish/oddsock/"><b>Open the launderette</b></a> &nbsp;·&nbsp; <a href="../README.md">Back to the street</a>
</p>

<p align="center">
  <sub>
    <a href="#overview">OVERVIEW</a> &nbsp;·&nbsp;
    <a href="#what-the-dial-says">WHAT THE DIAL SAYS</a> &nbsp;·&nbsp;
    <a href="#command-line">COMMAND LINE</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>STEPS</sub><br><b>25+</b></td>
    <td><sub>UNDO</sub><br><b>unwash</b></td>
    <td><sub>SERVER</sub><br><b>None</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>SOCKS LOST</sub><br><b>1</b></td>
  </tr>
</table>

## Overview

```
pick emails
shrink
fold duplicates
hang as quotes
```

Paste a whole mail thread and that gives you `('meera@example.com', 'omar@example.com')`, ready for a SQL query.

> [!TIP]
> Type `recipe` to print your steps. Save them as a `.sock` file and wash the next pile the same way.

## What the dial says

| Write | What happens |
|---|---|
| `wash` | stray spaces, curly quotes and empty lines go |
| `pick emails` | also links, phones, numbers, hashtags, handles |
| `fold duplicates` | keeps the first of each, whatever the capitals |
| `iron dates` | every style becomes 2026-12-25 |
| `shrink`, `stretch`, `starch` | lowercase, CAPITALS, Title Case |
| `bleach emoji` | also punctuation, numbers, tags, accents |
| `keep lines with "x"`, `toss lines with "x"` | two baskets |
| `swap "x" for "y"`, `swap pattern "\d+" for "#"` | plain words or regex |
| `take columns 3, 1` | from commas or tabs, in any order |
| `sort by number backwards`, `weigh`, `trim to 40 letters` | order, counts, length |
| `hang as json` | also csv, bullets, quotes, one line |
| `spin until dry: swap "aa" for "a"` | repeats until nothing changes |

`iron dates` reads 3/4/2026 as 3 April. For the other way round, `iron american dates`.

## Command line

From the top folder of the repo, with Node 22 or newer:

```bash
node cli.js oddsock oddsock/examples/guests.sock oddsock/examples/guests.txt > clean.txt
cat server.log | node cli.js oddsock -e "pick links; fold; sort"
```

## How it works

`oddsock.js` is the whole language. A pile is a list of lines, and every step is a function from one pile to the next. The whole recipe runs again on each new step, so undo is just running it without the last one.

**It can't freeze the page.** Programs run in a worker. One that never ends is stopped, and everything you typed is still there.

**Nothing leaves your browser.** No server, no account. **Copy a link to this** packs the program into the link itself.

## Credits

The fonts are Bagel Fat One and DM Mono, under the SIL Open Font License.
