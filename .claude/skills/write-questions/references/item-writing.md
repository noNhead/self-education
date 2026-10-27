# Item-writing rules

Based on the evidence summarised in [docs/research/understanding-assessment.md](../../../../docs/research/understanding-assessment.md) §2–3. Each rule removes a way for an item to measure something other than understanding.

## Stems

- **Ask one complete question.** A learner should be able to answer before reading the options. "Which statement about the JVM is true?" fails this; "Which component executes the bytecode in `Hello.class`?" passes.
- **Put the scenario or the code in the stem**, not in the options.
- **Use the topic's level of realism.** Junior items can be about a single class; senior items should look like work: a log line, a production symptom, a design constraint.
- **Negative stems are a last resort.** If you must ask "which is NOT…", bold the **not**.
- **No trick questions.** An item is hard because the concept is subtle, not because the wording is.

## Options and distractors

- **Every distractor is a real misconception**, ideally one listed in the lesson. A learner who picks it should recognise their own thinking in it.
- **Make options look alike:** similar length, same grammatical form, same level of detail. The correct option is the longest or most hedged far more often than chance in naive writing; check yours.
- **No "all of the above" or "none of the above",** no options that overlap or contain each other, no absolute words (always, never) only in the distractors.
- **3–5 options.** Three good distractors beat five weak ones. If you can't find plausible distractors, the item probably wants another type (`text`, `numeric`, `output`).
- **Vary the position of the correct option.** The site shuffles options, but GitHub readers see the file order.

## Explanations

- **One ✅/❌ line for every option**, saying why. For a distractor, name the misconception and correct it.
- **Cite facts** with footnotes to sources you opened: usually the lesson's sources. Definitions at the end of the file.
- **Explain, don't repeat:** "❌ Wrong" teaches nothing; "❌ `javac` compiles; running is the launcher's job" does.

## Coverage and balance

- Questions map to the lesson's outcomes, at least two per outcome.
- At least half at Bloom **apply** or higher.
- At least one item per misconception in the lesson.
- Items are independent: none gives away another's answer.
- Interview-pool items are phrased like an interviewer and are not near-copies of practice items.

## Final review checklist

Read each item as a learner who *doesn't* know the topic, then as one who has the misconception:

1. Could someone answer it correctly by guessing from the wording? (Cue → rewrite.)
2. Could a knowledgeable person argue that a second option is also right? (Ambiguous → fix or make it `multi`.)
3. Does a wrong answer point at one specific misunderstanding? (If not, the distractor is filler.)
4. Is every fact in the explanations cited and correct for the lesson's `applies_to` versions?
5. Does the `output` key come from running the code?
