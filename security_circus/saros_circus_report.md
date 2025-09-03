# 🎪 Saros SDK Vulnerability Circus Report

Welcome to the greatest show on blockchain! Below you'll find all the ways the Saros SDK could potentially make users lose money, cry, or question their life choices.

## 🎯 Act 1: The Slippage Disaster
**Severity:** Critical 🚨  
**File:** `oops_all_slippage.js`

### The Gist:
Users can set slippage to 500% and watch their money vanish faster than a magician's rabbit. It's like a reverse casino!

### How to Reproduce:
1. Run `node oops_all_slippage.js`
2. Watch $1000 become $0
3. Cry a little

### Suggested Fix:
```javascript
// Maybe don't let people shoot themselves in the foot?
if (slippage > 100) {
    throw new Error("Bro, maybe don't?");
}
