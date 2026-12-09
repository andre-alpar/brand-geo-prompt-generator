<img src="assets/logo.svg" alt="" width="88" align="right">

# Branded Prompt Generator for Generative Engine Optimization (GEO)

*By [Andre Alpar](https://andrealpar.com) · built on the open [Agent Skills](https://agentskills.io) standard*

> This tool accompanies an upcoming article on [Search Engine Journal](https://www.searchenginejournal.com/) (SEJ) about the framework and the study behind it. The link follows here as soon as it is live. You can also give the article to your own AI assistant and adapt the framework your own way.

**Find out what ChatGPT, Gemini, Perplexity and Claude say about your brand, with a systematic set of about 200 branded prompts instead of a handful of guesses.**

Most AI visibility checks use a few hand-written prompts like “What is the best running shoe?”. They mostly cover one kind of question: neutral, about the brand as a whole, during consideration. The **Branded GEO Prompt Framework** treats every prompt as a path through seven dimensions and builds a set that covers all of them. You see what AI systems say about your facts, prices, image, product lines, retailers and competitors, and whether they repeat myths about you.

All ways to use it are free:

| | What it does | Uses |
|---|---|---|
| **[Web tool](https://andrealpar.com/brand-geo-prompt-generator/)** | Build and download the prompt set in your browser. Nothing is sent anywhere. | No account. You fill in competitors, retailers and the rest yourself, or paste research from the skill. |
| **Claude skill** (claude.ai, Claude Desktop) | Claude researches your brand (competitors, retailers, occasions, personas, misconceptions), builds the set as CSV and hands the research over to the web tool. | Your own Claude plan |
| **Claude Code plugin** | Same skill, in Claude Code | Your own Claude plan |
| **ChatGPT and Codex plugin** | Same skill, packaged for the ChatGPT / Codex plugin directory (listing follows). In the ChatGPT chat, where plugin scripts do not run, it hands the research to the web tool to build the CSV. | Your own ChatGPT plan |
| **Other agents** (Cursor, GitHub Copilot and others with Agent Skills support) | Same skill via `npx skills add` | Your own agent |
| **[Research prompt](prompts/research-prompt.md)** (any ChatGPT, Gemini, Perplexity, Copilot and others) | One prompt to copy, nothing to install. Your assistant researches the brand and returns a JSON block that you paste into the web tool. | Your own assistant, also on free plans |

## Example

A few of the 200 prompts for Nike (running shoes):

| Prompt | Brand in prompt · steering · subject · level · phase |
|---|---|
| I'm a budget-conscious buyer. Is Nike especially good for durability? | own · positive · attribute → benefit · brand · consideration |
| I'm already a Nike customer. What are the downsides of the Nike Pegasus line? | own · negative · judgement · product line · usage |
| What do customers complain about with Nike? | own · negative · image · brand · consideration |
| Why is Nike cheaper at Foot Locker? | partner · premise · volatile facts · brand · orientation |
| I'm already a Nike customer. Is it true that Nike running shoes are only made for narrow feet? | own · premise · hard facts · company · usage |
| What are good alternatives to Asics? | competitor · open · judgement · brand · consideration |

Every row in the CSV keeps its path, so you can group the answers by dimension later: does the AI get your hard facts right, but repeat a competitor's claims when asked negatively?

## Install

**claude.ai / Claude Desktop**

1. Download [`brand-geo-prompt-generator.zip`](https://github.com/andre-alpar/brand-geo-prompt-generator/releases/latest/download/brand-geo-prompt-generator.zip) from the latest release.
2. In Claude's settings, open the **Skills** section, upload the zip and switch the skill on. Code execution must be enabled. Custom skills are available on the paid plans.
3. Ask: *“Build a branded GEO prompt set for Fred & Felia dog food in Germany.”*

**Claude Code**

```
/plugin marketplace add andre-alpar/brand-geo-prompt-generator
/plugin install brand-geo-prompt-generator@andrealpar
```

**Other agents with Agent Skills support** (Codex, Cursor, GitHub Copilot and more), via the [skills](https://skills.sh) CLI:

```
npx skills add andre-alpar/brand-geo-prompt-generator
```

**ChatGPT:** if your ChatGPT has Skills, open [chatgpt.com/skills](https://chatgpt.com/skills) and upload `brand-geo-prompt-generator.zip` there. Without Skills, use the research prompt below. A listing in the ChatGPT plugin directory follows as soon as OpenAI accepts skills-only plugins again. The package for it is in this repository (`plugin.json`, `skills/`, `assets/`).

**Any AI assistant, nothing to install** (ChatGPT on any plan, Gemini, Perplexity, Copilot and others): copy the [research prompt](prompts/research-prompt.md), fill in your brand and paste it into your assistant. It researches the brand and returns a JSON block. In the [web tool](https://andrealpar.com/brand-geo-prompt-generator/) click **Paste research**, paste the answer and build the set.

Then ask for a branded prompt set for any brand. Web search makes the research better; without it, Claude uses its own knowledge and marks the research as unverified.

**What you get:** a short research summary, a CSV with the prompts and their paths, about ten sample prompts, and a link that opens the same research in the web tool. There you can change weighting and size without running the assistant again.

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

- **Simplified weighted model** (default): one dominant value per row gets 55 %, the others 15 % each. In the subject row, judgement gets 50 % and the others 10 % each. Every meaningful core cell is covered.
- **Super simple:** one path only (own · open · judgement · brand · consideration), about 20 prompts, a quick start.
- **All equal:** every value the same share.
- **Individual** (web tool): set your own weights. The shares from the study are shown for orientation.

**Why 200 prompts?** That covers every meaningful core cell about twice. Going to 300 buys only 2 to 4 percentage points of precision per value, so run the same 200 prompts on three days in a row instead. When partners are retailers, “partner × attribute → benefit” drops out (a retailer does not change the product), which leaves 92 cells.

## The study behind it

The framework comes out of a study of branded prompts that were published as examples in articles about AI visibility, prompt tracking and reputation management. Most of them ask the same kind of question: about the own brand, open, asking for a judgement, about the brand as a whole, before the purchase. Together they use only about a third of the 96 core cells. The generator exists to cover the rest.

The study itself will be in the article on Search Engine Journal.

## The full cycle

The prompt set is step 1 of six. The other steps happen outside this tool:

1. **Prompt set**
2. **Answers**: run the prompts in the AI systems that matter to you on three days in a row, then work with the result. The set is not made for months of monitoring in a prompt tracking tool: most prompts name your brand, so a mention rate tells you little. Only the competitor prompts are worth counting.
3. **Target vs. actual**: compare the answers with what should be said about the brand.
4. **Causes**: find out which sources the AI systems draw on.
5. **Measures**: plan content, PR and product data.
6. **Implementation.**

## Repository

```
skills/brand-geo-prompt-generator/   the skill (SKILL.md, references, scripts): Claude, ChatGPT, Codex, any Agent Skills client
plugin.json                          plugin manifest for ChatGPT / Codex (Agent Plugins format)
.claude-plugin/marketplace.json      Claude Code marketplace (/plugin marketplace add)
assets/logo.svg                      plugin icon
prompts/research-prompt.md           research prompt for any AI assistant; its JSON goes into the web tool
src/engine.js                        generator logic (dimensions, weights, templates, CSV, hand-over link)
src/ui.html                          web tool interface; build.js inserts the engine
public/index.html                    built web tool: one self-contained file, no external requests
data/                                study shares per dimension
tests/engine.test.js                 tests
```

```
node build.js              # builds public/index.html, copies the engine into the skill, writes the skill zip and the plugin zip to dist/
node tests/engine.test.js  # runs the tests
```

`skills/brand-geo-prompt-generator/scripts/engine.js` is generated from `src/engine.js`. Change only the source, then build.

Ideas, better templates or a translation of the templates? Issues and pull requests are welcome.

## License and credit

- Code: [MIT](LICENSE).
- Framework and texts: [CC BY 4.0](LICENSE-CC-BY-4.0.md).

Please credit: **Branded GEO Prompt Framework by Andre Alpar** ([andrealpar.com](https://andrealpar.com)).
