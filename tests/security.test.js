/**
 * Comprehensive Security Tests for Saros SDK
 * Tests for critical vulnerabilities including input validation,
 * integer overflow/underflow, and data integrity issues.
 */

const { PublicKey } = require('@solana/web3.js');
const BN = require('bn.js');

// Mock modules to avoid actual blockchain calls
jest.mock('@solana/web3.js', () => ({
  PublicKey: jest.fn().mockImplementation((key) => {
    if (typeof key === 'string' && key.length === 44) {
      return {
        toBase58: () => key,
        equals: jest.fn((other) => key === other.toBase58()),
        toString: () => key
      };
    }
    throw new Error('Invalid public key');
  }),
  Transaction: jest.fn(),
  TransactionInstruction: jest.fn(),
  SystemProgram: {
    programId: 'SystemProgram'
  }
}));

jest.mock('@project-serum/anchor', () => ({
  BorshCoder: jest.fn(),
  BN: require('bn.js')
}));

// Import the services to test
const { SarosFarmInstructionService } = require('../src/farm/sarosFarmServiceIntructions');
const { SarosFarmService } = require('../src/farm/sarosFarmServices');
const { SarosStakeServices } = require('../src/stake/SarosStakeServices');
const { TokenProgramInstructionService } = require('../src/common/tokenProgramInstructionService');

describe('Security Tests - Input Validation', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const validAddress = new PublicKey(validPublicKey);
  const validAmount = new BN('1000');
  const validNonce = 1;

  describe('SarosFarmInstructionService Security', () => {
    describe('Amount Validation', () => {
      test('should reject negative amounts', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            -1, // Negative amount - CRITICAL VULNERABILITY
            validAddress
          );
        }).toThrow('Invalid amount: must be positive');
      });

      test('should reject zero amounts', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            0, // Zero amount
            validAddress
          );
        }).toThrow('Invalid amount: must be greater than zero');
      });

      test('should reject non-numeric amounts', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            'invalid', // Non-numeric amount
            validAddress
          );
        }).toThrow('Invalid amount: must be a number, string, or BN instance');
      });

      test('should reject NaN amounts', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            NaN, // NaN amount
            validAddress
          );
        }).toThrow('Invalid amount: must be a positive integer');
      });

      test('should reject Infinity amounts', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            validAddress,
            Infinity, // Infinity amount
            validAddress
          );
        }).toThrow('Invalid amount: must be a positive integer');
      });
    });

    describe('Public Key Validation', () => {
      test('should reject invalid public keys', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            'invalid-key', // Invalid public key
            validAddress,
            validAddress,
            validAmount,
            validAddress
          );
        }).toThrow('Invalid public key provided');
      });

      test('should reject null public keys', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            null, // Null public key
            validAddress,
            validAddress,
            validAmount,
            validAddress
          );
        }).toThrow('Invalid public key provided');
      });

      test('should reject undefined public keys', () => {
        expect(() => {
          SarosFarmInstructionService.stakePoolInstruction(
            undefined, // Undefined public key
            validAddress,
            validAddress,
            validAmount,
            validAddress
          );
        }).toThrow('Invalid public key provided');
      });
    });

    describe('Nonce Validation', () => {
      test('should reject negative nonce', () => {
        expect(() => {
          SarosFarmInstructionService.createUserPoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            -1, // Negative nonce
            validAddress
          );
        }).toThrow('Invalid userPoolNonce: must be an integer between 0 and 255');
      });

      test('should reject nonce greater than 255', () => {
        expect(() => {
          SarosFarmInstructionService.createUserPoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            256, // Nonce > 255
            validAddress
          );
        }).toThrow('Invalid userPoolNonce: must be an integer between 0 and 255');
      });

      test('should reject non-integer nonce', () => {
        expect(() => {
          SarosFarmInstructionService.createUserPoolInstruction(
            validAddress,
            validAddress,
            validAddress,
            1.5, // Non-integer nonce
            validAddress
          );
        }).toThrow('Invalid userPoolNonce: must be an integer between 0 and 255');
      });
    });
  });

  describe('TokenProgramInstructionService Security', () => {
    describe('Transfer Amount Validation', () => {
      test('should reject negative transfer amounts', async () => {
        await expect(
          TokenProgramInstructionService.createTransferTransaction(
            validAddress,
            validAddress,
            validAddress,
            -1000 // Negative amount - CRITICAL VULNERABILITY
          )
        ).rejects.toThrow('Invalid amount: must be positive');
      });

      test('should reject zero transfer amounts', async () => {
        await expect(
          TokenProgramInstructionService.createTransferTransaction(
            validAddress,
            validAddress,
            validAddress,
            0 // Zero amount
          )
        ).rejects.toThrow('Invalid amount: must be greater than zero');
      });

      test('should reject same source and target accounts', async () => {
        await expect(
          TokenProgramInstructionService.createTransferTransaction(
            validAddress,
            validAddress,
            validAddress, // Same as source
            1000
          )
        ).rejects.toThrow('Security Error: Cannot transfer to the same account');
      });
    });
  });
});

describe('Security Tests - Integer Overflow/Underflow', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const validAddress = new PublicKey(validPublicKey);

  describe('Large Number Handling', () => {
    test('should handle maximum safe integer', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          Number.MAX_SAFE_INTEGER,
          validAddress
        );
      }).not.toThrow();
    });

    test('should reject numbers larger than MAX_SAFE_INTEGER', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          Number.MAX_SAFE_INTEGER + 1,
          validAddress
        );
      }).toThrow(); // Should throw due to precision loss
    });

    test('should handle BN instances correctly', () => {
      const largeBN = new BN('999999999999999999999');
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          largeBN,
          validAddress
        );
      }).not.toThrow();
    });

    test('should reject negative BN instances', () => {
      const negativeBN = new BN('-1');
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          negativeBN,
          validAddress
        );
      }).toThrow('Invalid amount: must be positive');
    });
  });
});

describe('Security Tests - Data Integrity', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const validAddress = new PublicKey(validPublicKey);
  const mockConnection = {
    getAccountInfo: jest.fn(),
    getTokenAccountBalance: jest.fn()
  };

  describe('Pool Data Validation', () => {
    test('should validate LP address matches pool staking token mint', async () => {
      const mockPoolData = {
        stakingTokenMint: new PublicKey('22222222222222222222222222222222222222222222')
      };

      // Mock the getPoolData function
      SarosFarmService.getPoolData = jest.fn().mockResolvedValue(mockPoolData);

      await expect(
        SarosFarmService.stakePool(
          mockConnection,
          { publicKey: validAddress },
          validAddress,
          1000,
          validAddress,
          [],
          '33333333333333333333333333333333333333333333' // Different LP address - SECURITY VULNERABILITY
        )
      ).rejects.toThrow('Security Error: LP token address mismatch');
    });

    test('should reject non-existent pool addresses', async () => {
      mockConnection.getAccountInfo.mockResolvedValue(null);

      await expect(
        SarosFarmService.stakePool(
          mockConnection,
          { publicKey: validAddress },
          validAddress,
          1000,
          validAddress,
          [],
          validAddress
        )
      ).rejects.toThrow('Security Error: Pool address');
    });
  });
});

describe('Security Tests - Edge Cases', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const validAddress = new PublicKey(validPublicKey);

  describe('Boundary Conditions', () => {
    test('should handle minimum valid amount', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          1, // Minimum valid amount
          validAddress
        );
      }).not.toThrow();
    });

    test('should handle valid nonce boundaries', () => {
      expect(() => {
        SarosFarmInstructionService.createUserPoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          0, // Minimum valid nonce
          validAddress
        );
      }).not.toThrow();

      expect(() => {
        SarosFarmInstructionService.createUserPoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          255, // Maximum valid nonce
          validAddress
        );
      }).not.toThrow();
    });
  });

  describe('Type Coercion Attacks', () => {
    test('should reject string that looks like negative number', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          '-1', // String negative number
          validAddress
        );
      }).toThrow('Invalid amount: must be a positive integer');
    });

    test('should reject array inputs', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          [1000], // Array input
          validAddress
        );
      }).toThrow('Invalid amount: must be a number, string, or BN instance');
    });

    test('should reject object inputs', () => {
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          { value: 1000 }, // Object input
          validAddress
        );
      }).toThrow('Invalid amount: must be a number, string, or BN instance');
    });
  });
});

describe('Security Tests - Swap Services', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const differentPublicKey = '22222222222222222222222222222222222222222222';

  describe('Swap Amount Validation', () => {
    test('should reject negative swap amounts', async () => {
      await expect(async () => {
        const { swapSaros } = require('../src/swap/sarosSwapServices');
        await swapSaros(
          null, // connection
          validPublicKey,
          differentPublicKey,
          -1000, // Negative amount - CRITICAL VULNERABILITY
          100,
          null,
          validPublicKey,
          validPublicKey,
          validPublicKey,
          differentPublicKey
        );
      }).rejects.toThrow('Invalid amountFrom: must be a positive finite number');
    });

    test('should reject same token swap', async () => {
      await expect(async () => {
        const { swapSaros } = require('../src/swap/sarosSwapServices');
        await swapSaros(
          null, // connection
          validPublicKey,
          differentPublicKey,
          1000,
          100,
          null,
          validPublicKey,
          validPublicKey,
          validPublicKey,
          validPublicKey // Same as fromCoinMint - SECURITY VULNERABILITY
        );
      }).rejects.toThrow('Security Error: Cannot swap the same token to itself');
    });

    test('should validate slippage bounds', async () => {
      await expect(async () => {
        const { getSwapAmountSaros } = require('../src/swap/sarosSwapServices');
        await getSwapAmountSaros(
          null, // connection
          validPublicKey,
          differentPublicKey,
          1000,
          150, // Invalid slippage > 100%
          { address: validPublicKey, tokens: {} }
        );
      }).rejects.toThrow('Invalid slippage: must be between 0 and 100');
    });
  });
});

describe('Security Tests - Comprehensive Attack Scenarios', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const validAddress = new PublicKey(validPublicKey);

  describe('Real-world Attack Simulations', () => {
    test('Malicious frontend trying to drain user funds with negative amount', () => {
      // Simulate a malicious dApp trying to pass -1 which would serialize as MAX_U64
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          -1, // Malicious negative amount
          validAddress
        );
      }).toThrow('Invalid amount: must be positive');
    });

    test('Precision attack with very large numbers', () => {
      // Simulate precision loss attack
      const maliciousAmount = 9007199254740993; // Number.MAX_SAFE_INTEGER + 2
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          maliciousAmount,
          validAddress
        );
      }).toThrow(); // Should be rejected due to precision issues
    });

    test('Type confusion attack', () => {
      // Simulate type confusion attack
      const maliciousInput = {
        toString: () => '1000',
        valueOf: () => -1000
      };
      
      expect(() => {
        SarosFarmInstructionService.stakePoolInstruction(
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          validAddress,
          maliciousInput,
          validAddress
        );
      }).toThrow('Invalid amount: must be a number, string, or BN instance');
    });
  });
});