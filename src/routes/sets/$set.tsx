import { CardSetPage } from "@/components/pages/card-set";
import { NotFound } from "@/components/pages/not-found";
import { lotrCardFromCardBaseQuery } from "@/game-specific/animayhem-schema";
import { cardSetFromSlug } from "@/game-specific/card-sets";
import {
  cardBaseQuery,
  type CardBaseQueryResult,
} from "@/game-specific/database-schema";
import execCompiledQuery from "@/sqljs/exec-compiled-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { sql } from "kysely";

export const Route = createFileRoute("/sets/$set")({
  component: RouteComponent,
  notFoundComponent: () => <NotFound />,

  loader: async ({ params, context }) => {
    const cardSet = cardSetFromSlug(params.set);
    if (!cardSet) throw notFound();

    const compiledQuery = cardBaseQuery
      .where("c.Set", "=", cardSet)
      .orderBy("c.Type")
      .orderBy(sql`c.Name collate nocase`)
      .compile();

    const cards = (
      execCompiledQuery(
        compiledQuery,
        context.sqljsDbContext.sqljsDb!,
      ) as CardBaseQueryResult[]
    ).map(lotrCardFromCardBaseQuery);

    return { cardSet, cards };
  },
});

function RouteComponent() {
  const { cardSet, cards } = Route.useLoaderData();

  return (
    <CardSetPage key={cardSet} title={cardSet} cards={cards} groupBy="Type" />
  );
}
