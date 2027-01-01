// <-- Developed by: Marina Reva -->

import foodsData from "../data/foods-clean.json";
import foodGroupsData from "../data/food-groups.json";
import nutrientsData from "../data/nutrients.json";

// imports TypeScript definitions, not runtime data
import type {
  Food,
  FoodGroup,
  Nutrient,
  FoodConstituent,
  FoodsDataset,
  FoodGroupsDataset,
  NutrientsDataset,
} from "../types/matvaretabellen";

const foodsDataTyped = foodsData as unknown as FoodsDataset;
const foodGroupsDataTyped = foodGroupsData as FoodGroupsDataset;
const nutrientsDataTyped = nutrientsData as NutrientsDataset;


// ---------- CONNECTED DATA TYPES ----------

// new data structures that the service will produce
    // `| null` means a relationship might not be found
    // `[]` indicates an array that can contain multiple elements

export interface FoodWithNutrient extends FoodConstituent {
  nutrient: Nutrient | null;
}

export interface FoodWithRelations extends Food {
  foodGroup: FoodGroup | null;
  constituents: FoodWithNutrient[];
}

export interface DataIssue {
  location: string;
  message: string;
}

// the complete result returned by the service, 
// including issues discovered during processing
export interface MatvaretabellenData {
  foods: FoodWithRelations[];
  foodGroups: FoodGroup[];
  nutrients: Nutrient[];
  issues: DataIssue[];
}



// ---------- ERROR LOCALITY ----------

function fail(location: string, message: string): never {
  throw new Error(`[Matvaretabellen → ${location}] ${message}`);
}



// ---------- INDEX CREATION ----------

// convert an array into a Map
function createIndex<T>(
    items: T[],
    getId: (item: T) => string,
    datasetName: string,
    issues: DataIssue[],
): Map<string, T> {

  const index = new Map<string, T>();

  items.forEach((item, position) => {
    const id = getId(item);

    if (index.has(id)) {
      issues.push({
        location: `${datasetName}[${position}] → ${id}`,
        message: "Duplicate ID found.",
      });
      return;
    }

    index.set(id, item);
  });

  return index;
}



// ---------- MAIN DATA LOADER ----------

export function loadMatvaretabellenData(): MatvaretabellenData {
  const issues: DataIssue[] = [];

  // 1. Validate dataset roots
  if (!Array.isArray(foodsDataTyped.foods)) {
    fail("foods.json", "Expected an array named 'foods.json'.");
  }

  if (!Array.isArray(foodGroupsDataTyped.foodGroups)) {
    fail("food-groups.json", "Expected an array named 'food-groups.json'.");
  }

  if (!Array.isArray(nutrientsDataTyped.nutrients)) {
    fail("nutrients.json", "Expected an array named 'nutrients.json'.");
  }


  // 2. Create lookup indexes
  const foodGroupIndex = createIndex(
    foodGroupsDataTyped.foodGroups,
    (group) => group.foodGroupId,
    "food-groups",
    issues,
  );

  const nutrientIndex = createIndex(
    nutrientsDataTyped.nutrients,
    (nutrient) => nutrient.nutrientId,
    "nutrients",
    issues,
  );


  // 3. Connect foods to groups and nutrients (transforms into related information)
  const foods: FoodWithRelations[] = foodsDataTyped.foods.map((food) => {
    
    // identify the food and its group
    const foodLocation = `foods → foodId ${food.foodId}`;
    const foodGroup = foodGroupIndex.get(food.foodGroupId) ?? null;

    // checks whether the food group lookup failed
    if (!foodGroup) {
      issues.push({
        location: `${foodLocation} → foodGroupId ${food.foodGroupId}`,
        message: "Food group not found.",
      });
    }

    const constituents: FoodWithNutrient[] = food.constituents.map(
      (constituent) => {
        const nutrient =
          nutrientIndex.get(constituent.nutrientId) ?? null;

        // missing nutrients also recorded
        if (!nutrient) {
          issues.push({
            location: `${foodLocation} → nutrientId ${constituent.nutrientId}`,
            message: "Nutrient not found.",
          });
        }

        return {
          ...constituent,
          nutrient,
        };
      },
    );

    return {
      ...food,
      foodGroup,
      constituents,
    };
  });

  // 4. Return connected data

  return {
    foods,
    foodGroups: foodGroupsDataTyped.foodGroups,
    nutrients: nutrientsDataTyped.nutrients,
    issues,
  };
}