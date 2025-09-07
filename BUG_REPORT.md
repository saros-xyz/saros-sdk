# Saros TS SDK Bug Hunt Report

## Executive Summary

This report identifies **8 critical issues** in the Saros TS SDK that require immediate attention before the hackathon. The analysis covers mathematical errors, security vulnerabilities, and missing features that could impact user funds and SDK reliability.

**Total Issues Identified: 8**
- 5 Critical Bugs
- 3 Improvements

## Critical Bugs (CRITICAL)

### 1. Slippage Calculation Error in depositAllTokenTypes

**File:** `src/swap/sarosSwapServices.js:426`
**Severity:** CRITICAL
**Impact:** Incorrect token amount calculation leading to potential fund loss

**Bug Description:**
The `depositAllTokenTypes` function incorrectly uses `newAmount0` instead of `newAmount1` when calculating slippage for token1, causing wrong deposit amounts.

**Current Code (Buggy):**
```javascript
const token1Amount = Math.floor(
  newAmount1 + renderAmountSlippage(newAmount0, slippage) // ❌ WRONG: using newAmount0
);
```

**Fixed Code:**
```javascript
const token1Amount = Math.floor(
  newAmount1 + renderAmountSlippage(newAmount1, slippage) // ✅ CORRECT: using newAmount1
);
```

**Reproduction Steps:**
1. Call `depositAllTokenTypes` with any slippage > 0
2. Observe that `token1Amount` calculation is incorrect
3. Transaction may fail or deposit wrong amounts

**Environment:** All environments (devnet/mainnet)

---

### 2. Division by Zero in withdrawAllTokenTypes

**File:** `src/swap/sarosSwapServices.js:299`
**Severity:** CRITICAL
**Impact:** Application crash when withdrawing liquidity

**Bug Description:**
When `OWNER_WITHDRAW_FEE_DENOMINATOR = 0`, the division operation causes a runtime error.

**Current Code (Buggy):**
```javascript
if (OWNER_WITHDRAW_FEE_NUMERATOR.toNumber() !== 0) {
  feeAmount = Math.floor(
    (lpTokenAmount * OWNER_WITHDRAW_FEE_NUMERATOR.toNumber()) /
      OWNER_WITHDRAW_FEE_DENOMINATOR.toNumber() // ❌ Division by zero!
  );
}
```

**Fixed Code:**
```javascript
if (OWNER_WITHDRAW_FEE_NUMERATOR.toNumber() !== 0 && 
    OWNER_WITHDRAW_FEE_DENOMINATOR.toNumber() !== 0) {
  feeAmount = Math.floor(
    (lpTokenAmount * OWNER_WITHDRAW_FEE_NUMERATOR.toNumber()) /
      OWNER_WITHDRAW_FEE_DENOMINATOR.toNumber()
  );
}
```

**Reproduction Steps:**
1. Set `OWNER_WITHDRAW_FEE_DENOMINATOR = 0` in constants
2. Call `withdrawAllTokenTypes` function
3. Application crashes with division by zero error

**Environment:** All environments

---

### 3. Logic Error in Fee Calculation

**File:** `src/swap/sarosSwapServices.js:852`
**Severity:** CRITICAL
**Impact:** Incorrect swap fee calculation

**Bug Description:**
The condition `|| tradeFeeNumerator.toNumber()` is always true when numerator > 0, causing incorrect fee calculation.

**Current Code (Buggy):**
```javascript
if (tradeFeeDenominator.toNumber() === 0 || tradeFeeNumerator.toNumber()) {
  fromAmountWithFee = newAmount;
}
```

**Fixed Code:**
```javascript
if (tradeFeeDenominator.toNumber() === 0 || tradeFeeNumerator.toNumber() === 0) {
  fromAmountWithFee = newAmount;
}
```

**Reproduction Steps:**
1. Call `getSwapAmountSaros` with non-zero trade fee numerator
2. Observe that fee calculation is bypassed incorrectly
3. Swap amounts are calculated without proper fees

**Environment:** All environments

---

### 4. Hardcoded Wallet Dependency

**File:** `src/common/solana.js:208`
**Severity:** CRITICAL
**Impact:** SDK incompatible with other wallets (Phantom, Solflare, etc.)

**Bug Description:**
The SDK is hardcoded to use only Coin98 wallet, making it incompatible with the broader Solana ecosystem.

**Current Code (Buggy):**
```javascript
return window.coin98.sol
  .request({ method: 'sol_sign', params: [transaction] })
```

**Fixed Code:**
```javascript
// Implement wallet adapter pattern
if (window.coin98?.sol) {
  return window.coin98.sol.request({ method: 'sol_sign', params: [transaction] });
} else if (window.solana?.signTransaction) {
  return window.solana.signTransaction(transaction);
} else if (window.phantom?.solana?.signTransaction) {
  return window.phantom.solana.signTransaction(transaction);
} else {
  throw new Error('No compatible wallet found');
}
```

**Reproduction Steps:**
1. Try to use SDK with Phantom wallet
2. SDK fails to sign transactions
3. Users cannot interact with Saros protocol

**Environment:** Browser environments

---

### 5. Unsafe Transaction Submission

**File:** `src/common/solana.js:237`
**Severity:** CRITICAL
**Impact:** Failed transactions not detected early, wasting gas fees

**Bug Description:**
Using `skipPreflight: true` prevents early detection of transaction failures.

**Current Code (Buggy):**
```javascript
const hash = await connection.sendRawTransaction(rawTransaction, {
  skipPreflight: true, // ❌ Dangerous: no preflight check
});
```

**Fixed Code:**
```javascript
const hash = await connection.sendRawTransaction(rawTransaction, {
  skipPreflight: false, // ✅ Safe: enable preflight check
  preflightCommitment: 'confirmed',
});
```

**Reproduction Steps:**
1. Submit transaction with insufficient balance
2. Transaction fails after being submitted
3. User loses gas fees unnecessarily

**Environment:** All environments

## Improvements (IMPROVEMENT)

### 6. Missing Network Error Handling

**Description:** No retry mechanism for RPC timeouts and network failures.

**Recommendation:** Implement retry logic with exponential backoff.

### 7. Missing Input Validation

**Description:** No validation for PublicKey, amounts, and slippage parameters.

**Recommendation:** Add comprehensive input validation.

### 8. Missing Priority Fees Support

**Description:** No support for priority fees to speed up transactions.

**Recommendation:** Implement ComputeBudget Program integration.

## Security Analysis

### High-Risk Issues:
1. **Wallet Lock-in:** Forces users to use only Coin98 wallet
2. **Transaction Safety:** skipPreflight can cause fund loss
3. **Mathematical Errors:** Can lead to incorrect token calculations

### Medium-Risk Issues:
1. **Error Handling:** Poor error messages and handling
2. **Input Validation:** No parameter validation
3. **Network Resilience:** No retry mechanisms

## Recommendations

### Immediate Actions (Before Hackathon):
1. Fix slippage calculation bug (#1)
2. Fix division by zero bug (#2)
3. Fix fee calculation logic (#3)
4. Implement wallet adapter (#4)
5. Enable preflight checks (#5)

### Short-term Improvements:
1. Add comprehensive error handling
2. Implement input validation
3. Add priority fees support
4. Create comprehensive test suite

### Long-term Enhancements:
1. Implement multi-hop routing
2. Add MEV protection
3. Optimize bundle size
4. Add TypeScript definitions

## Conclusion

The Saros TS SDK contains several critical bugs that could impact user funds and protocol reliability. Immediate fixes are required before the hackathon to ensure a smooth user experience and prevent potential fund loss.

**Total Estimated Fix Time:** 2-3 days for critical bugs
**Testing Required:** Comprehensive testing of all swap, deposit, and withdraw functions
**Deployment:** Should be deployed to devnet first for testing
