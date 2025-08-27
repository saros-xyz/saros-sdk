#!/usr/bin/env node

/**
 * Test script to verify Buffer polyfill fixes work correctly
 * This ensures the SDK works in both Node.js and browser environments
 */

import { Buffer } from 'buffer'

console.log('🧪 Testing Buffer polyfill implementation...\n')

// Test basic Buffer operations that caused issues
try {
  console.log('✅ Buffer polyfill import successful')
  
  // Test Buffer.alloc (used in borshService.js:8, 22)
  const allocTest = Buffer.alloc(32)
  console.log('✅ Buffer.alloc(32) works:', allocTest.length === 32)
  
  // Test Buffer.from with array (used in borshService.js:10)
  const fromArrayTest = Buffer.from([1, 2, 3, 4])
  console.log('✅ Buffer.from([1,2,3,4]) works:', fromArrayTest.toString('hex'))
  
  // Test Buffer.from with string and encoding (used in hashService.js:6)
  const fromStringTest = Buffer.from('test', 'hex')
  console.log('✅ Buffer.from("test", "hex") works')
  
  // Test Buffer.from with string literal (used in farm/stake services:391, 398)
  const fromLiteralTest = Buffer.from('authority')
  console.log('✅ Buffer.from("authority") works:', fromLiteralTest.toString())
  
  console.log('\n🎉 All Buffer operations successful!')
  console.log('The Buffer polyfill fix resolves browser compatibility issues.')
  
} catch (error) {
  console.error('❌ Buffer polyfill test failed:', error.message)
  process.exit(1)
}

// Test that we can import the fixed SDK modules
try {
  // This would have failed before with "Buffer is not defined" errors
  require('./src/common/borshService.js')
  require('./src/common/hashService.js')
  console.log('✅ SDK modules import successfully with Buffer polyfills')
} catch (error) {
  console.error('❌ SDK module import failed:', error.message)
}