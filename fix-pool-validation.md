# Pool Creation Validation Fix

## Problem Description

The `createPool` function lacked proper input validation, which could lead to:
- Creation of pools with invalid token amounts (zero or negative)
- Pools with identical tokens
- Pools with unsupported curve types 
- Potential division by zero in fee calculations

These issues could result in invalid pool states and potential economic exploits.

## Solution

Added comprehensive input validation at the beginning of the `createPool` function:

```javascript
if (token0Amount <= 0 || token1Amount <= 0) {
  throw new Error('InvalidInput: Token amounts must be greater than zero');
}

if (token0MintAddress === token1MintAddress) {
  throw new Error('InvalidInput: Token mints must be different');
}

const supportedCurveTypes = [0, 1, 2, 3];
if (!supportedCurveTypes.includes(curveType)) {
  throw new Error('InvalidInput: Unsupported curve type');
}

if (!feeOwnerAddress || !PublicKey.isOnCurve(feeOwnerAddress)) {
  throw new Error('InvalidInput: Invalid fee owner address');
}

```

## Test Cases

The following test cases should now be properly handled:

1. **Zero token amounts**: Throws `InvalidInput: Token amounts must be greater than zero`
2. **Negative token amounts**: Throws same error as above
3. **Identical tokens**: Throws `InvalidInput: Token mints must be different`
4. **Unsupported curve types**: Throws `InvalidInput: Unsupported curve type`
5. **Invalid fee owner addresses**: Throws `InvalidInput: Invalid fee owner address`

## Impact

- Prevents creation of invalid pools
- Ensures only properly configured pools can be created
- Maintains integrity of the pool ecosystem
- Prevents potential economic exploits
```

