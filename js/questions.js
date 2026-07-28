/* =========================================================
   Brainy Buddies — Question Bank + Lessons
   Math = procedurally generated (endless practice)
   English & Science = curated per grade level
   Every raw question stores the CORRECT answer as options[0];
   `finalize()` shuffles options and records the answer index.
   Every subject/grade has 3 topics, each with a short lesson.
   ========================================================= */

(function (global) {
  "use strict";

  // ---------- generic helpers ----------
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Turns a raw {text, options:[correct, ...wrong], explanation} into a
  // finalized question with shuffled options + answerIndex.
  function finalize(raw) {
    const correct = raw.options[0];
    const shuffled = shuffle(raw.options);
    return {
      text: raw.text,
      options: shuffled,
      answerIndex: shuffled.indexOf(correct),
      explanation: raw.explanation || "",
    };
  }

  function numDistractors(correct, count, spread, allowNegative) {
    const set = new Set([correct]);
    const out = [];
    let guard = 0;
    while (out.length < count && guard < 200) {
      guard++;
      let d = correct + randInt(-spread, spread) || correct + 1;
      if (d === correct) continue;
      if (!allowNegative && d < 0) d = Math.abs(d) + 1;
      if (!set.has(d)) {
        set.add(d);
        out.push(d);
      }
    }
    return out;
  }

  function mcqNumber(text, correct, spread, explanation, opts) {
    opts = opts || {};
    const distractors = numDistractors(correct, 3, spread, opts.allowNegative);
    return finalize({
      text,
      options: [String(correct)].concat(distractors.map(String)),
      explanation,
    });
  }

  // ================= MATH GENERATORS =================
  // Each generator accepts an optional list of allowed "kinds" so a topic
  // can restrict practice to a subset of question types.

  function gradeThreeMath(allowedKinds) {
    const allKinds = ["add", "sub", "mul", "wordAdd", "wordSub", "half", "timeAdd", "compare"];
    const kinds = allowedKinds && allowedKinds.length ? allowedKinds : allKinds;
    const kind = pick(kinds);
    switch (kind) {
      case "add": {
        const a = randInt(10, 500), b = randInt(10, 400);
        return mcqNumber(`${a} + ${b} = ?`, a + b, 12, `Add the numbers: ${a} + ${b} = ${a + b}.`);
      }
      case "sub": {
        let a = randInt(20, 900), b = randInt(10, a);
        return mcqNumber(`${a} − ${b} = ?`, a - b, 12, `Subtract: ${a} − ${b} = ${a - b}.`);
      }
      case "mul": {
        const a = randInt(2, 10), b = randInt(2, 10);
        return mcqNumber(`${a} × ${b} = ?`, a * b, 6, `${a} groups of ${b} make ${a * b}.`);
      }
      case "wordAdd": {
        const a = randInt(5, 60), b = randInt(5, 60);
        const names = ["Maria", "Jono", "Aiko", "Ben", "Priya"];
        const items = ["stickers", "marbles", "crayons", "seashells", "cards"];
        const n = pick(names), it = pick(items);
        return mcqNumber(
          `${n} has ${a} ${it}. A friend gives ${n} ${b} more ${it}. How many does ${n} have now?`,
          a + b, 10, `${a} + ${b} = ${a + b} ${it}.`
        );
      }
      case "wordSub": {
        const a = randInt(30, 90), b = randInt(5, a - 5);
        const names = ["Sam", "Lulu", "Théo", "Nia", "Omar"];
        const it = pick(["cookies", "balloons", "pencils", "coins", "toy cars"]);
        const n = pick(names);
        return mcqNumber(
          `${n} had ${a} ${it} and gave away ${b}. How many ${it} are left?`,
          a - b, 8, `${a} − ${b} = ${a - b} ${it} left.`
        );
      }
      case "half": {
        const base = pick([4, 6, 8, 10, 12, 16, 20, 24]);
        return mcqNumber(`What is half of ${base}?`, base / 2, 4, `Half of ${base} is ${base} ÷ 2 = ${base / 2}.`);
      }
      case "timeAdd": {
        const h = randInt(1, 10), add = pick([1, 2, 3]);
        let result = h + add;
        if (result > 12) result -= 12;
        return mcqNumber(
          `It is ${h} o'clock. What time will it be in ${add} hour${add > 1 ? "s" : ""}?`,
          result, 3, `${h} + ${add} = ${h + add}, which is ${result} o'clock on the clock.`
        );
      }
      case "compare": {
        const a = randInt(10, 999), b = randInt(10, 999);
        while (b === a) { }
        const correct = a > b ? a : b;
        const other = a > b ? b : a;
        return finalize({
          text: `Which number is greater: ${a} or ${b}?`,
          options: [String(correct), String(other)],
          explanation: `${correct} is greater than ${other}.`,
        });
      }
    }
  }

  function gradeFourMath(allowedKinds) {
    const allKinds = ["mul2", "div", "equivFrac", "round", "area", "wordMulti", "greaterFrac"];
    const kinds = allowedKinds && allowedKinds.length ? allowedKinds : allKinds;
    const kind = pick(kinds);
    switch (kind) {
      case "mul2": {
        const a = randInt(11, 40), b = randInt(2, 9);
        return mcqNumber(`${a} × ${b} = ?`, a * b, 15, `${a} × ${b} = ${a * b}.`);
      }
      case "div": {
        const b = randInt(2, 9), q = randInt(3, 12);
        const a = b * q;
        return mcqNumber(`${a} ÷ ${b} = ?`, q, 4, `${b} × ${q} = ${a}, so ${a} ÷ ${b} = ${q}.`);
      }
      case "equivFrac": {
        const n = randInt(1, 4), d = randInt(n + 1, n + 4);
        const k = randInt(2, 4);
        const correct = `${n * k}/${d * k}`;
        const wrong = shuffle([
          `${n + 1}/${d}`,
          `${n}/${d + 1}`,
          `${n * k + 1}/${d * k}`,
        ]);
        return finalize({
          text: `Which fraction is equivalent to ${n}/${d}?`,
          options: [correct, ...wrong],
          explanation: `Multiply top and bottom by ${k}: ${n}×${k}/${d}×${k} = ${correct}.`,
        });
      }
      case "round": {
        const a = randInt(11, 989);
        const nearest = pick([10, 100]);
        const rounded = Math.round(a / nearest) * nearest;
        return mcqNumber(`Round ${a} to the nearest ${nearest}.`, rounded, nearest, `${a} rounds to ${rounded} (nearest ${nearest}).`);
      }
      case "area": {
        const l = randInt(3, 15), w = randInt(2, 12);
        return mcqNumber(`A rectangle is ${l} cm long and ${w} cm wide. What is its area?`, l * w, 10, `Area = length × width = ${l} × ${w} = ${l * w} cm².`);
      }
      case "wordMulti": {
        const boxes = randInt(3, 12), each = randInt(4, 20);
        return mcqNumber(
          `A shop has ${boxes} boxes with ${each} toys in each box. How many toys in total?`,
          boxes * each, 15, `${boxes} × ${each} = ${boxes * each} toys.`
        );
      }
      case "greaterFrac": {
        const pairs = [["1/2", "1/4"], ["3/4", "1/2"], ["2/3", "1/3"], ["5/8", "3/8"], ["1/3", "1/6"]];
        const [correct, other] = pick(pairs);
        return finalize({
          text: `Which fraction is greater?`,
          options: [correct, other],
          explanation: `${correct} is greater than ${other}.`,
        });
      }
    }
  }

  function gradeFiveMath(allowedKinds) {
    const allKinds = ["decAdd", "decSub", "fracAddSame", "percentOf", "orderOps", "perimeter", "fracSimplify"];
    const kinds = allowedKinds && allowedKinds.length ? allowedKinds : allKinds;
    const kind = pick(kinds);
    switch (kind) {
      case "decAdd": {
        const a = (randInt(10, 90) / 10).toFixed(1), b = (randInt(10, 90) / 10).toFixed(1);
        const sum = (parseFloat(a) + parseFloat(b)).toFixed(1);
        return mcqNumberDecimal(`${a} + ${b} = ?`, sum, `Line up the decimals: ${a} + ${b} = ${sum}.`);
      }
      case "decSub": {
        let a = randInt(20, 99) / 10, b = randInt(10, Math.round(a * 10) - 5) / 10;
        a = a.toFixed(1); b = b.toFixed(1);
        const diff = (parseFloat(a) - parseFloat(b)).toFixed(1);
        return mcqNumberDecimal(`${a} − ${b} = ?`, diff, `${a} − ${b} = ${diff}.`);
      }
      case "fracAddSame": {
        const d = pick([4, 5, 6, 8, 10]);
        const n1 = randInt(1, d - 2), n2 = randInt(1, d - n1 - 1);
        return finalize({
          text: `${n1}/${d} + ${n2}/${d} = ?`,
          options: [`${n1 + n2}/${d}`, `${n1 + n2 + 1}/${d}`, `${n1 + n2}/${d * 2}`, `${n1 + n2 - 1 < 0 ? n1 + n2 + 2 : n1 + n2 - 1}/${d}`],
          explanation: `Same denominator — just add the tops: ${n1}+${n2} = ${n1 + n2}, so ${n1 + n2}/${d}.`,
        });
      }
      case "percentOf": {
        const pct = pick([10, 20, 25, 50, 75]);
        const base = pick([4, 8, 12, 16, 20, 40, 60, 80, 100]);
        const ans = (pct / 100) * base;
        return mcqNumber(`What is ${pct}% of ${base}?`, ans, Math.max(5, ans * 0.4), `${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}.`);
      }
      case "orderOps": {
        const a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 9);
        const ans = a + b * c;
        return mcqNumber(`${a} + ${b} × ${c} = ?`, ans, 8, `Multiply first: ${b}×${c}=${b * c}, then add ${a}: ${a + b * c}.`);
      }
      case "perimeter": {
        const l = randInt(4, 20), w = randInt(2, 15);
        return mcqNumber(`Find the perimeter of a rectangle ${l} m by ${w} m.`, 2 * (l + w), 8, `Perimeter = 2×(length+width) = 2×(${l}+${w}) = ${2 * (l + w)} m.`);
      }
      case "fracSimplify": {
        const pairs = [["2/4", "1/2"], ["3/9", "1/3"], ["4/8", "1/2"], ["6/8", "3/4"], ["2/6", "1/3"], ["5/10", "1/2"]];
        const [raw, correct] = pick(pairs);
        return finalize({
          text: `Simplify the fraction ${raw} to lowest terms.`,
          options: [correct, "2/5", "3/5", "1/4"],
          explanation: `${raw} simplifies to ${correct}.`,
        });
      }
    }
  }

  function mcqNumberDecimal(text, correctStr, explanation) {
    const correct = parseFloat(correctStr);
    const set = new Set([correctStr]);
    const options = [correctStr];
    while (options.length < 4) {
      const d = (correct + (randInt(-15, 15) / 10)).toFixed(1);
      if (d !== correctStr && parseFloat(d) >= 0 && !set.has(d)) {
        set.add(d);
        options.push(d);
      }
    }
    return finalize({ text, options, explanation });
  }

  function gradeSixMath(allowedKinds) {
    const allKinds = ["ratio", "percentFind", "negative", "algebra", "mean", "exponentOps"];
    const kinds = allowedKinds && allowedKinds.length ? allowedKinds : allKinds;
    const kind = pick(kinds);
    switch (kind) {
      case "ratio": {
        const k = randInt(2, 6);
        const a = randInt(1, 5) * k, b = randInt(1, 5) * k;
        const g = gcd(a, b);
        return finalize({
          text: `Simplify the ratio ${a}:${b} to lowest terms.`,
          options: [`${a / g}:${b / g}`, `${a / g + 1}:${b / g}`, `${a}:${b}`, `${a / g}:${b / g + 1}`],
          explanation: `Divide both sides by ${g}: ${a}:${b} = ${a / g}:${b / g}.`,
        });
      }
      case "percentFind": {
        const base = pick([20, 40, 50, 80, 120, 200]);
        const pct = pick([5, 10, 15, 20, 25, 30]);
        const ans = Math.round((pct / 100) * base);
        return mcqNumber(`${pct}% of ${base} is what number?`, ans, Math.max(6, ans * 0.4), `(${pct}/100) × ${base} = ${ans}.`);
      }
      case "negative": {
        const a = randInt(-20, 20), b = randInt(-20, 20);
        const op = pick(["+", "−"]);
        const ans = op === "+" ? a + b : a - b;
        return mcqNumber(`${a} ${op} (${b}) = ?`, ans, 8, `${a} ${op} (${b}) = ${ans}.`, { allowNegative: true });
      }
      case "algebra": {
        const x = randInt(2, 15), a = randInt(2, 9), b = randInt(1, 20);
        const c = a * x + b;
        return mcqNumber(`Solve for x: ${a}x + ${b} = ${c}`, x, 5, `${a}x = ${c} − ${b} = ${c - b}, so x = ${(c - b)}/${a} = ${x}.`);
      }
      case "mean": {
        const nums = Array.from({ length: 4 }, () => randInt(2, 20));
        const sum = nums.reduce((s, n) => s + n, 0);
        const mean = sum / nums.length;
        if (!Number.isInteger(mean)) return gradeSixMath(allowedKinds);
        return mcqNumber(`Find the mean (average) of: ${nums.join(", ")}`, mean, 4, `Sum = ${sum}, ÷ ${nums.length} numbers = ${mean}.`);
      }
      case "exponentOps": {
        const base = randInt(2, 5), sq = base * base;
        const c = randInt(2, 10);
        const ans = sq + c;
        return mcqNumber(`${base}² + ${c} = ?`, ans, 6, `${base}² = ${sq}, then ${sq} + ${c} = ${ans}.`);
      }
    }
  }

  function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

  const MATH_GENERATORS = { 3: gradeThreeMath, 4: gradeFourMath, 5: gradeFiveMath, 6: gradeSixMath };

  const MATH_TOPICS = {
    3: [
      { id: "numbers", name: "Addition, Subtraction & Comparing", emoji: "➕", kinds: ["add", "sub", "compare"] },
      { id: "multiplication", name: "Multiplication", emoji: "✖️", kinds: ["mul"] },
      { id: "applications", name: "Word Problems, Fractions & Time", emoji: "🧩", kinds: ["wordAdd", "wordSub", "half", "timeAdd"] },
    ],
    4: [
      { id: "mult_div", name: "Multiplication & Division", emoji: "✖️", kinds: ["mul2", "div"] },
      { id: "fractions", name: "Fractions", emoji: "🍰", kinds: ["equivFrac", "greaterFrac"] },
      { id: "measurement", name: "Rounding, Area & Word Problems", emoji: "📐", kinds: ["round", "area", "wordMulti"] },
    ],
    5: [
      { id: "decimals", name: "Decimals", emoji: "🔢", kinds: ["decAdd", "decSub"] },
      { id: "fractions", name: "Fractions", emoji: "🍰", kinds: ["fracAddSame", "fracSimplify"] },
      { id: "advanced", name: "Percentages, Order of Operations & Geometry", emoji: "📊", kinds: ["percentOf", "orderOps", "perimeter"] },
    ],
    6: [
      { id: "ratios_percent", name: "Ratios & Percentages", emoji: "⚖️", kinds: ["ratio", "percentFind"] },
      { id: "algebra_negative", name: "Negative Numbers & Algebra", emoji: "🧮", kinds: ["negative", "algebra"] },
      { id: "data_exponents", name: "Statistics & Exponents", emoji: "📈", kinds: ["mean", "exponentOps"] },
    ],
  };

  function getMathQuestions(grade, count, allowedKinds) {
    const out = [];
    const seenText = new Set();
    let guard = 0;
    while (out.length < count && guard < count * 20) {
      guard++;
      const q = MATH_GENERATORS[grade](allowedKinds);
      if (q && !seenText.has(q.text)) {
        seenText.add(q.text);
        out.push(q);
      }
    }
    return out;
  }

  function getMathTopicQuestions(grade, topicId, count) {
    const topic = (MATH_TOPICS[grade] || []).find(t => t.id === topicId);
    if (!topic) return [];
    return getMathQuestions(grade, count, topic.kinds);
  }

  // ================= ENGLISH (curated) =================
  // options[0] is always the correct answer (shuffled at finalize time)
  // topic: "grammar" | "vocabulary" | "reading"

  const ENGLISH_RAW = {
    3: [
      { topic: "grammar", text: "Which word is a NOUN?", options: ["dog", "run", "quickly", "blue"], explanation: "A noun names a person, place, animal, or thing — 'dog' is an animal." },
      { topic: "grammar", text: "Which word is a VERB (an action word)?", options: ["jump", "happy", "table", "soft"], explanation: "'Jump' describes an action." },
      { topic: "grammar", text: "What is the plural of 'box'?", options: ["boxes", "boxs", "boxies", "box"], explanation: "Words ending in -x add -es: box → boxes." },
      { topic: "vocabulary", text: "Choose the synonym (same meaning) for 'happy'.", options: ["glad", "sad", "tired", "angry"], explanation: "'Glad' means the same as 'happy'." },
      { topic: "vocabulary", text: "Choose the antonym (opposite) of 'big'.", options: ["small", "large", "huge", "tall"], explanation: "'Small' is the opposite of 'big'." },
      { topic: "grammar", text: "Which sentence ends with the correct punctuation? 'Where is my hat___'", options: ["Where is my hat?", "Where is my hat.", "Where is my hat!", "Where is my hat,"], explanation: "A question needs a question mark." },
      { topic: "grammar", text: "What is the contraction for 'do not'?", options: ["don't", "dont't", "doesn't", "don'nt"], explanation: "'Do not' shortens to 'don't'." },
      { topic: "vocabulary", text: "Which word rhymes with 'cat'?", options: ["hat", "cup", "dog", "run"], explanation: "'Hat' rhymes with 'cat'." },
      { topic: "vocabulary", text: "Choose the correctly spelled word.", options: ["friend", "freind", "frend", "friand"], explanation: "'Friend' is the correct spelling — remember 'i before e'." },
      { topic: "grammar", text: "'The cat sat on the ___.' Which word fits best?", options: ["mat", "sing", "quickly", "blue"], explanation: "'Mat' is a noun that fits the sentence." },
      { topic: "grammar", text: "Which word is an ADJECTIVE (describes a noun)?", options: ["fluffy", "run", "table", "sing"], explanation: "'Fluffy' describes what something is like." },
      { topic: "grammar", text: "What is the plural of 'child'?", options: ["children", "childs", "childes", "child"], explanation: "'Child' has an irregular plural: children." },
      { topic: "reading", text: "Read: 'Mia has three red apples.' How many apples does Mia have?", options: ["three", "two", "four", "five"], explanation: "The passage says 'three red apples'." },
      { topic: "vocabulary", text: "Which word means the same as 'small'?", options: ["tiny", "giant", "wide", "tall"], explanation: "'Tiny' means the same as 'small'." },
      { topic: "grammar", text: "Which is a complete sentence?", options: ["The dog runs fast.", "Runs fast the.", "Dog the fast.", "Fast runs."], explanation: "'The dog runs fast.' has a subject and a verb in the right order." },
      { topic: "reading", text: "Read: 'Tom has a red ball. He likes to play with his dog in the park.' What does Tom play with?", options: ["a red ball", "a blue kite", "a toy car", "a book"], explanation: "The passage says Tom 'has a red ball' and plays with it." },
      { topic: "reading", text: "Read: 'The sun was shining, so Mia wore her sunglasses.' Why did Mia wear sunglasses?", options: ["because the sun was shining", "because it was raining", "because it was nighttime", "because she was cold"], explanation: "The word 'so' shows the reason: the sun was shining." },
      { topic: "reading", text: "Read: \"Ben's cat is black and white. It likes to sleep all day.\" What color is Ben's cat?", options: ["black and white", "orange and white", "all black", "gray"], explanation: "The passage states the cat is 'black and white'." },
      { topic: "reading", text: "Read: 'Lily planted a seed. After two weeks, a small plant grew.' What grew after two weeks?", options: ["a small plant", "a tall tree", "a flower bed", "nothing grew"], explanation: "The passage says 'a small plant grew' after two weeks." },
    ],
    4: [
      { topic: "grammar", text: "Which word is an ADVERB (describes a verb)?", options: ["quickly", "happy", "dog", "jump"], explanation: "'Quickly' tells HOW the action happens." },
      { topic: "vocabulary", text: "Choose the correct homophone: 'I can ___ the birds singing.'", options: ["hear", "here", "hair", "heir"], explanation: "'Hear' means to listen; 'here' means a place." },
      { topic: "grammar", text: "Which word is a PRONOUN?", options: ["she", "table", "green", "walk"], explanation: "'She' replaces a person's name." },
      { topic: "grammar", text: "What is the correct comparative form? 'This box is ___ than that one.'", options: ["bigger", "big", "biggest", "more big"], explanation: "Comparative form of 'big' is 'bigger'." },
      { topic: "vocabulary", text: "Which word means the opposite of 'ancient'?", options: ["modern", "old", "historic", "aged"], explanation: "'Modern' is the opposite of 'ancient'." },
      { topic: "vocabulary", text: "Choose the compound word.", options: ["sunflower", "running", "happily", "quickest"], explanation: "'Sunflower' is made of two words: sun + flower." },
      { topic: "vocabulary", text: "What does the prefix 'un-' usually mean?", options: ["not", "again", "before", "very"], explanation: "'Un-' means 'not' — e.g. unhappy = not happy." },
      { topic: "grammar", text: "Which sentence has correct subject-verb agreement?", options: ["The boys play soccer.", "The boys plays soccer.", "The boy play soccer.", "The boys is play soccer."], explanation: "Plural subject 'boys' takes the verb 'play'." },
      { topic: "vocabulary", text: "Choose the synonym for 'enormous'.", options: ["huge", "tiny", "narrow", "quiet"], explanation: "'Huge' means the same as 'enormous'." },
      { topic: "grammar", text: "What is the plural of 'leaf'?", options: ["leaves", "leafs", "leafes", "leaf"], explanation: "'Leaf' changes to 'leaves' in the plural." },
      { topic: "vocabulary", text: "Which word has a silent letter? 'knee'", options: ["knee (silent k)", "there is no silent letter", "silent e only", "silent n"], explanation: "The 'k' in 'knee' is silent." },
      { topic: "reading", text: "Read: 'Jamal ran to school because he was late.' Why did Jamal run?", options: ["because he was late", "because he was tired", "because it was raining", "because he liked running"], explanation: "The sentence gives the reason: 'because he was late'." },
      { topic: "vocabulary", text: "Which suffix means 'full of'?", options: ["-ful", "-less", "-er", "-ing"], explanation: "'-ful' means full of, like 'joyful' = full of joy." },
      { topic: "vocabulary", text: "Choose the correctly spelled word.", options: ["because", "becuase", "beacause", "becouse"], explanation: "'Because' is the correct spelling." },
      { topic: "grammar", text: "Which word is a preposition?", options: ["under", "jump", "green", "quickly"], explanation: "'Under' shows position/location." },
      { topic: "reading", text: "Read: 'Maria forgot her umbrella. When it started to rain, she ran to the bus stop.' Why did Maria run to the bus stop?", options: ["to stay dry from the rain", "to catch her friend", "to buy an umbrella", "because she was late for school"], explanation: "She ran to the bus stop to avoid getting wet in the rain." },
      { topic: "reading", text: "Read: 'The team practiced every day for a month. On game day, they won the championship.' Why did the team probably win?", options: ["because they practiced every day", "because the other team quit", "because it was sunny", "because they had new uniforms"], explanation: "Daily practice for a month is given as the reason for their success." },
      { topic: "reading", text: "Read: 'DJ was hungry after school, so he made himself a sandwich.' What did DJ do because he was hungry?", options: ["he made a sandwich", "he took a nap", "he did his homework", "he went outside to play"], explanation: "The word 'so' connects his hunger to making a sandwich." },
      { topic: "reading", text: "Read: 'The library was quiet except for the soft sound of turning pages.' What made the library not completely silent?", options: ["the sound of turning pages", "people talking loudly", "music playing", "a ringing phone"], explanation: "The passage says the only sound was pages turning." },
    ],
    5: [
      { topic: "vocabulary", text: "'The classroom was a zoo.' This sentence is an example of...", options: ["a metaphor", "a simile", "alliteration", "a synonym"], explanation: "A metaphor compares two things WITHOUT using 'like' or 'as'." },
      { topic: "vocabulary", text: "'Her smile was as bright as the sun.' This is an example of...", options: ["a simile", "a metaphor", "an idiom", "a pronoun"], explanation: "A simile compares using 'like' or 'as'." },
      { topic: "vocabulary", text: "What does the idiom 'raining cats and dogs' mean?", options: ["raining very heavily", "animals falling from the sky", "a light drizzle", "a sunny day"], explanation: "It's an idiom meaning very heavy rain." },
      { topic: "vocabulary", text: "Use context: 'The famished dog ate quickly.' What does 'famished' most likely mean?", options: ["very hungry", "very tired", "very happy", "very loud"], explanation: "Context clue 'ate quickly' suggests the dog was very hungry." },
      { topic: "vocabulary", text: "Which word means the same as 'enormous'?", options: ["gigantic", "miniature", "average", "narrow"], explanation: "'Gigantic' is a synonym of 'enormous'." },
      { topic: "vocabulary", text: "What is the root word in 'unbelievable'?", options: ["believe", "un", "able", "un-believe"], explanation: "'Believe' is the base/root word." },
      { topic: "grammar", text: "Choose the sentence with correct comma usage.", options: ["I bought apples, bananas, and grapes.", "I bought apples bananas, and grapes.", "I bought, apples bananas and grapes.", "I bought apples, bananas and, grapes."], explanation: "Commas separate items in a list, including before 'and' (Oxford comma)." },
      { topic: "grammar", text: "Which verb tense is used in: 'She had already left when I arrived'?", options: ["past perfect", "present tense", "future tense", "present continuous"], explanation: "'Had left' is past perfect tense." },
      { topic: "vocabulary", text: "What does the prefix 'mis-' mean?", options: ["wrongly", "again", "before", "with"], explanation: "'Mis-' means wrongly, as in 'misspell'." },
      { topic: "reading", text: "Read: 'Although it was raining, Ana went for a run.' What can you infer about Ana?", options: ["She doesn't mind running in the rain", "She hates the rain", "She stayed inside", "She was afraid of the rain"], explanation: "Since she ran despite the rain, she doesn't mind it." },
      { topic: "vocabulary", text: "Which word is a synonym for 'brave'?", options: ["courageous", "fearful", "shy", "weak"], explanation: "'Courageous' means the same as 'brave'." },
      { topic: "grammar", text: "Choose the correctly punctuated sentence.", options: ["\"I'm ready,\" said Leo.", "I'm ready, said Leo.", "\"I'm ready said Leo.\"", "I'm ready said, Leo."], explanation: "Quotation marks surround spoken words, with punctuation inside them." },
      { topic: "vocabulary", text: "What is the antonym of 'transparent'?", options: ["opaque", "clear", "see-through", "glassy"], explanation: "'Opaque' means you cannot see through it — the opposite of transparent." },
      { topic: "vocabulary", text: "Which sentence uses a metaphor?", options: ["Time is a thief.", "Time flies like an arrow.", "The clock ticked loudly.", "It was almost midnight."], explanation: "'Time is a thief' compares two things directly, without 'like' or 'as'." },
      { topic: "vocabulary", text: "What is the suffix in the word 'careless'?", options: ["-less", "-care", "-ness", "-ful"], explanation: "'-less' means without, so careless = without care." },
      { topic: "grammar", text: "Choose the sentence with the correct verb tense: 'By next week, I ___ my project.'", options: ["will have finished", "finished", "finishes", "finishing"], explanation: "Future perfect tense: 'will have' + past participle describes something finished by a future point." },
      { topic: "grammar", text: "Which sentence uses the correct plural possessive?", options: ["The dogs' toys were everywhere.", "The dog's toys' were everywhere.", "The dogs toys were everywhere.", "The dog toys' were everywhere."], explanation: "\"Dogs'\" (plural possessive) shows the toys belong to more than one dog." },
      { topic: "reading", text: "Read: 'Even though Maya practiced for hours, she still made mistakes. Afterward, she smiled and said, \"I'll do better next time.\"' What does this show about Maya?", options: ["She has a positive attitude and doesn't give up", "She wants to quit piano", "She is angry at herself", "She never makes mistakes"], explanation: "Smiling and planning to improve shows a positive, persistent attitude." },
      { topic: "reading", text: "Read: 'The volunteers spent their Saturday cleaning up the beach, filling twelve bags with trash.' What is the passage mainly about?", options: ["volunteers working together to clean a beach", "a fun day at the beach", "people collecting seashells", "a beach that closed for the day"], explanation: "The main idea is the volunteers' cleanup effort." },
    ],
    6: [
      { topic: "reading", text: "What is the main idea of a passage about bees pollinating flowers to help fruit grow?", options: ["Bees play an important role in helping plants grow", "Bees only make honey", "Flowers don't need bees", "Fruit grows without help"], explanation: "The main idea sums up the passage's central point." },
      { topic: "vocabulary", text: "Which word has a POSITIVE connotation for 'thin'?", options: ["slender", "skinny", "scrawny", "bony"], explanation: "'Slender' sounds more positive than the other words, though they share a meaning." },
      { topic: "grammar", text: "Choose the sentence written in PASSIVE voice.", options: ["The cake was baked by Mia.", "Mia baked the cake.", "Mia is baking a cake.", "Mia will bake a cake."], explanation: "In passive voice, the subject receives the action: 'the cake was baked'." },
      { topic: "vocabulary", text: "What literary device is used in 'Peter Piper picked a peck of pickled peppers'?", options: ["alliteration", "metaphor", "simile", "personification"], explanation: "Alliteration repeats the same starting sound." },
      { topic: "vocabulary", text: "'The wind whispered through the trees.' This is an example of...", options: ["personification", "simile", "hyperbole", "onomatopoeia"], explanation: "Giving human traits (whispering) to wind is personification." },
      { topic: "grammar", text: "Which clause is an INDEPENDENT clause?", options: ["She finished her homework.", "Because she was tired", "Although it rained", "While he waited"], explanation: "An independent clause can stand alone as a complete sentence." },
      { topic: "grammar", text: "Choose the correctly punctuated sentence using a semicolon.", options: ["I love reading; it relaxes me.", "I love reading, it relaxes me.", "I love reading it relaxes me;", "I love; reading it relaxes me."], explanation: "A semicolon can join two related independent clauses." },
      { topic: "vocabulary", text: "What is the tone of a story described as 'gloomy, silent, and cold'?", options: ["somber/eerie", "cheerful", "excited", "playful"], explanation: "Words like gloomy and cold create a somber, eerie tone." },
      { topic: "vocabulary", text: "What does 'hyperbole' mean?", options: ["an extreme exaggeration", "a direct comparison", "a repeated sound", "a true statement"], explanation: "Hyperbole is exaggeration for effect, e.g. 'I've told you a million times.'" },
      { topic: "vocabulary", text: "Choose the word that is a synonym for 'ambiguous'.", options: ["unclear", "obvious", "certain", "precise"], explanation: "'Ambiguous' means unclear or open to more than one meaning." },
      { topic: "grammar", text: "Which sentence uses correct subject-verb agreement?", options: ["Each of the students has a book.", "Each of the students have a book.", "Each of the student has a book.", "Each of the students having a book."], explanation: "'Each' is singular, so it takes 'has'." },
      { topic: "vocabulary", text: "What is the denotation (literal meaning) of 'snake' as opposed to its connotation?", options: ["a legless reptile", "a sneaky, untrustworthy person", "danger", "evil"], explanation: "Denotation is the dictionary/literal meaning; the others are connotations." },
      { topic: "grammar", text: "Identify the dependent clause: 'Because it was late, we went home.'", options: ["Because it was late", "we went home", "it was late, we", "we went home."], explanation: "'Because it was late' cannot stand alone — it depends on the rest of the sentence." },
      { topic: "vocabulary", text: "Which word best replaces 'said' to show a character is scared?", options: ["stammered", "announced", "declared", "stated"], explanation: "'Stammered' suggests nervousness or fear while speaking." },
      { topic: "reading", text: "What is the purpose of a thesis statement in an essay?", options: ["to state the main argument or point", "to list random facts", "to end the essay", "to describe the author"], explanation: "A thesis statement presents the essay's central argument." },
      { topic: "reading", text: "Read: 'Solar and wind power don't run out and produce little pollution, but they can be more expensive to set up than traditional power plants.' What is the main idea?", options: ["Renewable energy has benefits and drawbacks", "Solar power is always cheaper", "Wind power causes pollution", "Traditional power plants are always better"], explanation: "The passage presents both an advantage and a disadvantage of renewable energy." },
      { topic: "reading", text: "Read: 'Despite losing the first two games, the coach told players to focus on effort and teamwork. By season's end, they won the championship.' What lesson does this suggest?", options: ["Persistence and effort can lead to success", "Winning the first game is most important", "Coaches don't affect a team's results", "Teamwork doesn't matter as much as talent"], explanation: "The team's turnaround shows that persistence and effort paid off." },
      { topic: "reading", text: "Read: 'The old bridge had been closed for repairs for six months, forcing commuters to take a longer route to work.' What is the most likely effect of the bridge closing?", options: ["Commuters had longer travel times", "Traffic completely stopped in the city", "The bridge was never used again", "Commuters stopped going to work"], explanation: "The passage directly states commuters had to take a longer route." },
    ],
  };

  // ================= SCIENCE (curated) =================
  // topic: "life_science" | "earth_science" | "physical_science"

  const SCIENCE_RAW = {
    3: [
      { topic: "life_science", text: "What do plants need to make their own food?", options: ["sunlight, water, and air", "only soil", "only water", "darkness and water"], explanation: "Plants use sunlight, water, and air (carbon dioxide) to make food via photosynthesis." },
      { topic: "life_science", text: "Which of these is a MAMMAL?", options: ["dolphin", "frog", "snake", "eagle"], explanation: "Dolphins are mammals — they breathe air and feed their babies milk." },
      { topic: "physical_science", text: "What are the three states of matter?", options: ["solid, liquid, gas", "hot, cold, warm", "big, medium, small", "wet, dry, damp"], explanation: "Matter exists as solid, liquid, or gas." },
      { topic: "life_science", text: "Which body part do you use to SMELL?", options: ["nose", "eyes", "ears", "tongue"], explanation: "The nose is the organ used for smelling." },
      { topic: "life_science", text: "What is the first stage of a butterfly's life cycle?", options: ["egg", "caterpillar", "chrysalis", "butterfly"], explanation: "A butterfly's life cycle begins as an egg." },
      { topic: "physical_science", text: "Which of these is a simple machine?", options: ["lever", "computer", "car engine", "television"], explanation: "A lever is one of the six simple machines." },
      { topic: "earth_science", text: "What do we call water falling from clouds?", options: ["rain", "steam", "ice", "fog"], explanation: "Rain is liquid water falling from clouds." },
      { topic: "life_science", text: "Which part of a plant absorbs water from the soil?", options: ["roots", "leaves", "petals", "stem"], explanation: "Roots absorb water and nutrients from the soil." },
      { topic: "life_science", text: "Which animal is a REPTILE?", options: ["lizard", "cat", "whale", "sparrow"], explanation: "Lizards are reptiles — cold-blooded and scaly." },
      { topic: "physical_science", text: "What happens to water when it freezes?", options: ["it becomes solid ice", "it becomes gas", "it disappears", "it becomes warmer"], explanation: "Freezing turns liquid water into solid ice." },
      { topic: "life_science", text: "Which sense organ lets you HEAR?", options: ["ears", "nose", "skin", "tongue"], explanation: "Ears are used for hearing sound." },
      { topic: "earth_science", text: "What is the sun mainly made of?", options: ["hot gases", "rock", "water", "ice"], explanation: "The sun is a giant ball of hot, glowing gases." },
      { topic: "earth_science", text: "Which of these describes WEATHER, not climate?", options: ["It is raining today", "This region is usually dry", "Deserts are hot year-round", "Winters here are cold"], explanation: "Weather is what's happening right now; climate is the long-term pattern." },
      { topic: "life_science", text: "What do we call animals that only eat plants?", options: ["herbivores", "carnivores", "omnivores", "predators"], explanation: "Herbivores eat only plants." },
      { topic: "physical_science", text: "Which material is a good CONDUCTOR of heat?", options: ["metal", "wood", "plastic", "rubber"], explanation: "Metal conducts (carries) heat well." },
      { topic: "earth_science", text: "What do we call the layer of air surrounding the Earth?", options: ["the atmosphere", "the ocean", "the core", "the crust"], explanation: "The atmosphere is the blanket of air surrounding Earth." },
      { topic: "earth_science", text: "Which season usually comes right after winter?", options: ["spring", "summer", "fall", "another winter"], explanation: "The seasons repeat in order: winter, spring, summer, fall." },
      { topic: "physical_science", text: "Which of these is a LIQUID at room temperature?", options: ["water", "ice", "rock", "wood"], explanation: "Water is a liquid at room temperature; ice is its solid form." },
    ],
    4: [
      { topic: "life_science", text: "In a food chain, what do we call an animal that eats other animals?", options: ["carnivore", "producer", "decomposer", "herbivore"], explanation: "A carnivore eats other animals for food." },
      { topic: "life_science", text: "What is the source of energy for almost all food chains?", options: ["the sun", "the moon", "soil", "wind"], explanation: "The sun provides energy that plants use to grow, starting the food chain." },
      { topic: "earth_science", text: "Which type of rock forms from cooled lava or magma?", options: ["igneous", "sedimentary", "metamorphic", "mineral"], explanation: "Igneous rock forms when melted rock cools and hardens." },
      { topic: "earth_science", text: "What is the process where water evaporates, forms clouds, and falls as rain called?", options: ["the water cycle", "the food chain", "photosynthesis", "erosion"], explanation: "This continuous process is called the water cycle." },
      { topic: "physical_science", text: "What force pulls objects toward the Earth?", options: ["gravity", "friction", "magnetism", "electricity"], explanation: "Gravity pulls objects toward the Earth's center." },
      { topic: "physical_science", text: "Which of these is a RENEWABLE energy source?", options: ["solar power", "coal", "natural gas", "oil"], explanation: "Solar power comes from the sun and won't run out." },
      { topic: "life_science", text: "What do decomposers do in an ecosystem?", options: ["break down dead plants and animals", "produce their own food", "hunt other animals", "give off oxygen only"], explanation: "Decomposers break down dead material and return nutrients to soil." },
      { topic: "physical_science", text: "Which simple machine is a ramp?", options: ["inclined plane", "lever", "pulley", "wheel and axle"], explanation: "A ramp is an inclined plane, a flat surface set at an angle." },
      { topic: "physical_science", text: "What is friction?", options: ["a force that slows down moving objects", "a type of energy source", "a state of matter", "a kind of rock"], explanation: "Friction is a force that resists motion between surfaces." },
      { topic: "life_science", text: "Which organ pumps blood through the human body?", options: ["heart", "lungs", "stomach", "brain"], explanation: "The heart pumps blood through the circulatory system." },
      { topic: "physical_science", text: "What do magnets attract?", options: ["certain metals like iron", "wood", "plastic", "paper"], explanation: "Magnets attract magnetic metals such as iron and steel." },
      { topic: "life_science", text: "What is an ecosystem?", options: ["living things and their environment interacting together", "only the plants in an area", "only the animals in an area", "a type of rock formation"], explanation: "An ecosystem includes living things and their physical environment." },
      { topic: "physical_science", text: "Which of these best conducts electricity?", options: ["copper wire", "rubber band", "wooden stick", "glass rod"], explanation: "Copper is a metal and conducts electricity well." },
      { topic: "earth_science", text: "What causes day and night on Earth?", options: ["Earth rotating on its axis", "the moon blocking the sun", "Earth orbiting the sun", "clouds covering the sun"], explanation: "Earth's rotation on its axis causes day and night." },
      { topic: "earth_science", text: "Which type of rock is formed from layers of sediment pressed together?", options: ["sedimentary", "igneous", "metamorphic", "volcanic"], explanation: "Sedimentary rock forms from compressed layers of sediment." },
      { topic: "earth_science", text: "What causes the tides in the ocean?", options: ["the pull of the moon's gravity", "the wind blowing", "fish swimming", "boats moving"], explanation: "The moon's gravity pulls on Earth's oceans, causing tides." },
    ],
    5: [
      { topic: "earth_science", text: "Which planet is known as the Red Planet?", options: ["Mars", "Venus", "Jupiter", "Saturn"], explanation: "Mars appears red due to iron oxide (rust) on its surface." },
      { topic: "earth_science", text: "What is the correct order of planets from the sun (starting closest)?", options: ["Mercury, Venus, Earth, Mars", "Venus, Mercury, Earth, Mars", "Earth, Mercury, Venus, Mars", "Mercury, Earth, Venus, Mars"], explanation: "Mercury is closest to the sun, followed by Venus, Earth, then Mars." },
      { topic: "life_science", text: "Which organ system includes the stomach and intestines?", options: ["digestive system", "circulatory system", "respiratory system", "nervous system"], explanation: "The digestive system breaks down food, including the stomach and intestines." },
      { topic: "life_science", text: "What gas do plants release during photosynthesis?", options: ["oxygen", "carbon dioxide", "nitrogen", "hydrogen"], explanation: "Plants release oxygen as a byproduct of photosynthesis." },
      { topic: "physical_science", text: "Mixing sand and water creates a...", options: ["mixture", "solution", "new element", "chemical compound"], explanation: "Sand doesn't dissolve in water, so it forms a mixture, not a solution." },
      { topic: "physical_science", text: "Which is an example of a CHEMICAL change?", options: ["burning wood", "melting ice", "tearing paper", "crushing a can"], explanation: "Burning creates new substances (ash, smoke) — a chemical change." },
      { topic: "life_science", text: "What is an adaptation?", options: ["a trait that helps an organism survive in its environment", "a type of rock", "a stage of the water cycle", "a kind of food chain"], explanation: "Adaptations are features that help living things survive." },
      { topic: "life_science", text: "Which blood vessels carry blood AWAY from the heart?", options: ["arteries", "veins", "capillaries", "nerves"], explanation: "Arteries carry oxygen-rich blood away from the heart." },
      { topic: "physical_science", text: "Salt dissolving in water creates a...", options: ["solution", "mixture only, not dissolved", "new solid", "gas"], explanation: "When salt fully dissolves, it forms a solution." },
      { topic: "earth_science", text: "What do we call the layer of gases surrounding Earth?", options: ["atmosphere", "biosphere", "lithosphere", "hydrosphere"], explanation: "The atmosphere is the layer of gases surrounding Earth." },
      { topic: "life_science", text: "Which part of the human body is part of the RESPIRATORY system?", options: ["lungs", "stomach", "kidneys", "liver"], explanation: "Lungs are the main organs of the respiratory system." },
      { topic: "life_science", text: "Why do desert plants like cacti have thick, waxy stems?", options: ["to store water and reduce water loss", "to attract more insects", "to grow taller than other plants", "to produce more flowers"], explanation: "Thick, waxy stems help desert plants conserve water." },
      { topic: "earth_science", text: "What is the moon's gravity compared to Earth's?", options: ["weaker than Earth's", "stronger than Earth's", "exactly the same", "the moon has no gravity"], explanation: "The moon's gravity is about 1/6th of Earth's." },
      { topic: "physical_science", text: "Which is a PHYSICAL change, not a chemical one?", options: ["freezing water into ice", "rusting iron", "burning paper", "baking a cake"], explanation: "Freezing changes the state of water but not its chemical makeup." },
      { topic: "life_science", text: "What is the main function of red blood cells?", options: ["carry oxygen through the body", "fight infections", "digest food", "send nerve signals"], explanation: "Red blood cells carry oxygen throughout the body." },
      { topic: "earth_science", text: "Why does the Moon appear to change shape throughout the month (phases)?", options: ["We see different amounts of its sunlit side as it orbits Earth", "The Moon changes size", "Clouds cover part of the Moon", "The Moon spins very fast"], explanation: "Moon phases happen because we see different portions of its sunlit half as it orbits Earth." },
      { topic: "physical_science", text: "What state of matter has a definite shape and volume?", options: ["solid", "liquid", "gas", "plasma"], explanation: "A solid keeps both its shape and volume." },
    ],
    6: [
      { topic: "life_science", text: "What is the basic unit of life?", options: ["the cell", "the atom", "the organ", "the tissue"], explanation: "The cell is the basic building block of all living things." },
      { topic: "life_science", text: "Which structure is found in PLANT cells but NOT animal cells?", options: ["cell wall", "nucleus", "cytoplasm", "cell membrane"], explanation: "Plant cells have a rigid cell wall; animal cells do not." },
      { topic: "earth_science", text: "What are the three main layers of the Earth?", options: ["crust, mantle, core", "crust, ocean, sky", "surface, magma, rock", "soil, rock, lava"], explanation: "Earth is made of the crust, mantle, and core." },
      { topic: "earth_science", text: "What causes earthquakes?", options: ["movement of tectonic plates", "strong winds", "ocean tides", "volcanic ash only"], explanation: "Earthquakes happen when tectonic plates shift or collide." },
      { topic: "physical_science", text: "In the scientific method, what comes right after forming a hypothesis?", options: ["testing it with an experiment", "writing a conclusion", "publishing results", "asking a new question"], explanation: "After a hypothesis, scientists design and run an experiment to test it." },
      { topic: "physical_science", text: "Which is an example of energy transforming from one form to another?", options: ["a battery powering a flashlight (chemical to light energy)", "a rock sitting still", "water staying frozen", "a book on a shelf"], explanation: "A battery converts stored chemical energy into light (and heat) energy." },
      { topic: "life_science", text: "What is a biome?", options: ["a large region with a distinct climate and ecosystem", "a single living cell", "a type of rock", "a single species of animal"], explanation: "A biome is a large natural area with its own climate and living things, like a rainforest or desert." },
      { topic: "life_science", text: "How are living things classified into groups, from broad to specific?", options: ["kingdom, phylum, class, order, family, genus, species", "species, genus, family, kingdom", "kingdom, species, phylum", "class, kingdom, order"], explanation: "Taxonomy organizes life from broad (kingdom) to specific (species)." },
      { topic: "physical_science", text: "What is the process by which heat moves through a metal spoon in hot soup?", options: ["conduction", "convection", "radiation", "evaporation"], explanation: "Conduction transfers heat through direct contact, like along a metal spoon." },
      { topic: "earth_science", text: "Which layer of the Earth is mostly liquid metal?", options: ["outer core", "crust", "mantle", "inner core"], explanation: "The outer core is made of liquid molten metal, mainly iron and nickel." },
      { topic: "life_science", text: "What do we call organisms that make their own food using sunlight?", options: ["producers", "consumers", "decomposers", "predators"], explanation: "Producers, like plants, make their own food through photosynthesis." },
      { topic: "physical_science", text: "What is the independent variable in an experiment?", options: ["the factor the scientist deliberately changes", "the factor that is measured as a result", "a variable kept constant", "the conclusion of the experiment"], explanation: "The independent variable is what the scientist changes on purpose." },
      { topic: "earth_science", text: "Which best describes plate tectonics?", options: ["Earth's crust is broken into moving plates", "the Earth is a single solid piece", "only oceans move, not land", "plates only exist under mountains"], explanation: "Earth's crust is divided into plates that slowly move over time." },
      { topic: "life_science", text: "What is the powerhouse of the cell that produces energy?", options: ["mitochondria", "nucleus", "ribosome", "chloroplast"], explanation: "Mitochondria convert nutrients into usable energy for the cell." },
      { topic: "physical_science", text: "Which is an example of convection?", options: ["warm air rising and cool air sinking in a room", "heat moving through a solid metal rod", "sunlight warming your skin", "an ice cube melting"], explanation: "Convection is heat transfer through the movement of fluids like air or water." },
      { topic: "earth_science", text: "What is the difference between weathering and erosion?", options: ["Weathering breaks rock down; erosion moves the pieces away", "They are exactly the same process", "Erosion only happens underwater", "Weathering only happens in deserts"], explanation: "Weathering breaks down rock in place; erosion transports the broken pieces elsewhere." },
    ],
  };

  const ENGLISH_TOPICS_META = [
    { id: "grammar", name: "Grammar", emoji: "📝" },
    { id: "vocabulary", name: "Vocabulary & Word Play", emoji: "🧩" },
    { id: "reading", name: "Reading Comprehension", emoji: "📖" },
  ];
  const SCIENCE_TOPICS_META = [
    { id: "life_science", name: "Life Science", emoji: "🌱" },
    { id: "earth_science", name: "Earth Science", emoji: "🌍" },
    { id: "physical_science", name: "Physical Science", emoji: "⚙️" },
  ];

  function getCuratedQuestions(rawMap, grade, count) {
    const list = shuffle(rawMap[grade] || []).slice(0, count);
    return list.map(finalize);
  }
  function getCuratedTopicQuestions(rawMap, grade, topicId, count) {
    const pool = (rawMap[grade] || []).filter(q => q.topic === topicId);
    const list = shuffle(pool).slice(0, count);
    return list.map(finalize);
  }

  function getEnglishQuestions(grade, count) {
    return getCuratedQuestions(ENGLISH_RAW, grade, count);
  }
  function getScienceQuestions(grade, count) {
    return getCuratedQuestions(SCIENCE_RAW, grade, count);
  }
  function getEnglishTopicQuestions(grade, topicId, count) {
    return getCuratedTopicQuestions(ENGLISH_RAW, grade, topicId, count);
  }
  function getScienceTopicQuestions(grade, topicId, count) {
    return getCuratedTopicQuestions(SCIENCE_RAW, grade, topicId, count);
  }

  // ================= TOPICS (unified lookup) =================

  function getTopics(subject, grade) {
    if (subject === "math") return MATH_TOPICS[grade] || [];
    if (subject === "english") return ENGLISH_TOPICS_META;
    if (subject === "science") return SCIENCE_TOPICS_META;
    return [];
  }

  function getTopicQuestions(subject, grade, topicId, count) {
    if (subject === "math") return getMathTopicQuestions(grade, topicId, count);
    if (subject === "english") return getEnglishTopicQuestions(grade, topicId, count);
    if (subject === "science") return getScienceTopicQuestions(grade, topicId, count);
    return [];
  }

  // ================= LESSONS =================
  // LESSONS[subject][grade][topicId] = { title, emoji, intro, points:[...], example:{problem, solution} }

  const LESSONS = {
    math: {
      3: {
        numbers: {
          title: "Adding, Subtracting & Comparing Numbers", emoji: "➕",
          intro: "Addition puts numbers together, subtraction takes numbers apart, and comparing tells us which number is bigger.",
          points: [
            "Line up the digits by place value (ones under ones, tens under tens) before adding or subtracting.",
            "Addition: start from the ones column and add, carrying over into the tens if the sum is 10 or more.",
            "Subtraction: if the top digit is smaller than the bottom digit, borrow 1 ten from the next column.",
            "To compare two numbers, look at the digit farthest to the left first — the bigger digit there wins.",
          ],
          example: { problem: "Add 47 + 28.", solution: "7+8=15, write 5 carry 1. 4+2+1=7. Answer: 75." },
        },
        multiplication: {
          title: "Multiplication Tables", emoji: "✖️",
          intro: "Multiplication is a fast way to add the same number over and over.",
          points: [
            "3 × 4 means '3 groups of 4' — you can also think of it as 4+4+4.",
            "Learning your times tables (1–10) by heart makes multiplication much faster.",
            "Multiplication is commutative: 3 × 4 gives the same answer as 4 × 3.",
            "Skip counting (2, 4, 6, 8…) helps you see the patterns in each times table.",
          ],
          example: { problem: "What is 6 × 7?", solution: "6 groups of 7: 7+7+7+7+7+7 = 42." },
        },
        applications: {
          title: "Word Problems, Fractions & Time", emoji: "🧩",
          intro: "This topic mixes careful reading with math — plus a first look at fractions and clocks.",
          points: [
            "In word problems, decide: am I combining amounts (add) or taking some away (subtract)?",
            "'Half' of a number means splitting it into 2 equal groups — divide by 2.",
            "On a clock, adding hours means counting forward around the clock face.",
            "Re-read the question at the end to check you answered exactly what was asked.",
          ],
          example: { problem: "Sam has 18 stickers and gives away 6. How many are left?", solution: "18 − 6 = 12 stickers left." },
        },
      },
      4: {
        mult_div: {
          title: "Multiplication & Division", emoji: "✖️",
          intro: "Multiplication and division are opposites — division 'undoes' multiplication.",
          points: [
            "For bigger multiplication (like 23 × 6), multiply the ones first, then the tens, then add.",
            "Division answers: 'how many groups of this size fit inside the total?'",
            "Check a division answer by multiplying it back: if 24 ÷ 6 = 4, then 4 × 6 should equal 24.",
            "Some divisions leave a remainder — an amount left over that doesn't make a full group.",
          ],
          example: { problem: "36 ÷ 4 = ?", solution: "4 × 9 = 36, so 36 ÷ 4 = 9." },
        },
        fractions: {
          title: "Fractions", emoji: "🍰",
          intro: "A fraction shows a part of a whole, written as a top number (numerator) over a bottom number (denominator).",
          points: [
            "The denominator tells how many equal pieces the whole is cut into; the numerator tells how many you have.",
            "Equivalent fractions look different but represent the same amount — multiply top and bottom by the same number.",
            "To compare fractions, it helps to picture them as slices of the same-size pizza.",
            "A fraction close to 1 (like 5/6) is close to a whole; one close to 0 (like 1/8) is a small part.",
          ],
          example: { problem: "Find a fraction equivalent to 2/3.", solution: "Multiply top and bottom by 2: 2×2/3×2 = 4/6." },
        },
        measurement: {
          title: "Rounding, Area & Word Problems", emoji: "📐",
          intro: "Rounding estimates numbers, area measures the space inside a shape, and word problems test it all together.",
          points: [
            "To round to the nearest 10, check the ones digit: 5 or more rounds up, 4 or less rounds down.",
            "Area of a rectangle = length × width — always measured in square units, like cm².",
            "In multi-step word problems, solve one small piece at a time instead of all at once.",
            "Estimating your answer first helps you catch mistakes.",
          ],
          example: { problem: "Find the area of a rectangle 8 cm by 5 cm.", solution: "Area = length × width = 8 × 5 = 40 cm²." },
        },
      },
      5: {
        decimals: {
          title: "Decimals", emoji: "🔢",
          intro: "Decimals are another way to write fractions, using place value after a decimal point.",
          points: [
            "The first digit after the decimal point is tenths, the second is hundredths.",
            "Line up the decimal points before adding or subtracting, just like lining up ones and tens.",
            "Adding a zero at the end of a decimal (3.5 = 3.50) doesn't change its value.",
            "Decimals and fractions describe the same idea: 0.5 is the same amount as 1/2.",
          ],
          example: { problem: "3.4 + 2.7 = ?", solution: "Line up the decimals: 3.4 + 2.7 = 6.1." },
        },
        fractions: {
          title: "Fractions", emoji: "🍰",
          intro: "At this level, you'll add fractions and simplify them to their lowest terms.",
          points: [
            "When denominators match, just add (or subtract) the numerators and keep the denominator.",
            "To simplify, divide the top and bottom by their greatest common factor until you can't anymore.",
            "A fraction is in 'lowest terms' when the numerator and denominator share no common factor besides 1.",
            "Simplifying doesn't change the value of the fraction — it just makes it easier to work with.",
          ],
          example: { problem: "Simplify 6/8.", solution: "6 and 8 share a factor of 2: 6÷2/8÷2 = 3/4." },
        },
        advanced: {
          title: "Percentages, Order of Operations & Geometry", emoji: "📊",
          intro: "Percent means 'out of 100', order of operations tells you what to calculate first, and perimeter measures the distance around a shape.",
          points: [
            "To find a percent of a number, turn the percent into a decimal first: 25% = 0.25.",
            "Order of operations: do multiplication and division before addition and subtraction (left to right).",
            "Perimeter of a rectangle = 2 × (length + width) — adding up all four sides.",
            "Parentheses always come first, no matter what other operations are in the problem.",
          ],
          example: { problem: "10 + 2 × 5 = ?", solution: "Multiply first: 2 × 5 = 10. Then add: 10 + 10 = 20." },
        },
      },
      6: {
        ratios_percent: {
          title: "Ratios & Percentages", emoji: "⚖️",
          intro: "Ratios compare two amounts, and percentages are a special type of ratio out of 100.",
          points: [
            "A ratio like 4:6 compares two quantities — simplify it using the greatest common factor, just like a fraction.",
            "'Percent of' problems: change the percent to a decimal and multiply — 20% of 50 means 0.20 × 50.",
            "Ratios and fractions are related: the ratio 1:2 is the same relationship as the fraction 1/2.",
            "Keep a ratio's order consistent with the order mentioned in the problem.",
          ],
          example: { problem: "Simplify the ratio 8:12.", solution: "Both share a factor of 4: 8÷4 : 12÷4 = 2:3." },
        },
        algebra_negative: {
          title: "Negative Numbers & Algebra", emoji: "🧮",
          intro: "Negative numbers extend the number line below zero, and algebra uses letters to stand for unknown numbers.",
          points: [
            "Adding a negative number is the same as subtracting: 5 + (−3) = 5 − 3 = 2.",
            "Subtracting a negative number is the same as adding: 5 − (−3) = 5 + 3 = 8.",
            "In an equation like 3x + 4 = 19, 'solve for x' means getting x alone using inverse operations.",
            "Whatever you do to one side of an equation, you must do to the other side too.",
          ],
          example: { problem: "Solve for x: 2x + 3 = 11.", solution: "Subtract 3: 2x = 8. Divide by 2: x = 4." },
        },
        data_exponents: {
          title: "Statistics & Exponents", emoji: "📈",
          intro: "The mean is a way to summarize a set of numbers, and exponents are shorthand for repeated multiplication.",
          points: [
            "The mean (average) = the sum of all the numbers divided by how many numbers there are.",
            "An exponent tells how many times to multiply a number by itself: 4² means 4 × 4, not 4 × 2.",
            "'Squared' means an exponent of 2; 'cubed' means an exponent of 3.",
            "In mixed problems, calculate the exponent before doing addition or subtraction.",
          ],
          example: { problem: "Find the mean of 4, 8, 6, 2.", solution: "Sum = 20, divide by 4 numbers: 20 ÷ 4 = 5." },
        },
      },
    },
    english: {
      3: {
        grammar: {
          title: "Grammar Basics", emoji: "📝",
          intro: "Grammar is the set of rules that helps our sentences make sense.",
          points: [
            "A noun names a person, place, animal, or thing (dog, park, teacher).",
            "A verb is an action word — it tells what someone or something does (run, jump, sing).",
            "An adjective describes a noun, telling what it's like (fluffy, red, tall).",
            "Every complete sentence needs a subject (who/what) and a verb (what they do).",
          ],
          example: { problem: "Is 'The fluffy dog barks loudly.' a complete sentence?", solution: "Yes — 'dog' is the subject, 'barks' is the verb, and 'fluffy'/'loudly' describe them." },
        },
        vocabulary: {
          title: "Vocabulary & Word Play", emoji: "🧩",
          intro: "Building your vocabulary means learning new words and how they relate to each other.",
          points: [
            "Synonyms are words that mean almost the same thing (happy/glad).",
            "Antonyms are words that mean the opposite (big/small).",
            "Rhyming words end with the same sound (cat/hat) — this helps with spelling too.",
            "When you learn a new word, try using it in your own sentence to remember it.",
          ],
          example: { problem: "What's a synonym for 'happy'?", solution: "'Glad' — it means almost the same thing as 'happy'." },
        },
        reading: {
          title: "Reading Comprehension", emoji: "📖",
          intro: "Reading comprehension means understanding what you read, not just saying the words.",
          points: [
            "Read slowly and picture what's happening in your mind as you go.",
            "Look for key details: who is in the story, what happens, and why.",
            "If asked 'why', search the passage for a reason — it's often right there in the text.",
            "Re-reading a tricky sentence is a great strategy, not a sign you did something wrong!",
          ],
          example: { problem: "\"Ben's cat is black and white.\" What color is Ben's cat?", solution: "Find the detail in the sentence: black and white." },
        },
      },
      4: {
        grammar: {
          title: "Grammar: Parts of Speech & Agreement", emoji: "📝",
          intro: "This year you'll dig deeper into how words work together in a sentence.",
          points: [
            "An adverb describes a verb and often ends in -ly, telling how something happens (quickly, softly).",
            "A pronoun (he, she, it, they) takes the place of a noun so we don't repeat names.",
            "Subject-verb agreement: a singular subject needs a singular verb, a plural subject needs a plural verb.",
            "A preposition (under, over, on, before) shows where or when something is happening.",
          ],
          example: { problem: "Which is correct: 'The boys plays' or 'The boys play'?", solution: "'The boys play' — the plural subject 'boys' needs the plural verb 'play'." },
        },
        vocabulary: {
          title: "Vocabulary: Word Parts & Meaning", emoji: "🧩",
          intro: "Learning how words are built helps you figure out meanings you've never seen before.",
          points: [
            "A prefix is added to the beginning of a word and changes its meaning (un- means 'not').",
            "A suffix is added to the end of a word (-ful means 'full of', as in joyful).",
            "A compound word joins two smaller words together (sun + flower = sunflower).",
            "Homophones sound the same but have different spellings and meanings (hear/here).",
          ],
          example: { problem: "What does 'unhappy' mean, using the prefix 'un-'?", solution: "'Un-' means 'not', so unhappy means 'not happy'." },
        },
        reading: {
          title: "Reading Comprehension", emoji: "📖",
          intro: "At this level, comprehension questions often ask you to figure out WHY something happened.",
          points: [
            "Look for cause-and-effect: one thing in the story often causes another to happen.",
            "Clue words like 'because', 'so', and 'since' point you toward the reason for an event.",
            "If asked what a character will probably do next, use passage details as evidence.",
            "It's okay to go back and reread the passage before answering — good readers do that.",
          ],
          example: { problem: "'It started to rain, so Maria ran to the bus stop.' Why did Maria run?", solution: "The word 'so' signals the reason: because it started to rain." },
        },
      },
      5: {
        grammar: {
          title: "Grammar: Sentences & Punctuation", emoji: "📝",
          intro: "Good grammar makes your writing clear and easy for others to follow.",
          points: [
            "Use commas to separate items in a list, including before 'and' in the last item.",
            "Verb tense tells us when something happens — past perfect ('had left') is before another past event.",
            "Quotation marks wrap around exactly what someone said, with punctuation placed inside them.",
            "A plural possessive (dogs') shows something belongs to more than one — apostrophe after the 's'.",
          ],
          example: { problem: "\"I'm ready,\" said Leo. Where do the quotation marks go?", solution: "Around Leo's exact words: \"I'm ready,\" — with the comma inside the quotes." },
        },
        vocabulary: {
          title: "Vocabulary & Figurative Language", emoji: "🧩",
          intro: "Writers often use figurative language to paint a picture with words instead of stating things plainly.",
          points: [
            "A simile compares two things using 'like' or 'as' (brave as a lion).",
            "A metaphor compares two things directly, without 'like' or 'as' (time is a thief).",
            "An idiom is a phrase that doesn't mean exactly what its words say (raining cats and dogs).",
            "Context clues are hints in the surrounding sentence that help you guess a new word's meaning.",
          ],
          example: { problem: "'Her smile was as bright as the sun.' Simile or metaphor?", solution: "Simile — it uses the word 'as' to compare two things." },
        },
        reading: {
          title: "Reading Comprehension: Making Inferences", emoji: "📖",
          intro: "An inference is a smart guess you make using clues from the text plus what you already know.",
          points: [
            "The answer to an inference question usually isn't stated directly — connect the dots.",
            "Pay attention to a character's actions and words; they reveal what a character is like.",
            "Ask: 'What does this detail suggest, even though it isn't said outright?'",
            "Support your inference with evidence from the passage.",
          ],
          example: { problem: "'Although it was raining, Ana went for a run.' What can you infer about Ana?", solution: "Since she ran despite the rain, you can infer she doesn't mind running in bad weather." },
        },
      },
      6: {
        grammar: {
          title: "Grammar: Clauses & Sentence Structure", emoji: "📝",
          intro: "Understanding clauses helps you build more varied and interesting sentences.",
          points: [
            "An independent clause can stand alone as a complete sentence (She finished her homework).",
            "A dependent clause cannot stand alone — it depends on the rest of the sentence (Because she was tired...).",
            "A semicolon can join two related independent clauses without a word like 'and'.",
            "In passive voice, the subject receives the action (The cake was baked by Mia) rather than doing it.",
          ],
          example: { problem: "Is 'Because it was late' a complete sentence?", solution: "No — it's a dependent clause; it needs more, like 'Because it was late, we went home.'" },
        },
        vocabulary: {
          title: "Vocabulary: Tone, Connotation & Literary Devices", emoji: "🧩",
          intro: "Advanced vocabulary work is about the feelings and effects words create, not just their dictionary meaning.",
          points: [
            "Denotation is a word's literal dictionary meaning; connotation is the feeling attached to it.",
            "Alliteration repeats the same starting sound in nearby words (Peter Piper picked...).",
            "Personification gives human qualities to something non-human (the wind whispered).",
            "Hyperbole is an extreme exaggeration used for effect, not meant to be taken literally.",
          ],
          example: { problem: "'The wind whispered through the trees.' What device is this?", solution: "Personification — wind can't literally whisper, but it's given a human action." },
        },
        reading: {
          title: "Reading Comprehension: Main Idea & Theme", emoji: "📖",
          intro: "At this level, you'll identify the big-picture point of a passage, not just small details.",
          points: [
            "The main idea is the central point the whole passage makes — everything else supports it.",
            "A thesis statement in an essay states the writer's main argument, usually near the beginning.",
            "Tone is the author's attitude, shown through word choice (gloomy, playful, serious).",
            "To find the main idea, ask: 'What is this passage mostly trying to tell me?'",
          ],
          example: { problem: "A passage explains how bees help flowers grow fruit. What's the main idea?", solution: "Bees play an important role in helping plants grow — that's the point every detail supports." },
        },
      },
    },
    science: {
      3: {
        life_science: {
          title: "Living Things", emoji: "🌱",
          intro: "Life science is the study of living things — plants, animals, and how they grow and survive.",
          points: [
            "Animals are grouped by traits: mammals feed babies milk, reptiles are cold-blooded and scaly.",
            "Plants need sunlight, water, and air to grow and make their own food.",
            "Many animals go through a life cycle, like a butterfly changing from egg to caterpillar to adult.",
            "Herbivores eat only plants, carnivores eat only animals, and omnivores eat both.",
          ],
          example: { problem: "Is a dolphin a mammal or a fish?", solution: "A mammal — dolphins breathe air and feed their babies milk." },
        },
        earth_science: {
          title: "Earth & Weather", emoji: "🌍",
          intro: "Earth science looks at our planet — its air, water, weather, and the sky above us.",
          points: [
            "The atmosphere is the layer of air surrounding Earth that we breathe.",
            "Weather is what's happening right now; climate is the usual pattern over a long time.",
            "Rain happens when water falls from clouds back down to the ground.",
            "The seasons repeat in the same order every year: winter, spring, summer, fall.",
          ],
          example: { problem: "Is 'it's raining today' weather or climate?", solution: "Weather — it describes what's happening right now, not a long-term pattern." },
        },
        physical_science: {
          title: "Matter & Machines", emoji: "⚙️",
          intro: "Physical science explores matter (what things are made of) and simple machines that make work easier.",
          points: [
            "Matter comes in three main states: solid, liquid, and gas.",
            "Water freezes into solid ice when cold, and melts back into liquid when warm.",
            "Metal is a good conductor of heat, meaning heat moves through it easily.",
            "A lever is a simple machine — a bar that pivots on a point to help lift or move things.",
          ],
          example: { problem: "What happens to water when it freezes?", solution: "It changes from a liquid into a solid — ice." },
        },
      },
      4: {
        life_science: {
          title: "Ecosystems & Food Chains", emoji: "🌱",
          intro: "Living things depend on each other and their environment through food chains and ecosystems.",
          points: [
            "An ecosystem is all the living things in an area interacting with their environment.",
            "In a food chain, energy starts with the sun, moves to plants (producers), then to animals.",
            "Decomposers break down dead plants and animals and return nutrients to the soil.",
            "The heart pumps blood, delivering the oxygen and nutrients living things need.",
          ],
          example: { problem: "What is the original source of energy for almost all food chains?", solution: "The sun — plants use its energy to grow, and that energy passes up the food chain." },
        },
        earth_science: {
          title: "Rocks, Water & Earth's Movements", emoji: "🌍",
          intro: "Earth is always changing — through rock formation, the water cycle, and its own spin and orbit.",
          points: [
            "Igneous rock forms when melted rock (lava or magma) cools and hardens.",
            "Sedimentary rock forms when layers of sediment are pressed together over time.",
            "The water cycle: water evaporates, forms clouds, and falls back down as rain.",
            "Earth's rotation causes day and night; the moon's gravity causes ocean tides.",
          ],
          example: { problem: "What forms when melted rock cools and hardens?", solution: "Igneous rock." },
        },
        physical_science: {
          title: "Forces & Energy", emoji: "⚙️",
          intro: "Physical science this year covers forces that push and pull, plus different sources of energy.",
          points: [
            "Gravity is the force that pulls objects toward the Earth.",
            "Friction is a force that slows down objects rubbing against each other.",
            "Renewable energy sources, like solar power, won't run out; fossil fuels will.",
            "Magnets attract certain metals, like iron and steel, but not wood or plastic.",
          ],
          example: { problem: "What force pulls a dropped ball toward the ground?", solution: "Gravity." },
        },
      },
      5: {
        life_science: {
          title: "Body Systems & Adaptations", emoji: "🌱",
          intro: "Your body is made of systems working together, and living things have special features that help them survive.",
          points: [
            "The digestive system (stomach, intestines) breaks down food for energy.",
            "The respiratory system (lungs) brings in oxygen; the circulatory system moves blood around.",
            "Photosynthesis is how plants use sunlight to make food, releasing oxygen as a byproduct.",
            "An adaptation is a feature that helps a living thing survive, like a cactus's water-storing stem.",
          ],
          example: { problem: "What gas do plants release during photosynthesis?", solution: "Oxygen." },
        },
        earth_science: {
          title: "Space & Our Atmosphere", emoji: "🌍",
          intro: "This topic zooms out to explore the planets, the moon, and the air surrounding Earth.",
          points: [
            "The planets in order from the sun start with Mercury, then Venus, Earth, and Mars.",
            "Mars is called the 'Red Planet' because iron oxide (rust) covers its surface.",
            "The atmosphere is the layer of gases surrounding Earth that we breathe and that protects us.",
            "The Moon's phases happen because we see different amounts of its sunlit side as it orbits Earth.",
          ],
          example: { problem: "Which planet is known as the Red Planet?", solution: "Mars — its surface is covered in iron oxide, which looks red." },
        },
        physical_science: {
          title: "Matter & Changes", emoji: "⚙️",
          intro: "Matter can mix, dissolve, and change — sometimes in ways you can undo, and sometimes not.",
          points: [
            "A mixture (like sand and water) combines substances that don't chemically bond and can be separated.",
            "A solution (like salt water) is a mixture where one substance fully dissolves into another.",
            "A physical change (like freezing water) changes form but not the substance — often reversible.",
            "A chemical change (like burning wood) creates a new substance and usually can't be undone.",
          ],
          example: { problem: "Is freezing water a physical or chemical change?", solution: "Physical — it's still water, just solid; melting it back reverses the change." },
        },
      },
      6: {
        life_science: {
          title: "Cells & Classification", emoji: "🌱",
          intro: "All living things are built from cells, and scientists group living things using a classification system.",
          points: [
            "The cell is the basic building block of all living things.",
            "Plant cells have a rigid cell wall for structure; animal cells do not.",
            "Mitochondria are the 'powerhouse' of the cell — they convert nutrients into usable energy.",
            "Taxonomy classifies life from broad to specific: kingdom, phylum, class, order, family, genus, species.",
          ],
          example: { problem: "What structure do plant cells have that animal cells don't?", solution: "A cell wall — it gives the plant cell a rigid structure." },
        },
        earth_science: {
          title: "Earth's Structure & Forces", emoji: "🌍",
          intro: "Earth is built from layers, and powerful forces beneath the surface shape its landscape.",
          points: [
            "Earth has three main layers: the crust (outside), the mantle (middle), and the core (center).",
            "The outer core is made of liquid molten metal, mostly iron and nickel.",
            "Plate tectonics describes how Earth's crust is broken into moving plates.",
            "Earthquakes happen when tectonic plates shift or collide with each other.",
          ],
          example: { problem: "What are Earth's three main layers?", solution: "The crust, mantle, and core." },
        },
        physical_science: {
          title: "Energy, Heat & the Scientific Method", emoji: "⚙️",
          intro: "Physical science this year covers how heat and energy move, plus the process scientists use to test ideas.",
          points: [
            "Conduction transfers heat through direct contact, like heat moving along a metal spoon.",
            "Convection transfers heat through the movement of a fluid, like warm air rising in a room.",
            "In the scientific method, after forming a hypothesis, scientists test it with an experiment.",
            "The independent variable is the one factor a scientist deliberately changes in an experiment.",
          ],
          example: { problem: "How does heat move through a metal spoon sitting in hot soup?", solution: "By conduction — heat transfers through the direct contact of the metal." },
        },
      },
    },
  };

  function getLesson(subject, grade, topicId) {
    return (LESSONS[subject] && LESSONS[subject][grade] && LESSONS[subject][grade][topicId]) || null;
  }

  global.BrainyQuestions = {
    getMathQuestions,
    getEnglishQuestions,
    getScienceQuestions,
    getTopics,
    getTopicQuestions,
    getLesson,
    shuffle,
    randInt,
  };
})(window);
