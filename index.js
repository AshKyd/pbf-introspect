#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { Command } from "commander";
import { fetchify } from "./fetchify.js";
import { introspect, formatMarkdown } from "./introspect.js";

const program = new Command();

program
  .name("pbf-introspect")
  .description("Inspect Mapbox Vector Tile PBF files")
  .version("1.0.0")
  .argument("[source]", "URL or local path to a .pbf file")
  .option("-f, --format <type>", "output format: json, markdown", "markdown")
  .option("-o, --output <path>", "output destination: stdout or file path")
  .action(async (source, options) => {
    if (!source) {
      program.help();
      return;
    }

    try {
      const data = await fetchify(source);
      const structuredData = introspect(data);

      let content;
      if (options.format === "json") {
        content = JSON.stringify(structuredData, null, 2);
      } else {
        content = formatMarkdown(structuredData);
      }

      // Determine destination
      let destination = options.output;

      if (!destination) {
        // Check if source is a URL or local file
        const isUrl =
          source.startsWith("http://") || source.startsWith("https://");
        if (isUrl) {
          destination = "stdout";
        } else {
          // Local file: save alongside
          const ext = options.format === "json" ? ".json" : ".md";
          const parsed = path.parse(source);
          destination = path.join(parsed.dir, parsed.name + ext);
          console.error(`Saving output to ${destination}`);
        }
      }

      if (destination === "stdout") {
        console.log(content);
      } else {
        const absoluteDest = path.resolve(process.cwd(), destination);
        await fs.writeFile(absoluteDest, content);
      }
    } catch (error) {
      console.error(`Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
