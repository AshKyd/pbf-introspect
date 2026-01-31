import fs from "node:fs/promises";
import path from "node:path";

/**
 * Fetch data from a URL or read from the local filesystem.
 * Resolves local paths relative to process.cwd().
 * @param {string} source Path or URL
 * @returns {Promise<Uint8Array>}
 */
export async function fetchify(source) {
  // Check if it's a URL
  try {
    const url = new URL(source);
    if (url.protocol === "http:" || url.protocol === "https:") {
      const response = await fetch(source);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${source}: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      return new Uint8Array(arrayBuffer);
    }
  } catch (e) {
    // Not a valid URL, or not http/https, proceed to filesystem
  }

  // Resolve filesystem path relative to CWD
  const absolutePath = path.resolve(process.cwd(), source);

  try {
    const buffer = await fs.readFile(absolutePath);
    return new Uint8Array(buffer);
  } catch (err) {
    throw new Error(
      `Could not read file or fetch URL: ${source}. Error: ${err.message}`,
    );
  }
}
