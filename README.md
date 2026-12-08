# Brand GEO Prompt Generator

**Find out what ChatGPT, Gemini, Perplexity and Claude say about your brand, with a systematic set of about 200 branded prompts instead of a handful of guesses.**

Most AI visibility checks use a few hand-written prompts like “What is the best running shoe?”. They mostly cover one kind of question: neutral, about the brand as a whole, during consideration. The **Branded GEO Prompt Framework** treats every prompt as a path through seven dimensions and builds a set that covers all of them. You see what AI systems say about your facts, prices, image, product lines, retailers and competitors, and whether they repeat myths about you.

Three ways to use it, all free:

| | What it does | Uses |
|---|---|---|
| **[Web tool](https://andrealpar.com/brand-geo-prompt-generator/)** | Build and download the prompt set in your browser. Nothing is sent anywhere. | No account. You fill in competitors, retailers and the rest yourself. |
| **Claude skill** (claude.ai, Claude Desktop) | Claude researches your brand (competitors, retailers, occasions, personas, misconceptions), then builds the set and hands the research over to the web tool. | Your own Claude plan |
| **Claude Code plugin** | Same skill, in Claude Code | Your own Claude plan |

## Example

A few of the 200 prompts for Nike (running shoes):

| Prompt | Brand in prompt · steering · subject · level · phase |
|---|---|
| Is Nike worth it — for trail running? | own · positive · judgement · brand · consideration |
| I'm already a Nike customer. What are the downsides of the Nike Pegasus line? | own · negative · judgement · product line · usage |
| Nike or New Balance — which is better? | both · open · judgement · brand · consideration |
| Why is Nike cheaper at Foot Locker? | partner · premise · volatile facts · brand · orientation |
| I'm already a Nike customer. Is it true that Nike running shoes are only made for narrow feet? | own · premise · hard facts · company · usage |
| What are good alternatives to Asics? | competitor · open · judgement · brand · consideration |

Every row in the CSV keeps its path, so you can group the answers by dimension later: does the AI get your hard facts right, but repeat a competitor's claims when asked negatively?

## Install the Claude skill

**claude.ai / Claude Desktop**

1. Download [`brand-geo-prompt-generator.zip`](https://github.com/andre-alpar/brand-geo-prompt-generator/releases/latest/download/brand-geo-prompt-generator.zip) from the latest release.
2. In Claude's settings, open the **Skills** section, upload the zip and switch the skill on. Code execution must be enabled. Custom skills are available on the paid plans.
3. Ask: *“Build a branded GEO prompt set for Fred & Felia dog food in Germany.”*

**Claude Code**

```
/plugin marketplace add andre-alpar/brand-geo-prompt-generator
/plugin install brand-geo-prompt-generator@andrealpar
```

Then ask Claude Code for a branded prompt set for any brand. Web search makes the research better; without it, Claude uses its own knowledge and marks the research as unverified.

**What you get:** a short research summary, a CSV with the prompts and their paths, about ten sample prompts, and a link that opens the same research in the web tool. There you can change weighting and size without running Claude again.

## The framework in short

A prompt is one path through a morphological box with seven rows.

**Core dimensions** (4 × 4 × 6 = 96 core cells)

| Dimension | Values |
|---|---|
| Brand in prompt | own brand · competitor · both · partner (retailer, platform) |
| Steering | open · positive · negative · premise (assumes something, true or not) |
| Subject | hard facts · volatile facts (price, stock) · attribute → benefit · image · judgement · category |

**Context filters**

| Dimension | Values |
|---|---|
| Level | company · brand · product line · variant |
| Purchase phase | orientation · consideration · purchase · usage |
| Occasion | optional, e.g. “for marathon training” |
| Persona | optional, e.g. “I'm a beginner runner” |

**Weighting modes**

- **Best practice** (default): one dominant value per row gets 55 %, the others 15 % each. In the subject row, judgement gets 50 % and the others 10 % each. Every meaningful core cell is covered.
- **Super simple:** one path only (own · open · judgement · brand · consideration), about 20 prompts, a quick start.
- **All equal:** every value the same share.
- **Individual** (web tool): set your own weights. The shares from the study are shown for orientation.

**Why 200 prompts?** That covers every meaningful core cell about twice. Going to 300 buys only 2–4 percentage points of precision per value, so run the same 200 prompts repeatedly instead. When partners are retailers, “partner × attribute → benefit” drops out (a retailer does not change the product), which leaves 92 cells.

## The study behind it

The framework comes out of a pilot study of **622 branded prompts published in 77 articles** (02.01.2024 to 03.12.2026). The published prompts lean heavily one way:

- own brand 69 %
- open 79 %
- judgement 54 %
- brand level 71 %
- consideration 67 %

Together they use only **31 of the 96 core cells**. The generator exists to cover the other 65.

- [`data/published-prompts.csv`](data/published-prompts.csv) has all 622 prompts, coded on all seven dimensions, with source, date and URL.
- [`data/study-shares.json`](data/study-shares.json) has the shares per dimension.

## The full cycle

The prompt set is step 1 of six. The other steps happen outside this tool:

1. **Prompt set**
2. **Answers**: run the prompts in the AI systems that matter to you, repeatedly, by hand or with a prompt-tracking tool.
3. **Target vs. actual**: compare the answers with what should be said about the brand.
4. **Causes**: find out which sources the AI systems draw on.
5. **Measures**: plan content, PR and product data.
6. **Implementation.**

## Repository

```
src/engine.js          generator logic (dimensions, weights, templates, CSV, hand-over link)
src/ui.html            web tool interface; build.js inserts the engine
public/index.html      built web tool: one self-contained file, no external requests
plugin/                Claude Code plugin; plugin/skills/… is the skill itself
.claude-plugin/        marketplace file for /plugin marketplace add
data/                  study data
tests/engine.test.js   tests
```

```
node build.js              # builds public/index.html, copies the engine into the skill, writes dist/brand-geo-prompt-generator.zip
node tests/engine.test.js  # runs the tests
```

`plugin/skills/brand-geo-prompt-generator/scripts/engine.js` is generated from `src/engine.js`. Change only the source, then build.

Ideas, better templates or a translation of the templates? Issues and pull requests are welcome.

## License and credit

- Code: [MIT](LICENSE).
- Framework, texts and study coding: [CC BY 4.0](LICENSE-CC-BY-4.0.md).

The prompts in `data/published-prompts.csv` are quoted from the articles linked in each row and remain with their authors.

Please credit: **Branded GEO Prompt Framework by Andre Alpar** ([andrealpar.com](https://andrealpar.com)).
