// number_juggling.js
// Because who needs math when you can have magic!

const BN = require('bn.js');

/*
 * 🎩 The Magical Number Manipulator 3000
 * Warning: May cause integer overflow, underflow, or spontaneous combustion
 */
function performMathMagic() {
    const numbersThatShouldBreakThings = [
        Number.MAX_SAFE_INTEGER + 1, // This is fine 🔥
        '115792089237316195423570985008687907853269984665640564039457584007913129639935', // Just a small number
        '0.000000000000000000000000000000000000000000000000000000000000000000000000001' // Basically nothing
    ];

    console.log("\n🔮 Behold! Mathematical Madness!");
    console.log("================================");

    numbersThatShouldBreakThings.forEach((num, i) => {
        try {
            const bn = new BN(num.toString());
            console.log(`Magic Trick #${i+1}: ${num} becomes ${bn.toString()}`);
        } catch (error) {
            console.log(`Magic Trick #${i+1}: ${num} disappeared! ${error.message}`);
        }
    });
}

performMathMagic();

/*
 * Safety Level: Juggling chainsaws while blindfolded
 * "What could possibly go wrong?"
 */
