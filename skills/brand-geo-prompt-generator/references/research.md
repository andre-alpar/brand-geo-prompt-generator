# Researching a brand for the prompt set

The research fills the slots of the prompt templates. Every value is inserted verbatim into sentences such as
"I'm {persona}. Is {brand} good for {attribute} — for {occasion}?", so the *form* of each value matters as much
as its content.

## What to find, and in which form

| Field | Count | What it is | Form (how it is inserted) | Good | Bad |
|---|---|---|---|---|---|
| `category` | 1 | what the brand sells, as buyers name it | short plural noun phrase, lowercase, no brand, no lists. Used as is in "I'm starting to look into {category}", and in the singular in "the Adidas running shoe range" and "one of the leading running shoe brands" | `running shoes`, `dog food`, `spices`, `CRM software` | `Nike Running`, `spices and spice blends`, `Sportswear & Lifestyle Products` |
| `competitors` | 4–6 | direct competitors in the same market, most relevant first; same price tier where possible, otherwise the brands buyers compare it with most | brand name only | `Adidas`, `Hoka` | `Adidas Ultraboost 5`, `other brands` |
| `partners` | 3–5 | retailers, marketplaces or ecosystem/integration partners where buyers meet the brand | name only | `Foot Locker`, `Zalando`, `Salesforce` | `online shops` |
| `partnersAreRetailers` | true/false | true if the partners sell the product; false if they are integration or ecosystem partners | boolean | | |
| `occasions` | 4–6 | category entry points: situations or needs that trigger the purchase | reads after "for" | `marathon training`, `a sensitive stomach`, `a family of four` | `When you go running.` |
| `personas` | 3–5 | typical buyers who would ask | reads after "I'm" | `a beginner runner`, `a small business owner` | `Beginners`, `Target group 25–49` |
| `attributes` | 2–4 | what the brand claims as its strengths (own site, campaigns, packaging; retailer listings if the site says little) | noun phrase after "good for" / "help with" | `cushioning`, `digestibility`, `claims handling` | `Our shoes are very comfortable` |
| `lines` | 1–3 | product lines or ranges **within the category** (prompts call them "one of the leading {category} ranges") | name without the brand. The generator adds the brand, and appends " range" unless the name ends in line, range, series or collection | `Pegasus line`, `Pro Plan`, `organic range` | `Nike Nike Pegasus`; a line outside the category (`tea range` for a spice brand) |
| `variants` | 1–3 | current flagship models, bestsellers or variants | product name without the brand | `Pegasus 41`, `Alphafly 3`, `Magic Dust BBQ Rub` | |
| `misconceptions` | 0–3 | claims that circulate about the brand and are false, outdated or contested, with evidence. Each becomes one prompt "Is it true that …?" | statement that reads after "Is it true that" | `Nike running shoes are only made for narrow feet`, an old owner that is still widely named | `Is Nike bad?`, invented claims |
| `sources` | 3–8 | the pages the proposals rest on | `{ "title": "...", "url": "https://..." }` | | |

## How to research

Use web search if it is available. Good sources, roughly in this order:
1. The brand's own site: product lines, models, claimed strengths (→ attributes, lines, variants).
2. Comparison and review sites, "best X" lists and "X vs Y" articles (→ competitors, category framing).
3. Where-to-buy pages, retailer listings, integration directories (→ partners).
4. Buying guides and forums such as Reddit (→ occasions, personas, misconceptions).

Aim for 3–6 searches; stop when every field has solid entries. Prefer the market the user named; otherwise the
brand's home market. Write all values in English, because the prompt templates are English.

Without web search, fill the fields from your own knowledge, keep `sources` empty, and tell the user that the
proposals are unverified, especially for smaller or newer brands.

## Quality checks before generating

- Competitors are real, current and comparable: no resellers, not the brand itself, and no parent company unless it
  is also a brand on the shelf in its own right.
- Every occasion reads naturally after "for", every persona after "I'm", every attribute after "good for".
- Lines and variants belong to the category (a spice brand's tea range would produce "one of the leading spice ranges").
- Misconceptions are claims that actually circulate. If you found none, leave the list empty: the generator
  then builds premise prompts from the brand and an attribute instead. Never invent a negative claim.
- No value contains a question mark or ends with a full stop.

## Example `proposals.json`

```json
{
  "brand": "Nike",
  "category": "running shoes",
  "market": "US",
  "competitors": ["Adidas", "New Balance", "Asics", "Hoka", "On"],
  "partners": ["Foot Locker", "Zalando", "Amazon", "JD Sports"],
  "partnersAreRetailers": true,
  "occasions": ["marathon training", "trail running", "flat feet", "gym workouts", "everyday wear"],
  "personas": ["a beginner runner", "a competitive runner", "a budget-conscious buyer", "a parent buying for a teenager"],
  "attributes": ["cushioning", "durability", "lightweight racing"],
  "lines": ["Pegasus line"],
  "variants": ["Pegasus 41", "Alphafly 3"],
  "misconceptions": ["Nike running shoes are only made for narrow feet"],
  "sources": [{ "title": "Nike running shoes", "url": "https://www.nike.com/w/running-shoes-37v7jzy7ok" }]
}
```

`market` and `sources` are for the user's overview; the generator ignores them.
