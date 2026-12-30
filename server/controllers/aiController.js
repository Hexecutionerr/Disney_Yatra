import Package from "../models/Package.js";

const CATEGORY_KEYWORDS = {
  Honeymoon: ["honeymoon", "romantic", "couple", "couples", "anniversary", "love", "candlelight"],
  Adventure: ["adventure", "trek", "hiking", "rafting", "ladakh", "spiti", "paragliding", "thrill", "bike", "expedition", "mountain pass"],
  Family: ["family", "kids", "parents", "children", "group", "safari", "relaxed"],
  Heritage: ["heritage", "fort", "palace", "history", "temple", "culture", "royal", "rajasthan", "varanasi", "agra", "hampi"],
  Beach: ["beach", "coast", "coastal", "island", "sea", "ocean", "goa", "gokarna", "varkala", "lagoon", "sunset"],
  "Hill Station": ["hill", "hills", "mountain", "snow", "valley", "manali", "shimla", "ooty", "darjeeling", "nainital", "gangtok", "misty"],
};

const extractIntent = (message) => {
  const lower = String(message || "").toLowerCase();

  // Extract budget like "under 25000", "20k", "₹15,000", "below 30000"
  let maxBudget = null;
  const kMatch = lower.match(/(?:under|below|max|budget|upto|up to|within)?\s*(?:₹|rs\.?|inr)?\s*(\d{1,3})\s*k\b/);
  const numMatch = lower.match(/(?:under|below|max|budget|upto|up to|within|₹|rs\.?|inr)\s*([\d,]{4,7})/);
  if (kMatch) {
    maxBudget = Number(kMatch[1]) * 1000;
  } else if (numMatch) {
    maxBudget = Number(numMatch[1].replace(/,/g, ""));
  }

  // Extract duration like "5 days", "4 day", "3d"
  let targetDays = null;
  const dayMatch = lower.match(/\b(\d{1,2})\s*(?:days?|nights?|d)\b/);
  if (dayMatch) {
    targetDays = Math.min(30, Math.max(1, Number(dayMatch[1])));
  }

  // Extract matching categories
  const matchedCategories = Object.entries(CATEGORY_KEYWORDS)
    .filter(([, keywords]) => keywords.some((kw) => lower.includes(kw)))
    .map(([category]) => category);

  // Extract destination/title words (ignoring common stop words)
  const stopWords = new Set([
    "i", "me", "my", "want", "need", "show", "find", "plan", "trip", "tour", "package",
    "packages", "travel", "best", "good", "cheap", "budget", "under", "below", "with",
    "for", "from", "to", "in", "of", "and", "or", "a", "an", "the", "days", "day", "night",
    "nights", "suggest", "recommend", "india", "indian", "please", "give", "around", "rs", "inr",
  ]);

  const keywords = lower
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  return { maxBudget, targetDays, matchedCategories, keywords };
};

// Optional Gemini summary enhancement when GEMINI_API_KEY is configured in server/.env
const maybeEnhanceWithGemini = async (query, topPackages, intent) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || topPackages.length === 0) return null;

  try {
    const context = topPackages
      .map(
        (p) =>
          `- ${p.title} (${p.destination}, ${p.category}, ${p.durationDays} days, ₹${p.pricePerPerson})`
      )
      .join("\n");

    const prompt = `You are Disney Yatra's concise luxury travel concierge. A traveler asked: "${query}".
Our live MongoDB database matched these real packages:
${context}

Write a warm, crisp 2-sentence recommendation highlighting why these fit their request (mention INR prices accurately, do not invent packages).`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
};

// @route   POST /api/ai/recommend
// @desc    Smart NLP intent parsing + MongoDB live package ranking recommender
//          (automatically upgrades summary with Gemini if GEMINI_API_KEY is set)
// @access  Public
export const recommendTrips = async (req, res, next) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (message.length < 3) {
      const error = new Error("Please describe your ideal trip (at least 3 characters).");
      error.statusCode = 400;
      return next(error);
    }

    const intent = extractIntent(message);
    const allPackages = await Package.find({ isActive: true }).lean();

    const scored = allPackages
      .map((pkg) => {
        let score = 0;
        const reasons = [];
        const searchable = `${pkg.title} ${pkg.destination} ${pkg.country} ${pkg.category} ${pkg.description}`.toLowerCase();

        if (intent.matchedCategories.includes(pkg.category)) {
          score += 40;
          reasons.push(`Matches ${pkg.category}`);
        }

        const matchedWords = intent.keywords.filter((kw) => searchable.includes(kw));
        if (matchedWords.length > 0) {
          score += Math.min(45, matchedWords.length * 18);
          reasons.push(`Fits "${matchedWords.slice(0, 2).join(", ")}"`);
        }

        if (intent.maxBudget) {
          if (pkg.pricePerPerson <= intent.maxBudget) {
            score += 28;
            reasons.push(`Under ₹${intent.maxBudget.toLocaleString("en-IN")}`);
          } else if (pkg.pricePerPerson <= intent.maxBudget * 1.15) {
            score += 8;
            reasons.push("Slightly above budget");
          } else {
            score -= 12;
          }
        }

        if (intent.targetDays) {
          const diff = Math.abs(pkg.durationDays - intent.targetDays);
          if (diff === 0) {
            score += 25;
            reasons.push(`Exact ${pkg.durationDays}-day trip`);
          } else if (diff === 1) {
            score += 14;
            reasons.push(`Close to ${intent.targetDays} days`);
          }
        }

        if (pkg.isFeatured) {
          score += 5;
        }
        score += Math.min(5, Number(pkg.averageRating || 0));

        const matchPercent = Math.min(99, Math.max(55, Math.round(50 + score * 0.5)));

        return {
          ...pkg,
          _score: score,
          matchPercent,
          matchReasons: reasons.length > 0 ? reasons.slice(0, 3) : ["Popular curated pick"],
        };
      })
      .sort((a, b) => b._score - a._score)
      .slice(0, 4)
      .map(({ _score, ...rest }) => rest);

    const aiReply = await maybeEnhanceWithGemini(message, scored, intent);

    const detectedBits = [];
    if (intent.matchedCategories.length > 0) {
      detectedBits.push(intent.matchedCategories.join(" / "));
    }
    if (intent.targetDays) detectedBits.push(`${intent.targetDays} days`);
    if (intent.maxBudget) detectedBits.push(`under ₹${intent.maxBudget.toLocaleString("en-IN")}`);

    const summary =
      aiReply ||
      (scored.length > 0
        ? `Based on ${
            detectedBits.length > 0 ? `your request (${detectedBits.join(", ")})` : `"${message}"`
          }, here are the top ${scored.length} live packages ranked directly from our MongoDB catalog.`
        : "No active packages are available yet. Please seed packages in MongoDB Atlas.");

    return res.status(200).json({
      success: true,
      data: {
        mode: aiReply ? "gemini-rag" : "smart-intent-mongodb",
        detectedIntent: intent,
        summary,
        recommendations: scored,
      },
    });
  } catch (error) {
    return next(error);
  }
};
