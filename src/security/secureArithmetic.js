/**
 * Secure Arithmetic Utilities for Saros SDK
 *
 * This module provides overflow-protected arithmetic operations
 * to prevent the security vulnerabilities identified in the audit.
 *
 * Security Fixes for:
 * - CVE-SAROS-001: Arithmetic Overflow in Trading Fee Calculation
 * - CVE-SAROS-002: Slippage Manipulation Vulnerability
 * - CVE-SAROS-003: Precision Loss in LP Token Calculations
 * - CVE-SAROS-004: Input Validation Bypass
 * - CVE-SAROS-005: Fee Calculation Logic Flaws
 */

import BN from "bn.js";

class SecureArithmetic {
  /**
   * Validates and converts amount to BigNumber
   * @param {string|number|BN} amount - Amount to validate
   * @param {string} name - Name for error messages
   * @returns {BN} Validated BigNumber
   */
  static validateAmount(amount, name = "amount") {
    if (amount === null || amount === undefined) {
      throw new Error(`${name} cannot be null or undefined`);
    }

    let bnAmount;
    try {
      bnAmount = new BN(amount.toString());
    } catch (error) {
      throw new Error(`Invalid ${name}: ${error.message}`);
    }

    if (bnAmount.isNeg()) {
      throw new Error(`${name} cannot be negative`);
    }

    return bnAmount;
  }

  /**
   * Validates slippage in basis points (0-10000)
   * @param {number} slippageBps - Slippage in basis points
   * @returns {number} Validated slippage
   */
  static validateSlippage(slippageBps) {
    const slippage = parseInt(slippageBps);
    if (!Number.isInteger(slippage) || slippage < 0 || slippage > 10000) {
      throw new Error(
        "Slippage must be an integer between 0 and 10000 basis points"
      );
    }
    return slippage;
  }

  /**
   * Safe division with zero check
   * @param {string|number|BN} numerator
   * @param {string|number|BN} denominator
   * @param {string} name - Operation name for errors
   * @returns {BN} Division result
   */
  static safeDiv(numerator, denominator, name = "division") {
    const num = this.validateAmount(numerator, "numerator");
    const den = this.validateAmount(denominator, "denominator");

    if (den.isZero()) {
      throw new Error(`Division by zero in ${name}`);
    }

    return num.div(den);
  }

  /**
   * Safe multiplication with overflow check
   * @param {string|number|BN} a
   * @param {string|number|BN} b
   * @param {string} name - Operation name for errors
   * @returns {BN} Multiplication result
   */
  static safeMul(a, b, name = "multiplication") {
    const numA = this.validateAmount(a, "first operand");
    const numB = this.validateAmount(b, "second operand");

    const result = numA.mul(numB);

    // Check for overflow (simplified check)
    if (result.div(numA).toString() !== numB.toString() && !numA.isZero()) {
      throw new Error(`Overflow detected in ${name}`);
    }

    return result;
  }
}

/**
 * Secure trading fee calculation
 * Fixes CVE-SAROS-001: Arithmetic Overflow in Trading Fee Calculation
 */
function calculateTradingFeeSafe(
  sourceAmount,
  feeNumerator = 25,
  feeDenominator = 10000
) {
  try {
    // Validate inputs
    const amount = SecureArithmetic.validateAmount(
      sourceAmount,
      "sourceAmount"
    );
    const numerator = SecureArithmetic.validateAmount(
      feeNumerator,
      "feeNumerator"
    );
    const denominator = SecureArithmetic.validateAmount(
      feeDenominator,
      "feeDenominator"
    );

    if (denominator.isZero()) {
      throw new Error("Fee denominator cannot be zero");
    }

    // Safe calculation: (sourceAmount / 2) * (numerator / denominator)
    const two = new BN(2);
    const halfAmount = amount.div(two);

    // Use precise multiplication and division
    const feeAmount = halfAmount.mul(numerator).div(denominator);

    return feeAmount;
  } catch (error) {
    throw new Error(`Trading fee calculation failed: ${error.message}`);
  }
}

/**
 * Secure slippage calculation
 * Fixes CVE-SAROS-002: Slippage Manipulation Vulnerability
 */
function calculateSlippageAmountSafe(amountOut, slippageBps) {
  try {
    // Validate inputs
    const amount = SecureArithmetic.validateAmount(amountOut, "amountOut");
    const slippage = SecureArithmetic.validateSlippage(slippageBps);

    const basisPoints = new BN(10000);
    const slippageBN = new BN(slippage);

    // Calculate minimum amount out: amountOut * (10000 - slippageBps) / 10000
    const slippageFactor = basisPoints.sub(slippageBN);
    const minAmountOut = amount.mul(slippageFactor).div(basisPoints);

    return minAmountOut;
  } catch (error) {
    throw new Error(`Slippage calculation failed: ${error.message}`);
  }
}

/**
 * Secure LP token withdrawal calculation
 * Fixes CVE-SAROS-003: Precision Loss in LP Token Calculations
 */
function calculateLPWithdrawalSafe(
  poolTokenAmount,
  withdrawLpTokenAmount,
  lpTokenSupply
) {
  try {
    // Validate inputs
    const poolAmount = SecureArithmetic.validateAmount(
      poolTokenAmount,
      "poolTokenAmount"
    );
    const withdrawAmount = SecureArithmetic.validateAmount(
      withdrawLpTokenAmount,
      "withdrawLpTokenAmount"
    );
    const totalSupply = SecureArithmetic.validateAmount(
      lpTokenSupply,
      "lpTokenSupply"
    );

    if (totalSupply.isZero()) {
      throw new Error("LP token supply cannot be zero");
    }

    if (withdrawAmount.gt(totalSupply)) {
      throw new Error("Withdrawal amount cannot exceed total LP supply");
    }

    // Precise calculation: (poolTokenAmount * withdrawLpTokenAmount) / lpTokenSupply
    const withdrawnAmount = poolAmount.mul(withdrawAmount).div(totalSupply);

    return withdrawnAmount;
  } catch (error) {
    throw new Error(`LP withdrawal calculation failed: ${error.message}`);
  }
}

/**
 * Comprehensive input validation
 * Fixes CVE-SAROS-004: Input Validation Bypass
 */
function validateSwapAmount(amount, maxAmount = null) {
  try {
    // Type and format validation
    if (typeof amount !== "string" && typeof amount !== "number") {
      throw new Error("Amount must be a string or number");
    }

    // Convert to string for BN processing
    const amountStr = amount.toString().trim();

    // Check for empty or invalid strings
    if (amountStr === "" || amountStr === "null" || amountStr === "undefined") {
      throw new Error("Amount cannot be empty");
    }

    // Check for special values
    const specialValues = ["Infinity", "-Infinity", "NaN"];
    if (specialValues.includes(amountStr)) {
      throw new Error(`Invalid amount: ${amountStr}`);
    }

    // Validate with BN
    const bnAmount = SecureArithmetic.validateAmount(amount, "swap amount");

    // Check minimum amount (1 wei)
    if (bnAmount.isZero()) {
      throw new Error("Amount must be greater than zero");
    }

    // Check maximum amount if provided
    if (maxAmount !== null) {
      const maxBN = SecureArithmetic.validateAmount(
        maxAmount,
        "maximum amount"
      );
      if (bnAmount.gt(maxBN)) {
        throw new Error(`Amount exceeds maximum allowed: ${maxAmount}`);
      }
    }

    return bnAmount;
  } catch (error) {
    throw new Error(`Input validation failed: ${error.message}`);
  }
}

/**
 * Secure fee calculation with bounds checking
 * Fixes CVE-SAROS-005: Fee Calculation Logic Flaws
 */
function calculateWithdrawalFeeSafe(
  lpTokenAmount,
  feeNumerator,
  feeDenominator
) {
  try {
    // Validate inputs
    const amount = SecureArithmetic.validateAmount(
      lpTokenAmount,
      "lpTokenAmount"
    );
    const numerator = SecureArithmetic.validateAmount(
      feeNumerator,
      "feeNumerator"
    );
    const denominator = SecureArithmetic.validateAmount(
      feeDenominator,
      "feeDenominator"
    );

    if (denominator.isZero()) {
      throw new Error("Fee denominator cannot be zero");
    }

    // Validate fee percentage (should not exceed 100%)
    if (numerator.gt(denominator)) {
      throw new Error("Fee percentage cannot exceed 100%");
    }

    // Calculate fee: (lpTokenAmount * feeNumerator) / feeDenominator
    const feeAmount = amount.mul(numerator).div(denominator);

    return feeAmount;
  } catch (error) {
    throw new Error(`Fee calculation failed: ${error.message}`);
  }
}

export {
  SecureArithmetic,
  calculateTradingFeeSafe,
  calculateSlippageAmountSafe,
  calculateLPWithdrawalSafe,
  validateSwapAmount,
  calculateWithdrawalFeeSafe,
};
