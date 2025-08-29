import { Helius, Address } from 'helius-sdk'

export const getPriorityFeeEstimate = async (heliusEndpoint, transaction) => {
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
    const helius = new Helius(process.env.HELIUS_API_KEY);
    const serializedTx = transaction.serialize();

    const response = await helius.rpc.getComputeUnits({
        transaction: serializedTx
      });
      
    const computeUnits = response.computeUnits;
    return computeUnits;
}