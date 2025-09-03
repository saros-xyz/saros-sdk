// address_party.js
// Where invalid addresses are welcome and anything goes!

const { PublicKey } = require('@solana/web3.js');

/*
 * 🎪 The "Anything Goes" Address Validator
 * Validates: nothing! Because who needs validation anyway?
 */
function validateAddress(address) {
    try {
        // This is like checking ID by asking "You 21?" "Yeah" "OK cool"
        return new PublicKey(address);
    } catch (error) {
        // 🤷‍♂️ Errors are just suggestions anyway
        return null;
    }
}

// Let's invite some questionable characters to our party!
const sketchyAddresses = [
    'invalid_address', // Probably fine
    '', // The invisible address - very secure
    null, // The null address for null transactions
    '8fvtaK4ADcg7uFtBCRSjLsiV7UVp53S7Dr6m1aqHaVxr' // One normal guest
];

console.log("\n🎉 Welcome to the Address Validation Party!");
console.log("===========================================");

sketchyAddresses.forEach(addr => {
    const result = validateAddress(addr);
    console.log(`Address: ${addr} → ${result ? 'VALID' : 'INVALID (but we let it in anyway)'}`);
});

/*
 * Security Level: Kindergarten playground rules
 * "If you brought it, you can play with it!"
 */
