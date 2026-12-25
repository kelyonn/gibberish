<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Dawdle, a lazy language for dates: a tear-off calendar and a snail.">
</p>

<p align="center">
  <b>Would rather do it later. Knows exactly when later is.</b><br>
  <sub>Say when something happens in plain words and get the dates, a cron line or a calendar file.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/gibberish/dawdle/"><b>Open the calendar</b></a> &nbsp;·&nbsp; <a href="../README.md">Back to the street</a>
</p>

<p align="center">
  <sub>
    <a href="#overview">OVERVIEW</a> &nbsp;·&nbsp;
    <a href="#things-it-will-get-to">THINGS IT WILL GET TO</a> &nbsp;·&nbsp;
    <a href="#command-line">COMMAND LINE</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>GIVES YOU</sub><br><b>Dates, cron, .ics</b></td>
    <td><sub>READS</sub><br><b>Any cron line</b></td>
    <td><sub>SERVER</sub><br><b>None</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>SNAILS</sub><br><b>1</b></td>
  </tr>
</table>

## Overview

```
gym is every monday, wednesday and friday at 7am for 1 hour
call mum is every other sunday from 27 dec 2026 at 6pm
bank holiday is on the 2nd and 4th saturday of every month
skip 26 jan

gym as cron
call mum as calendar
```

`gym as cron` is `0 7 * * 1,3,5`. Cron can't say "every other sunday", so Dawdle tells you, and gives you a calendar file that can.

> [!TIP]
> Paste any cron line, like `0 9 * * 1-5`, and it reads it back to you with the next dates.

## Things it will get to

| Write | Get |
|---|---|
| `rent is on the 1st of every month` | also `the last day`, `the last weekday` |
| `payday is on the last friday of every month` | first to fourth, or last |
| `birthday is every 15 december` | once a year |
| `plants is every 3 days from 1 jan` | days or weeks |
| `revise is 3 weeks before exam` | a day that moves when the exam moves |
| `report is 5 working days before exam` | weekends don't count |
| `show gym 10` | the next ten |
| `show standup in New York` | the same moment, elsewhere |
| `agenda 14` | everything, for two weeks |
| `days until exam` | bad news, counted |
| `standup as cron in utc` | for a server that isn't where you are |
| `everything as calendar` | one file for any calendar app |

Add `until 1 june`, `from 5 jan` or `not on 9 may` to any of them.

## Command line

From the top folder of the repo, with Node 22 or newer:

```bash
node cli.js dawdle dawdle/examples/week.dawdle                       # the next 7 days
node cli.js dawdle dawdle/examples/week.dawdle "everything as cron"
node cli.js dawdle dawdle/examples/week.dawdle --ics > week.ics
node cli.js dawdle "*/15 9-17 * * 1-5"                        # what does this do?
```

## How it works

`dawdle.js` is the whole language. A plan is a question it can ask about any day, "is it on?", and it walks forward a day at a time until it has enough. Cron and calendar rules are written from the same plan, or refused when they can't say it.

> [!NOTE]
> Calendar files carry no time zone, so 7am is 7am wherever the calendar is. In UTC, a cron line can't follow clocks that change twice a year, and Dawdle warns you when yours do.

**It can't freeze the page.** Programs run in a worker. One that never ends is stopped, and everything you typed is still there.

**Nothing leaves your browser.** No server, no account. **Copy a link to this** packs the program into the link itself.

## Credits

The fonts are Abril Fatface and Martian Mono, under the SIL Open Font License.
