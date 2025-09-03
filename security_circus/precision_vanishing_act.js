// precision_vanishing_act.js
// Watch as your money disappears through the magic of floating point math!

/*
 * 🎩 The Amazing Disappearing Decimal Trick!
 * "Now you see it... now you don't!"
 */
function makeMoneyVanish(amount, decimals) {
    // Abracadabra! Watch the precision disappear!
    const weiAmount = amount * Math.pow(10, decimals);
    const roundedWei = Math.round(weiAmount);
    
    return {
        original: amount,
        promised: weiAmount,
        reality: roundedWei,
        vanished: weiAmount - roundedWei
    };
}

console.log("\n🔮 The Great Precision Vanishing Act!");
console.log("===================================");

const tricks = [
    { amount: 1000000.0000001, decimals: 6 }, // Watch it disappear!
    { amount: 0.000000001, decimals: 9 },     // Now you see it...
    { amount: 1.999999999, decimals: 6 }      // Now you don't!
];

tricks.forEach(trick => {
    const result = makeMoneyVanish(trick.amount, trick.decimals);
    console.log(`$${result.original} → Promised: ${result.promised}, Actual: ${result.reality}`);
    console.log(`   💨 Vanished: ${result.vanished} (Poof!)`);
});

/*
 * Financial Advisory Rating: 0/10
 * "Not suitable for anyone who likes keeping their money"
 */
