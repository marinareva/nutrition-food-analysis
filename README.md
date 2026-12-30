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

From the API of the official website three files were recovered to build the current lookup:
- https://www.matvaretabellen.no/api/en/foods.json
- https://www.matvaretabellen.no/api/en/food-groups.json
- https://www.matvaretabellen.no/api/en/nutrients.json

Since the 'langualCodes' is not required as a point of entry for the wanted search, the original 'foods.json' files was processed to remove the original association of each food of the respective langualCodes. This makes the file to be processes smaller and lightweight, and ultimately removes redundant information, considering the wanted point of entry for the intended search.



