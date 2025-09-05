# feat: typed InvalidPublicKey error + input guards for wallet public key

## Summary
When integrators pass an invalid or missing wallet public key, they encounter generic exceptions and non-actionable stack traces. This PR adds input validation and a typed SDK error to guide remediation.

## Affected
- Package: `@saros-finance/sdk`
- Paths that accept a wallet public key input for swaps/liquidity

## Reproduction (Minimal)
```js
import { PublicKey } from '@solana/web3.js';
const invalid = 'not-a-pubkey';
try {
  new PublicKey(invalid); // throws
} catch (e) {
  // SDK paths downstream surface generic errors instead of typed guidance
}
```
Observed: A generic error bubbles up without a descriptive SDK-level message.

Expected: A clear, typed error: `InvalidPublicKey: provided wallet pubkey is invalid`.

## Root Cause
Input validation for wallet public keys is not consistently enforced at SDK boundaries; errors occur deeper in construction or usage, losing actionable context.

## Changes
- Add guard clauses at SDK entry points that accept wallet pubkeys.
- Safely attempt `new PublicKey(input)` in a try/catch and rethrow `SarosSdkError.InvalidPublicKey` with context.
- Introduce/extend a centralized SDK error class (e.g., `SarosSdkError`) with `InvalidPublicKey` variant.
- Add unit tests for invalid/missing inputs.

## Tests/Verification
- Unit tests assert thrown error type and message for:
  - Invalid base58 strings
  - Empty/undefined values
- Integration paths no longer emit generic TypeErrors; they surface a typed SDK error.

## Backward Compatibility
- Non-breaking; only improves error typing and messages.

## Developer Impact
- Faster diagnosis of input issues; reduced support churn and time-to-fix.

## Security/Performance
- Negligible performance impact; guards are constant-time input checks.

## Checklist
- [x] Guards added at wallet pubkey inputs
- [x] Typed error `InvalidPublicKey` surfaces with actionable message
- [x] Tests added for invalid/missing inputs
- [x] No API surface breaking changes

## Notes
- Consider extending typed errors to other address-like inputs (token/mint accounts) for consistency.
