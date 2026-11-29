import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateTechPlanTemplate } from "../src/lib/excel/exporter";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, "../TechPlan_Import_Template.xlsx");

const data = generateTechPlanTemplate();
fs.writeFileSync(outPath, Buffer.from(data));
console.log(`✅ TechPlan_Import_Template.xlsx generated successfully at: ${outPath} (${data.byteLength} bytes)`);
