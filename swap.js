import { ethers } from 'ethers';

// Token addresses on Base mainnet
const ETH_ADDRESS = '0x0000000000000000000000000000000000000000';
const USDC_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // USDC on Base

// Anvil default account private key (first account)
const ANVIL_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

// Anvil RPC URL (default)
const ANVIL_RPC = 'http://127.0.0.1:8545';

// LiFi API endpoint
const LIFI_API = 'https://li.quest/v1';

async function main() {
  console.log('🚀 Starting LiFi ETH -> USDC swap simulation on Base...\n');

  // Connect to Anvil fork
  const provider = new ethers.JsonRpcProvider(ANVIL_RPC);
  const wallet = new ethers.Wallet(ANVIL_PRIVATE_KEY, provider);
  
  console.log(`📝 Using account: ${wallet.address}`);
  
  // Check initial balance
  const initialBalance = await provider.getBalance(wallet.address);
  console.log(`💰 Initial ETH balance: ${ethers.formatEther(initialBalance)} ETH\n`);


  const fromAmount = ethers.parseEther('10').toString();

  // Build API request URL
  const params = new URLSearchParams({
    fromChain: '8453',
    toChain: '8453',
    fromToken: ETH_ADDRESS,
    toToken: USDC_ADDRESS,
    fromAmount: fromAmount,
    fromAddress: wallet.address,
    slippage: '0.03',
    integrator: 'lifi-demo'
  });

  try {
    // Get quote from LiFi API
    const quoteUrl = `${LIFI_API}/quote?${params}`;
    console.log(`📡 API Request: ${quoteUrl}\n`);
    
    const response = await fetch(quoteUrl);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API Error:', response.status, errorText);
      return;
    }

    const quote = await response.json();
    
    console.log(JSON.stringify(quote, null, 2));
    console.log(`✅ Quote received:`);
    console.log(`   Tool: ${quote.tool}`);
    console.log(`   From: ${ethers.formatEther(quote.estimate.fromAmount)} ETH`);
    console.log(`   To: ~${(Number(quote.estimate.toAmount) / 1e6).toFixed(2)} USDC`);
    console.log(`   To (minimum): ~${(Number(quote.estimate.toAmountMin) / 1e6).toFixed(2)} USDC`);
    
    if (quote.estimate.gasCosts && quote.estimate.gasCosts.length > 0) {
      const gasCost = quote.estimate.gasCosts[0];
      console.log(`   Gas estimate: ${gasCost.estimate} (${ethers.formatEther(gasCost.amount)} ETH)`);
    }
    
    console.log(`\n📋 Transaction Details:`);
    console.log(`   From: ${quote.transactionRequest.from}`);
    console.log(`   To: ${quote.transactionRequest.to}`);
    console.log(`   Value: ${ethers.formatEther(quote.transactionRequest.value)} ETH`);
    console.log(`   Chain ID: ${quote.transactionRequest.chainId}`);

    console.log('\n🔄 Executing swap...\n');

    // Send transaction
    const tx = await wallet.sendTransaction({
      to: quote.transactionRequest.to,
      data: quote.transactionRequest.data,
      value: quote.transactionRequest.value,
      gasLimit: quote.transactionRequest.gasLimit || 500000,
    });

    console.log(`   TX Hash: ${tx.hash}`);
    console.log(`   Waiting for confirmation...`);
    
    const receipt = await tx.wait();
    console.log(`   ✅ Confirmed in block ${receipt.blockNumber}\n`);

    // Check final balances
    const finalEthBalance = await provider.getBalance(wallet.address);
    console.log(`💰 Final ETH balance: ${ethers.formatEther(finalEthBalance)} ETH`);
    
    // Check USDC balance
    const usdcContract = new ethers.Contract(
      USDC_ADDRESS,
      ['function balanceOf(address) view returns (uint256)'],
      provider
    );
    const usdcBalance = await usdcContract.balanceOf(wallet.address);
    console.log(`💰 Final USDC balance: ${(Number(usdcBalance) / 1e6).toFixed(2)} USDC`);
    
    console.log('\n✅ Swap completed successfully!');

  } catch (error) {
    console.error('❌ Error during swap:', error.message);
    if (error.cause) {
      console.error('Cause:', error.cause);
    }
  }
}

main().catch(console.error);

