// serious_fixes.js
// OK, enough jokes. Here's how to actually fix things.

const { PublicKey } = require('@solana/web3.js');
const BN = require('bn.js');

// Finally, some actual validation!
function validateSlippage(slippage) {
    if (slippage < 0 || slippage > 100) {
        throw new Error(`Slippage must be between 0-100%. ${slippage}% is financial suicide`);
    }
}

function validatePublicKey(address, fieldName = 'address') {
    if (!address) {
        throw new Error(`${fieldName} is required. No, really.`);
    }
    
    try {
        return new PublicKey(address);
    } catch (error) {
        throw new Error(`Invalid ${fieldName}: ${address}. Try harder.`);
    }
}

// Use BN.js like responsible adults
function safeMultiply(a, b) {
    return new BN(a).mul(new BN(b));
}

module.exports = {
    validateSlippage,
    validatePublicKey,
    safeMultiply
};
