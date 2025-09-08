import { BorshCoder, BN } from '@project-serum/anchor';
import { SystemProgram, TransactionInstruction, PublicKey } from '@solana/web3.js';
import { SarosFarmIdl, TOKEN_PROGRAM_ID } from '../constants';

const coder = new BorshCoder(SarosFarmIdl);

// Input validation helper functions
const validatePublicKey = (address, paramName) => {
  try {
    return new PublicKey(address);
  } catch (e) {
    throw new Error(`Invalid public key provided for ${paramName}: ${e.message}`);
  }
};

const validateAmount = (amount, paramName = 'amount') => {
  if (typeof amount !== 'number' && typeof amount !== 'string' && !(amount instanceof BN)) {
    throw new Error(`Invalid ${paramName}: must be a number, string, or BN instance`);
  }
  
  let bnAmount;
  if (amount instanceof BN) {
    bnAmount = amount;
  } else {
    // Convert to string first to handle large numbers safely
    const amountStr = String(amount);
    if (!/^\d+$/.test(amountStr)) {
      throw new Error(`Invalid ${paramName}: must be a positive integer`);
    }
    bnAmount = new BN(amountStr);
  }
  
  if (bnAmount.isNeg()) {
    throw new Error(`Invalid ${paramName}: must be positive`);
  }
  
  if (bnAmount.isZero()) {
    throw new Error(`Invalid ${paramName}: must be greater than zero`);
  }
  
  return bnAmount;
};

const validateNonce = (nonce, paramName) => {
  if (typeof nonce !== 'number' || !Number.isInteger(nonce) || nonce < 0 || nonce > 255) {
    throw new Error(`Invalid ${paramName}: must be an integer between 0 and 255`);
  }
  return nonce;
};

export class SarosFarmInstructionService {
  static createUserPoolInstruction(
    payerAddress,
    poolAddress,
    userPoolAddress,
    userPoolNonce,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPayerAddress = validatePublicKey(payerAddress, 'payerAddress');
    const validatedPoolAddress = validatePublicKey(poolAddress, 'poolAddress');
    const validatedUserPoolAddress = validatePublicKey(userPoolAddress, 'userPoolAddress');
    const validatedUserPoolNonce = validateNonce(userPoolNonce, 'userPoolNonce');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {
      userPoolNonce: validatedUserPoolNonce,
    };
    const data = coder.instruction.encode('createUserPool', request);

    const keys = [
      { pubkey: validatedPayerAddress, isSigner: true, isWritable: true },
      { pubkey: validatedPoolAddress, isSigner: false, isWritable: false },
      { pubkey: validatedUserPoolAddress, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static stakePoolInstruction(
    poolAddress,
    poolStakingTokenAddress,
    userAddress,
    userPoolAddress,
    userStakingTokenAddress,
    amount,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPoolAddress = validatePublicKey(poolAddress, 'poolAddress');
    const validatedPoolStakingTokenAddress = validatePublicKey(poolStakingTokenAddress, 'poolStakingTokenAddress');
    const validatedUserAddress = validatePublicKey(userAddress, 'userAddress');
    const validatedUserPoolAddress = validatePublicKey(userPoolAddress, 'userPoolAddress');
    const validatedUserStakingTokenAddress = validatePublicKey(userStakingTokenAddress, 'userStakingTokenAddress');
    const validatedAmount = validateAmount(amount, 'amount');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {
      amount: validatedAmount,
    };
    const data = coder.instruction.encode('stakePool', request);

    const keys = [
      { pubkey: validatedPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedPoolStakingTokenAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserAddress, isSigner: true, isWritable: false },
      { pubkey: validatedUserPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserStakingTokenAddress, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static createUserPoolRewardInstruction(
    payerAddress,
    poolRewardAddress,
    userPoolRewardAddress,
    userPoolRewardNonce,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPayerAddress = validatePublicKey(payerAddress, 'payerAddress');
    const validatedPoolRewardAddress = validatePublicKey(poolRewardAddress, 'poolRewardAddress');
    const validatedUserPoolRewardAddress = validatePublicKey(userPoolRewardAddress, 'userPoolRewardAddress');
    const validatedUserPoolRewardNonce = validateNonce(userPoolRewardNonce, 'userPoolRewardNonce');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {
      userPoolRewardNonce: validatedUserPoolRewardNonce,
    };
    const data = coder.instruction.encode('createUserPoolReward', request);

    const keys = [
      { pubkey: validatedPayerAddress, isSigner: true, isWritable: true },
      { pubkey: validatedPoolRewardAddress, isSigner: false, isWritable: false },
      { pubkey: validatedUserPoolRewardAddress, isSigner: false, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static stakePoolRewardInstruction(
    poolAddress,
    poolRewardAddress,
    userAddress,
    userPoolAddress,
    userPoolRewardAddress,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPoolAddress = validatePublicKey(poolAddress, 'poolAddress');
    const validatedPoolRewardAddress = validatePublicKey(poolRewardAddress, 'poolRewardAddress');
    const validatedUserAddress = validatePublicKey(userAddress, 'userAddress');
    const validatedUserPoolAddress = validatePublicKey(userPoolAddress, 'userPoolAddress');
    const validatedUserPoolRewardAddress = validatePublicKey(userPoolRewardAddress, 'userPoolRewardAddress');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {};
    const data = coder.instruction.encode('stakePoolReward', request);

    const keys = [
      { pubkey: validatedPoolAddress, isSigner: false, isWritable: false },
      { pubkey: validatedPoolRewardAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserAddress, isSigner: true, isWritable: false },
      { pubkey: validatedUserPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserPoolRewardAddress, isSigner: false, isWritable: true },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static decodePoolRewardAccount(data) {
    const result = coder.accounts.decode('PoolReward', data);
    return result;
  }

  static claimRewardInstruction(
    poolRewardAddress,
    poolRewardAuthorityAddress,
    poolRewardTokenAddress,
    userAddress,
    userPoolRewardAddress,
    userRewardTokenAddress,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPoolRewardAddress = validatePublicKey(poolRewardAddress, 'poolRewardAddress');
    const validatedPoolRewardAuthorityAddress = validatePublicKey(poolRewardAuthorityAddress, 'poolRewardAuthorityAddress');
    const validatedPoolRewardTokenAddress = validatePublicKey(poolRewardTokenAddress, 'poolRewardTokenAddress');
    const validatedUserAddress = validatePublicKey(userAddress, 'userAddress');
    const validatedUserPoolRewardAddress = validatePublicKey(userPoolRewardAddress, 'userPoolRewardAddress');
    const validatedUserRewardTokenAddress = validatePublicKey(userRewardTokenAddress, 'userRewardTokenAddress');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {};
    const data = coder.instruction.encode('claimReward', request);

    const keys = [
      { pubkey: validatedPoolRewardAddress, isSigner: false, isWritable: true },
      {
        pubkey: validatedPoolRewardAuthorityAddress,
        isSigner: false,
        isWritable: false,
      },
      { pubkey: validatedPoolRewardTokenAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserAddress, isSigner: true, isWritable: false },
      { pubkey: validatedUserPoolRewardAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserRewardTokenAddress, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static unstakePoolInstruction(
    poolAddress,
    poolAuthorityAddress,
    poolStakingTokenAddress,
    userAddress,
    userPoolAddress,
    userStakingTokenAddress,
    amount,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPoolAddress = validatePublicKey(poolAddress, 'poolAddress');
    const validatedPoolAuthorityAddress = validatePublicKey(poolAuthorityAddress, 'poolAuthorityAddress');
    const validatedPoolStakingTokenAddress = validatePublicKey(poolStakingTokenAddress, 'poolStakingTokenAddress');
    const validatedUserAddress = validatePublicKey(userAddress, 'userAddress');
    const validatedUserPoolAddress = validatePublicKey(userPoolAddress, 'userPoolAddress');
    const validatedUserStakingTokenAddress = validatePublicKey(userStakingTokenAddress, 'userStakingTokenAddress');
    const validatedAmount = validateAmount(amount, 'amount');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {
      amount: validatedAmount,
    };
    const data = coder.instruction.encode('unstakePool', request);

    const keys = [
      { pubkey: validatedPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedPoolAuthorityAddress, isSigner: false, isWritable: false },
      { pubkey: validatedPoolStakingTokenAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserAddress, isSigner: true, isWritable: false },
      { pubkey: validatedUserPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserStakingTokenAddress, isSigner: false, isWritable: true },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static unstakePoolRewardInstruction(
    poolAddress,
    poolRewardAddress,
    userAddress,
    userPoolAddress,
    userPoolRewardAddress,
    sarosFarmProgramAddress
  ) {
    // Input validation
    const validatedPoolAddress = validatePublicKey(poolAddress, 'poolAddress');
    const validatedPoolRewardAddress = validatePublicKey(poolRewardAddress, 'poolRewardAddress');
    const validatedUserAddress = validatePublicKey(userAddress, 'userAddress');
    const validatedUserPoolAddress = validatePublicKey(userPoolAddress, 'userPoolAddress');
    const validatedUserPoolRewardAddress = validatePublicKey(userPoolRewardAddress, 'userPoolRewardAddress');
    const validatedSarosFarmProgramAddress = validatePublicKey(sarosFarmProgramAddress, 'sarosFarmProgramAddress');

    const request = {};
    const data = coder.instruction.encode('unstakePoolReward', request);

    const keys = [
      { pubkey: validatedPoolAddress, isSigner: false, isWritable: false },
      { pubkey: validatedPoolRewardAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserAddress, isSigner: true, isWritable: false },
      { pubkey: validatedUserPoolAddress, isSigner: false, isWritable: true },
      { pubkey: validatedUserPoolRewardAddress, isSigner: false, isWritable: true },
    ];

    return new TransactionInstruction({
      data,
      keys,
      programId: validatedSarosFarmProgramAddress,
    });
  }

  static decodePoolAccount(data) {
    const result = coder.accounts.decode('Pool', data);
    return result;
  }
}
