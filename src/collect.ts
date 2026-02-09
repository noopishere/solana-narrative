import { collectNarrativeSignals } from './collectors/twitter';
import { collectGitHubSignals } from './collectors/github';
import { collectOnChainSignals } from './collectors/onchain';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(__dirname, '..', 'data');

async function main() {
  console.log('=== Solana Narrative Data Collection ===');
  console.log(`Started at: ${new Date().toISOString()}\n`);
  
  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  
  // Collect Twitter data
  console.log('📱 Collecting Twitter signals...');
  try {
    const tweets = await collectNarrativeSignals();
    fs.writeFileSync(
      path.join(DATA_DIR, `tweets-${timestamp}.json`),
      JSON.stringify(tweets, null, 2)
    );
    console.log(`   ✓ Saved ${tweets.length} tweets\n`);
  } catch (error) {
    console.error('   ✗ Twitter collection failed:', error);
  }
  
  // Collect GitHub data
  console.log('💻 Collecting GitHub signals...');
  try {
    const github = await collectGitHubSignals();
    fs.writeFileSync(
      path.join(DATA_DIR, `github-${timestamp}.json`),
      JSON.stringify(github, null, 2)
    );
    const totalRepos = github.trending.length + github.recent.length;
    console.log(`   ✓ Saved ${totalRepos} repos\n`);
  } catch (error) {
    console.error('   ✗ GitHub collection failed:', error);
  }
  
  // Collect on-chain data
  console.log('⛓️  Collecting on-chain signals...');
  try {
    const heliusKey = process.env.HELIUS_API_KEY;
    const onchain = await collectOnChainSignals(heliusKey);
    fs.writeFileSync(
      path.join(DATA_DIR, `onchain-${timestamp}.json`),
      JSON.stringify(onchain, null, 2)
    );
    console.log(`   ✓ Saved ${onchain.length} signals\n`);
  } catch (error) {
    console.error('   ✗ On-chain collection failed:', error);
  }
  
  console.log('=== Collection Complete ===');
  console.log(`Data saved to: ${DATA_DIR}`);
}

main().catch(console.error);
