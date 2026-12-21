import type { Card } from "@/game-specific/animayhem-schema";

// In release order
export const cardSets = ["Demo Set", "Set Zero", "Set One", "Set Two"];

export const rarities = [
  "Common",
  "Uncommon",
  "Rare",
  "Ultra Rare",
  "Promotional",
];

export const rarityAbbreviations: Record<string, string> = {
  Common: "C",
  Uncommon: "U",
  Rare: "R",
  "Ultra Rare": "UR",
  Promotional: "P",
};

// "Set Zero" <-> "set-zero"
export function cardSetSlug(cardSet: string) {
  return cardSet.toLowerCase().replaceAll(" ", "-");
}

export function cardSetFromSlug(slug: string) {
  return cardSets.find((cardSet) => cardSetSlug(cardSet) === slug);
}

export function countRarities(cards: Card[]) {
  return rarities
    .map((rarity) => ({
      rarity,
      count: cards.filter((card) => card.Rarity === rarity).length,
    }))
    .filter(({ count }) => count > 0);
}

export type LabelledCount = { label: string; count: number };

// "305 cards: 129 common, 96 uncommon, 78 rare, 2 promotional."
export function describeCounts(counts: LabelledCount[]) {
  const total = counts.reduce((acc, { count }) => acc + count, 0);
  const breakdown = counts.map(({ label, count }) => `${count} ${label}`);
  return `${total} cards: ${breakdown.join(", ")}.`;
}

export type CardGroupKey = "Set" | "Type";

export type CardGroup = { name: string; cards: Card[] };

// Keeps the order of the cards within each group
export function groupCards(cards: Card[], groupBy: CardGroupKey): CardGroup[] {
  const groups = new Map<string, Card[]>();
  for (const card of cards) {
    const group = groups.get(card[groupBy]);
    if (group) {
      group.push(card);
    } else {
      groups.set(card[groupBy], [card]);
    }
  }

  return Array.from(groups, ([name, cards]) => ({ name, cards })).sort(
    (a, b) =>
      groupBy === "Set"
        ? cardSets.indexOf(a.name) - cardSets.indexOf(b.name)
        : a.name.localeCompare(b.name),
  );
}
