# signalk-czone-zcf

Canonical parser and data model for CZone ZCF configuration and status tables used by Signal K CZone and other CZone consumers.

This package owns the shared ZCF format knowledge. Consumers should use the parsed model rather than reconstructing CZone relationships from raw bytes.

## Beta installation

This library is a beta and is installed automatically by `signalk-czone`. It is not a separate Signal K App Store plugin.

For other Node.js consumers, after npm publication:

```bash
npm install signalk-czone-zcf@0.1.0-beta.4
```

## Publishing (maintainers)

From this repository, run `npm install`, `npm test`, and `npm pack --dry-run`. Check the package contents, then authenticate with `npm login` and run `npm publish --tag beta`.

Publish this library before publishing a plugin version that depends on it. The package defaults to the `beta` tag; do not promote it to `latest` unintentionally. Each subsequent release needs a new version.

## API

```js
const zcf = require('signalk-czone-zcf')

const parsed = zcf.parse(buffer)
// parsed.circuitTable, parsed.statusTable
// parsed.circuits, parsed.structuralCircuits, parsed.modes
// parsed.statusByName, parsed.statusByOutput
// parsed.vesselName, parsed.modules, parsed.moduleAddresses
// parsed.userDefinedCategories

const fromFile = zcf.load('/path/to/installation.zcf')
// same model plus fileName, filePath and fileSize
```

The parser is deliberately structural: table lengths, record counts, record boundaries and field lengths define the data. `parse(buffer)` is the canonical Buffer API; `load(filename)` is its file convenience wrapper.

### Canonical circuit model

`parsed.circuits` is the consumer-facing CZone circuit model. It includes the structural circuit data plus the primary output's:

- module address
- channel
- page and slot
- status module, bit, mask and mapping confidence/source
- primary output

The status relationship, including the primary module/channel fallback used when no usable status-table row exists, is part of the ZCF model. Consumers should not duplicate that logic.

The structural records remain available as `parsed.structuralCircuits` when a consumer needs the exact table representation. Unknown or unverified fields are preserved rather than inferred.

Module declarations and the length-prefixed vessel/configuration name are exposed as structural metadata. `moduleAddresses` contains the non-zero CZone device/dipswitch addresses declared by the configuration.

### User-defined categories

Since 0.1.0-beta.4 the parser reads the five user-defined category names from the ZCF configuration table following the backlight zones. `parsed.userDefinedCategories` contains five names in slot order (null for empty slots), or an empty array if the table cannot be validated.

Assigned category slots are resolved to their configured names in `circuit.categories.userDefined`, `circuit.userSubCategories` and `circuit.zcf.category.userSubCategories`. The raw category-word bits are retained. If a slot has no valid configured name, its existing label (for example `User Definable 2`) is preserved.

For example, Sugar Shack's `SSB Operation 2` has `categories.userDefined: ['SignalkCategory']`. Sel Citron uses `Telecommunications`; Meitaki uses `Winches`, `Furlers` and `Lithium`. These are verified against the binary regression fixtures. Names are read from the ZCF, not supplied by a plugin-side override.

## Scope

This package contains ZCF format and CZone domain-model knowledge. Signal K paths, NMEA 2000 transport, live state publication, command generation, UI behavior and plugin configuration remain in consuming projects.

The canonical regression corpus in `test/fixtures` is part of this package. Each fixture is parsed from bytes by the tests so file loading and the resulting model remain regression-tested as the ZCF format is decoded further.

## Related repositories

- https://github.com/mattsmitchell/signalk-czone
- https://github.com/mattsmitchell/signalk-czone-circuits
