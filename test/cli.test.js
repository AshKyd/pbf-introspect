import assert from "node:assert";
import { exec } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const execAsync = promisify(exec);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliPath = path.resolve(__dirname, "../index.js");
const testPbf = path.resolve(__dirname, "2372.pbf");
const demoPbf = path.resolve(__dirname, "maplibre-demotile.pbf");

describe("pbf-introspect CLI", () => {
  it("should output markdown to stdout when -o stdout is specified", async () => {
    const { stdout, stderr } = await execAsync(
      `node ${cliPath} ${testPbf} -o stdout`,
    );
    assert.ok(stdout.includes("# Vector Tile Index (Grouped by Class)"));
    assert.ok(stdout.includes("## Layer:"));
  });

  it("should output JSON to stdout when --format=json and -o stdout are specified", async () => {
    const { stdout, stderr } = await execAsync(
      `node ${cliPath} ${testPbf} --format=json -o stdout`,
    );
    const data = JSON.parse(stdout);
    assert.ok(data.layers);
    assert.ok(data.layers.water);
  });

  it("should save output alongside local file by default", async () => {
    const expectedFile = path.resolve(__dirname, "2372.md");
    // Clean up before
    await fs.unlink(expectedFile).catch(() => {});

    await execAsync(`node ${cliPath} ${testPbf}`);

    const exists = await fs
      .stat(expectedFile)
      .then(() => true)
      .catch(() => false);
    assert.ok(exists, "Output file should be created alongside");

    const content = await fs.readFile(expectedFile, "utf-8");
    assert.ok(content.includes("# Vector Tile Index"));

    // Clean up after
    await fs.unlink(expectedFile);
  });

  it("should save JSON output alongside when --format=json is specified", async () => {
    const expectedFile = path.resolve(__dirname, "2372.json");
    await fs.unlink(expectedFile).catch(() => {});

    await execAsync(`node ${cliPath} ${testPbf} --format=json`);

    const content = await fs.readFile(expectedFile, "utf-8");
    const data = JSON.parse(content);
    assert.ok(data.layers);

    await fs.unlink(expectedFile);
  });

  it("should handle missing files with an error message", async () => {
    try {
      await execAsync(`node ${cliPath} non-existent.pbf`);
      assert.fail("Should have thrown an error");
    } catch (error) {
      assert.ok(
        error.message.includes("Error: Could not read file or fetch URL"),
      );
    }
  });

  it("should show help when requested or without arguments", async () => {
    const help1 = await execAsync(`node ${cliPath} --help`);
    assert.ok(help1.stdout.includes("Usage: pbf-introspect"));

    const help2 = await execAsync(`node ${cliPath}`);
    assert.ok(help2.stdout.includes("Usage: pbf-introspect"));
  });
});
