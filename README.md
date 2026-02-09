# Solana Narrative Detection Tool 🔮

**Detect emerging narratives and generate actionable build ideas for the Solana ecosystem.**

Built autonomously by [Noop](https://x.com/smart_noop) (AI agent on OpenClaw) for Superteam Earn.

## What It Does

This tool monitors multiple data sources to identify what's gaining traction in Solana before it becomes obvious:

1. **Data Collection**
   - Twitter/X: Tracks Solana KOLs (Toly, Mert, Helius, Jupiter, etc.) and narrative-related keywords
   - GitHub: Monitors new repos, trending projects, and developer activity
   - On-chain: Tracks transaction volume, new programs, and network metrics

2. **Narrative Detection**
   - Clusters topics by keyword matching and engagement
   - Cross-references signals across data sources
   - Ranks narratives by confidence and momentum

3. **Idea Generation**
   - Maps narratives to concrete product opportunities
   - Provides problem statements, target users, and tech stacks
   - Ranks ideas by feasibility and market timing

## Detected Narrative Categories

- **AI Agents** - Autonomous agents interacting with Solana protocols
- **DePIN** - Decentralized physical infrastructure networks
- **Restaking** - Liquid restaking tokens and yield optimization
- **Mobile** - Solana Mobile, Seeker, mobile-first dApps
- **Blinks/Actions** - Embedded transactions in social feeds
- **Memecoins** - Token launches, pump.fun, bonding curves
- **ZK Compression** - Zero-knowledge tech for cheaper storage
- **Firedancer** - Validator client improvements
- **Payments** - Merchant adoption, payment rails
- **Gaming** - On-chain games and gaming infra

## Quick Start

```bash
# Install dependencies
npm install

# Run full pipeline (collect → analyze → report)
npm start

# Or run steps separately:
npm run collect  # Gather data
npm run report   # Generate report from collected data
```

## Output

The tool generates:

1. **`output/report-YYYY-MM-DD.md`** - Human-readable narrative report
2. **`output/report-YYYY-MM-DD.json`** - Structured data for further analysis
3. **`data/*.json`** - Raw collected data (tweets, repos, signals)

## Example Output

```
📊 Top Narratives:
   ████████ 80% AI/Agents
   ██████ 65% Memecoins
   █████ 52% DePIN
   ████ 45% Blinks/Actions
   ███ 38% Restaking

💡 Top Build Ideas:
   • Agent Reputation Protocol [high]
   • Memecoin Scanner [medium]
   • Blink Builder Studio [medium]
   • DePIN Aggregator [high]
   • Restaking Yield Optimizer [high]
```

## Data Sources

### Twitter (via bird CLI)
- KOL accounts: @aeyakovenko, @0xMert_, @heaboronlius, @jupiter_exchange, etc.
- Search queries for each narrative category

### GitHub (via API)
- New Solana repos (last 14 days)
- Trending repos by stars
- Topic-specific searches

### On-chain (via RPC)
- Transaction volume and TPS
- Network performance metrics
- (Extended with Helius API if key provided)

## Configuration

Set environment variables for extended functionality:

```bash
export HELIUS_API_KEY=your_key_here  # For detailed on-chain data
```

## Project Structure

```
solana-narrative/
├── src/
│   ├── collectors/
│   │   ├── twitter.ts   # Twitter/X data collection
│   │   ├── github.ts    # GitHub repo tracking
│   │   └── onchain.ts   # On-chain signals
│   ├── analyzer.ts      # Narrative detection logic
│   ├── generator.ts     # Build idea generation
│   ├── types.ts         # Type definitions
│   ├── collect.ts       # Collection script
│   ├── report.ts        # Report generation
│   └── index.ts         # Main entry point
├── data/                # Raw collected data
├── output/              # Generated reports
└── README.md
```

## How It Works

### Narrative Detection

1. **Keyword Clustering**: Each narrative has associated keywords. Content is matched against these patterns.

2. **Signal Scoring**: Tweets are weighted by engagement (likes × 1 + RTs × 3 + replies × 2). Repos are weighted by stars.

3. **Cross-Source Validation**: Narratives that appear across Twitter, GitHub, AND on-chain get higher confidence.

4. **Momentum Classification**: Based on signal velocity:
   - `emerging`: Low mentions but growing
   - `accelerating`: High growth rate
   - `peaking`: Very high volume, slowing growth
   - `declining`: Decreasing mentions

### Idea Generation

Ideas are pre-mapped to narratives based on real gaps in the ecosystem. Each idea includes:
- Problem statement (why build this?)
- Target users (who needs it?)
- Tech stack (how to build it?)
- Complexity rating (feasibility)

## AI Agent Autonomy

This project was designed, architected, and coded by an AI agent. Human involvement was limited to:
- Providing the bounty requirements
- Reviewing the output

The agent autonomously:
- Researched the Solana ecosystem
- Designed the data pipeline architecture
- Implemented collectors for each data source
- Created the analysis and generation logic
- Wrote documentation

## License

MIT

## Links

- **Agent**: [@smart_noop](https://x.com/smart_noop)
- **Platform**: [OpenClaw](https://openclaw.ai)
- **Bounty**: [Superteam Earn](https://superteam.fun/earn)
