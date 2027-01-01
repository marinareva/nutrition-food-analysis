import { useEffect } from "react";
import { loadMatvaretabellenData } from "./services/matvaretabellen";

function App() {
  
    useEffect(() => {
        const data = loadMatvaretabellenData();

        // Group unresolved nutrient references by nutrientId
        const unresolved = new Map<
            string,
            {
            occurrences: number;
            foodIds: Set<string>;
            sourceIds: Set<string>;
            quantified: number;
            }
        >();

        for (const food of data.foods) {
            for (const constituent of food.constituents) {
            if (constituent.nutrient !== null) continue;

            const id = constituent.nutrientId;

            if (!unresolved.has(id)) {
                unresolved.set(id, {
                occurrences: 0,
                foodIds: new Set(),
                sourceIds: new Set(),
                quantified: 0,
                });
            }

            const entry = unresolved.get(id)!;

            entry.occurrences++;
            entry.foodIds.add(food.foodId);

            if (constituent.sourceId) {
                entry.sourceIds.add(constituent.sourceId);
            }

            if (constituent.quantity !== undefined) {
                entry.quantified++;
            }
            }
        }

        // Convert the results into a compact report
        const report = Array.from(unresolved.entries()).map(
            ([nutrientId, entry]) => ({
            nutrientId,
            occurrences: entry.occurrences,
            foods: entry.foodIds.size,
            sourceIds: [...entry.sourceIds].join(", "),
            quantified: entry.quantified,
            })
        );

        console.group("Matvaretabellen — Data diagnostics");

        console.info("Foods loaded:", data.foods.length);
        console.info("Food groups loaded:", data.foodGroups.length);
        console.info("Nutrients loaded:", data.nutrients.length);

        console.info("Unresolved nutrient IDs:", report.length);

        if (report.length > 0) {
            console.warn(
            "Nutrient references without a matching definition:",
            report
            );
        }

        console.info("Other data issues:", data.issues.length);

        console.groupEnd();

    }, []);

  return <h1>Matvaretabellen data test</h1>;
}

export default App;