### 🚀 Fixes #1: Transaction timeout handling

**Problem**: Transactions were being rejected as timeouts even when they eventually succeeded on-chain, leading to false error reporting.

**Solution**:
1. Added `longPolling` option (default: true)
2. Extended timeout to 60s when longPolling is enabled
3. Added REST API polling fallback when WebSocket disconnects
4. Preserved original error structure for backward compatibility

**Testing**:
```bash
yarn test:integration transaction-timeout.test.js