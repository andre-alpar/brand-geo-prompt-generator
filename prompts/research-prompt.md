# Research prompt for any AI assistant

Use this prompt in ChatGPT (any plan, also the free one), Gemini, Perplexity, Copilot or any other AI assistant. Nothing to install. The assistant researches your brand and returns a JSON block. You paste it into the free [web tool](https://andrealpar.com/brand-geo-prompt-generator/), which builds the prompt set in your browser.

1. Copy the prompt below.
2. Fill in the first four lines. Only the brand is required.
3. Paste it into your assistant. Web search makes the research better, so switch it on if your assistant has it.
4. Open the [web tool](https://andrealpar.com/brand-geo-prompt-generator/), click **Paste research**, paste the answer (the whole answer works, the tool finds the JSON block), click **Import research**, check the lists and click **Build prompt set**.

If you use Claude, Claude Code, ChatGPT with Skills or an agent with Agent Skills support, the [skill](../README.md#install) does the same and builds the CSV directly.

## The prompt

````text
Brand: [brand name]
Market: [country, optional]
What it sells: [optional]
Competitors I have in mind: [optional]

Research this brand for a branded GEO prompt set. I will paste your result into the free Branded Prompt Generator by Andre Alpar (https://andrealpar.com/brand-geo-prompt-generator/), which builds about 200 prompts from it. Do not write the prompts yourself: the tool builds them, so that every combination is covered and the weighting is right.

RESEARCH
Use web search if you can, about 3 to 8 searches: the brand's own website (product lines, models, the strengths it claims), comparison and "X vs Y" articles, where-to-buy pages and retailer listings, buying guides and forums such as Reddit. Focus on the market above, otherwise the brand's home market. If you cannot search the web, use your own knowledge and say clearly that the research is unverified. If only some sources were unavailable, say which parts you could not check.

FIELDS
Write every value in English, also for a non-English market, because the prompt templates are English. Keep brand, product and range names as the brand writes them and translate only descriptive words. Every value is inserted word for word into sentences, so its form matters. If you find fewer entries than asked for, list only the ones you can confirm.
- category: what the brand sells, as buyers call it. A short noun phrase, plural where the language allows it, lowercase except for names and abbreviations, without the brand and without lists. If the brand sells in several categories, use the one buyers link it with most, or a common umbrella term. Good: "running shoes", "dog food", "CRM software". Bad: "Sportswear & Lifestyle Products".
- competitors (4 to 6): direct competitors in the same market, most relevant first, in the same price tier where possible. Brand names only. Not the brand itself, no retailers, no parent company unless it is a brand on the shelf of its own.
- partners (3 to 5): where buyers meet the brand besides its own channels. For physical products these are retailers and marketplaces, for software and services usually integration or ecosystem partners. If both exist, pick the kind that matters more to buyers and list only that kind. Names only. The brand's own shop does not count.
- partnersAreRetailers: true if the partners sell the product, false if they are integration or ecosystem partners.
- occasions (4 to 6): situations or needs that trigger the purchase. Each must read naturally after "for". Good: "marathon training", "a sensitive stomach", "a family of four".
- personas (3 to 5): typical buyers. Each must read naturally after "I'm". Good: "a beginner runner", "a small business owner".
- attributes (2 to 4): the strengths the brand itself claims. Each must read naturally after "good for". If a claim does not, name what it stands for ("made with fresh meat" becomes "ingredient quality"). Good: "cushioning", "digestibility", "claims handling".
- lines (1 to 3): product lines, ranges or sub-brands within the category, without the brand name, spelled as the brand spells them. For software and services: modules, products or editions. Good: "Pegasus line", "organic range", "Payroll module".
- variants (1 to 3): current flagship models or bestsellers, without the brand name. For software and services: plans or packages. Good: "Pegasus 41", "Pro plan".
- misconceptions (0 to 3): claims about the brand that circulate (in articles, reviews, forums or AI answers) and are false, outdated or contested. Only claims where you found both: that they circulate, and why they are wrong or outdated. Each written as a statement that names the brand and reads naturally after "Is it true that". Good: "Nike running shoes are only made for narrow feet". Never invent one. An empty list is fine.
No value may contain a question mark or end with a full stop.

ANSWER
1. A short overview: one line per field (for misconceptions one line each, with the reason it is wrong or outdated), the assumptions you made (for example the market), and the sources you used as links.
2. Then exactly one JSON code block in this format, without comments:
{
  "brand": "",
  "category": "",
  "competitors": [],
  "partners": [],
  "partnersAreRetailers": true,
  "occasions": [],
  "personas": [],
  "attributes": [],
  "lines": [],
  "variants": [],
  "misconceptions": []
}
3. Last line: "Next: open https://andrealpar.com/brand-geo-prompt-generator/, click Paste research, paste this answer, click Import research, then Build prompt set."
````

## What happens next

The web tool builds the set with the simplified weighted model (about 200 prompts, every meaningful core cell covered) and gives you a CSV with the prompt and its path in every row. Change the weighting, the size or single entries there as you like. How to work with the set: [wiki](https://github.com/andre-alpar/brand-geo-prompt-generator/wiki/Working-with-the-prompt-set).

Framework: Branded GEO Prompt Framework by Andre Alpar ([andrealpar.com](https://andrealpar.com)), CC BY 4.0.
