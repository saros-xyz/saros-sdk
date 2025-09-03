// validation.test.js
// Testing our validation because we're responsible adults now

const { validateSlippage, validatePublicKey } = require('./validation');

console.log("🧪 Testing validation functions...");

// Test slippage validation
try {
    validateSlippage(50);
    console.log("✅ Slippage 50%: PASS");
} catch (e) {
    console.log("❌ Slippage 50%: FAIL", e.message);
}

try {
    validateSlippage(500);
    console.log("❌ Slippage 500%: Should have failed but didn't");
} catch (e) {
    console.log("✅ Slippage 500%: Correctly rejected");
}

// Test address validation
try {
    validatePublicKey('8fvtaK4ADcg7uFtBCRSjLsiV7UVp53S7Dr6m1aqHaVxr');
    console.log("✅ Valid address: PASS");
} catch (e) {
    console.log("❌ Valid address: FAIL", e.message);
}

try {
    validatePublicKey('invalid_address');
    console.log("❌ Invalid address: Should have failed but didn't");
} catch (e) {
    console.log("✅ Invalid address: Correctly rejected");
}
