/* <-- Developed by: Marina Reva --> */

import fs from 'node:fs';

const inputPath = './src/data/foods.json';
const outputPath = './src/data/foods-clean.json';
const structurePath = './src/data/foods-structure.json';


// Read original file
// Remove langualCodes for each food/entry
// Preserve original strucuture
const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const cleanedFoods = data.foods.map(({ langualCodes, ...food }) => food);
const cleanedData = {
  ...data,
  foods: cleanedFoods,
};

// Infer the structure of the food entries
  // Designed to handle different types of inputs:
  // Array of strings
  // Array of objects
  // Array of array
function describeValues(values) {

  const types = [...new Set(
    // map iterates every element and transforms it into something else
    values.map(value => {
      if (value === null) return 'null';  // typeof null returns "object"
      if (Array.isArray(value)) return 'array'; // typeof ["A", "B"] also returns "object"
      return typeof value;
    })
  )];

  // If all values are objects, inspect their properties
  if (types.length === 1 && types[0] === 'object') {

    // produce array of unique data types
    const keys = [...new Set(
      values.flatMap(value => Object.keys(value))
    )];

    const properties = {};

    for (const key of keys) {
      const propertyValues = values
        .filter(value => Object.hasOwn(value, key))
        .map(value => value[key]);

      properties[key] = {
        presentIn: propertyValues.length,
        ...describeValues(propertyValues),
      };
    }

    return {
      type: 'object',
      properties,
    };
  }

  // If all values are arrays, inspect their elements
  if (types.length === 1 && types[0] === 'array') {
    const items = values.flat();

    return {
      type: 'array',
      items: items.length > 0
        ? describeValues(items)
        : { type: 'unknown' },
    };
  }

  // Primitive values or combinations of different types
  return {
    type: types.join(' | '),
  };
}

// Generate a structural overview using all cleaned foods
const foodsStructure = {
  type: 'array',
  itemCount: cleanedFoods.length,
  items: describeValues(cleanedFoods),
};

const structureData = {
  locale: {
    type: typeof data.locale,
  },
  foods: foodsStructure,
};



// Save a new simplified version and formatting information into formatable files
fs.writeFileSync(
  outputPath,
  JSON.stringify(cleanedData, null, 2),
  'utf8'
);

fs.writeFileSync(
  structurePath,
  JSON.stringify(structureData, null, 2),
  'utf8'
);


// Summary of changes
console.log('Processing completed.');
console.log(`Original foods: ${data.foods.length}`);
console.log(`Processed foods: ${cleanedFoods.length}`);
console.log(`Cleaned file: ${outputPath}`);
console.log(`Structure file: ${structurePath}`);