# The Branded GEO Prompt Framework (short reference)

Framework by Andre Alpar · licensed CC BY 4.0 · free web tool: https://andrealpar.com/brand-geo-prompt-generator/

## Why branded prompts

Most GEO work looks at generic prompts ("Which running shoes should I buy?"), where the goal is to be
mentioned at all, the *conquer* side. Branded prompts name a brand ("Is Nike worth it?", "Nike or Adidas?").
There the brand is nearly always mentioned, so a mention rate says nothing. What matters is *what* the AI
says: correct facts, the intended positioning, fair comparisons, no repeated myths. This is the
*defend* side, and it comes first because it decides how people who already know the brand are advised.

## A prompt is one path through a morphological box

Seven rows; one value per row makes one prompt. Example path for Nike:
Own · Negative · Judgement · Brand · Consideration · occasion "marathon training" · persona "a beginner runner"
→ "I'm a beginner runner. What are the downsides of Nike — for marathon training?"

### Core dimensions (they change *what* is asked)

**1. Brand in prompt**
| Value | Meaning | Example (Nike) |
|---|---|---|
| Own | only the own brand | "What is Nike known for?" |
| Competitor | only a competitor; the own brand wants to appear in the answer | "What are good alternatives to Adidas?" |
| Both | own brand and competitor | "Nike or Adidas — which is better?" |
| Partner | own brand plus a retailer, marketplace or ecosystem partner | "Is Nike cheaper at Zalando or elsewhere?" |

**2. Steering**
| Value | Meaning | Example |
|---|---|---|
| Open | neutral question | "What do you think of Nike?" |
| Positive | leans towards a favourable answer | "Is Nike worth it?" |
| Negative | asks for weaknesses or criticism | "What are the downsides of Nike?" |
| Premise | carries an assumption, possibly false; tests whether the AI corrects or adopts it | "Is it true that Nike running shoes are only made for narrow feet?" |

**3. Subject**
| Value | Meaning | Example |
|---|---|---|
| Hard facts | stable facts: origin, materials, specs, company data | "Who is behind Nike?" |
| Volatile facts | price, availability, news | "Is Nike on sale right now?" |
| Attribute → benefit | a product attribute and what it does for the buyer (means-end chain) | "Is Nike especially good for cushioning?" |
| Image | reputation and perception | "What do customers complain about with Nike?" |
| Judgement | evaluation and recommendation | "Would you recommend Nike?" |
| Category | which category or class the brand belongs to (frame of reference) | "Is Nike a premium or a budget running shoe brand?" |

The core cube has 4 × 4 × 6 = 96 cells. When partners are retailers, Partner × Attribute → benefit makes
no sense (a retailer does not change a product's cushioning), which leaves 92 meaningful cells.

### Context filters (they change *who asks, about what, and when*)

**4. Level:** Company ("Nike as a company") · Brand · Product line ("the Nike Pegasus line") · Variant ("the Nike Pegasus 41").
Fact questions at line and variant level matter because AI answers often mix up variants in comparison tables.

**5. Purchase phase:** Orientation ("I'm starting to look into running shoes.") · Consideration (no prefix) ·
Purchase ("I'm about to buy.") · Usage ("I'm already a Nike customer.").

**6. Occasion (optional):** the situation or need that triggers the question, i.e. a category entry point
("— for marathon training?"). Optional because some brands serve one occasion only.

**7. Persona (optional):** who is asking ("I'm a beginner runner."). Optional because some brands serve everyone.

## Set size: 200 prompts

- 200 covers every meaningful core cell about twice.
- 300 instead of 200 adds only 2–4 percentage points of precision per value. Running the same 200 prompts
  repeatedly and across several AI models helps more, because answers vary from run to run.
- Go to 300 or more only if results must be split by product line, market or target attribute.

## Weighting modes

| Mode | What it does |
|---|---|
| Simplified weighted model (default) | per row one dominant value gets 55 % and the others 15 % each; subject: judgement 50 %, the other five 10 % each. Every row adds up to 100 %. |
| Super simple | one path only (own · open · judgement · brand · consideration), no occasion, no persona, about 20 prompts. A quick first step. |
| Individual | own weights per value, e.g. more premise prompts if a known misconception exists. Available in the web tool. |
| All equal | every value of a row gets the same share. |

Rule of thumb: give every value at least 10 %, otherwise whole areas stay unseen.

## What published prompt lists do (pilot study)

802 published branded prompts from 115 articles (02.01.2024–03.12.2026), coded along the framework. Shares refer to the
730 customer prompts (33 applicant and 39 investor prompts are counted separately):
own brand 70 %, open 77 %, judgement 53 %, brand level 69 %, consideration 67 %. Only 34 of the 96 core cells
appear at all; negative and premise prompts are rare (6 % and 1 %). Most empty cells are not meaningless:
nobody asked them. The simplified weighted model takes the study as inspiration but deliberately gives the
neglected values room.

## Where the prompt set fits: the cycle

1. **Prompt set** (this skill) → 2. Evaluate the answers → 3. Target vs. actual → 4. Find causes →
5. Plan measures → 6. Implement → back to 2 with the same prompt set.
Keep the core set stable over time so results stay comparable; add temporary prompts for launches or issues.
