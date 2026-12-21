import { CardSetPage } from "@/components/pages/card-set";
import { lotrCardFromCardBaseQuery } from "@/game-specific/animayhem-schema";
import {
  cardBaseQuery,
  type CardBaseQueryResult,
} from "@/game-specific/database-schema";
import execCompiledQuery from "@/sqljs/exec-compiled-query";
import { createFileRoute } from "@tanstack/react-router";
import { sql } from "kysely";

export const Route = createFileRoute("/sets/promos")({
  component: RouteComponent,

  loader: async ({ context }) => {
    const compiledQuery = cardBaseQuery
      .where("c.Rarity", "=", "Promotional")
      .orderBy("c.Type")
      .orderBy(sql`c.Name collate nocase`)
      .compile();

    const cards = (
      execCompiledQuery(
        compiledQuery,
        context.sqljsDbContext.sqljsDb!,
      ) as CardBaseQueryResult[]
    ).map(lotrCardFromCardBaseQuery);

    return { cards };
  },
});

function RouteComponent() {
  const { cards } = Route.useLoaderData();

  return <CardSetPage title="Promotional Cards" cards={cards} groupBy="Set" />;
}
