/**
 * Integration Tests for Saros SDK
 * Tests the interaction between different services and components
 */

const { PublicKey } = require('@solana/web3.js');
const BN = require('bn.js');

// Mock external dependencies
jest.mock('@solana/web3.js');
jest.mock('@project-serum/anchor');

describe('Integration Tests - Service Interactions', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';
  const differentPublicKey = '22222222222222222222222222222222222222222222';

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Mock PublicKey constructor
    PublicKey.mockImplementation((key) => {
      if (typeof key === 'string' && key.length === 44) {
        return {
          toBase58: () => key,
          equals: jest.fn((other) => key === other.toBase58()),
          toString: () => key
        };
      }
      throw new Error('Invalid public key');
    });
  });

  describe('Farm Service Integration', () => {
    test('should validate all parameters in complete staking flow', async () => {
      const { SarosFarmService } = require('../src/farm/sarosFarmServices');
      
      const mockConnection = {
        getAccountInfo: jest.fn().mockResolvedValue({
          data: Buffer.alloc(0),
          owner: new PublicKey(validPublicKey)
        }),
        getTokenAccountBalance: jest.fn().mockResolvedValue({
          value: { amount: '1000' }
        })
      };

      // Mock the getPoolData method
      SarosFarmService.getPoolData = jest.fn().mockResolvedValue({
        stakingTokenMint: new PublicKey(validPublicKey),
        stakingTokenAccount: new PublicKey(differentPublicKey),
        authorityAddress: new PublicKey(validPublicKey)
      });

      SarosFarmService.findUserPoolAddress = jest.fn().mockResolvedValue([
        new PublicKey(differentPublicKey),
        1
      ]);

      // Test with valid parameters
      await expect(
        SarosFarmService.stakePool(
          mockConnection,
          { publicKey: new PublicKey(validPublicKey) },
          validPublicKey,
          1000,
          validPublicKey,
          [],
          validPublicKey
        )
      ).resolves.toBeDefined();
    });

    test('should reject staking with invalid amount across service layers', async () => {
      const { SarosFarmService } = require('../src/farm/sarosFarmServices');
      
      const mockConnection = {
        getAccountInfo: jest.fn().mockResolvedValue({
          data: Buffer.alloc(0),
          owner: new PublicKey(validPublicKey)
        })
      };

      // Should fail at service layer validation before reaching instruction layer
      await expect(
        SarosFarmService.stakePool(
          mockConnection,
          { publicKey: new PublicKey(validPublicKey) },
          validPublicKey,
          -1000, // Invalid negative amount
          validPublicKey,
          [],
          validPublicKey
        )
      ).rejects.toThrow('Invalid stake amount');
    });
  });

  describe('Swap Service Integration', () => {
    test('should validate swap parameters end-to-end', async () => {
      // Mock required dependencies
      jest.doMock('../src/common', () => ({
        findAssociatedTokenAddress: jest.fn().mockResolvedValue(new PublicKey(validPublicKey)),
        getTokenAccountInfo: jest.fn(),
        getTokenMintInfo: jest.fn(),
        genOwnerSolana: jest.fn().mockResolvedValue({
          publicKey: new PublicKey(validPublicKey)
        }),
        messFail: [],
        createAssociatedTokenAccountIfNotExist: jest.fn().mockResolvedValue(new PublicKey(validPublicKey)),
        deserializeAccount: jest.fn(),
        createTransactions: jest.fn().mockResolvedValue({
          add: jest.fn()
        }),
        sendTransaction: jest.fn().mockResolvedValue('mock-hash'),
        isAddressInUse: jest.fn().mockResolvedValue(false)
      }));

      const { swapSaros } = require('../src/swap/sarosSwapServices');
      const mockConnection = {};

      // Should fail validation before reaching blockchain
      await expect(
        swapSaros(
          mockConnection,
          validPublicKey,
          differentPublicKey,
          -500, // Invalid negative amount
          100,
          null,
          validPublicKey,
          validPublicKey,
          validPublicKey,
          differentPublicKey
        )
      ).rejects.toThrow('Invalid amountFrom');
    });
  });

  describe('Token Transfer Integration', () => {
    test('should prevent dangerous transfers at instruction level', async () => {
      const { TokenProgramInstructionService } = require('../src/common/tokenProgramInstructionService');

      // Should prevent same-account transfers
      await expect(
        TokenProgramInstructionService.createTransferTransaction(
          new PublicKey(validPublicKey),
          new PublicKey(validPublicKey),
          new PublicKey(validPublicKey), // Same as source
          1000
        )
      ).rejects.toThrow('Security Error: Cannot transfer to the same account');
    });
  });
});

describe('Integration Tests - Error Handling', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';

  test('should handle cascading validation failures gracefully', async () => {
    const { SarosFarmService } = require('../src/farm/sarosFarmServices');
    
    const mockConnection = {
      getAccountInfo: jest.fn().mockRejectedValue(new Error('Network error'))
    };

    // Should fail gracefully with network errors
    await expect(
      SarosFarmService.stakePool(
        mockConnection,
        { publicKey: new PublicKey(validPublicKey) },
        'invalid-address', // This should fail first
        1000,
        validPublicKey,
        [],
        validPublicKey
      )
    ).rejects.toThrow('Invalid public key');
  });
});

describe('Integration Tests - Performance and DoS Protection', () => {
  const validPublicKey = '11111111111111111111111111111111111111111111';

  test('should handle multiple rapid validation calls', () => {
    const { SarosFarmInstructionService } = require('../src/farm/sarosFarmServiceIntructions');
    
    // Simulate rapid-fire validation calls
    const promises = [];
    for (let i = 0; i < 100; i++) {
      promises.push(
        new Promise((resolve, reject) => {
          try {
            SarosFarmInstructionService.stakePoolInstruction(
              new PublicKey(validPublicKey),
              new PublicKey(validPublicKey),
              new PublicKey(validPublicKey),
              new PublicKey(validPublicKey),
              new PublicKey(validPublicKey),
              i === 50 ? -1 : 1000, // One invalid call in the middle
              new PublicKey(validPublicKey)
            );
            resolve('success');
          } catch (error) {
            reject(error);
          }
        })
      );
    }

    // Should handle the load and still catch the invalid call
    return Promise.allSettled(promises).then(results => {
      const rejected = results.filter(r => r.status === 'rejected');
      expect(rejected).toHaveLength(1);
      expect(rejected[0].reason.message).toContain('must be positive');
    });
  });

  test('should prevent resource exhaustion with large inputs', () => {
    const { SarosFarmInstructionService } = require('../src/farm/sarosFarmServiceIntructions');
    
    // Test with extremely large BN
    const hugeBN = new BN('9'.repeat(1000)); // 1000 digit number
    
    expect(() => {
      SarosFarmInstructionService.stakePoolInstruction(
        new PublicKey(validPublicKey),
        new PublicKey(validPublicKey),
        new PublicKey(validPublicKey),
        new PublicKey(validPublicKey),
        new PublicKey(validPublicKey),
        hugeBN,
        new PublicKey(validPublicKey)
      );
    }).not.toThrow(); // Should handle large numbers gracefully
  });
});