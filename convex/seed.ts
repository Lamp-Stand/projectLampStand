import { mutation } from "./_generated/server";

/**
 * Seeds the database with all 31 paths (1 live, 30 coming soon)
 * and 7 placeholder sessions for the live path.
 *
 * Run once from the Convex dashboard or CLI:
 *   npx convex run seed:seedPaths
 *
 * Safe to re-run — skips if paths already exist.
 */
export const seedPaths = mutation({
  args: {},
  handler: async (ctx) => {
    const existingPaths = await ctx.db.query("paths").take(1);
    if (existingPaths.length > 0) {
      return { status: "already_seeded", message: "Paths already exist — skipping." };
    }

    // ── Live Path ────────────────────────────────────────────────────────────

    const livePathId = await ctx.db.insert("paths", {
      title: "Trust in Uncertainty",
      description:
        "A 7-day journey for those facing an unclear future. Each day draws you closer to the God who holds what you cannot control.",
      isLive: true,
      totalDays: 7,
      category: "Fear & Anxiety",
    });

    // 7 placeholder sessions — replace titles + add body content when ready
    const sessionTitles = [
      "When You Can't See the Road",
      "The God Who Goes Before",
      "Releasing What You're Holding",
      "In the Middle of the Wait",
      "When Fear Speaks Louder Than Faith",
      "Anchored in the Storm",
      "Surrendered and Still",
    ];

    for (let i = 0; i < 7; i++) {
      await ctx.db.insert("sessions", {
        pathId: livePathId,
        dayNumber: i + 1,
        title: sessionTitles[i],
      });
    }

    // ── Coming Soon Paths ────────────────────────────────────────────────────

    // Fear & Anxiety
    await ctx.db.insert("paths", {
      title: "When Anxiety Won't Quiet Down",
      description: "Finding stillness when your mind refuses to rest.",
      isLive: false, totalDays: 7, category: "Fear & Anxiety",
    });
    await ctx.db.insert("paths", {
      title: "The Weight of What Might Happen",
      description: "A path for those paralysed by worst-case thinking.",
      isLive: false, totalDays: 7, category: "Fear & Anxiety",
    });
    await ctx.db.insert("paths", {
      title: "Fear of Failure",
      description: "Walking with God through the dread of not being enough.",
      isLive: false, totalDays: 7, category: "Fear & Anxiety",
    });
    await ctx.db.insert("paths", {
      title: "Peace That Doesn't Make Sense",
      description: "Learning to receive the peace that surpasses understanding.",
      isLive: false, totalDays: 7, category: "Fear & Anxiety",
    });

    // Loss & Grief
    await ctx.db.insert("paths", {
      title: "Grieving What Was Lost",
      description: "Honest lament and the slow path back to hope.",
      isLive: false, totalDays: 7, category: "Loss & Grief",
    });
    await ctx.db.insert("paths", {
      title: "When Someone You Love Is Gone",
      description: "Walking through bereavement with Scripture as companion.",
      isLive: false, totalDays: 7, category: "Loss & Grief",
    });
    await ctx.db.insert("paths", {
      title: "The Loss of a Dream",
      description: "For when what you hoped for didn't happen.",
      isLive: false, totalDays: 7, category: "Loss & Grief",
    });
    await ctx.db.insert("paths", {
      title: "Letting Go Without Losing Hope",
      description: "Releasing with open hands what you cannot keep.",
      isLive: false, totalDays: 7, category: "Loss & Grief",
    });

    // Identity & Worth
    await ctx.db.insert("paths", {
      title: "You Are Not What You Produce",
      description: "Reclaiming worth that isn't tied to performance.",
      isLive: false, totalDays: 7, category: "Identity & Worth",
    });
    await ctx.db.insert("paths", {
      title: "When You Don't Like Who You See",
      description: "Learning to receive how God sees you.",
      isLive: false, totalDays: 7, category: "Identity & Worth",
    });
    await ctx.db.insert("paths", {
      title: "Comparison and the Quiet War Inside",
      description: "Breaking free from measuring yourself against others.",
      isLive: false, totalDays: 7, category: "Identity & Worth",
    });
    await ctx.db.insert("paths", {
      title: "Rooted in Beloved",
      description: "A deep dive into what it means to be loved by God.",
      isLive: false, totalDays: 7, category: "Identity & Worth",
    });
    await ctx.db.insert("paths", {
      title: "Shame and the Cross",
      description: "Letting the gospel reach the places shame has taken hold.",
      isLive: false, totalDays: 7, category: "Identity & Worth",
    });

    // Faith & Doubt
    await ctx.db.insert("paths", {
      title: "Honest Doubt",
      description: "For those who believe but struggle to believe fully.",
      isLive: false, totalDays: 7, category: "Faith & Doubt",
    });
    await ctx.db.insert("paths", {
      title: "When God Feels Silent",
      description: "A path through spiritual dryness and perceived absence.",
      isLive: false, totalDays: 7, category: "Faith & Doubt",
    });
    await ctx.db.insert("paths", {
      title: "Hard Questions, Honest Faith",
      description: "Holding difficult questions without losing your footing.",
      isLive: false, totalDays: 7, category: "Faith & Doubt",
    });
    await ctx.db.insert("paths", {
      title: "After Deconstruction",
      description: "Finding what remains when old certainties fall away.",
      isLive: false, totalDays: 7, category: "Faith & Doubt",
    });

    // Pressure & Endurance
    await ctx.db.insert("paths", {
      title: "Burnout and the Soul",
      description: "Rest for those who have given everything and have nothing left.",
      isLive: false, totalDays: 7, category: "Pressure & Endurance",
    });
    await ctx.db.insert("paths", {
      title: "Running on Empty",
      description: "Spiritual renewal when your reserves are depleted.",
      isLive: false, totalDays: 7, category: "Pressure & Endurance",
    });
    await ctx.db.insert("paths", {
      title: "When the Pressure Won't Let Up",
      description: "Sustaining faith under sustained strain.",
      isLive: false, totalDays: 7, category: "Pressure & Endurance",
    });
    await ctx.db.insert("paths", {
      title: "Faithful in the Ordinary",
      description: "Finding God in the unglamorous, relentless days.",
      isLive: false, totalDays: 7, category: "Pressure & Endurance",
    });
    await ctx.db.insert("paths", {
      title: "The Long Obedience",
      description: "Staying committed when the results aren't visible yet.",
      isLive: false, totalDays: 7, category: "Pressure & Endurance",
    });

    // Relationships & Community
    await ctx.db.insert("paths", {
      title: "When a Relationship Is Breaking",
      description: "Navigating conflict with honesty and grace.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });
    await ctx.db.insert("paths", {
      title: "Loneliness in the Church",
      description: "For those who feel unseen even in community.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });
    await ctx.db.insert("paths", {
      title: "Forgiveness Is Hard",
      description: "The slow, costly work of releasing what was done to you.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });
    await ctx.db.insert("paths", {
      title: "Marriage Under Strain",
      description: "Seeking God together when togetherness feels difficult.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });
    await ctx.db.insert("paths", {
      title: "Carrying Someone Else's Pain",
      description: "For those who are the support and need support themselves.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });
    await ctx.db.insert("paths", {
      title: "When You Feel Like an Outsider",
      description: "Belonging to God when you don't belong anywhere else.",
      isLive: false, totalDays: 7, category: "Relationships & Community",
    });

    return {
      status: "seeded",
      message: "Seeded 31 paths (1 live, 30 coming soon) and 7 placeholder sessions.",
    };
  },
});
