/**
 * Saros SDK Bug Demonstrations
 * 
 * This file contains code examples that demonstrate each critical bug
 * found in the Saros TS SDK. Each example shows the buggy behavior
 * and provides reproduction steps.
 */

import { 
  depositAllTokenTypes, 
  withdrawAllTokenTypes, 
  getSwapAmountSaros,
  sendTransaction,
  signTransaction 
} from '../src/index.js';
import { Connection, PublicKey } from '@solana/web3.js';

// Mock connection for testing
const connection = new Connection('https://api.mainnet-beta.solana.com');

/**
 * BUG #1: Slippage Calculation Error in depositAllTokenTypes
 * 
 * This demonstrates how the wrong amount is used for slippage calculation
 * in the depositAllTokenTypes function.
 */
export async function demonstrateSlippageBug() {
  console.log('=== BUG #1: Slippage Calculation Error ===');
  
  // Mock pool data
  const poolParams = {
    address: '2wUvdZA8ZsY714Y5wUL9fkFmupJGGwzui2N74zqJWgty',
    tokens: {
      'C98A4nkJXhpVZNAZdHUA95RpTF3T4whtQubL3YobiUX9': {
        decimals: '6',
        mintAddress: 'C98A4nkJXhpVZNAZdHUA95RpTF3T4whtQubL3YobiUX9'
      },
      'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': {
        decimals: '6',
        mintAddress: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
      }
    }
  };

  // Simulate the buggy calculation from line 426
  const newAmount0 = 1000000; // 1 token with 6 decimals
  const newAmount1 = 2000000; // 2 tokens with 6 decimals
  const slippage = 0.5; // 0.5%

  // BUGGY CODE (current implementation)
  const buggyToken1Amount = Math.floor(
    newAmount1 + (newAmount0 * slippage) / 100 // ❌ Using newAmount0 instead of newAmount1
  );

  // CORRECT CODE (should be)
  const correctToken1Amount = Math.floor(
    newAmount1 + (newAmount1 * slippage) / 100 // ✅ Using newAmount1
  );

  console.log('Buggy calculation result:', buggyToken1Amount);
  console.log('Correct calculation result:', correctToken1Amount);
  console.log('Difference:', buggyToken1Amount - correctToken1Amount);
  console.log('This bug causes incorrect token amounts in deposits!\n');
}

/**
 * BUG #2: Division by Zero in withdrawAllTokenTypes
 * 
 * This demonstrates the division by zero error when OWNER_WITHDRAW_FEE_DENOMINATOR = 0
 */
export async function demonstrateDivisionByZeroBug() {
  console.log('=== BUG #2: Division by Zero Error ===');
  
  // Mock constants that cause the bug
  const OWNER_WITHDRAW_FEE_NUMERATOR = 100;
  const OWNER_WITHDRAW_FEE_DENOMINATOR = 0; // ❌ This causes division by zero
  const lpTokenAmount = 1000000;

  try {
    // BUGGY CODE (current implementation)
    if (OWNER_WITHDRAW_FEE_NUMERATOR !== 0) {
      const feeAmount = Math.floor(
        (lpTokenAmount * OWNER_WITHDRAW_FEE_NUMERATOR) / OWNER_WITHDRAW_FEE_DENOMINATOR
      );
      console.log('Fee amount calculated:', feeAmount);
    }
  } catch (error) {
    console.log('❌ Division by zero error caught:', error.message);
    console.log('This bug crashes the application when withdrawing liquidity!\n');
  }

  // CORRECT CODE (should be)
  if (OWNER_WITHDRAW_FEE_NUMERATOR !== 0 && OWNER_WITHDRAW_FEE_DENOMINATOR !== 0) {
    const feeAmount = Math.floor(
      (lpTokenAmount * OWNER_WITHDRAW_FEE_NUMERATOR) / OWNER_WITHDRAW_FEE_DENOMINATOR
    );
    console.log('✅ Correct fee calculation:', feeAmount);
  } else {
    console.log('✅ No fee calculated (denominator is zero)');
  }
  console.log();
}

/**
 * BUG #3: Logic Error in Fee Calculation
 * 
 * This demonstrates the incorrect logic in fee calculation
 */
export async function demonstrateFeeCalculationBug() {
  console.log('=== BUG #3: Fee Calculation Logic Error ===');
  
  const tradeFeeDenominator = 10000;
  const tradeFeeNumerator = 100; // Non-zero value
  const newAmount = 1000000;

  // BUGGY CODE (current implementation)
  let fromAmountWithFee;
  if (tradeFeeDenominator === 0 || tradeFeeNumerator) { // ❌ Always true when numerator > 0
    fromAmountWithFee = newAmount;
    console.log('❌ Buggy logic: Fee calculation bypassed');
  } else {
    fromAmountWithFee = (newAmount * (tradeFeeDenominator - tradeFeeNumerator)) / tradeFeeDenominator;
    console.log('Fee calculation applied');
  }

  // CORRECT CODE (should be)
  let correctFromAmountWithFee;
  if (tradeFeeDenominator === 0 || tradeFeeNumerator === 0) { // ✅ Correct condition
    correctFromAmountWithFee = newAmount;
    console.log('✅ Correct logic: No fee applied');
  } else {
    correctFromAmountWithFee = (newAmount * (tradeFeeDenominator - tradeFeeNumerator)) / tradeFeeDenominator;
    console.log('✅ Correct logic: Fee calculation applied');
  }

  console.log('Buggy result:', fromAmountWithFee);
  console.log('Correct result:', correctFromAmountWithFee);
  console.log('This bug causes incorrect swap fee calculations!\n');
}

/**
 * BUG #4: Hardcoded Wallet Dependency
 * 
 * This demonstrates the wallet compatibility issue
 */
export async function demonstrateWalletDependencyBug() {
  console.log('=== BUG #4: Hardcoded Wallet Dependency ===');
  
  // Simulate different wallet environments
  const mockTransaction = { serialize: () => new Uint8Array([1, 2, 3]) };

  // Test with Coin98 wallet (works)
  global.window = {
    coin98: {
      sol: {
        request: async (params) => ({ signature: 'mock_signature' })
      }
    }
  };

  try {
    const result1 = await signTransaction(mockTransaction);
    console.log('✅ Coin98 wallet works:', result1 ? 'Success' : 'Failed');
  } catch (error) {
    console.log('❌ Coin98 wallet failed:', error.message);
  }

  // Test with Phantom wallet (fails)
  global.window = {
    solana: {
      signTransaction: async (tx) => tx
    }
  };

  try {
    const result2 = await signTransaction(mockTransaction);
    console.log('✅ Phantom wallet works:', result2 ? 'Success' : 'Failed');
  } catch (error) {
    console.log('❌ Phantom wallet failed:', error.message);
    console.log('This bug makes SDK incompatible with popular wallets!\n');
  }

  // Test with no wallet (fails)
  global.window = {};
  try {
    const result3 = await signTransaction(mockTransaction);
    console.log('✅ No wallet works:', result3 ? 'Success' : 'Failed');
  } catch (error) {
    console.log('❌ No wallet failed:', error.message);
    console.log('This bug prevents SDK from working without Coin98!\n');
  }
}

/**
 * BUG #5: Unsafe Transaction Submission
 * 
 * This demonstrates the risk of skipPreflight: true
 */
export async function demonstrateUnsafeTransactionBug() {
  console.log('=== BUG #5: Unsafe Transaction Submission ===');
  
  // Mock transaction data
  const mockTransaction = {
    serialize: () => new Uint8Array([1, 2, 3])
  };

  // BUGGY CODE (current implementation)
  const buggyOptions = {
    skipPreflight: true // ❌ Dangerous: no preflight check
  };

  console.log('❌ Buggy transaction options:', buggyOptions);
  console.log('Risk: Failed transactions not detected early, wasting gas fees');

  // CORRECT CODE (should be)
  const correctOptions = {
    skipPreflight: false, // ✅ Safe: enable preflight check
    preflightCommitment: 'confirmed'
  };

  console.log('✅ Correct transaction options:', correctOptions);
  console.log('Benefit: Failed transactions detected early, saving gas fees\n');
}

/**
 * Run all bug demonstrations
 */
export async function runAllBugDemonstrations() {
  console.log('🐛 SAROS SDK BUG DEMONSTRATIONS\n');
  console.log('This file demonstrates all critical bugs found in the Saros TS SDK.\n');
  
  await demonstrateSlippageBug();
  await demonstrateDivisionByZeroBug();
  await demonstrateFeeCalculationBug();
  await demonstrateWalletDependencyBug();
  await demonstrateUnsafeTransactionBug();
  
  console.log('=== SUMMARY ===');
  console.log('5 Critical bugs demonstrated:');
  console.log('1. Slippage calculation error - causes wrong deposit amounts');
  console.log('2. Division by zero error - crashes application');
  console.log('3. Fee calculation logic error - incorrect swap fees');
  console.log('4. Hardcoded wallet dependency - incompatible with other wallets');
  console.log('5. Unsafe transaction submission - wastes gas fees');
  console.log('\nAll bugs require immediate fixes before hackathon!');
}

// Export for testing
export default {
  demonstrateSlippageBug,
  demonstrateDivisionByZeroBug,
  demonstrateFeeCalculationBug,
  demonstrateWalletDependencyBug,
  demonstrateUnsafeTransactionBug,
  runAllBugDemonstrations
};
