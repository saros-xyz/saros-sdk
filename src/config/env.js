export const config = {
  helius: {
    endpoint: process.env.HELIUS_RPC_ENDPOINT || 'https://mainnet.helius-rpc.com',
    apiKey: process.env.HELIUS_API_KEY || '',
  },
  
  getHeliusEndpoint: () => {
    const { endpoint, apiKey } = config.helius;
    if (!apiKey) {
      throw new Error('HELIUS_API_KEY environment variable is required');
    }
    return `${endpoint}/?api-key=${apiKey}`;
  }
};

export const validateEnvironment = () => {
  if (!process.env.HELIUS_API_KEY) {
    console.warn('Warning: HELIUS_API_KEY environment variable is not set. Priority fee estimation may fail.');
  }
}; 