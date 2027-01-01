/* <-- Developed by: Marina Reva -->

/* =========================================
   MATVARETABELLEN — DATA MODEL
   ========================================= */

// ---------- FOOD ----------

export interface Food {
  foodId: string;
  foodName: string;
  latinName: string;
  foodGroupId: string;
  uri: string;

  searchKeywords: string[];

  calories: FoodValue;
  energy: FoodValue;

  portions: FoodPortion[];

  ediblePart: EdiblePart;

  constituents: FoodConstituent[];
}

export interface FoodValue {
  sourceId?: string;
  quantity?: number | null;
  unit?: string;
}

export interface FoodPortion {
  id: string;
  portionName: string;
  portionUnit: string;
  quantity: number;
  unit: string;
}

export interface EdiblePart {
  percent?: number;
  sourceId?: string;
}

export interface FoodConstituent {
  sourceId?: string;
  nutrientId: string;
  quantity?: number;
  unit?: string;
}



// ---------- FOOD GROUPS ----------

export interface FoodGroup {
  foodGroupId: string;
  name: string;
  parentId?: string;
}



// ---------- NUTRIENTS ----------

export interface Nutrient {
  nutrientId: string;
  name: string;
  unit: string;
  decimalPrecision: number;
  uri: string;

  euroFirId?: string;
  euroFirName?: string;

  parentId?: string;
}



// ---------- DATASET ROOTS ----------

export interface FoodsDataset {
  foods: Food[];
  locale: string;
}

export interface FoodGroupsDataset {
  foodGroups: FoodGroup[];
  locale: string;
}

export interface NutrientsDataset {
  nutrients: Nutrient[];
  locale: string;
}
