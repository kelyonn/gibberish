<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Perjury, the language that lies for you: a polygraph drawing under the name.">
</p>

<p align="center">
  <b>The language that lies for you.</b><br>
  <sub>Describe a thing in plain words and get fake test data that keeps its story straight, as CSV, JSON or SQL.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/gibberish/perjury/"><b>Open the interrogation room</b></a> &nbsp;·&nbsp; <a href="../README.md">Back to the street</a>
</p>

<p align="center">
  <sub>
    <a href="#overview">OVERVIEW</a> &nbsp;·&nbsp;
    <a href="#what-it-can-say">WHAT IT CAN SAY</a> &nbsp;·&nbsp;
    <a href="#command-line">COMMAND LINE</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>MAKES</sub><br><b>CSV, JSON, SQL</b></td>
    <td><sub>IN ONE GO</sub><br><b>200,000 rows</b></td>
    <td><sub>SERVER</sub><br><b>None</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>PEOPLE WHO EXIST</sub><br><b>0</b></td>
  </tr>
</table>

## Overview

```
alibi 42

a student is
  id     counts from 1
  name   a full name
  email  their name at "pes.example"

an order is
  id     counts from 1001
  buyer  some student's id
  qty    1 to 4
  price  15 to 90
  total  works out as qty * price
  state  "paid" usually, "refunded" rarely
  reason if state is "refunded" then an excuse otherwise nothing

swear 120 students
swear 500 orders
```

Every order belongs to a student in the other table, every total adds up, and only refunds come with an excuse.

> [!TIP]
> The alibi is the seed. Same alibi, same lies, every time, so a test that fails today fails tomorrow too.

## What it can say

| Write | Get |
|---|---|
| `counts from 1` | 1, 2, 3 |
| `a full name`, `a city`, `a job`, `a product`, `a uuid` | ready-made lies |
| `some student's id` | a link to a real fake student |
| `each student's id in turn` | the same, one each |
| `an earlier worker's id` | bosses and family trees |
| `18 to 24`, `2026-01-01 to 2026-06-30` | anything in between |
| `about 7.50 give or take 1.10 never over 10` | a bell curve |
| `"paid" usually, "refunded" rarely` | odds, in words or in % |
| `up to 9 days after ordered` | dates in the right order |
| `looks like "KA-## ??-####"` | digits and letters |
| `a city, never the same twice` | no repeats |
| `"Order {id} for {name}"` | text with other details in it |
| `swear everything` | every table in one file, parents first |
| `cross-examine orders` | proof that the story holds |

## Command line

From the top folder of the repo, with Node 22 or newer:

```bash
node cli.js perjury perjury/examples/canteen.lie --table everything | sqlite3 shop.db
node cli.js perjury perjury/examples/canteen.lie --as json --swear "50 orders" > orders.json
```

## How it works

`perjury.js` is the whole language: it reads the program, turns each detail into a small function, and calls them row by row. Parents are made before the tables that point at them.

**It can't freeze the page.** Programs run in a worker. One that never ends is stopped, and everything you typed is still there.

**Nothing leaves your browser.** No server, no account. **Copy a link to this** packs the program into the link itself.

## Credits

The fonts are Big Shoulders Display and Courier Prime, under the SIL Open Font License. Every name is made up from two lists, so any real person is a coincidence.
