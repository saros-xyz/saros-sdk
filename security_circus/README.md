# 🎪 Saros Security Circus

Welcome to the vulnerability showcase! This directory contains demonstrations of security issues we found and fixed.

## 🎭 Acts in This Circus

1. **`oops_all_slippage.js`** - How to lose all your money with 500% slippage
2. **`address_party.js`** - Where any string is a valid address! 
3. **`number_juggling.js`** - Math so wild it might be magic
4. **`precision_vanishing_act.js`** - Watch decimals disappear!
5. **`saros_circus_report.md`** - The main event program

## 🔧 The Fixes

We added proper validation in `src/utils/validation.js`:
- Slippage capped at 100% (sorry thrill-seekers)
- Actual address validation
- Safe math operations

## 🧪 Testing

Run the validation tests:
```bash
node src/utils/validation.test.js
