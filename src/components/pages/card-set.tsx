import { DisplaySelect } from "@/components/search/display-select";
import { DisplayContext } from "@/components/ui/display-provider";
import type { Card } from "@/game-specific/animayhem-schema";
import {
  countRarities,
  describeCounts,
  groupCards,
  type CardGroupKey,
} from "@/game-specific/card-sets";
import { PrintChecklist } from "@/game-specific/display/print-checklist";
import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { memo, useContext, useMemo } from "react";
import { LuPrinter } from "react-icons/lu";

// Memoized, since a set can have hundreds of cards
const CardGrid = memo(({ cards }: { cards: Card[] }) => {
  const [displayOption] = useContext(DisplayContext);
  const DisplayComponent = displayOption.component;

  return (
    <SimpleGrid gap="6" minChildWidth={displayOption.minWidth ?? "450px"}>
      {cards.map((card) => (
        <DisplayComponent
          key={card.ImageFile}
          card={card}
          maxWidth="calc(100vw - 2 * var(--chakra-spacing-4))"
        />
      ))}
    </SimpleGrid>
  );
});

export function CardSetPage({
  title,
  cards,
  groupBy,
}: {
  title: string;
  cards: Card[];
  groupBy: CardGroupKey;
}) {
  const groups = useMemo(() => groupCards(cards, groupBy), [cards, groupBy]);

  // Follows the order of the groups, like the checklist
  const sortedCards = useMemo(
    () => groups.flatMap((group) => group.cards),
    [groups],
  );

  return (
    <>
      <Container
        display="flex"
        py={8}
        gap={8}
        flexDirection="column"
        _print={{ display: "none" }}
      >
        <Box as="header" display="flex" flexDirection="column" gap={4}>
          <Heading
            as="h2"
            size="4xl"
            fontFamily="Auriol, sans-serif"
            textWrap="balance"
          >
            {title}
          </Heading>
          <Text color="fg.muted">
            {describeCounts(
              groupBy === "Type"
                ? countRarities(cards).map(({ rarity, count }) => ({
                    label: rarity.toLowerCase(),
                    count,
                  }))
                : groups.map(({ name, cards }) => ({
                    label: `from ${name}`,
                    count: cards.length,
                  })),
            )}
          </Text>
        </Box>

        <HStack justifyContent="flex-end" wrap="wrap" gap={4}>
          <Button size="sm" variant="surface" onClick={() => window.print()}>
            <LuPrinter /> Print as a checklist
          </Button>
          <HStack>
            <Text fontSize="sm">View as:</Text>
            <DisplaySelect showLabel size="sm" borderRadius={4} />
          </HStack>
        </HStack>

        <CardGrid cards={sortedCards} />
      </Container>

      <PrintChecklist title={title} groups={groups} groupBy={groupBy} />
    </>
  );
}
