import { CustomButtonLink } from "@/components/ui/custom-button-link";
import {
  cardSets,
  cardSetSlug,
  describeCounts,
  rarities,
  type LabelledCount,
} from "@/game-specific/card-sets";
import { kysely } from "@/game-specific/database-schema";
import execCompiledQuery from "@/sqljs/exec-compiled-query";
import { Card, Container, Heading, SimpleGrid } from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LuChevronRight } from "react-icons/lu";

export const Route = createFileRoute("/sets/")({
  component: RouteComponent,

  loader: async ({ context }) => {
    const compiledQuery = kysely
      .selectFrom("cards as c")
      .select((eb) => [
        "c.Set as Set",
        "c.Rarity as Rarity",
        eb.fn.countAll<number>().as("count"),
      ])
      .groupBy(["c.Set", "c.Rarity"])
      .compile();

    return {
      counts: execCompiledQuery(compiledQuery, context.sqljsDbContext.sqljsDb!),
    };
  },
});

function SetCard({
  title,
  counts,
  link,
}: {
  title: string;
  counts: LabelledCount[];
  link: ReactNode;
}) {
  return (
    <Card.Root variant="outline" borderWidth={2}>
      <Card.Body gap="2">
        <Card.Title
          as="h3"
          fontFamily="Auriol, sans-serif"
          fontSize="2xl"
          mb="2"
        >
          {title}
        </Card.Title>
        <Card.Description>{describeCounts(counts)}</Card.Description>
      </Card.Body>
      <Card.Footer justifyContent="flex-end">{link}</Card.Footer>
    </Card.Root>
  );
}

function RouteComponent() {
  const { counts } = Route.useLoaderData();

  return (
    <Container display="flex" py={8} gap={8} flexDirection="column">
      <Heading as="h2" size="4xl" fontFamily="Auriol, sans-serif">
        Card Sets
      </Heading>
      <SimpleGrid gap={4} columns={{ base: 1, md: 2 }}>
        {cardSets.map((cardSet) => (
          <SetCard
            key={cardSet}
            title={cardSet}
            counts={rarities.flatMap((rarity) =>
              counts
                .filter((x) => x.Set === cardSet && x.Rarity === rarity)
                .map(({ count }) => ({ label: rarity.toLowerCase(), count })),
            )}
            link={
              <CustomButtonLink
                to="/sets/$set"
                params={{ set: cardSetSlug(cardSet) }}
                variant="subtle"
              >
                View {cardSet} <LuChevronRight />
              </CustomButtonLink>
            }
          />
        ))}
        <SetCard
          title="Promotional Cards"
          counts={cardSets.flatMap((cardSet) =>
            counts
              .filter((x) => x.Set === cardSet && x.Rarity === "Promotional")
              .map(({ count }) => ({ label: `from ${cardSet}`, count })),
          )}
          link={
            <CustomButtonLink to="/sets/promos" variant="subtle">
              View all promos <LuChevronRight />
            </CustomButtonLink>
          }
        />
      </SimpleGrid>
    </Container>
  );
}
