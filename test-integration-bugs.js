// Test demonstrating wallet dependency and network configuration issues
// Run in browser console or with jsdom

console.log("=== BUG #3: Hardcoded Mainnet Connection Test ===");

// Simulate the current broken genConnectionSolana function
function genConnectionSolana_BROKEN() {
  // This represents the current broken code
  return {
    rpcEndpoint: "https://api.mainnet-beta.solana.com",
    commitment: "singleGossip",
  };
}

// Proposed fixed version
function genConnectionSolana_FIXED(
  network = "mainnet",
  commitment = "singleGossip"
) {
  const endpoints = {
    mainnet: "https://api.mainnet-beta.solana.com",
    devnet: "https://api.devnet.solana.com",
    testnet: "https://api.testnet.solana.com",
    localnet: "http://127.0.0.1:8899",
  };

  const endpoint = endpoints[network] || network;
  return {
    rpcEndpoint: endpoint,
    commitment: commitment,
  };
}

console.log("🐛 BROKEN: Always connects to mainnet");
console.log("Mainnet connection:", genConnectionSolana_BROKEN());

console.log("\n✅ FIXED: Configurable network");
console.log("Mainnet connection:", genConnectionSolana_FIXED("mainnet"));
console.log("Devnet connection:", genConnectionSolana_FIXED("devnet"));
console.log("Testnet connection:", genConnectionSolana_FIXED("testnet"));
console.log(
  "Custom RPC:",
  genConnectionSolana_FIXED("https://my-custom-rpc.com")
);

console.log("\n=== BUG #4: Wallet Dependency Test ===");

// Simulate the current broken signTransaction function
async function signTransaction_BROKEN(transaction) {
  try {
    // This will fail if window.coin98 doesn't exist
    const result = await window.coin98.sol.request({
      method: "sol_sign",
      params: [transaction],
    });
    console.log("✅ Transaction signed with Coin98");
    return result;
  } catch (error) {
    console.log("❌ Signing failed:", error.message);
    throw error;
  }
}

// Proposed fixed version with wallet adapter pattern
async function signTransaction_FIXED(transaction, walletAdapter = null) {
  // Check for provided adapter first
  if (walletAdapter && typeof walletAdapter.signTransaction === "function") {
    try {
      console.log("✅ Using provided wallet adapter");
      return await walletAdapter.signTransaction(transaction);
    } catch (error) {
      throw new Error(`Wallet adapter signing failed: ${error.message}`);
    }
  }

  // Fallback to Coin98 if available
  if (typeof window !== "undefined" && window.coin98?.sol) {
    try {
      console.log("✅ Using Coin98 wallet fallback");
      return await window.coin98.sol.request({
        method: "sol_sign",
        params: [transaction],
      });
    } catch (error) {
      throw new Error(`Coin98 signing failed: ${error.message}`);
    }
  }

  // Clear error message
  throw new Error(
    "No wallet adapter provided and Coin98 wallet not detected. " +
      "Please provide a wallet adapter or install Coin98 wallet."
  );
}

// Test scenarios
async function testWalletScenarios() {
  const mockTransaction = { signatures: [] };

  console.log("\n🧪 Testing wallet scenarios:");

  // Scenario 1: No wallet available
  console.log("\n1. No wallet available:");
  const originalCoin98 = global.window?.coin98;
  if (typeof window !== "undefined") delete window.coin98;

  try {
    await signTransaction_BROKEN(mockTransaction);
  } catch (error) {
    console.log(`❌ Broken version failed: ${error.message}`);
  }

  try {
    await signTransaction_FIXED(mockTransaction);
  } catch (error) {
    console.log(`✅ Fixed version failed gracefully: ${error.message}`);
  }

  // Scenario 2: Custom wallet adapter provided
  console.log("\n2. Custom wallet adapter provided:");
  const mockWalletAdapter = {
    signTransaction: async (tx) => {
      console.log("Mock wallet adapter signing transaction");
      return { ...tx, signed: true };
    },
  };

  try {
    const result = await signTransaction_FIXED(
      mockTransaction,
      mockWalletAdapter
    );
    console.log("✅ Custom wallet adapter worked:", result.signed);
  } catch (error) {
    console.log(`❌ Custom wallet adapter failed: ${error.message}`);
  }

  // Scenario 3: Coin98 available
  console.log("\n3. Coin98 wallet available:");
  if (typeof window !== "undefined") {
    window.coin98 = {
      sol: {
        request: async ({ method, params }) => {
          console.log(`Mock Coin98 ${method} called`);
          return { signature: "mock_signature", publicKey: "mock_public_key" };
        },
      },
    };

    try {
      const result = await signTransaction_FIXED(mockTransaction);
      console.log("✅ Coin98 fallback worked");
    } catch (error) {
      console.log(`❌ Coin98 fallback failed: ${error.message}`);
    }
  }

  // Restore original state
  if (typeof window !== "undefined" && originalCoin98) {
    window.coin98 = originalCoin98;
  }
}

console.log("\n=== BUG #5: Error Handling Test ===");

// Current inconsistent error handling
function parseError_BROKEN(error) {
  // This represents the duplicated logic in the original code
  const customError = error?.InstructionError?.[1]?.Custom || 0;

  if (customError === 30 || customError === 16) {
    return "Error exceedsLimit";
  } else if (customError === 1) {
    return "Error gasSolNotEnough";
  } else {
    return "txsFail";
  }
}

// Proposed centralized error handling
class SarosError extends Error {
  constructor(message, code, originalError = null) {
    super(message);
    this.name = "SarosError";
    this.code = code;
    this.originalError = originalError;
  }
}

const ERROR_CODES = {
  INSUFFICIENT_FUNDS: "INSUFFICIENT_FUNDS",
  EXCEEDS_LIMIT: "EXCEEDS_LIMIT",
  TRANSACTION_FAILED: "TRANSACTION_FAILED",
};

function parseError_FIXED(error) {
  const customError = error?.InstructionError?.[1]?.Custom || 0;

  switch (customError) {
    case 1:
      return new SarosError(
        "Insufficient SOL for transaction",
        ERROR_CODES.INSUFFICIENT_FUNDS,
        error
      );
    case 16:
    case 30:
      return new SarosError(
        "Transaction exceeds limits",
        ERROR_CODES.EXCEEDS_LIMIT,
        error
      );
    default:
      return new SarosError(
        "Transaction failed",
        ERROR_CODES.TRANSACTION_FAILED,
        error
      );
  }
}

// Test error handling
console.log("🐛 BROKEN: Inconsistent error messages");
console.log(
  "Error 1:",
  parseError_BROKEN({ InstructionError: [1, { Custom: 1 }] })
);
console.log(
  "Error 30:",
  parseError_BROKEN({ InstructionError: [1, { Custom: 30 }] })
);

console.log("\n✅ FIXED: Consistent error objects");
const error1 = parseError_FIXED({ InstructionError: [1, { Custom: 1 }] });
const error30 = parseError_FIXED({ InstructionError: [1, { Custom: 30 }] });
console.log("Error 1:", { message: error1.message, code: error1.code });
console.log("Error 30:", { message: error30.message, code: error30.code });

// Run wallet tests if in browser environment
if (typeof window !== "undefined") {
  testWalletScenarios();
} else {
  console.log("\n⚠️  Wallet tests skipped (not in browser environment)");
}

console.log("\n=== All Tests Complete ===");
console.log(
  "🚀 Ready for hackathon with robust error handling and wallet flexibility!"
);
