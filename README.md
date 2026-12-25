<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Gibberish: a street of four shops, one for each small language, and one plot to let.">
</p>

<p align="center">
  <b>A street of small programming languages.</b><br>
  <sub>Each one is silly, and very good at one thing. Type in the browser, or run them from your terminal.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/gibberish/"><b>Walk down the street</b></a>
</p>

<p align="center">
  <sub>
    <a href="#the-shops">THE SHOPS</a> &nbsp;·&nbsp;
    <a href="#open-a-new-one">OPEN A NEW ONE</a> &nbsp;·&nbsp;
    <a href="#command-line">COMMAND LINE</a> &nbsp;·&nbsp;
    <a href="#petty-in-your-repo">PETTY IN YOUR REPO</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>OPEN</sub><br><b>4 languages</b></td>
    <td><sub>TO LET</sub><br><b>1 plot</b></td>
    <td><sub>SERVER</sub><br><b>None</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>ACCOUNTS</sub><br><b>None</b></td>
  </tr>
</table>

## The shops

| Language | Very good at | Sounds like |
|---|---|---|
| [**Perjury**](perjury/README.md) | fake test data | `swear 500 orders as sql` |
| [**Oddsock**](oddsock/README.md) | clean text | `pick emails; fold duplicates` |
| [**Petty**](petty/README.md) | checking data | `no two share an id` |
| [**Dawdle**](dawdle/README.md) | dates and cron | `gym is every monday and friday at 7am` |

## Open a new one

A language is one folder. Drop it in and the street makes room.

```bash
node make.js new snarky
```

That copies a tiny working language into `snarky/`. Then:

| File | What goes in it |
|---|---|
| `snarky.js` | the language: take the program, say things back |
| `index.html` | its page, in any look you like |
| `lang.json` | name, colours, and the lines shown on the front page |
| `front.svg` | its shopfront |
| `test.js` | what must never break |

Run `node make.js` to see it on the street. On a push to `main`, GitHub does that itself, runs every test and puts the site online.

## Command line

Node 22 or newer. There is nothing to install.

```bash
node cli.js                                            # who's open
node cli.js perjury perjury/examples/canteen.lie --table everything > shop.sql
cat server.log | node cli.js oddsock -e "pick links; fold; sort"
node cli.js petty petty/examples/signups.petty petty/examples/signups.csv
node cli.js dawdle "*/15 9-17 * * 1-5"

npm test                                               # every shop, and the street
npx serve .                                            # the whole site
```

## Petty in your repo

Petty can check data files on every push, and complains on the line that broke the rule.

```yaml
- uses: actions/checkout@v4
- uses: kelyonn/gibberish/petty@main
  with:
    rules: house.petty
    data: signups.csv
```

## How it works

```mermaid
flowchart LR
    folder["snarky/"] --> make["make.js"] --> shelf["shelf.js"]
    shelf --> front["the street"]
    shelf --> strip["the bar on every page"]
    kit["kit/<br/>terminal, worker, save, share"] --> folder
```

**It can't freeze the page.** Every program runs in a worker. One that never ends is stopped, and everything you typed is still there.

**Nothing leaves your browser.** No server, no account. A shared link carries the program inside it.

## Credits

The street is set in Dela Gothic One, Figtree and DM Mono, under the SIL Open Font License. Each shop credits its own fonts.
