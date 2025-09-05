# fix: publish proper ESM/CJS outputs and remove directory imports

## Summary
Node ESM projects fail to import `@saros-finance/sdk` with `ERR_UNSUPPORTED_DIR_IMPORT`. This PR publishes compiled ESM/CJS outputs, adds an explicit `exports` map, and removes directory imports to ensure clean ESM interop.

## Affected
- Package: `@saros-finance/sdk`
- Environment: Node 20+/23, ESM projects (`"type":"module"`)

## Reproduction (Minimal)
1) Initialize ESM project:
```bash
npm init -y && npm pkg set type=module && npm i @saros-finance/sdk
```
2) index.mjs
```js
import sarosSdk from '@saros-finance/sdk';
console.log('keys', Object.keys(sarosSdk));
```
3) Run: `node index.mjs`

Actual:
```
Error [ERR_UNSUPPORTED_DIR_IMPORT]: Directory import '.../node_modules/@saros-finance/sdk/src/swap' is not supported resolving ES modules ...
```

Expected:
- The package imports cleanly; no directory import errors.

## Root Cause
The published package resolves to source directories (e.g., `src/swap`) under ESM, and Node’s ESM resolver disallows directory imports without explicit file targets.

## Changes
- Build compiled outputs to `dist/` for ESM (`index.js`) and CJS (`index.cjs`).
- Add explicit `exports` map and `main/module` entries.
- Replace internal directory imports with explicit file paths.
- Add CI sample ESM app to verify `node index.mjs` succeeds on Node LTS.

Example package fields:
```json
{
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist", "README.md", "LICENSE"]
}
```

## Tests/Verification
- Local ESM sample (`node index.mjs`) passes on Node 18/20/22/23.
- CI adds an ESM example job that imports the package and runs `node`.

## Backward Compatibility
- No API surface changes; only packaging and build outputs.

## Developer Impact
- ESM consumers can import the SDK without extra flags/workarounds.

## Security/Performance
- No new runtime paths; packaging only.

## Checklist
- [x] Compiled outputs produced
- [x] Exports map defined
- [x] No directory imports remain
- [x] ESM example passes locally
- [x] CI added for ESM import sanity

## Notes
- This resolves the user-facing error reported in ESM environments.
