/**
 * Solana Narrative Detection Tool
 * 
 * Monitors the Solana ecosystem for emerging narratives and generates
 * actionable build ideas based on detected trends.
 * 
 * Usage:
 *   npm run collect  - Gather data from Twitter, GitHub, on-chain
 *   npm run report   - Analyze data and generate narrative report
 *   npm start        - Run both collection and report generation
 */

import { collectNarrativeSignals } from './collectors/twitter';
import { collectGitHubSignals } from './collectors/github';
import { collectOnChainSignals } from './collectors/onchain';
import { analyzeTweets, analyzeRepos, synthesizeNarratives } from './analyzer';
import { generateBuildIdeas, rankIdeas } from './generator';
import { NarrativeReport } from './types';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_DIR = path.join(__dirname, '..', 'output');

async function main() {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   Solana Narrative Detection Tool v0.1.0   ║');
  console.log('╚════════════════════════════════════════════╝\n');
  
  const startTime = Date.now();
  
  // Ensure directories exist
  [DATA_DIR, OUTPUT_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
  
  // === COLLECTION PHASE ===
  console.log('📡 PHASE 1: Data Collection\n');
  
  let tweets: any[] = [];
  let github: any = { trending: [], recent: [], byTopic: {} };
  let onchain: any[] = [];
  
  try {
    console.log('  [1/3] Twitter...');
    tweets = await collectNarrativeSignals();
    console.log(`        ✓ ${tweets.length} tweets collected`);
  } catch (e) {
    console.log(`        ✗ Twitter failed: ${e}`);
  }
  
  try {
    console.log('  [2/3] GitHub...');
    github = await collectGitHubSignals();
    const repoCount = github.trending.length + github.recent.length;
    console.log(`        ✓ ${repoCount} repos collected`);
  } catch (e) {
    console.log(`        ✗ GitHub failed: ${e}`);
  }
  
  try {
    console.log('  [3/3] On-chain...');
    onchain = await collectOnChainSignals();
    console.log(`        ✓ ${onchain.length} signals collected`);
  } catch (e) {
    console.log(`        ✗ On-chain failed: ${e}`);
  }
  
  // Save raw data
  const timestamp = new Date().toISOString().split('T')[0];
  fs.writeFileSync(path.join(DATA_DIR, `tweets-${timestamp}.json`), JSON.stringify(tweets, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, `github-${timestamp}.json`), JSON.stringify(github, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, `onchain-${timestamp}.json`), JSON.stringify(onchain, null, 2));
  
  // === ANALYSIS PHASE ===
  console.log('\n🔍 PHASE 2: Analysis\n');
  
  console.log('  Analyzing Twitter signals...');
  const twitterClusters = analyzeTweets(tweets);
  
  console.log('  Analyzing GitHub signals...');
  const allRepos = [...github.trending, ...github.recent];
  const repoSignals = analyzeRepos(allRepos);
  
  console.log('  Synthesizing narratives...');
  const narratives = synthesizeNarratives(
    twitterClusters,
    repoSignals,
    onchain,
    tweets,
    allRepos
  );
  
  console.log(`  ✓ Detected ${narratives.length} narratives\n`);
  
  // === GENERATION PHASE ===
  console.log('💡 PHASE 3: Idea Generation\n');
  
  let ideas = generateBuildIdeas(narratives);
  ideas = rankIdeas(ideas, narratives);
  console.log(`  ✓ Generated ${ideas.length} build ideas\n`);
  
  // === OUTPUT ===
  const report: NarrativeReport = {
    generatedAt: new Date(),
    period: 'Last 14 days',
    narratives,
    buildIdeas: ideas,
    dataSources: {
      tweetsAnalyzed: tweets.length,
      reposAnalyzed: allRepos.length,
      onchainSignals: onchain.length,
    },
  };
  
  // Save report
  fs.writeFileSync(
    path.join(OUTPUT_DIR, `report-${timestamp}.json`),
    JSON.stringify(report, null, 2)
  );
  
  // Generate markdown
  let md = `# Solana Ecosystem Narrative Report\n\n`;
  md += `**Generated:** ${new Date().toISOString()}\n\n`;
  md += `## Data Sources\n`;
  md += `- ${tweets.length} tweets from KOLs and searches\n`;
  md += `- ${allRepos.length} GitHub repositories\n`;
  md += `- ${onchain.length} on-chain signals\n\n`;
  md += `---\n\n## Detected Narratives\n\n`;
  
  for (const n of narratives) {
    md += `### ${n.title}\n`;
    md += `**Confidence:** ${n.confidence}% | **Momentum:** ${n.momentum}\n\n`;
    md += `${n.summary}\n\n`;
  }
  
  md += `---\n\n## Build Ideas\n\n`;
  for (let i = 0; i < ideas.length; i++) {
    const idea = ideas[i];
    md += `### ${i + 1}. ${idea.title}\n`;
    md += `**Complexity:** ${idea.complexity}\n\n`;
    md += `${idea.description}\n\n`;
    md += `**Problem:** ${idea.problemSolved}\n\n`;
    md += `**Target:** ${idea.targetUsers}\n\n`;
    md += `**Stack:** ${idea.techStack.join(', ')}\n\n---\n\n`;
  }
  
  fs.writeFileSync(path.join(OUTPUT_DIR, `report-${timestamp}.md`), md);
  
  // Print summary
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log('═══════════════════════════════════════════════');
  console.log('                    RESULTS                     ');
  console.log('═══════════════════════════════════════════════\n');
  
  console.log('📊 Top Narratives:');
  for (const n of narratives.slice(0, 5)) {
    const bar = '█'.repeat(Math.round(n.confidence / 10));
    console.log(`   ${bar} ${n.confidence}% ${n.title}`);
  }
  
  console.log('\n💡 Top Build Ideas:');
  for (const idea of ideas.slice(0, 5)) {
    console.log(`   • ${idea.title} [${idea.complexity}]`);
  }
  
  console.log(`\n📁 Output: ${OUTPUT_DIR}/report-${timestamp}.md`);
  console.log(`⏱️  Completed in ${elapsed}s\n`);
}

main().catch(console.error);
