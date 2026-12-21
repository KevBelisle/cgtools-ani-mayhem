import { SearchFilterType } from "@/components/search/types";
import { cardSets, rarities } from "@/game-specific/card-sets";

export const defaultSearchFilters: SearchFilterType = [
  {
    id: "Instructions",
    type: "input",
    label: "Filter by card instructions",
    placeholder: "Filter by card instructions",
  },
  {
    id: "Requirements",
    type: "input",
    label: "Filter by card requirements",
    placeholder: "Filter by card requirements",
  },
  {
    id: "Set",
    type: "multiselect",
    label: "Filter by card set",
    placeholder: "Select card sets",
    options: cardSets,
  },
  {
    id: "Rarity",
    type: "multiselect",
    label: "Filter by card rarity",
    placeholder: "Select card rarity",
    options: rarities,
  },
  {
    id: "Type",
    type: "multiselect",
    label: "Filter by card type",
    placeholder: "Select card type",
    options: [
      "Character",
      "Combat",
      "Enhancement",
      "Equipment",
      "Flash Effect",
      "Global Effect",
      "Haven",
      "Item",
      "Location",
      "Major Disaster",
      "Minor Disaster",
    ],
  },
];

export default defaultSearchFilters;
