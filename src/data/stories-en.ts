// English editions of the novel-page fields and chapter cards, translated
// faithfully from the Arabic originals in stories.ts. Used as the local
// fallback until the same fields are seeded in Sanity (title/subtitle/
// blurb/about/why/quote/SEO each have an English and an Arabic place in
// the dashboard). Chapter one body English lives in chapter-one-en.ts.
export const storyEn = {
  title: "When Things Lie",
  subtitle: "The Guild of Product Designers",
  sourceBook: "Inspired by The Design of Everyday Things by Don Norman",
  genre: "Mystery and learning",
  blurb:
    "A door that opens neither for pulling nor for pushing. A screen that falls silent after the most important tap. And a man standing far away, writing something about you that you cannot see. Mohammad entered the Guild of Product Designers to pass its tests, but he never asked the most important question: what does the Guild do to those who pass?",
  blurbFull:
    "A door that opens neither for pulling nor for pushing. A screen that falls silent after the most important tap. And a man standing far away, writing something about you that you cannot see. Mohammad entered the Guild of Product Designers to pass its tests. But he never asked the most important question: what does the Guild do to those who pass? Every test leaves a black seal on his wrist. Every black card carries a warning from a name he does not know. And his guide, the short, wide-eyed creature, hides from him more than he teaches him. This is not a story about doors and buttons. Or perhaps it is, and that is the danger.",
  aboutWork:
    "This work is a personal, non-profit effort by **[Sayed Elghanam](https://sayedportfolio.online/)**, inspired by *The Design of Everyday Things* by Don Norman, meant to make the book's ideas easier to grasp for Arabic readers in the form of a story. It is not an official translation of the book, nor a substitute for it, and it does not replace reading the original. All rights to the original book belong to its author and publisher.",
  whyNovel: `I love reading, whether novels, manga, or books, and I love stories that pull you into their world and keep you eager to know what happens next. Novels like *Shadow Slave*, *Reverend Insanity*, and *Lord of the Mysteries* are among the works I enjoyed reading and that shaped my taste in stories.

But when I opened a book about design or user experience to learn from it, I sometimes felt like I was studying a school subject. Too many terms, and explanations that could feel heavy, or like spells, especially if you are still getting to know the field.

That is when an idea came to me: why not present this knowledge the same way we love to read novels? Why not a story with characters, events, and mystery, one you enjoy following while you learn from it at the same time?

That is where the idea of **When Things Lie** began: an attempt to bring together my love of stories and my interest in user experience design, and to present the ideas of *The Design of Everyday Things* by Don Norman in a novel form instead of plain theoretical explanations.

This work is not a translation of the book or a substitute for it, but an attempt to re-present some of its ideas and concepts through fictional events and characters.

This is the beginning of the journey, and I hope you enjoy it, and find in it a different way of learning that keeps you eager to know what happens next.`,
  aboutAuthor: `I am Sayed Elghanam, a UI/UX designer interested in digital product design and user experience. I am developing my skills in design and programming, and working to bring the two together on the path of a **Design Engineer**.

I care about designing clear, easy-to-use digital experiences, and I love learning and sharing the knowledge and experiences I go through on my journey in the field.

You can see my work and projects through [my portfolio](https://sayedportfolio.online/).`,
  seoTitle: "When Things Lie | Stories",
  seoDescription:
    "A door that opens neither for pulling nor for pushing. An Arabic mystery novel inspired by The Design of Everyday Things by Don Norman.",
};

export const authorEn = {
  heading: "Who is Sayed Elghanam?",
  body: storyEn.aboutAuthor,
};

export const chaptersEn: Record<number, { kicker: string; title: string; teaser: string }> = {
  1: { kicker: "Chapter One", title: "The Door That Defeated the Designer", teaser: "A door that opens neither for pulling nor for pushing, and a distant man recording everything." },
  2: { kicker: "Chapter Two", title: "You Pressed the Button... Then What?", teaser: "One tap and a silent screen... and a charge that happens twice." },
  3: { kicker: "Chapter Three", title: "The Room That Makes You Forget", teaser: "A room that takes a piece of memory from everyone who enters." },
  4: { kicker: "Chapter Four", title: "The Constraints That Protect", teaser: "Four doors and a grey button, and constraints that may protect you from yourself." },
  5: { kicker: "Chapter Five", title: "The Trial of Error", teaser: "When a human errs, who is the real accused in the trial?" },
  6: { kicker: "Chapter Six", title: "The Undo Button", teaser: "Some actions never come back, and the undo button has limits." },
  7: { kicker: "Chapter Seven", title: "The Wrong Problem", teaser: "A task that looks easy, but the problem itself may be wrong." },
  8: { kicker: "Chapter Eight", title: "The City of Complexity", teaser: "A whole city of complexity, and a district that never appears on the map." },
  9: { kicker: "Chapter Nine", title: "The Market Shows No Mercy", teaser: "In the market, the one who buys is not always the one who uses." },
  10: { kicker: "Chapter Ten", title: "The Technology Paradox", teaser: "A house that runs itself, and technology that promises comfort and asks a price." },
  11: { kicker: "Chapter Eleven", title: "The Mind Beneath the Surface", teaser: "Behind the transparent wall, mind and emotion fight for the lead." },
  12: { kicker: "Chapter Twelve", title: "The Memory Library", teaser: "A number evaporates from memory, and an archive rewrites itself." },
  13: { kicker: "Chapter Thirteen", title: "When Design Stops You From Erring", teaser: "When design stops you from making the mistake before it happens." },
  14: { kicker: "Chapter Fourteen", title: "Anatomy of Slips and Mistakes", teaser: "A precise dissection of slips and mistakes inside the courtroom." },
  15: { kicker: "Chapter Fifteen", title: "The Design Process in Reality", teaser: "A promise before Thursday, and the first solution falls before reality." },
  16: { kicker: "Chapter Sixteen", title: "The Future and the Designer's Responsibility", teaser: "Harvest Day approaches, and the designer's responsibility is on the line." },
};
