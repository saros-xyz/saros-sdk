import { config } from '../config/env';
import { Helius, Address } from 'helius-sdk';

export const getPriorityFeeEstimate = async (transaction) => {
    const heliusEndpoint = config.getHeliusEndpoint();
    const serializedTx = transaction.serialize();
  
    const response = await fetch(heliusEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'helius-example',
        method: 'getPriorityFeeEstimate',
        params: [{
          transaction: serializedTx,
          options: { recommended: true }
        }]
      }),
    });
  
    const { result } = await response.json();
    const priorityFee = result.priorityFeeEstimate;
    return priorityFee;
};

export const getOptimalComputeUnits = async (transaction) => {
    const heliusApiKey = config.helius.apiKey;
    const serializedTx = transaction.serialize();
    const helius = new Helius(heliusApiKey);

    const response = await helius.rpc.getComputeUnits({
        transaction: serializedTx
    });

    if (response === null) {
        throw new Error('Failed to fetch compute units: response is null');
    }
    
    const computeUnits = response;
    return computeUnits;
}