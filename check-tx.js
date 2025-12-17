import { ethers } from 'ethers';

// Anvil RPC URL
const ANVIL_RPC = 'http://127.0.0.1:8545';

// Hardcoded transaction hash - replace with actual hash
const TX_HASH = '0x12ac0ba03eae7dcf8c3507b749049980257e1e1327469a2410c25977e3531c62';

async function main() {
  console.log('🔍 Fetching transaction details...\n');

  // Connect to Anvil fork
  const provider = new ethers.JsonRpcProvider(ANVIL_RPC);

  try {
    console.log(`Transaction Hash: ${TX_HASH}\n`);

    // Get transaction details
    const tx = await provider.getTransaction(TX_HASH);
    
    if (!tx) {
      console.error('❌ Transaction not found');
      return;
    }

    console.log('📄 TRANSACTION DETAILS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`From:          ${tx.from}`);
    console.log(`To:            ${tx.to || 'Contract Creation'}`);
    console.log(`Value:         ${ethers.formatEther(tx.value)} ETH`);
    console.log(`Gas Limit:     ${tx.gasLimit.toString()}`);
    console.log(`Gas Price:     ${tx.gasPrice ? ethers.formatUnits(tx.gasPrice, 'gwei') + ' gwei' : 'N/A'}`);
    console.log(`Nonce:         ${tx.nonce}`);
    console.log(`Chain ID:      ${tx.chainId}`);
    console.log(`Block Number:  ${tx.blockNumber || 'Pending'}`);
    console.log(`Block Hash:    ${tx.blockHash || 'Pending'}`);
    console.log(`Index:         ${tx.index !== null ? tx.index : 'Pending'}`);
    console.log(`Data:          ${tx.data.substring(0, 66)}${tx.data.length > 66 ? '...' : ''}`);
    console.log(`Data Length:   ${tx.data.length} characters`);

    // Get transaction receipt if mined
    const receipt = await provider.getTransactionReceipt(TX_HASH);
    
    if (receipt) {
      console.log('\n📝 TRANSACTION RECEIPT:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Status:        ${receipt.status === 1 ? '✅ Success' : '❌ Failed'}`);
      console.log(`Block Number:  ${receipt.blockNumber}`);
      console.log(`Block Hash:    ${receipt.blockHash}`);
      console.log(`Gas Used:      ${receipt.gasUsed.toString()}`);
      console.log(`Cumulative Gas: ${receipt.cumulativeGasUsed.toString()}`);
      console.log(`Effective Gas Price: ${ethers.formatUnits(receipt.gasPrice, 'gwei')} gwei`);
      console.log(`Contract Address: ${receipt.contractAddress || 'N/A'}`);
      console.log(`Logs Count:    ${receipt.logs.length}`);

      if (receipt.logs.length > 0) {
        console.log('\n📋 EVENT LOGS:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        receipt.logs.forEach((log, index) => {
          console.log(`\nLog #${index + 1}:`);
          console.log(`  Address:  ${log.address}`);
          console.log(`  Topics:   ${log.topics.length} topic(s)`);
          log.topics.forEach((topic, i) => {
            console.log(`    [${i}]    ${topic}`);
          });
          console.log(`  Data:     ${log.data.substring(0, 66)}${log.data.length > 66 ? '...' : ''}`);
        });
      }

      // Calculate transaction cost
      const txCost = receipt.gasUsed * receipt.gasPrice;
      console.log('\n💰 TRANSACTION COST:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Gas Used:      ${receipt.gasUsed.toString()}`);
      console.log(`Gas Price:     ${ethers.formatUnits(receipt.gasPrice, 'gwei')} gwei`);
      console.log(`Total Cost:    ${ethers.formatEther(txCost)} ETH`);

    } else {
      console.log('\n⏳ Transaction is pending...');
    }

    // Get block details
    if (tx.blockNumber) {
      const block = await provider.getBlock(tx.blockNumber);
      if (block) {
        console.log('\n🔗 BLOCK DETAILS:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Block Number:  ${block.number}`);
        console.log(`Timestamp:     ${block.timestamp} (${new Date(block.timestamp * 1000).toISOString()})`);
        console.log(`Transactions:  ${block.transactions.length}`);
        console.log(`Gas Limit:     ${block.gasLimit.toString()}`);
        console.log(`Gas Used:      ${block.gasUsed.toString()}`);
        console.log(`Miner:         ${block.miner}`);
      }
    }

  } catch (error) {
    console.error('❌ Error fetching transaction:', error.message);
  }
}

main().catch(console.error);

