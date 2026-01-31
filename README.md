# pbf-introspect

What is in this PBF tile? Let's find out! `pbf-introspect` is a CLI tool to inspect Mapbox Vector Tile PBF files, providing a structured overview of layers, classes, and properties. What a vibe.

It uses the [pbf](https://www.npmjs.com/package/pbf) and [@mapbox/vector-tile](https://www.npmjs.com/package/@mapbox/vector-tile) libraries to parse the binary data and extract feature properties, making it easier to debug tile contents and verify data distribution.

Note: To keep the output sensible, `pbf-introspect` only lists individual property values if there are fewer than 20 unique values for that property.

## Running

The easiest way to use `pbf-introspect` is via `npx`:

```bash
npx pbf-introspect
```

## Usage

### Inspect a local file

This will create `test/tile.md` by default.

```bash
npx pbf-introspect test/tile.pbf
```

### Inspect a URL

This will print to console by default.

```bash
npx pbf-introspect https://example.org/tile.pbf
```

### Options

| Option                | Description                                               |
| --------------------- | --------------------------------------------------------- |
| `-f, --format <type>` | Output format: `json` or `markdown` (default: `markdown`) |
| `-o, --output <path>` | Output destination: `stdout` or a specific file path      |
| `-V, --version`       | Output the version number                                 |
| `-h, --help`          | Display help                                              |

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run the CLI locally
node . test/2372.pbf
```

## License

ISC
