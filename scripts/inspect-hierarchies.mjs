
// <-- Developed by: Marina Reva --> */
// Run with:
// node scripts/inspect-hierarchies.mjs
// To generate written report redirect output:
// node scripts/inspect-hierarchies.mjs > <destination_folder>/hierarchy-report.txt 2>&1

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(scriptDirectory, "../src/data");

const datasets = [
  {
    name: "NUTRIENTS",
    file: "nutrients.json",
    collection: "nutrients",
    idField: "nutrientId",
    labelField: "name",
  },
  {
    name: "FOOD GROUPS",
    file: "food-groups.json",
    collection: "foodGroups",
    idField: "foodGroupId",
    labelField: "name",
  },
];

function loadDataset(config) {
  const filePath = path.join(dataDirectory, config.file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const records = data[config.collection];

  if (!Array.isArray(records)) {
    throw new Error(
      `Expected "${config.collection}" to be an array in ${config.file}`
    );
  }

  return records;
}

function inspectHierarchy(records, config) {
  const { idField, labelField } = config;

  const issues = {
    duplicateIds: [],
    missingParents: [],
    selfReferences: [],
    circularRelationships: [],
    ambiguousParents: [],
  };

  const byId = new Map();

  // Index records by their identifiers.
  records.forEach((record, index) => {
    const id = record[idField];

    if (typeof id !== "string" || id.length === 0) {
      issues.duplicateIds.push({
        id: "(missing ID)",
        index,
      });
      return;
    }

    if (!byId.has(id)) {
      byId.set(id, []);
    }

    byId.get(id).push(record);
  });

  // Detect duplicate identifiers.
  for (const [id, matches] of byId) {
    if (matches.length > 1) {
      issues.duplicateIds.push({
        id,
        count: matches.length,
      });
    }
  }

  // Identify roots and validate parent references.
  const roots = [];

  for (const record of records) {
    const id = record[idField];
    const parentId = record.parentId;

    if (parentId === undefined || parentId === null) {
      roots.push(record);
      continue;
    }

    if (parentId === id) {
      issues.selfReferences.push({ id });
      continue;
    }

    const parents = byId.get(parentId);

    if (!parents) {
      issues.missingParents.push({ id, parentId });
    } else if (parents.length > 1) {
      issues.ambiguousParents.push({ id, parentId });
    }
  }

  // Detect circular relationships by following parent references.
  const state = new Map();
  const reportedCycles = new Set();

  function visit(record, trail = []) {
    const id = record[idField];
    const currentState = state.get(id);

    if (currentState === "visiting") {
      const start = trail.indexOf(id);
      const cycle = [...trail.slice(start), id];
      const signature = cycle.join(" -> ");

      if (!reportedCycles.has(signature)) {
        reportedCycles.add(signature);
        issues.circularRelationships.push(cycle);
      }

      return;
    }

    if (currentState === "visited") return;

    state.set(id, "visiting");

    const parentId = record.parentId;
    const parents = byId.get(parentId);

    if (parents?.length) {
      visit(parents[0], [...trail, id]);
    }

    state.set(id, "visited");
  }

  for (const record of records) {
    if (record[idField]) {
      visit(record);
    }
  }

  // Build a parent-to-children index for displaying the tree.
  const children = new Map();

  for (const record of records) {
    const parentId = record.parentId;

    if (parentId === undefined || parentId === null) continue;
    if (!byId.has(parentId)) continue;

    if (!children.has(parentId)) {
      children.set(parentId, []);
    }

    children.get(parentId).push(record);
  }

  return {
    roots,
    children,
    issues,
    byId,
  };
}

function printTree(roots, children, config) {
  const { idField, labelField } = config;
  const visited = new Set();

  function printNode(record, prefix = "", isLast = true, isRoot = false) {
    const id = record[idField];
    const label = record[labelField] ?? "(unnamed)";
    const marker = prefix === "" ? "" : isLast ? "└── " : "├── ";

    console.log(`${prefix}${marker}${label} (${id})`);

    if (visited.has(record)) return;
    visited.add(record);

    const descendants = children.get(id) ?? [];

    descendants.forEach((child, index) => {
      const last = index === descendants.length - 1;
      const nextPrefix = prefix + (isLast ? "    " : "│   ");

      printNode(child, nextPrefix, last, false);
    });
  }

  roots.forEach((root, index) => {
    printNode(root, "", true, true);
  });

  const unreachable = [...children.values()]
    .flat()
    .filter(record => !visited.has(record));

  if (unreachable.length > 0) {
    console.log("\nRecords not reachable from a root:");
    for (const record of unreachable) {
      console.log(
        `  ${record[labelField] ?? "(unnamed)"} (${record[idField]})`
      );
    }
  }

  return visited.size;
}

function run() {
  for (const config of datasets) {
    console.log("\n========================================");
    console.log(`${config.name} HIERARCHY`);
    console.log("========================================");

    const records = loadDataset(config);
    const result = inspectHierarchy(records, config);

    const { roots, children, issues } = result;

    console.log("\nSTRUCTURE SUMMARY");
    console.log("-----------------");
    console.log("Total records:", records.length);
    console.log("Root elements:", roots.length);
    console.log("Duplicate IDs:", issues.duplicateIds.length);
    console.log("Missing parents:", issues.missingParents.length);
    console.log("Self-references:", issues.selfReferences.length);
    console.log(
      "Circular relationships:",
      issues.circularRelationships.length
    );
    console.log("Ambiguous parents:", issues.ambiguousParents.length);

    console.log("\nTREE STRUCTURE");
    console.log("--------------");

    const reachable = printTree(roots, children, config);

    console.log("\nVALIDATION DETAILS");
    console.log("------------------");

    for (const [issue, entries] of Object.entries(issues)) {
      console.log(`\n${issue}: ${entries.length}`);

      if (entries.length > 0) {
        console.dir(entries, { depth: null });
      }
    }

    console.log("\nReachable records:", reachable);
    console.log("Total records:", records.length);
  }
}

try {
  run();
} catch (error) {
  console.error("\nHierarchy inspection failed:");
  console.error(error.message);
  process.exitCode = 1;
}
