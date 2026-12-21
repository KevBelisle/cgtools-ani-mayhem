import {
  countRarities,
  rarityAbbreviations,
  type CardGroup,
  type CardGroupKey,
} from "@/game-specific/card-sets";
import { config } from "@/game-specific/config";
import { Box } from "@chakra-ui/react";

/**
 * Compact list of cards with a box to tick next to each one.
 *
 * Never visible on screen: it replaces the rest of the page when printing.
 */
export function PrintChecklist({
  title,
  groups,
  groupBy,
}: {
  title: string;
  groups: CardGroup[];
  groupBy: CardGroupKey;
}) {
  const cards = groups.flatMap((group) => group.cards);
  const summary =
    groupBy === "Type"
      ? countRarities(cards).map(
          ({ rarity, count }) =>
            `${rarityAbbreviations[rarity]} = ${rarity} (${count})`,
        )
      : [];

  return (
    <Box
      display="none"
      _print={{ display: "block" }}
      color="black"
      fontSize="8.5pt"
      lineHeight="1.3"
      css={{
        "& h1": { fontSize: "16pt", fontWeight: "bold" },
        "& h2": {
          fontSize: "10pt",
          fontWeight: "bold",
          borderBottom: "1px solid black",
          marginBottom: "3pt",
          breakAfter: "avoid",
        },
        "& section": { marginBottom: "8pt" },
        "& li": {
          display: "flex",
          alignItems: "baseline",
          gap: "4pt",
          padding: "1pt 0",
          breakInside: "avoid",
        },
        "& .box": {
          flexShrink: 0,
          width: "7pt",
          height: "7pt",
          border: "1px solid black",
        },
        "& .name": { flexGrow: 1 },
        "& .detail": { flexShrink: 0, color: "#444" },
      }}
    >
      <h1>
        {config.gameName} - {title}
      </h1>
      <p>{[`${cards.length} cards`, ...summary].join(" · ")}</p>
      <Box columnCount={3} columnGap="14pt" mt="8pt">
        {groups.map(({ name, cards }) => (
          <section key={name}>
            <h2>
              {name} ({cards.length})
            </h2>
            <ul>
              {cards.map((card) => (
                <li key={card.ImageFile}>
                  <span className="box" />
                  <span className="name">{card.Name}</span>
                  <span className="detail">
                    {groupBy === "Type"
                      ? rarityAbbreviations[card.Rarity]
                      : card.Type}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Box>
    </Box>
  );
}

export default PrintChecklist;
