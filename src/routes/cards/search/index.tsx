import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { CardSearch } from "@/components/pages/card-search";
import { PAGE_SIZE, useLoadMore } from "@/components/search/use-load-more";
import {
  Card,
  lotrCardFromCardBaseQuery,
} from "@/game-specific/animayhem-schema";
import {
  cardBaseQuery,
  CardBaseQueryResult,
} from "@/game-specific/database-schema";
import execCompiledQuery from "@/sqljs/exec-compiled-query";
import { SqljsDbContext } from "@/sqljs/sqljs-provider";
import { sql } from "kysely";
import { useCallback, useContext, useState } from "react";
import type { Database } from "sql.js";

type TitleSearch = {
  query: string;
};

// Loads the full details of the given cards, in the same order
function loadCards(ids: string[], db: Database): Card[] {
  const compiledQuery = cardBaseQuery.where("c.ImageFile", "in", ids).compile();
  const queryResults = execCompiledQuery(compiledQuery, db);

  const cardsById = new Map(
    (queryResults as CardBaseQueryResult[])
      .map(lotrCardFromCardBaseQuery)
      .map((card) => [card.ImageFile, card]),
  );

  return ids.map((id) => cardsById.get(id)!);
}

export const Route = createFileRoute("/cards/search/")({
  component: CardSearchRouteComponent,

  validateSearch: (search: Record<string, unknown>): TitleSearch => {
    return {
      query: search.query as string,
    };
  },
  loaderDeps: ({ search: { query } }) => ({ query }),
  staleTime: 0,
  preloadStaleTime: 0,

  loader: async ({ context, deps: { query: titleSearch } }) => {
    const searchFilters = context.searchFilterContext[0];
    const sortOrder = context.sortOrderContext[0];

    let filteredQuery = cardBaseQuery;

    for (const filter of Object.values(searchFilters)) {
      const frontColumn = `c.${filter.id}` as keyof CardBaseQueryResult;

      switch (filter.type) {
        case "input":
          if (filter.value) {
            filteredQuery = filteredQuery.where((eb) =>
              eb(frontColumn, "like", `%${filter.value}%`),
            );
          }
          break;

        case "multiselect":
          if (filter.value) {
            filteredQuery = filteredQuery.where((eb) => {
              return eb.or(filter.value!.map((v) => eb(frontColumn, "=", v)));
            });
          }
          break;
      }
    }

    if (titleSearch) {
      filteredQuery = filteredQuery.where((eb) =>
        eb("c.Name", "like", `%${titleSearch}%`),
      );
    }

    if (sortOrder === "Random") {
      filteredQuery = filteredQuery.orderBy(sql`random()`);
    } else {
      const sortColumn = `c.${String(sortOrder)}` as keyof CardBaseQueryResult;
      filteredQuery = filteredQuery.orderBy(sortColumn, (ob) =>
        ob.asc().nullsLast(),
      );
    }

    // Only fetch the ids of all the matches: card details are loaded one page
    // at a time, which keeps searches fast on large databases
    const compiledQuery = filteredQuery
      .clearSelect()
      .select("c.ImageFile as id")
      .compile();

    const db = context.sqljsDbContext.sqljsDb!;
    const cardIds = execCompiledQuery(compiledQuery, db).map(({ id }) => id);

    return {
      cardIds,
      firstPage: loadCards(cardIds.slice(0, PAGE_SIZE), db),
    };
  },
});

function debounce(fn: Function, ms = 300) {
  let timeoutId: ReturnType<typeof setTimeout>;
  return function (this: any, ...args: any[]) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), ms);
  };
}

function CardSearchRouteComponent() {
  const { query: urlQuery } = Route.useSearch();
  const [query, setQuery] = useState(urlQuery);
  const { cardIds, firstPage } = Route.useLoaderData();
  const { sqljsDb } = useContext(SqljsDbContext);
  const { items: cards, loadMore } = useLoadMore(
    cardIds,
    firstPage,
    useCallback((ids: string[]) => loadCards(ids, sqljsDb!), [sqljsDb]),
  );
  const navigate = useNavigate({ from: Route.fullPath });

  const debouncedNavigate = debounce(navigate, 300);

  // Immediately setQuery in local state
  // and then navigate after a delay to avoid too many navigations and DB queries
  const rawSetQuery = (query: string) => {
    setQuery(query);
    debouncedNavigate({
      search: (prev: any) => {
        return { ...prev, query: query };
      },
      replace: true,
    });
  };

  return (
    <>
      <CardSearch
        query={query}
        setQuery={rawSetQuery}
        cards={cards}
        totalCards={cardIds.length}
        onLoadMore={loadMore}
      />
    </>
  );
}
