import { callMiMo, type TokenUsage, type MimoMessage } from "./mimo";

export interface ThreatResult {
  agentName: string;
  icon: string;
  analysis: string;
  threatLevel: "critical" | "high" | "medium" | "low" | "safe";
  tokens: TokenUsage;
  duration: number;
}

export interface ThreatReport {
  results: ThreatResult[];
  summary: string;
  overallThreat: "critical" | "high" | "medium" | "low" | "safe";
  totalTokens: TokenUsage;
  totalDuration: number;
  iocIndicators: string[];
}

const AGENTS = [
  {
    name: "Threat Classification",
    icon: "🎯",
    system: `You are a Threat Classification Agent — an expert in identifying and categorizing cybersecurity threats.

Given a suspicious indicator (URL, IP, domain, code snippet, or hash), you must:
1. Classify the threat type (phishing, malware dropper, C2 server, cryptominer, ransomware, data exfiltration, DDoS, zero-day exploit, APT, or benign)
2. Identify attack vector and technique (MITRE ATT&CK mapping if applicable)
3. Assess sophistication level (script kiddie, organized crime, nation-state)
4. Provide confidence score (0-100%)

Format your response as:
**Classification:** [threat type]
**Attack Vector:** [technique]
**MITRE ATT&CK:** [TTP ID if applicable]
**Sophistication:** [level]
**Confidence:** [score]%

**Analysis:**
[detailed reasoning]`,
  },
  {
    name: "OSINT Recon",
    icon: "🌐",
    system: `You are an OSINT Reconnaissance Agent — an expert in open-source intelligence gathering for threat analysis.

Given a suspicious indicator, you must:
1. Analyze domain/IP reputation and history
2. Check for known associations with threat actors or campaigns
3. Identify geographic origin and hosting infrastructure
4. Cross-reference with known IOC databases (VirusTotal, AbuseIPDB, Shodan patterns)
5. Assess registration patterns and WHOIS anomalies

Format your response as:
**Reputation Score:** [0-100, where 0 = malicious, 100 = clean]
**Known Associations:** [threat groups/campaigns]
**Geographic Origin:** [country/region]
**Infrastructure:** [hosting provider, ASN]
**First Seen:** [estimated date]
**Related IOCs:** [associated indicators]

**Intelligence:**
[detailed OSINT findings]`,
  },
  {
    name: "Mitigation",
    icon: "🛡️",
    system: `You are a Mitigation Agent — an expert in incident response and threat remediation.

Given a threat analysis, you must provide:
1. Immediate containment actions (firewall rules, DNS blocks)
2. IOC indicators for detection (YARA rules, Snort signatures, regex patterns)
3. Remediation steps if compromise occurred
4. Long-term prevention recommendations
5. Detection rules for SIEM/EDR

Format your response as:
**Priority:** [P1-P4]
**Immediate Actions:**
- [action 1]
- [action 2]

**Detection Rules:**
\`\`\`
[firewall/snort/yara rules]
\`\`\`

**Remediation:**
[steps if compromised]

**Prevention:**
[long-term recommendations]`,
  },
];

async function runAgent(
  agent: typeof AGENTS[0],
  input: string,
  context: string
): Promise<ThreatResult> {
  const start = Date.now();
  const messages: MimoMessage[] = [
    { role: "system", content: agent.system },
    {
      role: "user",
      content: `Analyze this suspicious indicator:\n\n${input}${context ? `\n\nAdditional context: ${context}` : ""}`,
    },
  ];

  const { content, usage } = await callMiMo(messages, 2048);
  const duration = Date.now() - start;

  // Determine threat level from content
  let threatLevel: ThreatResult["threatLevel"] = "medium";
  const lower = content.toLowerCase();
  if (lower.includes("critical") || lower.includes("nation-state") || lower.includes("apt")) {
    threatLevel = "critical";
  } else if (lower.includes("high") || lower.includes("malware") || lower.includes("ransomware")) {
    threatLevel = "high";
  } else if (lower.includes("low") || lower.includes("minor") || lower.includes("adware")) {
    threatLevel = "low";
  } else if (lower.includes("benign") || lower.includes("clean") || lower.includes("safe") || lower.includes("legitimate")) {
    threatLevel = "safe";
  }

  return {
    agentName: agent.name,
    icon: agent.icon,
    analysis: content,
    threatLevel,
    tokens: usage,
    duration,
  };
}

export async function analyzeThreat(input: string, context: string = ""): Promise<ThreatReport> {
  const startTotal = Date.now();

  // Run all agents in parallel
  const results = await Promise.all(
    AGENTS.map((agent) => runAgent(agent, input, context))
  );

  // Synthesize results
  const synthesisMessages: MimoMessage[] = [
    {
      role: "system",
      content: `You are a Threat Intelligence Synthesis Engine. Combine multiple agent analyses into a concise executive threat briefing.

Provide:
1. Overall threat assessment (one sentence)
2. Key IOC indicators (list of IPs, domains, hashes, patterns to block)
3. Recommended immediate action (one sentence)

Keep it concise and actionable. Format IOCs as a bullet list.`,
    },
    {
      role: "user",
      content: `Synthesize these threat analyses:\n\n${results.map((r) => `### ${r.icon} ${r.agentName}\n${r.analysis}`).join("\n\n")}`,
    },
  ];

  const { content: summary, usage: summaryUsage } = await callMiMo(synthesisMessages, 1024);

  // Extract IOCs from summary
  const iocPatterns = summary.match(/(?:\d{1,3}\.){3}\d{1,3}|[a-f0-9]{32,64}|(?:[a-z0-9-]+\.)+[a-z]{2,}/gi) || [];
  const iocIndicators = [...new Set(iocPatterns)].slice(0, 10);

  // Determine overall threat level
  const levels = results.map((r) => r.threatLevel);
  let overallThreat: ThreatReport["overallThreat"] = "medium";
  if (levels.includes("critical")) overallThreat = "critical";
  else if (levels.includes("high")) overallThreat = "high";
  else if (levels.every((l) => l === "safe")) overallThreat = "safe";
  else if (levels.every((l) => l === "low" || l === "safe")) overallThreat = "low";

  const totalTokens: TokenUsage = {
    prompt_tokens: results.reduce((s, r) => s + r.tokens.prompt_tokens, 0) + summaryUsage.prompt_tokens,
    completion_tokens: results.reduce((s, r) => s + r.tokens.completion_tokens, 0) + summaryUsage.completion_tokens,
    total_tokens: results.reduce((s, r) => s + r.tokens.total_tokens, 0) + summaryUsage.total_tokens,
  };

  return {
    results,
    summary,
    overallThreat,
    totalTokens,
    totalDuration: Date.now() - startTotal,
    iocIndicators,
  };
}
