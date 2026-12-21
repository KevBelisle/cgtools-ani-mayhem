import ControlledInput from "@/components/ui/controlled-input";
import type { Card as GameCard } from "@/game-specific/animayhem-schema";
import {
  Badge,
  Box,
  Container,
  Group,
  IconButton,
  SimpleGrid,
} from "@chakra-ui/react";
import { ReactNode, useNavigate } from "@tanstack/react-router";
import { memo, useCallback, useContext } from "react";
import { LuFilter } from "react-icons/lu";
import { DisplaySelect } from "../search/display-select";
import { LoadMore } from "../search/load-more";
import { OrderSelect } from "../search/sort-select";
import { SearchFilterContext } from "../ui/advanced-filters-provider";
import { DisplayContext } from "../ui/display-provider";

function CardResults({ cards }: { cards: GameCard[] }): ReactNode[] {
  const [displayOption] = useContext(DisplayContext);
  const DisplayComponent = displayOption.component;

  return cards.map((card) => {
    return (
      <DisplayComponent
        key={card.ImageFile}
        card={card}
        maxWidth="calc(100vw - 2 * var(--chakra-spacing-4))"
      />
    );
  });
}

const MemoizedCardResults = memo(CardResults, (prevProps, nextProps) => {
  // Only re-render if the cards array has changed
  return (
    prevProps.cards.length == nextProps.cards.length &&
    prevProps.cards.every(
      (card, index) => card.ImageFile === nextProps.cards[index]?.ImageFile,
    )
  );
});

export const CardSearch = ({
  query,
  setQuery,
  cards,
  totalCards,
  onLoadMore,
}: {
  query: string;
  setQuery: (query: string) => void;
  cards: GameCard[];
  totalCards: number;
  onLoadMore: () => void;
}) => {
  const [displayOption] = useContext(DisplayContext);

  const onChange = useCallback((e: any) => setQuery(e.target.value), []);
  const navigate = useNavigate();

  const [searchFilters] = useContext(SearchFilterContext);
  const activeFiltersCount = searchFilters.filter(
    (filter) => filter.value !== undefined,
  ).length;

  return (
    <Container mb="16">
      <Group attached my={16} width={"100%"}>
        <ControlledInput
          placeholder="Find by title..."
          value={query}
          onChange={onChange}
          size="lg"
          borderColor="sand.500"
          borderWidth={2}
          borderRightWidth={0}
          background="sand.50"
          variant="subtle"
          color="night.900"
        />
        <Box marginInlineEnd={"-2px"}>
          <IconButton
            size="lg"
            borderColor="sand.500"
            borderWidth={2}
            background="sand.100"
            variant="subtle"
            color="night.900"
            _hover={{ background: "sand.200" }}
            borderRadius={0}
            onClick={() =>
              navigate({ to: "/cards/search/advanced", search: { query } })
            }
          >
            {activeFiltersCount == 0 ? (
              <LuFilter />
            ) : (
              <>
                <LuFilter />
                <Badge
                  size="xs"
                  position={"absolute"}
                  top={5}
                  left={6}
                  variant="solid"
                >
                  {activeFiltersCount}
                </Badge>
              </>
            )}
          </IconButton>
        </Box>
        <OrderSelect />
        <DisplaySelect />
      </Group>
      <SimpleGrid gap="6" minChildWidth={displayOption.minWidth ?? "450px"}>
        <MemoizedCardResults cards={cards} />
      </SimpleGrid>
      <LoadMore
        shown={cards.length}
        total={totalCards}
        onLoadMore={onLoadMore}
      />
    </Container>
  );
};
