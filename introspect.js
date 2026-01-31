import Pbf from "pbf";
import { VectorTile } from "@mapbox/vector-tile";

/**
 * Get structured data from a PBF buffer.
 * @param {Uint8Array} data
 * @returns {object}
 */
export function introspect(data) {
  const pbf = new Pbf(data);
  const tile = new VectorTile(pbf);
  const result = {
    layers: {},
  };

  for (const layerName of Object.keys(tile.layers)) {
    const layer = tile.layers[layerName];
    const classGroups = new Map();

    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i);
      const props = feature.properties;
      const className = props.class || "(no class)";

      if (!classGroups.has(className)) {
        classGroups.set(className, new Map());
      }

      const propMap = classGroups.get(className);
      for (const [key, value] of Object.entries(props)) {
        if (key === "class") continue;

        if (!propMap.has(key)) {
          propMap.set(key, new Set());
        }
        propMap.get(key).add(value);
      }
    }

    const layersData = {
      featureCount: layer.length,
      classes: {},
    };

    const sortedClasses = Array.from(classGroups.keys()).sort();
    for (const className of sortedClasses) {
      const propMap = classGroups.get(className);
      const sortedProps = Array.from(propMap.keys()).sort();
      const classData = {};

      for (const propName of sortedProps) {
        classData[propName] = Array.from(propMap.get(propName)).sort();
      }
      layersData.classes[className] = classData;
    }

    result.layers[layerName] = layersData;
  }

  return result;
}

/**
 * Format the structured data as Markdown.
 * @param {object} data
 * @returns {string}
 */
export function formatMarkdown(data) {
  let output = "# Vector Tile Index (Grouped by Class)\n\n";

  for (const [layerName, layer] of Object.entries(data.layers)) {
    output += `## Layer: ${layerName} (Features: ${layer.featureCount})\n\n`;

    for (const [className, classData] of Object.entries(layer.classes)) {
      output += `### Class: ${className}\n`;

      const propNames = Object.keys(classData);
      if (propNames.length === 0) {
        output += `- (No other properties)\n\n`;
        continue;
      }

      for (const propName of propNames) {
        const values = classData[propName];
        output += `- **${propName}** (${values.length} unique values)\n`;

        if (values.length < 20) {
          values.forEach((v) => {
            output += `  - ${JSON.stringify(v)}\n`;
          });
        }
      }
      output += "\n";
    }
  }

  return output;
}
