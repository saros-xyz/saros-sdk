// oops_all_slippage.js
// Because letting users set 500% slippage is like giving a toddler a chainsaw

const { PublicKey } = require('@solana/web3.js');

/*
 * 🚨 CRITICAL BUG: Slippage >100% lets users lose ALL their money
 * It's like a reverse casino where the house always wins... wait
 */
function howToLoseAllYourMoney(amount, slippagePercent) {
    // Pro tip: Don't do this unless you hate your users
    const slippageAmount = (amount * slippagePercent) / 100;
    return Math.max(0, amount - slippageAmount); // Math.max(0, your savings)
}

// Let's simulate financial regret!
console.log("💸 Welcome to the Saros 'How to Lose Money' simulator!");
console.log("======================================================");

[100, 200, 500].forEach(slippage => {
    const output = howToLoseAllYourMoney(1000, slippage);
    console.log(`With ${slippage}% slippage, $1000 becomes: $${output}`);
    
    if (output === 0) {
        console.log("   🚨 Congratulations! You've achieved bankruptcy!");
    }
});

/*
 * Expected: "Sorry, that's too much slippage buddy"
 * Actual: "Here, have some financial ruin instead"
 */
