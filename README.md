## Fonte de dados — Matvaretabellen (Noruega)

O projeto utiliza como fonte de dados a **Matvaretabellen**, a tabela oficial de composição nutricional de alimentos da Noruega.  
Esta base de dados é disponibilizada pela Autoridade Norueguesa de Segurança Alimentar (*Norwegian Food Safety Authority — Mattilsynet*).

Os dados podem ser obtidos através de ficheiros Excel e ODS. A Matvaretabellen disponibiliza também uma API oficial, que permite consultar e obter os mesmos dados diretamente através de pedidos HTTP.

A base de dados está disponibilizada sob a licença **Creative Commons Attribution 4.0 International (CC BY 4.0)**.

Atribuição obrigatória da fonte:
**The Norwegian Food Composition Table 2026. The Norwegian Food Safety Authority. www.matvaretabellen.no**


**Fontes oficiais:**
- [Página oficial de downloads — Mattilsynet](https://www.mattilsynet.no/en/food-and-beverages/matvaretabellen/download-the-norwegian-food-composition-table)
- [Documentação da API — Matvaretabellen](https://www.matvaretabellen.no/en/api/)


## Data processing

From the API of the official website three files were retrived to build the current lookup:
- https://www.matvaretabellen.no/api/en/foods.json
- https://www.matvaretabellen.no/api/en/food-groups.json
- https://www.matvaretabellen.no/api/en/nutrients.json

Since `langualCodes` is not required as an entry point for the intended search, the original `foods.json` files was processed to remove the `langalCodes` association of each food entry. This makes the processed file `foods-clean.json` smaller and lightweight, while removing redundant information.


### Handling undefined nutrient entries

- After initially importing `foods-clean.json` into the JavaScript application, it was detected that the original Matvaretabellen dataset contains 43 distinct nutrient IDs that have no corresponding definitions in the imported nutrient catalogue and no quantified values (`sourceId: "10"`). These entries are unquantified across all food entries.
- Hence, these entries are excluded from the application's usable nutrient data and are not displayed or included in nutritional calculations.
- Nevertheless, the original records in the dataset remain untouched, preserving all constituent records for potential future compatibility if the source database is updated and these values become available.


