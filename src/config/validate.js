import { config, validateEnvironment } from './env.js';

export const validateSarosConfig = () => {
  try {
    console.log('🔍 Validating Saros SDK configuration...\n');
    
    if (!config.helius.apiKey) {
      console.error('❌ HELIUS_API_KEY is not set');
      console.log('   Get your API key from: https://dev.helius.xyz/');
      console.log('   Add it to your .env file: HELIUS_API_KEY=your_key_here\n');
      return false;
    }
    
    console.log('✅ HELIUS_API_KEY is configured');
    console.log(`✅ Helius endpoint: ${config.helius.endpoint}`);
    
    try {
      const fullEndpoint = config.getHeliusEndpoint();
      console.log(`✅ Full endpoint constructed successfully`);
      console.log(`   Endpoint: ${fullEndpoint.replace(config.helius.apiKey, '***API_KEY_HIDDEN***')}`);
    } catch (error) {
      console.error('❌ Failed to construct Helius endpoint:', error.message);
      return false;
    }
    
    console.log('\n🎉 Saros SDK configuration is valid!');
    return true;
    
  } catch (error) {
    console.error('❌ Configuration validation failed:', error.message);
    return false;
  }
};

if (typeof window === 'undefined' && typeof process !== 'undefined') {
  validateSarosConfig();
} 