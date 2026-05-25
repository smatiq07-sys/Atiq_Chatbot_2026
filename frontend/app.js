/* ═══════════════════════════════════════════════════════════════════════════
   SmartDoc AI — Frontend v4  (Model Picker · API Keys · ⚡ Skills)
   ═══════════════════════════════════════════════════════════════════════════ */

const API = "http://localhost:8000";

// ─── State ───────────────────────────────────────────────────────────────────
let sessionId     = null;
let uploadedFiles = [];
let isStreaming   = false;
let allModels     = [];
let selectedModel = localStorage.getItem("selected_model") || "auto";
let providersData = [];
let activeSkillCat = "all";

// ═══════════════════════════════════════════════════════════════════════════════
//  ⚡ SKILLS DATABASE — 35 pre-built AI tasks
// ═══════════════════════════════════════════════════════════════════════════════
const SKILLS = [

  // ── 🧠 ADVANCED SKILLS (10 skills — work with any model, best with Claude) ─
  {
    id: "cl-deep-analysis",
    name: "Deep Document Analysis",
    emoji: "🔬",
    cat: "advanced",
    catLabel: "Advanced",
    featured: true,
    color: "#c96442",
    tag: "⭐ Claude's Strength",
    tagColor: "rgba(201,100,66,.18)", tagText: "#e07a5f",
    desc: "200K-context thorough analysis of all uploaded files",
    preferProvider: "anthropic",
    prompt: `Perform an exhaustive deep analysis of all uploaded documents. Go far beyond surface-level summaries:

## Executive Overview
Provide a 3-paragraph synthesis of what these documents collectively represent.

## Document-by-Document Breakdown
For each file, extract:
- **Core Purpose** — what this document is trying to achieve
- **Key Facts & Data Points** — every significant number, date, and statistic
- **Hidden Insights** — non-obvious conclusions a casual reader would miss
- **Quality Assessment** — completeness, clarity, and reliability of the content

## Cross-Document Analysis
- **Common Themes** — what all documents agree on
- **Contradictions** — where documents conflict or differ
- **Information Gaps** — what's missing that should be there
- **Chronological Story** — if applicable, the narrative arc across documents

## Critical Findings
List the 10 most important findings with supporting evidence from the documents.

## Strategic Implications
What decisions or actions should be taken based on this analysis?

## Confidence Assessment
Rate your confidence in each finding and flag any assumptions made.

Be thorough, specific, and cite the exact source document for every claim.`,
  },
  {
    id: "cl-legal-review",
    name: "Legal & Contract Review",
    emoji: "⚖️",
    cat: "advanced",
    catLabel: "Advanced",
    featured: true,
    color: "#c96442",
    tag: "High Accuracy",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Identify risks, obligations & red flags in legal documents",
    preferProvider: "anthropic",
    prompt: `Review the uploaded document(s) from a legal and contractual perspective:

## Document Classification
What type of legal document is this? (Contract, NDA, Terms of Service, Agreement, Policy, etc.)

## Parties & Obligations
- **Parties Involved** — who are the signatories and their roles
- **Key Obligations** — what each party is required to do
- **Rights Granted** — what permissions or rights are exchanged
- **Restrictions** — what is prohibited

## Risk Analysis 🚨
Identify and rate each risk (High / Medium / Low):
- Unfair or one-sided clauses
- Vague or ambiguous language that could be disputed
- Missing protections that should be present
- Unusual liability or indemnification clauses
- Auto-renewal or lock-in traps
- Jurisdiction and governing law issues

## Red Flags
List every clause that should be reviewed by a lawyer before signing.

## Key Dates & Deadlines
All dates, notice periods, and time-sensitive obligations.

## Financial Terms
All payment terms, penalties, fees, and financial obligations.

## Termination Conditions
How can this agreement be ended, and at what cost?

## Plain-English Summary
Explain the entire document in simple language a non-lawyer would understand.

## Negotiation Points
Which clauses are most important to push back on or renegotiate?

⚠️ *This is AI analysis for informational purposes. Consult a qualified attorney for legal advice.*`,
  },
  {
    id: "cl-research-report",
    name: "Research Report Generator",
    emoji: "📚",
    cat: "advanced",
    catLabel: "Advanced",
    featured: true,
    color: "#c96442",
    tag: "Academic Quality",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Generate a structured research report with methodology & citations",
    preferProvider: "anthropic",
    prompt: `Based on the uploaded documents, generate a comprehensive academic-quality research report:

# [Research Title — derived from content]

## Abstract
A 200-word summary of the research, methodology, findings, and conclusions.

## 1. Introduction
- Research background and context
- Problem statement
- Research objectives (numbered)
- Scope and limitations

## 2. Literature Context
- What existing knowledge is referenced in the documents
- Key concepts and definitions
- Theoretical framework

## 3. Methodology
- How was the data/information gathered
- Analytical approach used
- Data sources and their reliability

## 4. Findings
### 4.1 Primary Findings
[detailed findings with evidence]
### 4.2 Secondary Findings
[supporting findings]
### 4.3 Quantitative Summary
| Metric | Value | Source | Confidence |
|--------|-------|--------|------------|

## 5. Analysis & Discussion
- What do the findings mean
- Patterns and correlations identified
- Comparison to expected outcomes
- Anomalies and their explanations

## 6. Conclusions
- Main conclusions (numbered)
- How they answer the research objectives

## 7. Recommendations
- Actionable recommendations based on findings (numbered)
- Priority level for each recommendation

## 8. References
- Cite all source documents used

Write in formal academic language. Be precise and evidence-based.`,
  },
  {
    id: "cl-code-review",
    name: "Advanced Code Review",
    emoji: "🔍",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Security + Quality",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Full code audit — bugs, security, performance & architecture",
    preferProvider: "anthropic",
    prompt: `Perform a comprehensive code review of the uploaded file(s):

## Code Overview
- Language(s) and frameworks detected
- Overall architecture pattern
- Code quality score (1-10) with justification

## Bug Analysis 🐛
List every bug found:
| # | File | Line | Severity | Bug Description | Fix |
|---|------|------|----------|-----------------|-----|

Severity: Critical / High / Medium / Low

## Security Vulnerabilities 🔒
- SQL injection risks
- XSS vulnerabilities
- Authentication/authorization flaws
- Insecure data handling
- Hardcoded secrets or credentials
- Input validation issues

## Performance Issues ⚡
- Inefficient algorithms (with Big O analysis)
- Memory leaks or excessive memory use
- Unnecessary database calls or N+1 queries
- Missing caching opportunities
- Blocking operations

## Code Quality Issues
- Code duplication (DRY violations)
- Functions that are too long or do too much (SRP violations)
- Poor variable/function naming
- Missing error handling
- Missing or inadequate comments/documentation

## Architecture Assessment
- Separation of concerns
- Dependency management
- Scalability considerations
- Testability

## Positive Observations ✅
What the code does well.

## Priority Fix List
Ordered list of the most important changes to make first.

## Refactored Examples
For the top 3 issues, show the current code and the improved version side-by-side.`,
  },
  {
    id: "cl-business-strategy",
    name: "Business Strategy Plan",
    emoji: "🎯",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Strategic",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Full strategic business plan from your documents",
    preferProvider: "anthropic",
    prompt: `Create a comprehensive strategic business plan based on the uploaded documents:

## Executive Summary
3-paragraph overview of the business situation and strategy.

## Situation Analysis

### Internal Assessment (Strengths & Weaknesses)
| Strength | Impact | Evidence from Documents |
| Weakness | Impact | Evidence from Documents |

### External Assessment (Opportunities & Threats)
| Opportunity | Potential | Timeline |
| Threat | Risk Level | Mitigation |

## Market Analysis
- Target market definition and size
- Customer segments and personas
- Competitive landscape
- Market trends affecting this business

## Strategic Objectives
3-year objectives (SMART format):
1. [Specific, Measurable, Achievable, Relevant, Time-bound]

## Strategic Initiatives
For each initiative:
- **Initiative Name**
- **Objective served**
- **Key activities** (numbered)
- **Resources required**
- **Timeline**
- **Success metrics**
- **Risk factors**

## Financial Strategy
- Revenue model analysis
- Cost optimization opportunities
- Investment priorities
- Key financial KPIs to track

## Implementation Roadmap
| Quarter | Priority Actions | Owner | Milestone |

## Risk Management
Top 5 strategic risks with mitigation plans.

## Success Metrics Dashboard
KPIs to measure strategy execution (with targets).

Be specific — use data from the documents wherever possible.`,
  },
  {
    id: "cl-creative-writer",
    name: "Creative Content Writer",
    emoji: "✍️",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Engaging",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Transform documents into engaging blog posts, articles & copy",
    preferProvider: "anthropic",
    prompt: `Transform the uploaded document content into compelling, engaging written content:

## Blog Post / Article Version
Write a 600-800 word article that:
- Opens with a powerful hook (anecdote, surprising stat, or bold statement)
- Explains the core ideas in plain, engaging language
- Uses subheadings every 150-200 words
- Includes a compelling call-to-action at the end
- Tone: Professional but conversational — like a Forbes or HBR article

## Social Media Versions

### LinkedIn Post (200 words)
Professional, insight-driven, with 3-5 hashtags.

### Twitter/X Thread (5 tweets)
Tweet 1: Hook
Tweet 2-4: Key insights (one per tweet)
Tweet 5: Conclusion + CTA

### Instagram Caption
Visual-friendly, emojis, storytelling tone.

## Email Newsletter Version
Subject line options (give 3):
- Option 1: [curiosity-driven]
- Option 2: [benefit-driven]
- Option 3: [question-based]

Email body (300 words): engaging, personal, with a clear CTA.

## Key Message Extraction
What are the 3 "quotable" insights that work as standalone statements?

## SEO Title & Meta Description
For the blog article version.

Match the original document's facts while making the writing vivid, specific, and share-worthy.`,
  },
  {
    id: "cl-academic-essay",
    name: "Academic Essay Writer",
    emoji: "🎓",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Scholarly",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Write a structured academic essay from document content",
    preferProvider: "anthropic",
    prompt: `Write a well-structured academic essay based on the uploaded document(s):

**Essay Type**: Analytical / Argumentative (choose based on content)
**Target Length**: 800-1200 words
**Style**: Academic — formal, third-person, evidence-based

---

## Introduction (10% of essay)
- Opening hook that establishes the topic's significance
- Brief context and background (2-3 sentences)
- Clear thesis statement — the central argument of this essay
- Roadmap sentence — outline the essay's structure

## Body — Section 1: [First Main Point] (25%)
- Topic sentence
- Evidence and analysis from the documents
- Explanation of significance
- Transition to next section

## Body — Section 2: [Second Main Point] (25%)
- Topic sentence
- Evidence and analysis
- Counter-argument acknowledgment and rebuttal (if applicable)
- Transition

## Body — Section 3: [Third Main Point] (25%)
- Topic sentence
- Evidence and synthesis across documents
- Critical analysis — what does this reveal or prove?

## Conclusion (15%)
- Restate thesis (in new words)
- Summary of key arguments
- Broader significance — so what? Why does this matter?
- Closing thought — forward-looking statement or question for further research

## References
Cite all sources from the uploaded documents in APA format.

Write with precision, avoid colloquialisms, and ensure every claim is supported by evidence from the documents.`,
  },
  {
    id: "cl-devils-advocate",
    name: "Devil's Advocate",
    emoji: "😈",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Critical Thinking",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Find every flaw, weakness & counter-argument in the documents",
    preferProvider: "anthropic",
    prompt: `Act as a rigorous Devil's Advocate. Critically challenge everything in the uploaded document(s):

## Core Claims Under Challenge
List the 5-7 main arguments or claims made in the documents.

## Systematic Critique

For each claim, challenge it:

### Claim 1: [State the claim]
- **What's wrong with this**: [specific critique]
- **Evidence against it**: [counter-evidence or logical flaw]
- **Alternative interpretation**: [different way to read the same facts]
- **Who would disagree and why**:

[Repeat for each claim]

## Logical Fallacies Identified
| Fallacy Type | Where it appears | Why it's a problem |
|---|---|---|

## Missing Evidence
What evidence or data would actually be needed to support these claims convincingly?

## Strongest Counter-Arguments
The 3 most powerful arguments that could defeat the document's position.

## Steelman Version (Fair Assessment)
Now play fair — what is the strongest possible version of the document's argument, and does it hold up?

## Verdict
Rating of the document's overall argument strength (1-10) with specific justification.

## Improvements That Would Make It Unassailable
What would need to change for this argument to be bulletproof?

Be intellectually rigorous. Don't just find fault — explain *why* each weakness is a genuine problem and how it could be fixed.`,
  },
  {
    id: "cl-interview-coach",
    name: "Interview Coach",
    emoji: "🎤",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Career",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Prepare for job interviews using uploaded CV or job description",
    preferProvider: "anthropic",
    prompt: `Using the uploaded document(s) (CV, résumé, or job description), prepare a comprehensive interview coaching guide:

## Role & Candidate Analysis
- **Position being applied for** (from documents)
- **Candidate's top 5 strengths** (from CV/résumé)
- **Potential weakness areas** to prepare for
- **Experience gaps** that interviewers may probe

## Core Interview Questions & Model Answers

For each question, provide:
- The question
- **Why interviewers ask this** (what they're really testing)
- **Model answer** using the STAR method (Situation, Task, Action, Result)
- **Customised to candidate's background** from the documents

### Must-Prepare Questions:
1. "Tell me about yourself" (2-minute pitch)
2. "Why do you want this role?"
3. "What's your greatest strength?" (with specific example)
4. "What's your biggest weakness?" (honest but strategic)
5. "Describe a challenging situation and how you handled it"
6. "Where do you see yourself in 5 years?"
7. "Why are you leaving your current role?"
8. "Tell me about a time you failed"
9. "How do you handle pressure and deadlines?"
10. "Do you have any questions for us?" (give 5 smart questions to ask)

## Competency-Based Questions
5 behavioural questions specific to this role/industry with model answers.

## Technical/Role-Specific Questions
5 questions likely for this specific position.

## Tricky Questions to Watch Out For
3 unexpected questions and how to handle them gracefully.

## Salary Negotiation Script
How to answer "What are your salary expectations?" based on the role.

## Interview Day Checklist
10-point checklist for the day of the interview.`,
  },
  {
    id: "cl-expert-qa",
    name: "Expert Consultation",
    emoji: "🧠",
    cat: "advanced",
    catLabel: "Advanced",
    featured: false,
    color: "#c96442",
    tag: "Deep Expertise",
    tagColor: "rgba(201,100,66,.15)", tagText: "#e07a5f",
    desc: "Simulate a domain expert consultation on the document content",
    preferProvider: "anthropic",
    prompt: `Based on the uploaded documents, simulate a consultation with the world's leading expert in the relevant field.

First, identify the domain (medical, financial, engineering, legal, business, scientific, etc.) from the document content.

Then respond as that expert:

## Expert Identity
"Based on this content, I'm consulting as: [Expert Title, e.g., Senior Financial Analyst, Medical Specialist, Software Architect]"

## Initial Assessment
Professional first impression of the documents — what stands out immediately?

## Expert Diagnosis / Analysis
What does an expert in this field see that a layperson would miss?

## Key Concerns
What would worry an expert looking at this?

## Opportunities
What expert-level opportunities are visible in this data/content?

## Professional Recommendations
What would an expert advise, in priority order?

1. **Immediate actions** (this week)
2. **Short-term actions** (next 30 days)
3. **Long-term strategy** (3-6 months)

## Questions to Ask
What are the 5 questions an expert would want answered before giving full advice?

## Industry Context
How does this compare to industry standards, benchmarks, or best practices?

## Red Flags for Professionals
Things an expert would immediately flag as problematic or unusual.

## Second Opinion Needed?
In what areas would an expert recommend seeking additional specialist advice?

Speak with authority and precision. Use domain-specific terminology but explain it clearly.`,
  },

  // ── 📊 EXCEL (10 skills) ──────────────────────────────────────────────────
  {
    id: "xl-full-analysis",
    name: "Full Data Analysis",
    emoji: "📊",
    cat: "excel",
    catLabel: "Excel",
    featured: true,
    color: "#22c55e",
    tag: "⭐ Most Popular",
    tagColor: "rgba(34,197,94,.15)", tagText: "#22c55e",
    desc: "Complete statistical summary, trends & insights",
    prompt: `Perform a comprehensive analysis of the uploaded Excel file. Please provide:
1. **Overview** — sheet names, total rows/columns, data types
2. **Key Statistics** — min, max, average, sum for all numeric columns
3. **Top & Bottom 5** — highest and lowest values in key columns
4. **Trends & Patterns** — any visible trends, seasonality, or correlations
5. **Anomalies & Outliers** — unusual values that stand out
6. **Data Quality** — missing values, blanks, inconsistencies
7. **Business Insights** — 3–5 actionable conclusions from the data
Format with clear headers and a summary table.`,
  },
  {
    id: "xl-formula",
    name: "Formula Explainer",
    emoji: "🔢",
    cat: "excel",
    catLabel: "Excel",
    featured: true,
    color: "#22c55e",
    tag: "Formulas",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "List & explain every formula in the spreadsheet",
    prompt: `Analyze all formulas in the uploaded Excel file and provide:
1. **Formula Inventory** — list every unique formula found with cell reference
2. **Plain-English Explanation** — what each formula calculates
3. **Formula Complexity** — rate each as Simple / Intermediate / Advanced
4. **Optimization Tips** — suggest more efficient alternatives (e.g., replace VLOOKUP with XLOOKUP)
5. **Potential Errors** — highlight any formulas that might produce errors
6. **Dependency Map** — which cells/columns each formula depends on
Present as a structured table.`,
  },
  {
    id: "xl-clean",
    name: "Data Cleaning Report",
    emoji: "🧹",
    cat: "excel",
    catLabel: "Excel",
    featured: true,
    color: "#22c55e",
    tag: "Quality",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Find blanks, duplicates, errors & inconsistencies",
    prompt: `Audit the Excel data for quality issues and produce a cleaning report:
1. **Empty/Blank Cells** — identify which columns have missing data and what % is blank
2. **Duplicate Rows** — find and list any duplicate records
3. **Data Type Mismatches** — e.g., text in numeric columns, mixed date formats
4. **Inconsistent Values** — e.g., "USA" vs "United States", capitalization issues
5. **Outliers** — values that are statistically unusual (>3 standard deviations)
6. **Special Characters** — leading/trailing spaces, special characters in text fields
7. **Fix Recommendations** — exact steps to fix each issue
8. **Cleaning Priority List** — rank issues by impact (High / Medium / Low)`,
  },
  {
    id: "xl-pivot",
    name: "Pivot Table Designer",
    emoji: "🔄",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Pivot",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Design 3 optimal pivot tables for your data",
    prompt: `Based on the uploaded Excel data, design 3 optimal pivot table configurations:

For each pivot table provide:
- **Purpose** — what business question it answers
- **Rows** — which column(s) to use as row labels
- **Columns** — which column(s) to use as column headers
- **Values** — what to aggregate (Sum / Count / Average / %) and which field
- **Filters** — recommended slicers or page filters
- **Calculated Fields** — any derived metrics to add
- **Expected Insight** — what the pivot table will reveal

Also suggest: which pivot should be the main dashboard view and why.`,
  },
  {
    id: "xl-chart",
    name: "Chart Advisor",
    emoji: "📈",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Visuals",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Best chart types for your data with setup steps",
    prompt: `Analyze the Excel data and recommend the best charts and visualizations:

For each recommendation provide:
1. **Chart Type** — e.g., Clustered Bar, Line, Scatter, Waterfall, Heatmap
2. **Data Range** — exact columns/rows to select
3. **X-Axis & Y-Axis** — what goes on each axis
4. **Title & Labels** — suggested chart title and axis labels
5. **Why This Chart** — why it's the best choice for this data
6. **Insight It Shows** — what story the chart will tell
7. **Excel Steps** — how to insert it (Insert → Chart type → ...)

Recommend at least 4 charts ranked by impact.`,
  },
  {
    id: "xl-finance",
    name: "Financial Summary",
    emoji: "💰",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Finance",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Revenue, costs, margins, KPIs & growth rates",
    prompt: `Extract and calculate all financial metrics from the Excel file:

1. **Revenue Analysis** — total revenue, breakdown by category/period
2. **Cost Analysis** — total costs, cost breakdown, cost per unit
3. **Profitability** — gross profit, net profit, profit margins (%)
4. **Growth Rates** — MoM, QoQ, YoY growth percentages
5. **Key Financial KPIs** — ROI, EBITDA, break-even point (if calculable)
6. **Budget vs Actual** — variance analysis if budget data exists
7. **Best/Worst Performers** — top and bottom items by revenue/profit
8. **Financial Health Score** — overall assessment with recommendations

Present in a clean executive summary table with color coding (positive/negative).`,
  },
  {
    id: "xl-vlookup",
    name: "VLOOKUP / XLOOKUP Helper",
    emoji: "🔍",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Formulas",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Write exact lookup formulas for your data",
    prompt: `Analyze the Excel data structure and provide lookup formula help:

1. **Data Structure Map** — identify all tables, their key columns, and how they relate
2. **Lookup Opportunities** — where would lookup formulas be most useful
3. **XLOOKUP Formulas** — write exact XLOOKUP formulas with real column references from the data
4. **VLOOKUP Alternatives** — provide VLOOKUP equivalents for older Excel versions
5. **INDEX-MATCH Formulas** — write INDEX-MATCH versions for complex lookups
6. **Two-Way Lookups** — if applicable, formulas to look up both row and column
7. **Error Handling** — add IFERROR wrappers to handle missing values gracefully
8. **Step-by-Step Setup** — how to apply each formula in Excel

Write ALL formulas using the actual column names/ranges from the uploaded file.`,
  },
  {
    id: "xl-dashboard",
    name: "Dashboard Blueprint",
    emoji: "🎯",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Dashboard",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Design a KPI dashboard layout for this data",
    prompt: `Design a comprehensive Excel dashboard based on the uploaded data:

1. **Dashboard Purpose** — what decisions will this dashboard support
2. **KPI Cards (Top Row)** — 4–6 headline metrics with formulas to calculate them
3. **Main Charts Section** — 3–4 charts with exact data ranges and chart types
4. **Data Table Section** — which summary table to show and how to format it
5. **Slicers & Filters** — which fields to add as interactive slicers
6. **Conditional Formatting** — color rules to highlight good/bad performance
7. **Layout Grid** — suggested arrangement (rows × columns) for all elements
8. **Refresh Automation** — how to link it to the data source for auto-refresh
9. **Formulas for Each KPI** — exact Excel formulas using this file's column names

Provide a step-by-step build guide.`,
  },
  {
    id: "xl-forecast",
    name: "Trend & Forecast",
    emoji: "🔮",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Forecast",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Identify trends and forecast future values",
    prompt: `Perform trend analysis and forecasting on the Excel data:

1. **Historical Trends** — identify upward, downward, or cyclical patterns in the data
2. **Trend Rate** — calculate the average growth/decline rate per period
3. **Seasonality** — detect any seasonal patterns (monthly, quarterly peaks/troughs)
4. **3-Period Forecast** — project the next 3 periods using trend extrapolation
5. **Forecast Formulas** — provide Excel FORECAST.ETS or TREND formulas
6. **Confidence Range** — upper and lower bounds for the forecast
7. **Key Risk Factors** — what could cause actual results to deviate from forecast
8. **Scenario Analysis** — Best Case / Base Case / Worst Case for next period

Show all calculations and assumptions clearly.`,
  },
  {
    id: "xl-compare",
    name: "Sheet Comparison",
    emoji: "⚖️",
    cat: "excel",
    catLabel: "Excel",
    featured: false,
    color: "#22c55e",
    tag: "Compare",
    tagColor: "rgba(34,197,94,.12)", tagText: "#22c55e",
    desc: "Compare data across sheets or periods",
    prompt: `Compare the data across all sheets or time periods in the Excel file:

1. **What Changed** — identify all values that differ between sheets/periods
2. **Variance Table** — absolute and percentage change for each metric
3. **Biggest Movers** — top 5 increases and top 5 decreases
4. **New/Removed Items** — rows or categories present in one sheet but not another
5. **Trend Direction** — is each metric improving or declining over time
6. **Root Cause Hints** — possible reasons for the largest changes
7. **Summary Dashboard** — a clean before/after comparison table

Present with clear column headers: Item | Before | After | Change | Change%`,
  },

  // ── 📄 WORD (6 skills) ───────────────────────────────────────────────────
  {
    id: "wd-summary",
    name: "Executive Summary",
    emoji: "📝",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Summary",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Create a crisp executive summary of the document",
    prompt: `Create a professional executive summary of the uploaded Word document:

1. **Document Purpose** — what this document is about and who it's for
2. **Key Points** — 5–7 most important findings or messages (bullet points)
3. **Recommendations** — main actions or decisions recommended
4. **Executive Summary** — a polished 150–200 word summary suitable for leadership
5. **Key Metrics/Data** — any numbers or statistics worth highlighting
6. **Conclusion** — the single most important takeaway

Format for a busy executive who has 2 minutes to read.`,
  },
  {
    id: "wd-improve",
    name: "Improve Writing",
    emoji: "✍️",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Edit",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Enhance clarity, tone & professionalism",
    prompt: `Review the uploaded Word document and improve the writing quality:

1. **Clarity Issues** — sentences that are confusing or too complex
2. **Passive Voice** — identify and rewrite passive voice to active voice
3. **Wordiness** — find and trim unnecessarily long phrases
4. **Tone Consistency** — flag any tone shifts (too casual / too formal)
5. **Grammar & Punctuation** — correct any errors found
6. **Improved Paragraphs** — rewrite the 3 weakest paragraphs and show before/after
7. **Professional Vocabulary** — suggest stronger word choices
8. **Overall Score** — rate the writing 1–10 and explain the rating

Keep the author's original meaning and voice.`,
  },
  {
    id: "wd-extract",
    name: "Key Points Extractor",
    emoji: "🎯",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Extract",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Pull out action items, dates & key decisions",
    prompt: `Extract all critical information from the Word document:

1. **Action Items** — all tasks, to-dos, or required actions (with who/when if mentioned)
2. **Key Decisions** — important decisions made or to be made
3. **Dates & Deadlines** — all dates, deadlines, and timelines mentioned
4. **People & Roles** — names and their roles/responsibilities
5. **Numbers & Figures** — all important numbers, percentages, and statistics
6. **Commitments** — promises or commitments made by any party
7. **Open Questions** — unresolved issues or pending items
8. **Next Steps** — recommended or stated next steps

Format as a structured, scannable list.`,
  },
  {
    id: "wd-email",
    name: "Convert to Email",
    emoji: "📧",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Convert",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Turn the document into a professional email",
    prompt: `Convert the uploaded Word document into a professional email:

Write a complete, ready-to-send email that captures the document's key content:
- **Subject Line** — clear and compelling subject
- **Opening** — professional greeting and context-setting sentence
- **Body** — well-structured paragraphs covering all main points
- **Action Items** — clearly state what you need from the recipient
- **Closing** — professional sign-off

Keep it concise (under 300 words unless the content demands more).
Also provide a shorter "TL;DR" version under 100 words.`,
  },
  {
    id: "wd-translate",
    name: "Document Translator",
    emoji: "🌐",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Translate",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Translate the document to another language",
    prompt: `Please translate the uploaded Word document.

First, identify the source language. Then ask me which target language you should translate to, or if I haven't specified, translate to English.

Provide:
1. **Full Translation** — complete, natural-sounding translation
2. **Key Terms** — a glossary of important terms with both original and translated versions
3. **Cultural Notes** — any phrases that required cultural adaptation
4. **Formatting** — maintain the original document structure (headings, lists, etc.)`,
  },
  {
    id: "wd-report",
    name: "Create Report",
    emoji: "📋",
    cat: "word",
    catLabel: "Word",
    featured: false,
    color: "#3b82f6",
    tag: "Report",
    tagColor: "rgba(59,130,246,.12)", tagText: "#3b82f6",
    desc: "Generate a structured report from the document",
    prompt: `Based on the uploaded Word document, create a comprehensive structured report:

**Report Structure:**
1. **Title & Date**
2. **Executive Summary** (150 words)
3. **Background / Context**
4. **Key Findings** (numbered list with supporting details)
5. **Analysis** (what the findings mean)
6. **Recommendations** (specific, actionable steps)
7. **Risks & Considerations**
8. **Conclusion**
9. **Appendix** (any supporting data or tables)

Write in clear, professional business language.`,
  },

  // ── 📑 POWERPOINT (5 skills) ─────────────────────────────────────────────
  {
    id: "pt-summary",
    name: "Slide-by-Slide Summary",
    emoji: "🗂️",
    cat: "ppt",
    catLabel: "PowerPoint",
    featured: false,
    color: "#f97316",
    tag: "Summary",
    tagColor: "rgba(249,115,22,.12)", tagText: "#f97316",
    desc: "Summarize every slide with key takeaways",
    prompt: `Provide a slide-by-slide summary of the uploaded PowerPoint presentation:

For each slide provide:
- **Slide #** and title
- **Main Message** — the core point in 1 sentence
- **Supporting Points** — 2–3 bullet points of key content
- **Data/Charts** — describe any charts, tables, or visuals mentioned
- **Speaker Notes** — summarize any speaker notes if present

After all slides, add:
- **Overall Presentation Story** — the narrative arc from start to finish
- **Top 3 Takeaways** — most important messages from the whole deck
- **Missing Slides** — any gaps in the story that seem to be missing`,
  },
  {
    id: "pt-score",
    name: "Presentation Reviewer",
    emoji: "⭐",
    cat: "ppt",
    catLabel: "PowerPoint",
    featured: false,
    color: "#f97316",
    tag: "Review",
    tagColor: "rgba(249,115,22,.12)", tagText: "#f97316",
    desc: "Score & give detailed feedback on the deck",
    prompt: `Review and score the uploaded PowerPoint presentation across these dimensions:

**Scoring (rate each 1–10):**
1. **Story & Flow** — does it tell a clear, compelling story?
2. **Slide Design** — is it visually clean and consistent?
3. **Content Density** — right amount of text per slide?
4. **Data Presentation** — are charts and data clear and accurate?
5. **Clarity & Language** — is the language clear and professional?
6. **Opening Hook** — does slide 1 grab attention?
7. **Call to Action** — does the closing drive a clear next step?

**Overall Score:** [X/10]

**Top 3 Strengths:**
**Top 3 Improvements (with specific suggestions):**
**One Quick Win:** The single fastest fix that would most improve this deck.`,
  },
  {
    id: "pt-notes",
    name: "Speaker Notes Writer",
    emoji: "🎤",
    cat: "ppt",
    catLabel: "PowerPoint",
    featured: false,
    color: "#f97316",
    tag: "Notes",
    tagColor: "rgba(249,115,22,.12)", tagText: "#f97316",
    desc: "Write full speaker notes for every slide",
    prompt: `Write complete, natural-sounding speaker notes for every slide in the uploaded PowerPoint:

For each slide, write notes that:
- **Open with a transition** from the previous slide
- **Expand the bullet points** with 2–3 sentences of explanation
- **Add context** not visible on the slide
- **Include talking points** for any charts or data
- **Suggest pauses** or audience engagement moments
- **Close with a bridge** to the next slide

Format: Slide 1: [title] → [full speaker notes paragraph]

Make notes sound natural and conversational — as if the presenter is talking, not reading.`,
  },
  {
    id: "pt-redesign",
    name: "Slide Redesign Ideas",
    emoji: "🎨",
    cat: "ppt",
    catLabel: "PowerPoint",
    featured: false,
    color: "#f97316",
    tag: "Design",
    tagColor: "rgba(249,115,22,.12)", tagText: "#f97316",
    desc: "Get design improvement suggestions per slide",
    prompt: `Suggest specific redesign improvements for the uploaded PowerPoint:

For each slide that needs improvement:
1. **Current Problem** — what design issue exists
2. **Redesign Suggestion** — specific layout or visual change
3. **Content Trim** — what text can be cut or simplified
4. **Visual Idea** — suggest a chart, icon, image, or diagram to replace text
5. **Color/Font Fix** — any consistency issues to correct

General Recommendations:
- Suggest a consistent color palette (provide 3–4 hex codes)
- Font pairing recommendation
- Slide template/theme suggestion
- Slide count recommendation (is it too long/short?)`,
  },
  {
    id: "pt-qa",
    name: "Q&A Prep",
    emoji: "❓",
    cat: "ppt",
    catLabel: "PowerPoint",
    featured: false,
    color: "#f97316",
    tag: "Q&A",
    tagColor: "rgba(249,115,22,.12)", tagText: "#f97316",
    desc: "Predict tough audience questions & answers",
    prompt: `Based on the uploaded PowerPoint presentation, prepare a Q&A guide:

1. **Predicted Questions** — list the 10 most likely audience questions
2. **Suggested Answers** — a concise, confident answer for each question (2–4 sentences)
3. **Challenging Questions** — 3 tough or skeptical questions an audience might ask
4. **Counter-Arguments** — how to handle pushback on the main points
5. **Data Questions** — questions the audience might ask about charts or numbers
6. **Redirect Phrases** — professional phrases to use when you don't know an answer
7. **Closing Statement** — a powerful 2–3 sentence closing if you get no questions

Make answers sound natural and confident, not scripted.`,
  },

  // ── 📋 PDF (4 skills) ────────────────────────────────────────────────────
  {
    id: "pdf-summary",
    name: "PDF Summary",
    emoji: "📄",
    cat: "pdf",
    catLabel: "PDF",
    featured: false,
    color: "#ef4444",
    tag: "Summary",
    tagColor: "rgba(239,68,68,.12)", tagText: "#ef4444",
    desc: "Summarize the PDF document page by page",
    prompt: `Summarize the uploaded PDF document comprehensively:

1. **Document Overview** — what type of document is this and what is its purpose
2. **Page-by-Page Summary** — 1–2 sentences per section or page
3. **Key Facts & Figures** — important numbers, statistics, and data points
4. **Main Arguments / Findings** — the core thesis or findings
5. **Conclusions** — what the document concludes or recommends
6. **Important Quotes** — 2–3 direct quotes that best capture the document's message
7. **One-Paragraph Summary** — a concise 100-word overview for quick sharing`,
  },
  {
    id: "pdf-extract",
    name: "Data Extractor",
    emoji: "⛏️",
    cat: "pdf",
    catLabel: "PDF",
    featured: false,
    color: "#ef4444",
    tag: "Extract",
    tagColor: "rgba(239,68,68,.12)", tagText: "#ef4444",
    desc: "Extract all tables, numbers & key data into lists",
    prompt: `Extract all structured data from the uploaded PDF:

1. **Tables** — reproduce every table found, formatted with | column | separators |
2. **Numbers & Statistics** — list every significant number with its context
3. **Dates & Timelines** — all dates, deadlines, and time references
4. **Names & Organizations** — all people and company/organization names mentioned
5. **Definitions & Terms** — technical terms with their definitions
6. **Lists & Enumerations** — all bullet or numbered lists in the document
7. **Formatted Summary** — a clean structured output ready to paste into Excel`,
  },
  {
    id: "pdf-compare",
    name: "Compare Two PDFs",
    emoji: "📊",
    cat: "pdf",
    catLabel: "PDF",
    featured: false,
    color: "#ef4444",
    tag: "Compare",
    tagColor: "rgba(239,68,68,.12)", tagText: "#ef4444",
    desc: "Find differences between two uploaded PDFs",
    prompt: `Compare all uploaded PDF documents and identify differences:

1. **Content Differences** — information present in one document but not the other
2. **Contradictions** — statements that conflict between documents
3. **Updated Values** — numbers or figures that changed between versions
4. **Added Sections** — new content in the later version
5. **Removed Content** — content present in the earlier version but removed
6. **Agreement Points** — what both documents agree on
7. **Version Recommendation** — which document appears to be the most current/complete

Present as a structured comparison table: Topic | Document 1 | Document 2 | Difference`,
  },
  {
    id: "pdf-qa",
    name: "PDF Q&A",
    emoji: "💬",
    cat: "pdf",
    catLabel: "PDF",
    featured: false,
    color: "#ef4444",
    tag: "Q&A",
    tagColor: "rgba(239,68,68,.12)", tagText: "#ef4444",
    desc: "Ask any question and get page-referenced answers",
    prompt: `You are now an expert assistant for the uploaded PDF document.

Please:
1. **Acknowledge the document** — confirm what document you have and its topic
2. **Offer to answer questions** — tell me you're ready to answer specific questions
3. **Provide page references** — for every answer, mention which part of the document it comes from
4. **Handle uncertainty** — if something is not in the document, say so clearly

I'll ask you questions now. Start by telling me: what is this document about and what are the 3 most important things I should know from it?`,
  },

  // ── 🎬 GENERATE & VIDEO (6 skills) ──────────────────────────────────────
  {
    id: "gen-word-report",
    name: "Create Word Report",
    emoji: "📝",
    cat: "generate",
    catLabel: "Generate",
    featured: true,
    color: "#2563eb",
    tag: "📥 Downloads .docx",
    tagColor: "rgba(37,99,235,.15)", tagText: "#2563eb",
    desc: "Generate a professional Word document from file content",
    prompt: `Create a professional Word document report from the uploaded files. Structure it with:

## Executive Summary
[2-3 paragraph overview]

## Key Findings
- [bullet points of main discoveries]

## Detailed Analysis
### Section 1: [Main Topic]
[content]

### Section 2: [Secondary Topic]
[content]

## Data Summary
| Metric | Value | Notes |
|--------|-------|-------|

## Conclusions & Recommendations
1. [numbered recommendations]

## Next Steps
- [action items]

Write in professional business language. Use clear Markdown structure so this can be exported to Word.`,
    generateType: "docx",
  },
  {
    id: "gen-excel-data",
    name: "Create Excel Sheet",
    emoji: "📊",
    cat: "generate",
    catLabel: "Generate",
    featured: true,
    color: "#16a34a",
    tag: "📥 Downloads .xlsx",
    tagColor: "rgba(22,163,74,.15)", tagText: "#16a34a",
    desc: "Export data analysis as a structured Excel spreadsheet",
    prompt: `Analyze all uploaded data and create a structured Excel-ready data summary. Format as:

## Overview
Brief description of the data.

## Summary Statistics
| Metric | Value | Column | Notes |
|--------|-------|--------|-------|

## Data Table
| Category | Count | Amount | Percentage | Trend |
|----------|-------|--------|------------|-------|

## Key Metrics
| KPI | Current | Target | Status |
|-----|---------|--------|--------|

## Month/Period Breakdown
| Period | Value 1 | Value 2 | Change |
|--------|---------|---------|--------|

## Insights
- [bullet point findings]

## Recommendations
1. [numbered actions]

Use proper column headers and present all data in clean table format ready for Excel export.`,
    generateType: "xlsx",
  },
  {
    id: "gen-ppt-slides",
    name: "Create PowerPoint",
    emoji: "📑",
    cat: "generate",
    catLabel: "Generate",
    featured: true,
    color: "#ea580c",
    tag: "📥 Downloads .pptx",
    tagColor: "rgba(234,88,12,.15)", tagText: "#ea580c",
    desc: "Build a professional slide deck from your documents",
    prompt: `Create a professional PowerPoint presentation from the uploaded files. Structure it as:

# [Presentation Title]

## Introduction
- Key background information
- Purpose of this presentation
- Audience overview

## Current Situation
- Point 1
- Point 2
- Point 3

## Key Findings
- Finding 1: [detail]
- Finding 2: [detail]
- Finding 3: [detail]

## Data & Evidence
- Statistic 1
- Statistic 2

## Recommendations
- Recommendation 1
- Recommendation 2
- Recommendation 3

## Implementation Plan
- Step 1: [action]
- Step 2: [action]
- Step 3: [action]

## Conclusion
- Summary point 1
- Summary point 2
- Call to action

Use clear headers for each slide. Keep bullets concise (max 10 words each). Professional business tone.`,
    generateType: "pptx",
  },
  {
    id: "gen-video-narrated",
    name: "Create Video with Voice",
    emoji: "🎬",
    cat: "generate",
    catLabel: "Generate",
    featured: true,
    color: "#7c3aed",
    tag: "📥 Downloads .mp4",
    tagColor: "rgba(124,58,237,.15)", tagText: "#7c3aed",
    desc: "Generate narrated MP4 video with AI voice — 100% free",
    prompt: `Create a narrated video presentation from the uploaded files. Structure the content as:

# [Video Title]

## Introduction
- Welcome message
- What this video covers

## Overview
- Key point 1
- Key point 2
- Key point 3

## Main Content
### Topic 1
- Detail A
- Detail B

### Topic 2
- Detail A
- Detail B

### Topic 3
- Detail A
- Detail B

## Key Takeaways
- Takeaway 1
- Takeaway 2
- Takeaway 3

## Conclusion
- Summary
- Next steps
- Call to action

Write content suitable for spoken narration — clear, engaging sentences. Each section becomes a slide with voice narration.`,
    generateType: "video",
  },
  {
    id: "gen-video-custom",
    name: "Custom Video Script",
    emoji: "🎥",
    cat: "generate",
    catLabel: "Generate",
    featured: false,
    color: "#7c3aed",
    tag: "🎙️ With Narration",
    tagColor: "rgba(124,58,237,.12)", tagText: "#7c3aed",
    desc: "Write a custom video script then generate as MP4",
    prompt: `Write a professional video script from the uploaded content. Format:

## [Video Title Here]

## Scene 1: Introduction (30 seconds)
- Hook: [attention-grabbing opening]
- Context: [background information]

## Scene 2: Problem/Opportunity
- The challenge: [what problem are we solving]
- Why it matters: [importance]

## Scene 3: Solution/Key Content
- Solution overview: [main point]
- How it works: [detail]
- Benefits: [list]

## Scene 4: Evidence & Data
- Fact 1: [statistic with source]
- Fact 2: [supporting data]

## Scene 5: Call to Action
- What to do next: [specific action]
- Contact/next steps: [details]

Write in a conversational, engaging tone perfect for narration. Keep each scene under 30 seconds when spoken.`,
    generateType: "video",
  },
  {
    id: "gen-brief-pdf",
    name: "One-Page Brief",
    emoji: "📌",
    cat: "generate",
    catLabel: "Generate",
    featured: false,
    color: "#2563eb",
    tag: "📥 Downloads .docx",
    tagColor: "rgba(37,99,235,.12)", tagText: "#2563eb",
    desc: "Condense all files into a 1-page Word briefing doc",
    prompt: `Condense all uploaded documents into a single one-page briefing document:

## ONE-PAGE BRIEF

**Topic:** [1 line summary]
**Date:** [today's date]

## Background
[2-3 sentences]

## Situation Summary
- [key point 1]
- [key point 2]
- [key point 3]
- [key point 4]

## Key Data Points
| Metric | Value | Source |
|--------|-------|--------|

## Critical Issues
- [issue 1]
- [issue 2]

## Recommendations
1. [action 1]
2. [action 2]
3. [action 3]

## Next Steps
| Action | Owner | By When |
|--------|-------|---------|

Keep it tight — everything must fit on one page.`,
    generateType: "docx",
  },

  // ── 🌐 GENERAL (6 skills) ────────────────────────────────────────────────
  {
    id: "gen-compare",
    name: "Compare All Files",
    emoji: "⚖️",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Multi-file",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Compare all uploaded files and find differences",
    prompt: `Compare all the uploaded files and provide a comprehensive comparison:

1. **Files Overview** — brief description of each file and its type
2. **Common Topics** — what all files share in common
3. **Key Differences** — where the files disagree or contain different information
4. **Data Conflicts** — any numbers or facts that contradict between files
5. **Unique Content** — information found only in specific files
6. **Timeline** — if files represent different periods, show the progression
7. **Recommendation** — which file is most comprehensive / authoritative / recent

Format as a comparison matrix table.`,
  },
  {
    id: "gen-action",
    name: "Action Item List",
    emoji: "✅",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Productivity",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Extract all action items & to-dos from files",
    prompt: `Extract every action item, task, and to-do from all uploaded documents:

Format each action item as:
| # | Action Item | Owner (if mentioned) | Deadline (if mentioned) | Priority | Source File |

After the table:
1. **High Priority Actions** — items needing immediate attention
2. **Quick Wins** — tasks that can be completed in under an hour
3. **Blocked Items** — tasks waiting on something else
4. **Unassigned Tasks** — items with no clear owner

Sort by priority: Critical → High → Medium → Low`,
  },
  {
    id: "gen-meeting",
    name: "Meeting Minutes",
    emoji: "🗓️",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Meeting",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Turn documents into formal meeting minutes",
    prompt: `Convert the uploaded document(s) into professional meeting minutes:

**Meeting Minutes Format:**

**Meeting:** [inferred from document]
**Date:** [if mentioned, otherwise TBD]
**Attendees:** [names mentioned]
**Facilitator:** [if mentioned]

**Agenda Items Discussed:**
[numbered list of topics covered]

**Key Decisions Made:**
[bullet list of decisions]

**Action Items:**
| Action | Owner | Due Date |

**Next Meeting:** [if mentioned]

**Notes:** [any additional important points]

Make it formal and suitable for distribution to all stakeholders.`,
  },
  {
    id: "gen-faq",
    name: "FAQ Generator",
    emoji: "❓",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Content",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Generate FAQ from document content",
    prompt: `Based on the uploaded document(s), generate a comprehensive FAQ (Frequently Asked Questions):

Create 15–20 questions and answers covering:
1. **Basic Questions** — what, who, when, where (5 questions)
2. **Process Questions** — how things work or are done (5 questions)
3. **Detail Questions** — specific facts and figures (5 questions)
4. **Edge Cases** — unusual situations or exceptions (3 questions)
5. **Next Steps** — what to do or who to contact (2 questions)

Format: **Q: [Question]**
A: [Clear, concise answer in 1–3 sentences]

Make questions conversational and answers direct.`,
  },
  {
    id: "gen-translate",
    name: "Full Translation",
    emoji: "🌏",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Language",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Translate all documents to any language",
    prompt: `Please translate all uploaded documents to English (or ask me for a target language).

Provide:
1. **Full Translation** — complete, natural-sounding translation maintaining structure
2. **Glossary** — key terms with original and translated versions
3. **Proper Nouns** — names, places, organizations kept in original with translations
4. **Cultural Adaptations** — note any phrases that required cultural context changes
5. **Document Type** — identify what kind of document this is

If you need to know the target language, ask me now.`,
  },
  {
    id: "gen-brief",
    name: "One-Page Brief",
    emoji: "📌",
    cat: "general",
    catLabel: "General",
    featured: false,
    color: "#8b5cf6",
    tag: "Summary",
    tagColor: "rgba(139,92,246,.12)", tagText: "#8b5cf6",
    desc: "Condense all files into a 1-page briefing doc",
    prompt: `Condense all uploaded documents into a single one-page briefing document:

**ONE-PAGE BRIEF**

**Topic:** [1 line]
**Prepared By:** SmartDoc AI  |  **Date:** Today

**Background** (2–3 sentences)

**Situation Summary** (4–5 bullet points)

**Key Data Points**
| Metric | Value | Source |

**Critical Issues / Risks**
• [bullet]

**Recommendations**
1. [numbered]

**Decision Required** (if applicable)
• [what decision needs to be made and by whom]

**Next Steps**
| Action | Owner | By When |

Keep it tight — everything must fit on one page.`,
  },
];

// ─── Generate/Video state ─────────────────────────────────────────────────────
let _videoContent = "";
let _videoGenerating = false;

// ═══════════════════════════════════════════════════════════════════════════════
//  Init
// ═══════════════════════════════════════════════════════════════════════════════
(async () => {
  marked.setOptions({
    breaks: true, gfm: true,
    highlight: (code, lang) => {
      if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang }).value;
      return hljs.highlightAuto(code).value;
    },
  });
  renderTheme();
  await initSession();
  await Promise.all([loadModels(), loadSettings(), loadFiles()]);
  renderSidebarSkills();
})();

// ─── Session ──────────────────────────────────────────────────────────────────
async function initSession() {
  sessionId = localStorage.getItem("session_id");
  if (!sessionId) { sessionId = await createSession(); localStorage.setItem("session_id", sessionId); }
}
async function createSession() {
  try { const r = await fetch(`${API}/api/sessions`, { method: "POST" }); return (await r.json()).session_id; }
  catch { return crypto.randomUUID(); }
}
async function newChat() {
  await fetch(`${API}/api/sessions/${sessionId}`, { method: "DELETE" }).catch(() => {});
  sessionId = await createSession();
  localStorage.setItem("session_id", sessionId);
  clearMessages();
  toast("New chat started", "info");
}

// ─── Models ───────────────────────────────────────────────────────────────────
async function loadModels() {
  try { const r = await fetch(`${API}/api/models`); allModels = await r.json(); }
  catch { allModels = []; }
  const avail = allModels.filter(m => m.available);
  if (!allModels.find(m => m.id === selectedModel))
    selectedModel = (avail[0] || allModels[0])?.id || "gemini-2.0-flash";
  renderModelPill();
  renderModelPicker();
}

function renderModelPill() {
  const m = allModels.find(m => m.id === selectedModel) || allModels[0];
  if (!m) return;
  document.getElementById("modelPillName").textContent = m.name;
  document.getElementById("modelDot").style.background = m.color || "var(--accent)";
  const h = document.getElementById("inputModelHint");
  if (h) h.textContent = m.available ? m.name : "";
}

function toggleModelPicker() {
  document.getElementById("modelPicker").classList.contains("visible") ? closeModelPicker() : openModelPicker();
}
function openModelPicker() {
  closeSkills(); closeSettings();
  document.getElementById("modelPicker").classList.add("visible");
  document.getElementById("modelPickerOverlay").classList.add("visible");
  document.getElementById("modelPill").classList.add("open");
}
function closeModelPicker() {
  document.getElementById("modelPicker").classList.remove("visible");
  document.getElementById("modelPickerOverlay").classList.remove("visible");
  document.getElementById("modelPill").classList.remove("open");
}

function renderModelPicker() {
  const body = document.getElementById("modelPickerBody");
  if (!body) return;

  // Only show models that have an active API key (or are always available like SmartPick)
  const activeModels = allModels.filter(m => m.available);

  const groups = {};
  for (const m of activeModels) {
    const g = m.provider_label || m.provider;
    if (!groups[g]) groups[g] = { color: m.color, models: [] };
    groups[g].models.push(m);
  }

  if (activeModels.length === 0) {
    body.innerHTML = `<div class="picker-empty">
      <i class="fa fa-key" style="font-size:2rem;opacity:.3;margin-bottom:10px"></i>
      <div style="font-weight:600;margin-bottom:6px">No API keys added yet</div>
      <div style="opacity:.6;font-size:.85rem">Click <strong>🔑 API Keys</strong> in the top bar to add a free key and unlock models.</div>
    </div>`;
    return;
  }

  body.innerHTML = Object.entries(groups).map(([label, g]) => `
    <div class="provider-group">
      <div class="provider-group-title">
        <span class="provider-color-dot" style="background:${g.color}"></span>${escHtml(label)}
      </div>
      ${g.models.map(modelCard).join("")}
    </div>`).join("");
}

function modelCard(m) {
  const isSel = m.id === selectedModel, locked = !m.available;
  const initials = (m.provider_label || m.provider).substring(0, 2).toUpperCase();
  return `<div class="model-card ${isSel?"selected":""} ${locked?"unavailable":""}"
    onclick="${locked?`showKeyHint('${m.id}')`:`selectModel('${m.id}')`}"
    title="${locked?"Add API key in Settings":""+m.description}">
    <div class="model-card-icon" style="background:${m.color}">${initials}</div>
    <div class="model-card-info">
      <div class="model-card-name">${escHtml(m.name)}</div>
      <div class="model-card-desc">${escHtml(m.description||"")}</div>
    </div>
    <div class="model-card-badges">
      <span class="badge badge-free">FREE</span>
      ${locked?'<span class="badge badge-lock">No Key</span>':""}
      ${isSel?'<span class="badge badge-active">Active</span>':""}
    </div>
    <i class="fa fa-circle-check model-card-check"></i>
  </div>`;
}

function selectModel(id) {
  selectedModel = id;
  localStorage.setItem("selected_model", id);
  renderModelPill(); renderModelPicker(); closeModelPicker();
  toast(`Switched to ${allModels.find(m=>m.id===id)?.name||id}`, "info");
}

function showKeyHint(id) {
  const m = allModels.find(m => m.id === id);
  closeModelPicker();
  toast(`Add API key for ${m?.provider_label||m?.provider} to enable`, "error");
  setTimeout(openSettings, 300);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ⚡ SKILLS
// ═══════════════════════════════════════════════════════════════════════════════
function openSkills() {
  closeModelPicker(); closeSettings();
  document.getElementById("skillsPanel").classList.add("visible");
  document.getElementById("skillsOverlay").classList.add("visible");
  renderSkillsBody(activeSkillCat);
}
function closeSkills() {
  document.getElementById("skillsPanel").classList.remove("visible");
  document.getElementById("skillsOverlay").classList.remove("visible");
}

function filterSkills(cat) {
  activeSkillCat = cat;
  // Update tab active state
  document.querySelectorAll(".skill-tab").forEach(t => {
    t.classList.toggle("active", t.dataset.cat === cat);
  });
  renderSkillsBody(cat);
}

function renderSkillsBody(cat) {
  const body = document.getElementById("skillsBody");
  if (!body) return;

  const filtered = cat === "all" ? SKILLS : SKILLS.filter(s => s.cat === cat);

  if (!filtered.length) { body.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text3)">No skills for this category yet.</div>`; return; }

  // Group by category for "all" view
  if (cat === "all") {
    const catOrder = ["advanced","excel","generate","word","ppt","pdf","general"];
    const catNames = { advanced:"🧠 Advanced Skills (Claude · Gemini · Any Model)", excel:"📊 Excel Skills", generate:"🎬 Generate Files & Video", word:"📄 Word Skills", ppt:"📑 PowerPoint Skills", pdf:"📋 PDF Skills", general:"🌐 General Skills" };
    body.innerHTML = catOrder.map(c => {
      const skills = SKILLS.filter(s => s.cat === c);
      if (!skills.length) return "";
      return `
        <div class="skills-section-title">${catNames[c]}</div>
        <div class="skills-grid">${skills.map(skillCard).join("")}</div>`;
    }).join("");
  } else {
    body.innerHTML = `<div class="skills-grid">${filtered.map(skillCard).join("")}</div>`;
  }
}

function skillCard(s) {
  return `
    <div class="skill-card ${s.featured?"featured":""}"
         style="--skill-color:${s.color}"
         onclick="runSkill('${s.id}')"
         title="${escHtml(s.desc)}">
      <div class="skill-card-top">
        <span class="skill-emoji">${s.emoji}</span>
        <span class="skill-name">${escHtml(s.name)}</span>
      </div>
      <div class="skill-desc">${escHtml(s.desc)}</div>
      ${s.tag ? `<span class="skill-tag" style="background:${s.tagColor};color:${s.tagText}">${s.tag}</span>` : ""}
    </div>`;
}

function runSkill(skillId) {
  const skill = SKILLS.find(s => s.id === skillId);
  if (!skill) return;
  closeSkills();

  // Hide welcome card
  const wc = document.getElementById("welcomeCard");
  if (wc) wc.style.display = "none";

  // Auto-switch model if skill prefers a specific provider
  if (skill.preferProvider) {
    const preferred = allModels.find(
      m => m.provider === skill.preferProvider && m.available
    );
    if (preferred) {
      // Claude (or preferred provider) is available — switch to it
      if (selectedModel !== preferred.id) {
        selectedModel = preferred.id;
        localStorage.setItem("selected_model", selectedModel);
        renderModelPill();
        toast(`🤖 Using ${preferred.name} for this skill`, "info");
      }
    }
    // If preferred provider is NOT available — do nothing.
    // The skill runs with whatever model is currently active (Llama, Gemini, etc.)
    // These prompts work great with any capable model.
  }

  const input = document.getElementById("messageInput");
  input.value = skill.prompt;

  if (skill.generateType === "video") {
    window._pendingVideoGenerate = true;
    sendMessage();
    toast(`🎬 Generating video script…`, "info");
  } else if (skill.generateType) {
    window._pendingDownloadType = skill.generateType;
    sendMessage();
    toast(`📥 Will auto-offer ${skill.generateType.toUpperCase()} download after AI responds`, "info");
  } else {
    sendMessage();
    if (!skill.preferProvider) toast(`⚡ Running: ${skill.name}`, "info");
  }
}

// Sidebar quick skills (top 4 Excel featured)
function renderSidebarSkills() {
  const el = document.getElementById("sidebarSkills");
  if (!el) return;
  const top = SKILLS.filter(s => s.cat === "excel").slice(0, 4);
  el.innerHTML = top.map(s => `
    <button class="sidebar-skill-btn" onclick="runSkill('${s.id}')" title="${escHtml(s.desc)}">
      <span class="sidebar-skill-emoji">${s.emoji}</span>
      <div class="sidebar-skill-info">
        <div class="sidebar-skill-name">${escHtml(s.name)}</div>
        <div class="sidebar-skill-cat">Excel Skill</div>
      </div>
    </button>`).join("");
}

// ═══════════════════════════════════════════════════════════════════════════════
//  SETTINGS
// ═══════════════════════════════════════════════════════════════════════════════
async function loadSettings() {
  try { const r = await fetch(`${API}/api/settings`); providersData = await r.json(); updateKeyCountBadge(); }
  catch { providersData = []; }
}

function updateKeyCountBadge() {
  const count = providersData.filter(p => p.configured).length;
  const badge = document.getElementById("keyCountBadge");
  badge.textContent = count; badge.dataset.count = count;
}

function openSettings() {
  closeModelPicker(); closeSkills();
  renderSettingsBody();
  document.getElementById("settingsModal").classList.add("visible");
  document.getElementById("settingsOverlay").classList.add("visible");
  document.getElementById("saveStatus").innerHTML = "";
}
function closeSettings() {
  document.getElementById("settingsModal").classList.remove("visible");
  document.getElementById("settingsOverlay").classList.remove("visible");
}

function renderSettingsBody() {
  const body = document.getElementById("settingsBody");
  if (!body) return;
  if (!providersData.length) {
    body.innerHTML = `<div class="settings-loading"><i class="fa fa-circle-notch fa-spin"></i> Loading…</div>`;
    return;
  }
  body.innerHTML = providersData.map(p => providerCard(p)).join("");
}

function providerCard(p) {
  const cfgClass  = p.configured ? "configured" : "";
  const statusHtml = p.configured
    ? `<div class="provider-status ok"><i class="fa fa-circle-check"></i> Active</div>`
    : `<div class="provider-status notset"><i class="fa fa-circle-xmark"></i> Not set</div>`;
  const modelsHtml = (p.models||[]).map(m => `<span class="model-chip">${escHtml(m)}</span>`).join("");
  const maskedHtml = p.configured
    ? `<div class="masked-display">Current key: <span class="masked-key-val">${escHtml(p.masked)}</span></div>` : "";
  const recommendedTag = p.recommended ? `<span class="recommended-tag">★ Recommended</span>` : "";
  return `
    <div class="provider-card ${cfgClass}" id="card-${p.id}">
      <div class="provider-card-header">
        <div class="provider-avatar" style="background:${p.color}">${escHtml(p.icon)}</div>
        <div class="provider-info">
          <div class="provider-name">${escHtml(p.label)} ${recommendedTag}</div>
          <div class="provider-limits">${escHtml(p.limits)}</div>
        </div>
        ${statusHtml}
      </div>
      <div class="provider-models">${modelsHtml}</div>
      <div class="provider-key-row">
        <div class="key-label">
          <span><i class="fa fa-key" style="color:var(--text3);margin-right:5px"></i>${escHtml(p.env_key)}</span>
          <a class="get-key-link" href="${p.get_key_url}" target="_blank" rel="noopener">
            <i class="fa fa-arrow-up-right-from-square"></i> Get Free Key
          </a>
        </div>
        <div class="key-input-wrap">
          <input type="password" class="key-input ${p.configured?"has-value":""}" id="inp-${p.id}"
            placeholder="${p.configured?"Enter new key to replace…":"Paste your API key here…"}"
            autocomplete="off" oninput="onKeyInput('${p.id}',this)" />
          <div class="key-actions">
            <button class="btn-eye" onclick="toggleKeyVisibility('${p.id}')" title="Show/hide">
              <i class="fa fa-eye" id="eye-${p.id}"></i>
            </button>
            ${p.configured?`<button class="btn-clear-key" onclick="removeKey('${p.id}','${p.env_key}')" title="Remove"><i class="fa fa-trash"></i></button>`:""}
          </div>
        </div>
        ${maskedHtml}
      </div>
    </div>`;
}

function onKeyInput(id, input) { input.classList.toggle("has-value", input.value.trim().length > 0); }
function toggleKeyVisibility(id) {
  const inp = document.getElementById(`inp-${id}`);
  const icon = document.getElementById(`eye-${id}`);
  inp.type = inp.type==="password" ? "text" : "password";
  icon.className = inp.type==="text" ? "fa fa-eye-slash" : "fa fa-eye";
}

async function removeKey(providerId, envKey) {
  if (!confirm(`Remove the API key for ${envKey}?`)) return;
  try { await fetch(`${API}/api/settings/${envKey}`, { method: "DELETE" }); toast(`${envKey} removed`, "info"); }
  catch { toast("Failed to remove key", "error"); return; }
  await loadSettings(); await loadModels(); renderSettingsBody();
}

async function saveAllKeys() {
  const btn = document.getElementById("saveBtn");
  const status = document.getElementById("saveStatus");
  btn.disabled = true;
  btn.innerHTML = `<i class="fa fa-circle-notch fa-spin"></i> Saving…`;
  status.innerHTML = "";

  const keys = {};
  for (const p of providersData) {
    const inp = document.getElementById(`inp-${p.id}`);
    if (inp && inp.value.trim()) keys[p.env_key] = inp.value.trim();
  }

  if (!Object.keys(keys).length) {
    status.innerHTML = `<span class="save-error"><i class="fa fa-circle-exclamation"></i> No keys entered.</span>`;
    btn.disabled = false; btn.innerHTML = `<i class="fa fa-floppy-disk"></i> Save All Keys`; return;
  }

  try {
    const r = await fetch(`${API}/api/settings`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keys }),
    });
    const data = await r.json();
    if (data.success) {
      status.innerHTML = `<span class="save-success"><i class="fa fa-circle-check"></i> ${escHtml(data.message)}</span>`;
      toast(data.message, "success");
      await loadSettings(); await loadModels(); renderSettingsBody();
    }
  } catch (e) {
    status.innerHTML = `<span class="save-error"><i class="fa fa-circle-exclamation"></i> Error: ${escHtml(e.message)}</span>`;
  } finally {
    btn.disabled = false; btn.innerHTML = `<i class="fa fa-floppy-disk"></i> Save All Keys`;
  }
}

// ─── Files ────────────────────────────────────────────────────────────────────
async function loadFiles() {
  try { const r = await fetch(`${API}/api/files`); uploadedFiles = await r.json(); renderFileList(); } catch {}
}
function handleDragOver(e)  { e.preventDefault(); document.getElementById("uploadZone").classList.add("drag-over"); }
function handleDragLeave()  { document.getElementById("uploadZone").classList.remove("drag-over"); }
function handleDrop(e)      { e.preventDefault(); handleDragLeave(); uploadFiles([...e.dataTransfer.files]); }
function handleFileSelect(e){ uploadFiles([...e.target.files]); e.target.value = ""; }

// Video/audio extensions that Whisper will transcribe
const MEDIA_EXTS = new Set([
  ".mp4",".mkv",".avi",".mov",".wmv",".webm",".flv",".m4v",
  ".mp3",".wav",".m4a",".ogg",".flac",".aac",".wma",".opus",
]);

async function uploadFiles(files) {
  if (!files.length) return;
  showProgress(0, `Uploading ${files.length} file(s)…`);
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext  = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const isMedia = MEDIA_EXTS.has(ext);

    if (isMedia) {
      showProgress((i/files.length)*90,
        `🎙️ Uploading & transcribing ${file.name} — this may take a minute…`);
      toast(`🎙️ Transcribing ${file.name} with Whisper AI…`, "info");
    } else {
      showProgress((i/files.length)*90, `Uploading ${file.name}…`);
    }

    const fd = new FormData(); fd.append("file", file);
    try {
      const r = await fetch(`${API}/api/upload`, { method:"POST", body:fd });
      const d = await r.json();
      if (d.success) {
        uploadedFiles.push({id:d.file_id,name:d.name,ext:d.type,size:d.size,metadata:d.metadata||{}});
        if (isMedia) {
          const dur = d.metadata?.duration_fmt ? ` (${d.metadata.duration_fmt})` : "";
          const lang = d.metadata?.language ? `, language: ${d.metadata.language}` : "";
          toast(`✅ Transcribed: ${d.name}${dur}${lang}`, "success");
        } else {
          toast(`Uploaded: ${d.name}`, "success");
        }
      } else {
        toast(`Failed: ${d.name} — ${d.error}`, "error");
      }
    } catch(err) { toast(`Upload error: ${err.message}`, "error"); }
  }
  showProgress(100,"Done!"); setTimeout(hideProgress,700); renderFileList();
}

function showProgress(pct, text) {
  document.getElementById("uploadProgress").classList.remove("hidden");
  document.getElementById("progressFill").style.width = pct+"%";
  document.getElementById("progressText").textContent = text;
}
function hideProgress() { document.getElementById("uploadProgress").classList.add("hidden"); }

function renderFileList() {
  const list = document.getElementById("fileList");
  document.getElementById("fileCount").textContent = `${uploadedFiles.length} file${uploadedFiles.length!==1?"s":""}`;
  updateFileBadge();
  if (!uploadedFiles.length) { list.innerHTML=`<div class="empty-files"><i class="fa fa-file-circle-plus"></i><span>No files yet</span></div>`; return; }
  list.innerHTML = uploadedFiles.map(f => {
    const cls   = fileClass(f.ext);
    const isMedia = cls === "video" || cls === "audio";
    const meta  = f.metadata || {};
    // Extra info line for transcribed media
    const mediaBadge = isMedia
      ? `<div class="file-meta transcribed-badge">
           <i class="fa fa-microphone"></i> Transcribed
           ${meta.duration_fmt ? `· ${meta.duration_fmt}` : ""}
           ${meta.language     ? `· ${meta.language}`     : ""}
           ${meta.word_count   ? `· ~${meta.word_count} words` : ""}
         </div>`
      : "";
    return `
    <div class="file-item" title="${escHtml(f.name)}">
      <span class="file-icon ${cls}">${fileIcon(f.ext)}</span>
      <div class="file-info">
        <div class="file-name">${escHtml(f.name)}</div>
        <div class="file-meta">${fileTypeName(f.ext)} · ${formatBytes(f.size)}</div>
        ${mediaBadge}
      </div>
      <button class="file-delete" onclick="deleteFile('${f.id}')" title="Remove"><i class="fa fa-xmark"></i></button>
    </div>`;
  }).join("");
}

function updateFileBadge() {
  document.getElementById("fileBadgeCount").textContent = uploadedFiles.length;
  document.getElementById("fileBadge").dataset.count    = uploadedFiles.length;
}
async function deleteFile(id) {
  try { await fetch(`${API}/api/files/${id}`,{method:"DELETE"}); } catch {}
  uploadedFiles = uploadedFiles.filter(f=>f.id!==id); renderFileList();
}
async function clearAllFiles() {
  if (!uploadedFiles.length||!confirm(`Remove all ${uploadedFiles.length} files?`)) return;
  await Promise.all(uploadedFiles.map(f=>fetch(`${API}/api/files/${f.id}`,{method:"DELETE"}).catch(()=>{})));
  uploadedFiles=[]; renderFileList(); toast("All files removed","info");
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
function handleKeyDown(e) { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();} }
function autoResize(el)   { el.style.height="auto"; el.style.height=Math.min(el.scrollHeight,180)+"px"; }
async function sendQuick(text) { document.getElementById("messageInput").value=text; await sendMessage(); }

async function sendMessage() {
  if (isStreaming) return;
  const input = document.getElementById("messageInput");
  const text  = input.value.trim();
  if (!text) return;
  input.value=""; input.style.height="auto";

  const wc = document.getElementById("welcomeCard");
  if (wc) wc.style.display="none";

  appendMessage("user", text);
  const thinkId = appendThinking();
  isStreaming=true; document.getElementById("sendBtn").disabled=true;

  try {
    const res = await fetch(`${API}/api/chat`,{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({session_id:sessionId,message:text,file_ids:uploadedFiles.map(f=>f.id),model_id:selectedModel}),
    });
    removeThinking(thinkId);
    if (!res.ok) throw new Error(`Server error ${res.status}`);

    const modelObj = allModels.find(m=>m.id===selectedModel);
    const msgId    = appendMessage("ai","",modelObj);
    const bubble   = document.getElementById(`bubble-${msgId}`);
    bubble.classList.add("typing-cursor");

    let raw="";
    const reader=res.body.getReader(), dec=new TextDecoder();
    while(true){
      const {done,value}=await reader.read(); if(done) break;
      for(const line of dec.decode(value).split("\n")){
        if(!line.startsWith("data: ")) continue;
        try{
          const data=JSON.parse(line.slice(6));
          if(data.chunk){raw+=data.chunk; bubble.innerHTML=marked.parse(raw)+modelTag(modelObj); hljs.highlightAll(); scrollBottom();}
          if(data.done){bubble.classList.remove("typing-cursor");}
        }catch{}
      }
    }
    bubble.classList.remove("typing-cursor");
    // Add download toolbar to every AI response
    addMsgToolbar(msgId, raw, text);
  } catch(err) {
    removeThinking(thinkId);
    appendMessage("ai",`⚠️ **Error:** ${err.message}\n\nMake sure the backend is running:\n\`\`\`\ncd backend\npython -m uvicorn main:app --reload --port 8000\n\`\`\``);
  } finally {
    isStreaming=false; document.getElementById("sendBtn").disabled=false;
    document.getElementById("messageInput").focus();
  }
}

function modelTag(m) { return m?`<div class="msg-model-tag"><i class="fa fa-microchip"></i>${escHtml(m.name)}</div>`:""; }

// ─── Message DOM ──────────────────────────────────────────────────────────────
let _cnt=0;
function appendMessage(role,content,modelObj){
  const id=++_cnt, isAI=role==="ai";
  const avatar=isAI?`<div class="avatar ai-avatar"><i class="fa-solid fa-robot"></i></div>`:`<div class="avatar user-avatar"><i class="fa-solid fa-user"></i></div>`;
  const inner=isAI?(content?marked.parse(content)+modelTag(modelObj):""):escHtml(content).replace(/\n/g,"<br>");
  const row=document.createElement("div");
  row.className=`msg-row ${isAI?"ai":"user"}`; row.id=`row-${id}`;
  row.innerHTML=`${avatar}<div class="bubble ${isAI?"ai-bubble":"user-bubble"}" id="bubble-${id}">${inner}</div>`;
  document.getElementById("messages").appendChild(row);
  scrollBottom(); if(isAI&&content) hljs.highlightAll(); return id;
}
function appendThinking(){
  const id=++_cnt, row=document.createElement("div");
  row.className="msg-row ai"; row.id=`thinking-${id}`;
  row.innerHTML=`<div class="avatar ai-avatar"><i class="fa-solid fa-robot"></i></div><div class="bubble ai-bubble"><div class="thinking-dots"><span></span><span></span><span></span></div></div>`;
  document.getElementById("messages").appendChild(row); scrollBottom(); return id;
}
function removeThinking(id){document.getElementById(`thinking-${id}`)?.remove();}
function clearMessages(){
  document.getElementById("messages").innerHTML=`
    <div class="welcome-card" id="welcomeCard">
      <div class="welcome-icon"><i class="fa-solid fa-robot"></i></div>
      <h2>Hello! I'm SmartDoc AI</h2>
      <p>Upload any Office file and ask me anything.<br>Use <strong>⚡ Skills</strong> for one-click AI tasks or switch between <strong>15+ free AI models</strong>.</p>
      <div class="quick-actions">
        <button class="quick-btn" onclick="sendQuick('Summarize the uploaded files')"><i class="fa fa-file-lines"></i> Summarize files</button>
        <button class="quick-btn" onclick="openSkills(); filterSkills('excel')"><i class="fa fa-table-cells"></i> Excel Skills</button>
        <button class="quick-btn" onclick="sendQuick('Analyze the data and give me key insights with statistics')"><i class="fa fa-chart-bar"></i> Analyze data</button>
        <button class="quick-btn" onclick="openSkills()"><i class="fa fa-bolt"></i> All Skills</button>
      </div>
    </div>`; _cnt=0;
}
function scrollBottom(){const m=document.getElementById("messages");m.scrollTop=m.scrollHeight;}

// ─── Theme ────────────────────────────────────────────────────────────────────
function renderTheme(){
  const t=localStorage.getItem("theme")||"dark";
  document.documentElement.dataset.theme=t;
  document.querySelector("#themeBtn i").className=t==="dark"?"fa fa-sun":"fa fa-moon";
  document.getElementById("hljs-theme").href=t==="dark"
    ?"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css"
    :"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css";
}
function toggleTheme(){
  localStorage.setItem("theme",(localStorage.getItem("theme")||"dark")==="dark"?"light":"dark");
  renderTheme();
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
let sidebarOpen=true;
function toggleSidebar(){
  sidebarOpen=!sidebarOpen;
  const sb=document.getElementById("sidebar");
  if(window.innerWidth<=700) sb.classList.toggle("open",sidebarOpen);
  else sb.classList.toggle("collapsed",!sidebarOpen);
}

// ─── File helpers ─────────────────────────────────────────────────────────────
function fileClass(ext){
  const e=(ext||"").toLowerCase();
  if([".docx",".doc"].includes(e))                                            return "word";
  if([".xlsx",".xls",".xlsm"].includes(e))                                   return "excel";
  if([".pptx",".ppt"].includes(e))                                            return "ppt";
  if(e===".pdf")                                                               return "pdf";
  if([".png",".jpg",".jpeg",".gif",".bmp",".webp"].includes(e))               return "image";
  if([".py",".js",".ts",".html",".css",".json",".xml"].includes(e))           return "code";
  if([".mp4",".mkv",".avi",".mov",".wmv",".webm",".flv",".m4v"].includes(e)) return "video";
  if([".mp3",".wav",".m4a",".ogg",".flac",".aac",".wma",".opus"].includes(e))return "audio";
  return "text";
}
function fileIcon(ext){
  const map={
    word:  '<i class="fa-solid fa-file-word"></i>',
    excel: '<i class="fa-solid fa-file-excel"></i>',
    ppt:   '<i class="fa-solid fa-file-powerpoint"></i>',
    pdf:   '<i class="fa-solid fa-file-pdf"></i>',
    image: '<i class="fa-solid fa-file-image"></i>',
    code:  '<i class="fa-solid fa-file-code"></i>',
    video: '<i class="fa-solid fa-file-video"></i>',
    audio: '<i class="fa-solid fa-file-audio"></i>',
    text:  '<i class="fa-solid fa-file-lines"></i>',
  };
  return map[fileClass(ext)]||map.text;
}
function fileTypeName(ext){
  const map={
    ".docx":"Word",".doc":"Word",
    ".xlsx":"Excel",".xls":"Excel",".xlsm":"Excel",
    ".pptx":"PowerPoint",".ppt":"PowerPoint",
    ".pdf":"PDF",
    ".txt":"Text",".md":"Markdown",".csv":"CSV",
    ".py":"Python",".js":"JavaScript",".ts":"TypeScript",
    ".html":"HTML",".css":"CSS",".json":"JSON",".xml":"XML",
    ".mp4":"MP4 Video",".mkv":"MKV Video",".avi":"AVI Video",
    ".mov":"MOV Video",".wmv":"WMV Video",".webm":"WebM Video",
    ".flv":"FLV Video",".m4v":"M4V Video",
    ".mp3":"MP3 Audio",".wav":"WAV Audio",".m4a":"M4A Audio",
    ".ogg":"OGG Audio",".flac":"FLAC Audio",".aac":"AAC Audio",
    ".wma":"WMA Audio",".opus":"Opus Audio",
  };
  return map[(ext||"").toLowerCase()]||(ext||"").replace(".","").toUpperCase()||"File";
}
function formatBytes(b){if(!b)return "0 B";if(b<1024)return b+" B";if(b<1048576)return(b/1024).toFixed(1)+" KB";return(b/1048576).toFixed(1)+" MB";}
function escHtml(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

// ─── Toast ────────────────────────────────────────────────────────────────────
function toast(msg,type="info"){
  let c=document.querySelector(".toast-container");
  if(!c){c=document.createElement("div");c.className="toast-container";document.body.appendChild(c);}
  const icons={success:"✓",error:"✗",info:"ℹ"};
  const el=document.createElement("div");
  el.className=`toast ${type}`;
  el.innerHTML=`<span>${icons[type]||"ℹ"}</span><span>${escHtml(msg)}</span>`;
  c.appendChild(el); setTimeout(()=>el.remove(),4000);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  📥 DOWNLOAD TOOLBAR — appears under every AI response
// ═══════════════════════════════════════════════════════════════════════════════
// Store toolbar content by msgId to avoid huge inline onclick strings
const _toolbarStore = {};

function addMsgToolbar(msgId, content, userPrompt) {
  const row = document.getElementById(`row-${msgId}`);
  if (!row || !content || content.trim().length < 30) return;

  const titleGuess = userPrompt ? userPrompt.slice(0,60).replace(/[^\w\s]/g,"").trim() : "SmartDoc AI";

  // Store content keyed by msgId — no inline encoding needed
  _toolbarStore[msgId] = { content, title: titleGuess };

  const toolbar = document.createElement("div");
  toolbar.className = "msg-toolbar";
  toolbar.id = `toolbar-${msgId}`;
  toolbar.innerHTML = `
    <span class="msg-toolbar-label">Export as:</span>
    <button class="msg-tool-btn word"  onclick="downloadFile('docx',null,null,'${msgId}')" title="Download as Word (.docx)">
      <i class="fa fa-file-word"></i> Word
    </button>
    <button class="msg-tool-btn excel" onclick="downloadFile('xlsx',null,null,'${msgId}')" title="Download as Excel (.xlsx)">
      <i class="fa fa-file-excel"></i> Excel
    </button>
    <button class="msg-tool-btn ppt"   onclick="downloadFile('pptx',null,null,'${msgId}')" title="Download as PowerPoint (.pptx)">
      <i class="fa fa-file-powerpoint"></i> PPT
    </button>
    <button class="msg-tool-btn video" onclick="openVideoModal(null,null,'${msgId}')" title="Generate narrated MP4 video">
      <i class="fa fa-film"></i> Video
    </button>
    <button class="msg-tool-btn copy"  onclick="copyToClipboard(null,'${msgId}')" title="Copy to clipboard">
      <i class="fa fa-copy"></i> Copy
    </button>`;
  // Insert toolbar AFTER the row (not inside it) so it appears below the bubble
  row.insertAdjacentElement("afterend", toolbar);

  // Handle pending auto-generate from skill
  if (window._pendingDownloadType) {
    const t = window._pendingDownloadType;
    window._pendingDownloadType = null;
    setTimeout(() => downloadFile(t, null, null, msgId), 500);
  }
  if (window._pendingVideoGenerate) {
    window._pendingVideoGenerate = false;
    setTimeout(() => openVideoModal(null, null, msgId), 500);
  }
}

async function downloadFile(type, encodedContent, encodedTitle, msgId) {
  // Prefer _toolbarStore lookup (new path); fall back to encoded params (legacy)
  let content, title;
  if (msgId && _toolbarStore[msgId]) {
    content = _toolbarStore[msgId].content;
    title   = _toolbarStore[msgId].title || "SmartDoc AI";
  } else {
    content = decodeURIComponent(encodedContent || "");
    title   = decodeURIComponent(encodedTitle  || "") || "SmartDoc AI";
  }

  const typeLabels = { docx:"Word (.docx)", xlsx:"Excel (.xlsx)", pptx:"PowerPoint (.pptx)" };
  toast(`⏳ Generating ${typeLabels[type] || type}…`, "info");

  try {
    const r = await fetch(`${API}/api/generate/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, title, file_ids: uploadedFiles.map(f=>f.id) }),
    });
    if (!r.ok) {
      const err = await r.json().catch(()=>({detail:"Unknown error"}));
      throw new Error(err.detail || r.statusText);
    }
    const blob = await r.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `${title.replace(/\s+/g,"_")}.${type}`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast(`✅ ${typeLabels[type]} downloaded!`, "success");
  } catch(e) {
    toast(`❌ Download failed: ${e.message}`, "error");
  }
}

async function copyToClipboard(encodedContent, msgId) {
  let text;
  if (msgId && _toolbarStore[msgId]) {
    text = _toolbarStore[msgId].content;
  } else {
    text = decodeURIComponent(encodedContent || "");
  }
  try {
    await navigator.clipboard.writeText(text);
    toast("✅ Copied to clipboard!", "success");
  } catch {
    toast("Failed to copy", "error");
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  🎬 VIDEO MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function openVideoModal(encodedContent, encodedTitle, msgId) {
  // Prefer _toolbarStore lookup (new path); fall back to encoded params (legacy)
  let title;
  if (msgId && _toolbarStore[msgId]) {
    _videoContent = _toolbarStore[msgId].content;
    title         = _toolbarStore[msgId].title || "SmartDoc AI Video";
  } else {
    _videoContent = decodeURIComponent(encodedContent || "");
    title         = decodeURIComponent(encodedTitle   || "SmartDoc AI Video");
  }
  document.getElementById("videoTitle").value = title;
  document.getElementById("videoProgress").style.display = "none";
  document.getElementById("videoGenBtn").disabled = false;
  document.getElementById("videoGenBtn").innerHTML = `<i class="fa fa-film"></i> Generate MP4 Video`;
  document.getElementById("videoModal").classList.add("visible");
  document.getElementById("videoOverlay").classList.add("visible");
}

function closeVideoModal() {
  if (_videoGenerating) { if (!confirm("Video is generating. Cancel?")) return; }
  document.getElementById("videoModal").classList.remove("visible");
  document.getElementById("videoOverlay").classList.remove("visible");
  _videoGenerating = false;
}

async function generateVideoFile() {
  if (_videoGenerating) return;
  const title = document.getElementById("videoTitle").value.trim() || "SmartDoc AI Video";
  const voice = document.getElementById("voiceSelect").value;
  const content = _videoContent;

  if (!content || content.length < 50) {
    toast("No content to generate video from. Run an AI skill first.", "error");
    return;
  }

  _videoGenerating = true;
  const btn = document.getElementById("videoGenBtn");
  const prog = document.getElementById("videoProgress");
  const fill = document.getElementById("videoProgressFill");
  const progText = document.getElementById("videoProgressText");

  btn.disabled = true;
  btn.innerHTML = `<i class="fa fa-circle-notch fa-spin"></i> Generating…`;
  prog.style.display = "block";
  fill.style.width = "10%";
  progText.textContent = "Rendering slides and generating audio…";

  // Animate progress bar while waiting
  let pct = 10;
  const progressInterval = setInterval(() => {
    pct = Math.min(pct + 2, 85);
    fill.style.width = pct + "%";
    if (pct < 30) progText.textContent = "Creating slide images…";
    else if (pct < 60) progText.textContent = "Generating voice narration…";
    else progText.textContent = "Assembling video…";
  }, 2000);

  try {
    const r = await fetch(`${API}/api/generate/video`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, title, voice, file_ids: uploadedFiles.map(f=>f.id) }),
    });

    clearInterval(progressInterval);

    if (!r.ok) {
      const err = await r.json().catch(()=>({detail:"Unknown error"}));
      throw new Error(err.detail || r.statusText);
    }

    fill.style.width = "100%";
    progText.textContent = "✅ Video ready! Downloading…";

    const blob = await r.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `${title.replace(/\s+/g,"_")}.mp4`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast("🎬 Video downloaded successfully!", "success");
    setTimeout(closeVideoModal, 1500);
  } catch(e) {
    clearInterval(progressInterval);
    fill.style.width = "0%";
    progText.textContent = "❌ " + e.message;
    toast(`Video failed: ${e.message}`, "error");
    btn.disabled = false;
    btn.innerHTML = `<i class="fa fa-film"></i> Generate MP4 Video`;
  } finally {
    _videoGenerating = false;
  }
}

// ─── SmartPick model indicator ────────────────────────────────────────────────
// Override renderModelPill to show auto badge
const _origRenderModelPill = renderModelPill;
function renderModelPill() {
  const m = allModels.find(m => m.id === selectedModel) || allModels[0];
  if (!m) return;
  const nameEl = document.getElementById("modelPillName");
  const dot    = document.getElementById("modelDot");
  const hint   = document.getElementById("inputModelHint");
  if (selectedModel === "auto") {
    nameEl.textContent = "🤖 SmartPick (Auto)";
    dot.style.background = "#a855f7";
    if (hint) hint.textContent = "🤖 SmartPick";
  } else {
    nameEl.textContent = m.name;
    dot.style.background = m.color || "var(--accent)";
    if (hint) hint.textContent = m.available ? m.name : "";
  }
}
