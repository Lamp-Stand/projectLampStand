export interface SessionContent {
  todaysJourney: {
    title: string;
    description: string;
    scriptureText: string;
    scriptureReference: string;
    paragraphs: string[];
    thumbnailSrc: string;
  };
  context: {
    title: string;
    paragraphs: string[];
  };
  insight: {
    coreInsight: string;
    title: string;
    paragraphs: string[];
  };
  personalApplication: {
    title: string;
    questions: string[];
  };
  guidedPrayer: {
    title: string;
    prayerText: string;
  };
}

export interface Session {
  number: number;
  title: string;
  isUnlocked: boolean;
  content: SessionContent;
}

export interface PathDetail {
  id: string;
  title: string;
  description: string;
  overview: string;
  thumbnailSrc: string;
  schedule: { day: string; date: number; isCompleted: boolean }[];
  sessions: Session[];
}

export interface JourneyPath {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  thumbnailSrc: string;
}

export const mockPaths: JourneyPath[] = [
  {
    id: "1",
    title: "Trust in Uncertainty",
    description:
      "Grow in understanding God's character through these curated paths",
    durationDays: 7,
    thumbnailSrc: "/sailboat.png",
  },
];

const mockSessionContent: SessionContent = {
  todaysJourney: {
    title: "Finding Stillness",
    description:
      "Finding Stillness invites you to quiet your heart, slow your mind, and become aware of God's steady presence in the midst of life's noise.",
    scriptureText:
      "“Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.”",
    scriptureReference: "Psalm 46:10 (NIV)",
    paragraphs: [
      "When God says, “Be still,” He is inviting you to release your grip on outcomes, on worries, on the need to figure everything out. Stillness is an act of trust. It is choosing to pause long enough to remember that God is both powerful and present—that He holds your story, sees your situation, and is not overwhelmed by what overwhelms you. In stillness, we stop carrying what He has already offered to carry.",
      "As you walk through this session, allow your heart to slow down. Let the noise fall away long enough to hear the truth again: God is near, God is steady, and God is God. Stillness is not weakness; it is the posture that makes room for His peace to settle in your soul.",
    ],
    thumbnailSrc: "/icons/images/Finding_Stillness_1.svg",
  },
  context: {
    title: "Historical & Biblical Backgroud",
    paragraphs: [
      "Psalm 46 was written in a time when God's people were familiar with national turmoil, threats from surrounding nations, and the instability of life in the ancient Near East. This psalm belongs to a collection attributed to the sons of Korah, a Levitical family responsible for worship in the temple. Their writings often reflect deep trust in God's protection during seasons of crisis. Psalm 46 in particular was composed to strengthen the hearts of God's people when everything around them felt unstable—politically, militarily, and emotionally.",
      "The command “Be still” in Hebrew (raphah) does not simply mean “be quiet.” It means to loosen, to let go, to relax your grip. God is speaking into a context of fear and unrest, calling His people not to panic, not to strive, and not to attempt to control what they cannot control. Instead, He directs them to recognize His unmatched power and sovereignty: “Know that I am God.” This is a declaration of divine authority in the middle of human uncertainty.",
      "The psalm also uses vivid imagery—roaring waters, shaking mountains, nations in uproar—to show that even when the world feels chaotic, God stands firm. The message is that true stillness is not found in calm circumstances; it is found in a steady God. Historically, this verse served as an anchor for Israel during times of conflict, reminding them that God, not their circumstances, defined their security.",
    ],
  },
  insight: {
    coreInsight: "God is Compassionate & Gracious",
    title: "What this Reveals About God",
    paragraphs: [
      "The Hebrew word 'rachum' signifies a deep, parental-like womb-compassion. This reveals that God's primary posture towards His creation is one of tender care. It highlights a desire to help those in need, regardless of their merit, showing that His grace is an overflowing extension of His innate nature.",
      "This passage reveals a God who meets His people not with frustration or pressure, but with compassion. Instead of demanding that they be stronger, smarter, or more in control, He invites them to rest—because He understands their fear. His command to “be still” is not a rebuke; it is comfort. It shows a God who sees our striving and gently calls us into His peace.",
    ],
  },
  personalApplication: {
    title: "Formation Questions",
    questions: [
      "What area of your life feels most uncertain right now?",
      "How do you usually respond when you don't have control?",
      "What would it look like to trust God in this situation?",
    ],
  },
  guidedPrayer: {
    title: "Talk to God",
    prayerText:
      "Father, thank You for being my refuge when life feels loud and overwhelming. Teach me what it truly means to be still before You.",
  },
};

export const mockPathDetails: Record<string, PathDetail> = {
  "1": {
    id: "1",
    title: "Trust in Uncertainty",
    description:
      "Learn to rest in God's unchanging character even when the path ahead is unclear or unsettling.",
    overview:
      "This 7-day path is designed to help you rely on God's steady presence and character when life feels unclear or unpredictable.",
    thumbnailSrc: "/icons/images/path_trust_uncertainty.svg",
    schedule: [
      { day: "Mon", date: 3, isCompleted: true },
      { day: "Tue", date: 4, isCompleted: false },
      { day: "Wed", date: 5, isCompleted: true },
      { day: "Thu", date: 6, isCompleted: true },
      { day: "Fri", date: 7, isCompleted: true },
      { day: "Sat", date: 8, isCompleted: true },
      { day: "Sun", date: 9, isCompleted: false },
    ],
    sessions: [
      {
        number: 1,
        title: "God Sees the Path Ahead",
        isUnlocked: true,
        content: mockSessionContent,
      },
      {
        number: 2,
        title: "His Timing Is Never Late",
        isUnlocked: true,
        content: mockSessionContent,
      },
      {
        number: 3,
        title: "Guidance in the Wilderness",
        isUnlocked: true,
        content: mockSessionContent,
      },
      {
        number: 4,
        title: "Finding Stillness",
        isUnlocked: true,
        content: mockSessionContent,
      },
      {
        number: 5,
        title: "Trusting Beyond What You Feel",
        isUnlocked: false,
        content: mockSessionContent,
      },
      {
        number: 6,
        title: "Letting Go of Self-Control",
        isUnlocked: false,
        content: mockSessionContent,
      },
      {
        number: 7,
        title: "Resting in God's Sovereignty",
        isUnlocked: false,
        content: mockSessionContent,
      },
    ],
  },
  "2": {
    id: "2",
    title: "Finding Stillness",
    description:
      "Quiet your heart and become aware of God's steady presence in life's noise.",
    overview: "This 5-day path will help you find stillness.",
    thumbnailSrc: "/icons/images/Finding_Stillness_1.svg",
    schedule: [
      { day: "Mon", date: 1, isCompleted: true },
      { day: "Tue", date: 2, isCompleted: false },
      { day: "Wed", date: 3, isCompleted: false },
      { day: "Thu", date: 4, isCompleted: false },
      { day: "Fri", date: 5, isCompleted: false },
    ],
    sessions: [
      {
        number: 1,
        title: "Finding Stillness",
        isUnlocked: true,
        content: mockSessionContent,
      },
      {
        number: 2,
        title: "Hearing His Voice",
        isUnlocked: false,
        content: mockSessionContent,
      },
      {
        number: 3,
        title: "Resting in Him",
        isUnlocked: false,
        content: mockSessionContent,
      },
      {
        number: 4,
        title: "Peace in Chaos",
        isUnlocked: false,
        content: mockSessionContent,
      },
      {
        number: 5,
        title: "The Joy of Silence",
        isUnlocked: false,
        content: mockSessionContent,
      },
    ],
  },
};
