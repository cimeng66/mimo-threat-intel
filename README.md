# MiMo Threat Intel

AI-powered real-time security threat analysis platform with multi-agent architecture, powered by **Xiaomi MiMo v2.5 Reasoning Model**.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  MiMo Threat Intel                        │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌───────────────┐ ┌──────────────┐ ┌───────────────┐   │
│  │    Threat     │ │    OSINT     │ │  Mitigation   │   │
│  │Classification │ │    Recon     │ │    Agent      │   │
│  │      🎯       │ │      🌐      │ │      🛡️       │   │
│  └───────┬───────┘ └──────┬───────┘ └───────┬───────┘   │
│          │                │                  │           │
│          └────────────────┼──────────────────┘           │
│                           │                              │
│                ┌──────────┴──────────┐                   │
│                │   MiMo v2.5-Pro    │                   │
│                │   Reasoning Engine  │                   │
│                │  (Chain-of-Thought) │                   │
│                └──────────┬──────────┘                   │
│                           │                              │
│                ┌──────────┴──────────┐                   │
│                │  Synthesis Layer    │                   │
│                │ (Executive Brief)   │                   │
│                └─────────────────────┘                   │
└──────────────────────────────────────────────────────────┘
```

## How It Works

1. **Input**: Paste any suspicious indicator (URL, IP, domain, hash, or code snippet)
2. **Parallel Analysis**: 3 specialized agents scan simultaneously
3. **Synthesis**: Results combined into an actionable threat brief
4. **Output**: Threat classification + OSINT intel + mitigation playbook + IOC indicators

## Agents

### 🎯 Threat Classification Agent
Identifies and categorizes the threat using MITRE ATT&CK framework mapping.

**Capabilities:**
- Threat type classification (phishing, malware, C2, cryptominer, ransomware, APT)
- Attack vector and technique identification
- Sophistication assessment (script kiddie → nation-state)
- Confidence scoring with reasoning chain

### 🌐 OSINT Recon Agent
Gathers open-source intelligence to contextualize the threat.

**Capabilities:**
- Domain/IP reputation analysis
- Threat actor association mapping
- Geographic origin and infrastructure identification
- Cross-reference with known IOC databases (VirusTotal, AbuseIPDB, Shodan)
- WHOIS anomaly detection

### 🛡️ Mitigation Agent
Provides immediate, actionable response recommendations.

**Capabilities:**
- Firewall rules and DNS block generation
- YARA/Snort/Sigma detection rule creation
- Step-by-step remediation procedures
- SIEM/EDR integration guidance
- Long-term prevention recommendations

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4
- **AI Engine**: Xiaomi MiMo v2.5-Pro (Chain-of-Thought Reasoning)
- **Architecture**: Multi-agent parallel execution with synthesis layer
- **Deployment**: Vercel Edge Functions
- **Token Tracking**: Real-time usage monitoring per agent

## Performance

| Metric | Value |
|--------|-------|
| Avg. Analysis Time | ~4.1s |
| Token Throughput | ~18K tokens/request |
| Parallel Agent Execution | 3 concurrent |
| Max Input Size | 50,000 chars |
| IOC Extraction | Automatic (IPs, domains, hashes) |

## Getting Started

```bash
# Clone the repository
git clone https://github.com/your-username/mimo-threat-intel.git
cd mimo-threat-intel

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your MiMo API key

# Run development server
npm run dev
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MIMO_API_KEY` | Your MiMo API key | Required |
| `MIMO_BASE_URL` | MiMo API endpoint | `https://api.xiaomimimo.com/v1` |
| `MIMO_MODEL` | Model to use | `mimo-v2.5-pro` |

## Deployment

### Vercel (Recommended)

```bash
vercel --prod
```

Set environment variables in Vercel dashboard:
- `MIMO_API_KEY`: Your MiMo API key

## Why MiMo v2.5 for Threat Intelligence?

1. **Deep Reasoning**: Traces complex attack chains requiring multi-step logical deduction
2. **Pattern Recognition**: Identifies subtle indicators across diverse threat data
3. **Contextual Analysis**: Maintains coherent understanding of threat actor TTPs
4. **Precise Output**: Generates specific, actionable IOCs and detection rules

## Token Usage

- Each agent: ~4,000-6,000 tokens per analysis
- Synthesis layer: ~1,500 tokens
- Total per scan: ~14,000-20,000 tokens
- Estimated daily throughput: 30M+ tokens at scale

## Use Cases

- **SOC Analysts**: Rapid triage of suspicious indicators
- **Incident Response**: Immediate containment recommendations
- **Threat Hunting**: IOC extraction and correlation
- **Security Engineers**: Auto-generated detection rules
- **DevSecOps**: Code-level threat identification

## License

MIT
