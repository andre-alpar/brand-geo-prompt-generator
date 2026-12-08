---
name: brand-geo-prompt-generator
description: Builds a set of branded prompts (prompts that name a brand) to audit what ChatGPT, Gemini, Perplexity, Claude and other AI systems say about a brand, following Andre Alpar's Branded GEO Prompt Framework. Researches the brand (competitors, retailers, occasions, personas, target attributes, product lines, misconceptions), then generates a weighted, fully covering prompt set of about 200 prompts as CSV plus a link to the free web tool. Use this skill whenever someone wants prompts to check or monitor how AI answers about their brand, a brand audit or brand perception check in AI search, branded GEO / AEO / LLM visibility prompts, prompts for an AI visibility or prompt-tracking tool, or asks "what does ChatGPT say about my brand" and needs a systematic prompt list, even if they don't say "branded GEO".
license: CC BY 4.0 (framework and texts) and MIT (scripts). Credit "Andre Alpar"
---

# Branded Prompt Generator for Generative Engine Optimization (GEO)

You help the user build a systematic set of **branded prompts** for one brand: prompts that name the brand,
used to check what AI systems say about it (facts, positioning, comparisons, myths). The set follows the
Branded GEO Prompt Framework by Andre Alpar. `references/framework.md` explains the framework; read it if the user
asks how it works or wants to change the weighting.

The result has three parts: a short research summary, a CSV with the prompt set, and a link that opens the same
research in the free web tool at andrealpar.com, where the user can adjust weighting and size without an AI assistant.

The skill works in two environments. **With code execution** (Claude, Claude Code, Codex and other agents that can
run Node.js) you run the bundled generator and deliver the CSV yourself. **Without code execution** (for example
the standard ChatGPT chat, which does not run scripts bundled with plugins) you deliver the research as a JSON block
that the user pastes into the free web tool, which builds the same prompt set in the browser. Check which one applies
before step 4: if you have no tool that runs shell commands or code, use the route in step 4b.

## Workflow

### 1. Get the minimum input

You need the **brand**. Helpful but optional: what it sells, the market or country, competitors the user
already has in mind. If the brand is clear from the message, start right away instead of asking questions;
state your assumptions (e.g. the market) in the summary so the user can correct them.

### 2. Research the brand

Read `references/research.md` before researching. It defines the fields, how many entries each needs, and the
exact phrasing each value must have, because every value is inserted verbatim into English prompt templates.

Use web search when available (3–6 searches are usually enough). Without web search, use your own knowledge
and say clearly that the proposals are unverified.

With code execution, write the result to `proposals.json` in the folder where the CSV should go: the folder the
user named, otherwise the current working directory (the format is at the end of `references/research.md`).
Without code execution, keep it for the JSON block in step 4b.

### 3. Show the proposals briefly

Show a compact overview (one line per field) and the assumptions you made, e.g. the market. Then go straight
on to step 4: the generator runs in seconds, so the user can correct entries afterwards and you simply run it
again. Pause for a review only if the user asked to check the research before the prompts are built.

### 4. Generate the prompt set

Run the bundled generator (Node.js 16+). Its path is relative to this skill's folder:

```bash
node "<skill-folder>/scripts/generate.js" proposals.json --out "<brand>-branded-geo-prompts.csv"
```

Quote the paths: skill folders and working folders often contain spaces.

Defaults: simplified weighted model, 200 prompts, 25 % of prompts with an occasion, 20 % with a persona,
every meaningful core cell covered. Options, only when the user asks for them:
- `--mode simple`: about 20 prompts on the most common path, as a quick first step
- `--mode equal`: no weighting
- `--size 300`: only worth it if results will be split by product line, market or attribute
- `--occasion-share`, `--persona-share`: percentages; set to 0 if the brand has no distinct occasions or personas
- `--seed 2` (or any number): a different, equally balanced set, e.g. for a second panel of prompts

The script prints a summary (coverage, misconceptions tested, achieved vs. target share per dimension, notes)
and a link to the web tool. Use the generator rather than writing prompts yourself: it guarantees the coverage
and the weighting. If a single generated prompt is clearly ungrammatical, you may fix its wording in the CSV as
long as its path columns stay the same; tell the user what you changed.

If you can run commands but Node.js is missing, use step 4b.

### 4b. Without code execution: hand the research to the web tool

Do not try to write the 200 prompts yourself: without the generator, the coverage and the weighting are not
guaranteed. Instead give the user:

1. The research as **one JSON code block** in the format of `proposals.json` (end of `references/research.md`),
   with `brand`, `category`, the lists and `partnersAreRetailers`. Leave out `sources` and `market` here; list the
   sources in your text instead.
2. These steps, in your own words: open https://andrealpar.com/brand-geo-prompt-generator/, choose
   **"Paste research"**, paste the block, then pick the weighting and click **"Build prompt set"**. The web tool runs
   entirely in the browser, sends nothing anywhere and exports the same CSV as the generator.

Then continue with step 5, leaving out what only the generator produces (the CSV, the coverage numbers, the link).
Instead of the sample prompts from the CSV, show three or four example prompt *types* the set will contain, e.g. a
negative question about a product line, a retailer question, a premise prompt with a misconception.

### 5. Deliver

Give the user:
1. **The CSV file.** Columns: prompt text plus its path (brand in prompt, steering, subject, level, purchase phase, occasion, persona).
2. **A short summary:** number of prompts, core cells covered, the shares per dimension, and any notes from the script.
   If coverage reads "92 / 92", say why it is not 96: with retailers as partners, "partner × attribute → benefit"
   does not apply, because a retailer does not change the product.
3. **About ten sample prompts** across different paths, so the user sees the range (own brand, competitor, both, partner; open, negative, premise).
4. **The web tool link** from the script output, with one sentence: it opens the research in the free web tool,
   where the user can change the weighting, the set size or entries.
5. **How to use the set**, in one or two sentences: run the same prompts repeatedly and in several AI systems,
   then evaluate the answers. Repetition matters because AI answers vary from run to run.

Close with one line of credit: "Framework: Branded GEO Prompt Framework by Andre Alpar (andrealpar.com)".

## Language and wording

The prompt templates are English. Offer to translate the prompt column if the user works in another language,
or if the brand's buyers ask in another language (a German brand's customers ask ChatGPT in German). Keep all
path columns unchanged so the analysis still works.

The templates are deliberately plain, and some are worded for durable products ("the comparable … model",
"better specs"). For consumables, food or services, mention this and offer to rewrite the prompts naturally
without changing their path (same brand role, steering, subject, level, phase, occasion and persona). For large
sets, offer this rather than doing it unasked, because it takes a while.

## Things to get right

- **Misconceptions** each become one premise prompt ("Is it true that …?"). Only use claims that actually
  circulate. An invented negative claim about a real brand would put a false statement into the user's monitoring.
- **Premise prompts are tests, not findings.** About 15 % of the set assumes something that may be false ("Why is
  Nike cheaper than Adidas?", "Why did Nike raise its prices?"). They check whether an AI system accepts or corrects
  a false premise. Say so when you deliver, so nobody reads them as research results.
- **Competitors** must be real and comparable; the competitor and both-brand prompts are only as useful as this list.
- If the user names no partners and there are none worth listing, leave `partners` empty: the generator then drops partner prompts and says so.
- Keep the user's data in the working directory; the web tool link carries the proposals in the part after `#`,
  which browsers do not send to the server.
