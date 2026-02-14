 # EvalEngine

**Expert-Centered AI-Assisted Candidate Evaluation System**


##  Table of Contents

- [Overview](#overview)
- [The Problem](#the-problem)
- [Our Solution](#our-solution)
- [Core Philosophy](#core-philosophy)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Database Schema](#database-schema)
- [Fairness & Bias Mitigation](#fairness--bias-mitigation)
- [What EvalEngine Is NOT](#what-evalengine-is-not)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

EvalEngine is a full-stack hiring evaluation system designed to improve **decision quality**, not just process more applications faster.

Instead of relying on resume keyword filtering or automated rejection systems, EvalEngine introduces **structured, signal-based expert evaluation** supported by AI assistance.

### Core Principle

> **AI assists. Experts decide.**

All final hiring decisions remain in the hands of human experts. AI is used only to structure information, extract evidence, and improve consistency—never to make autonomous hiring decisions.

---

##  The Problem

Modern hiring pipelines suffer from critical flaws:

### Current Issues

- **Resume keyword filtering** eliminates strong candidates who don't use exact phrases
- **High application volume** overwhelms recruiters
- **Late expert involvement** means technical experts only see pre-filtered candidates
- **Black-box scoring systems** lack transparency and explainability
- **Inconsistent evaluation criteria** across different reviewers

### The Result

- Strong candidates get filtered out early
- Hiring decisions lack transparency and defensibility
- Evaluation quality varies dramatically between reviewers
- Bias creeps in through opaque processes

---

##  Our Solution

EvalEngine introduces a **signal-based evaluation framework** that keeps humans in control while leveraging AI for structure and scale.

### The EvalEngine Process

1. **Define Role Blueprint** → Companies create structured skill signals for each role
2. **AI Evidence Extraction** → AI extracts and structures evidence from candidate materials
3. **Expert Evaluation** → Human experts evaluate each signal using a standardized rubric
4. **Transparent Scoring** → A clear, weighted formula calculates final scores
5. **Recommendation Packet** → Structured summaries help hiring managers make informed decisions

### What Makes It Different

- **Signal-based** evaluation instead of keyword matching
- **Expert-driven** decisions with AI support
- **Fully transparent** scoring and reasoning
- **Explainable** recommendations at every step
- **No automated rejection** of candidates

---

##  Core Philosophy

EvalEngine is built on these non-negotiable principles:

1. **No black-box decisions** → All scoring logic is visible and auditable
2. **No keyword-only filtering** → Evaluate actual capabilities, not resume buzzwords
3. **No automated rejection** → AI assists but never autonomously rejects candidates
4. **Signal-based evaluation** → Focus on measurable skills, not credentials
5. **Explainability over optimization** → Clear reasoning beats opaque efficiency
6. **Scalability without losing credibility** → Grow evaluation capacity without sacrificing quality

---

##  Key Features

###  Role Blueprint Engine

- Define 5-7 measurable skill signals per role
- Assign weights to each signal (must sum to 1.0)
- Mark critical vs. non-critical signals
- Set minimum acceptable scores

###  AI Evidence Structuring

- Extracts relevant evidence from resumes and projects
- Maps evidence to specific skill signals
- Flags missing or weak areas
- Indicates confidence levels
- **Never scores or rejects candidates**

###  Expert Structured Evaluation

- Mandatory justification for every score
- Confidence level declaration (High/Medium/Low)
- Visual highlighting of critical signals
- Hard validation prevents incomplete evaluations

###  Transparent Scoring Engine

- Clear weighted scoring formula
- Automatic tier adjustment for critical signals
- Risk flagging for low-confidence evaluations
- Full audit trail of all decisions

###  Recommendation Packets

- Signal-wise breakdown of candidate strengths
- Clear identification of gaps and risks
- Expert confidence levels
- Structured summaries for hiring managers

---

##  Architecture

EvalEngine is built with a modern, scalable tech stack.

### System Layers

```
┌─────────────────────────────────────────┐
│          Frontend (React)               │
│     Tailwind CSS + Radix UI             │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Backend (Express.js)              │
│   REST APIs + AI Orchestration          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Database (PostgreSQL)             │
│        Drizzle ORM                      │
└─────────────────────────────────────────┘
```

### Frontend Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Vite** for fast development
- **Radix UI** for accessible components
- **React Query** for server state management

### Backend Stack

- **Express.js** with TypeScript
- **RESTful API** design
- **AI orchestration layer** for LLM integration
- **Transparent scoring engine**
- **Comprehensive validation logic**

### Database

- **PostgreSQL 15+** for reliable data storage
- **Drizzle ORM** for type-safe database access
- **Normalized relational schema**
- **Full audit trail** for all evaluations

---

##  How It Works

### 6-Layer System Architecture

#### **Layer 1: Role Blueprint Engine**

Experts define evaluation criteria:

```json
{
  "role": "Backend Engineer",
  "signals": [
    {
      "name": "API Design",
      "description": "Ability to design scalable, well-structured APIs",
      "weight": 0.3,
      "minimum_score": 3,
      "critical": true
    },
    {
      "name": "Database Design",
      "description": "Experience with database schema design and optimization",
      "weight": 0.2,
      "minimum_score": 3,
      "critical": true
    },
    {
      "name": "System Thinking",
      "description": "Ability to reason about system architecture and tradeoffs",
      "weight": 0.25,
      "minimum_score": 2,
      "critical": false
    }
  ]
}
```

#### **Layer 2: AI Evidence Structuring** (AI-Only)

AI extracts and structures evidence:

```json
[
  {
    "signal": "API Design",
    "evidence": [
      "Designed REST APIs for inventory system used by 10k users",
      "Implemented versioning and JWT authentication"
    ],
    "confidence": "Medium",
    "missing": false
  },
  {
    "signal": "Database Design",
    "evidence": [],
    "confidence": "Low",
    "missing": true
  }
]
```

**Important:** AI does NOT score, rank, or reject candidates at this stage.

#### **Layer 3: Intelligent Pre-Ranking** (Soft Filter)

- Generates preliminary alignment score
- Used only to prioritize expert review order
- **Does NOT trigger automatic rejection**
- Candidates not reviewed remain "pending," not "rejected"

#### **Layer 4: Expert Structured Evaluation** (Core)

Experts evaluate each signal:

- **Score:** 1–5 scale per signal
- **Justification:** Written explanation (mandatory)
- **Confidence:** High/Medium/Low declaration

Hard validation rules:
- Cannot submit without justification
- Minimum text length enforced
- Critical signals visually highlighted

#### **Layer 5: Transparent Scoring Engine**

Calculates final score using clear formula:

```
Final Score = Σ (Signal Score × Signal Weight)
```

Applies rules:
- Critical signal below minimum → tier downgrade
- Multiple low-confidence scores → risk flag
- Missing evidence does NOT auto-fail (expert decides)

#### **Layer 6: Recommendation Packet Generator**

AI generates structured summary:

```json
{
  "overall_score": 4.1,
  "recommendation_tier": "Strong Recommend",
  "strengths": [
    "Strong API design understanding",
    "Clear scalability thinking"
  ],
  "risks": [
    "Limited exposure to advanced indexing strategies"
  ],
  "confidence": "High",
  "summary": "Candidate demonstrates strong backend fundamentals..."
}
```

**Note:** AI explains expert decisions but never overrides them.

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + TypeScript | UI components and state management |
| **Styling** | Tailwind CSS | Utility-first styling |
| **UI Components** | Radix UI | Accessible component primitives |
| **Build Tool** | Vite | Fast development and bundling |
| **Backend** | Express.js + TypeScript | REST API and business logic |
| **ORM** | Drizzle ORM | Type-safe database access |
| **Database** | PostgreSQL 15+ | Relational data storage |
| **AI Integration** | OpenAI API | LLM for evidence extraction and summarization |
| **Dev Runtime** | tsx | TypeScript execution |

---

##  Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 15+ installed and running
- **OpenAI API Key** (for AI features)

### Installation Steps

####  Clone the Repository

```bash
git clone https://github.com/yourusername/evalengine.git
cd evalengine
```

####  Install Dependencies

```bash
npm install
```

####  Setup PostgreSQL Database

Create a new database:

```sql
CREATE DATABASE eval_engine;
```

####  Configure Environment Variables

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/eval_engine

# Server
NODE_ENV=development
PORT=3000

# AI Integration
OPENAI_API_KEY=your_openai_api_key_here

# Security (generate random strings)
JWT_SECRET=your_jwt_secret_here
SESSION_SECRET=your_session_secret_here
```

####  Initialize Database Schema

```bash
npm run db:push
```

####  (Optional) Seed Sample Data

```bash
npm run db:seed
```

####  Start Development Server

```bash
npm run dev
```

The application will be available at:

```
http://localhost:3000
```

### Development Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run database migrations
npm run db:push

# Generate database client
npm run db:generate

# Open Drizzle Studio (database GUI)
npm run db:studio

# Type checking
npm run type-check

# Linting
npm run lint
```

---

## 🗄 Database Schema

### Core Tables

#### **roles**
- Stores role blueprints
- Contains role metadata and signal definitions

#### **signals**
- Individual skill signals per role
- Includes weights, minimum scores, and criticality flags

#### **candidates**
- Candidate information and submissions
- Resume text and structured project data

#### **ai_evidence**
- AI-extracted evidence per signal
- Confidence levels and missing flags

#### **expert_evaluations**
- Expert assessment records
- Final scores and recommendation tiers

#### **expert_signal_scores**
- Individual signal scores from experts
- Includes justifications and confidence levels

#### **recommendations**
- Generated recommendation packets
- Structured summaries for hiring managers

### Schema Principles

- **Full traceability** of all decisions
- **Separation** of AI output and expert decisions
- **Transparent auditability** of evaluation process
- **Normalized design** for data integrity

---

## ⚖ Fairness & Bias Mitigation

EvalEngine implements multiple strategies to ensure fair evaluation:

### Built-in Safeguards

-  **Optional candidate anonymization** (remove names, photos, demographics)
-  **No credential weighting** (no bonus for prestigious colleges/companies)
-  **Signal-based evaluation only** (focus on demonstrated capabilities)
-  **Visible scoring formula** (no hidden algorithms)
-  **Mandatory expert justification** (requires explicit reasoning)
-  **AI never decides alone** (human expert always validates)

### Transparency Features

- All scoring weights are visible to evaluators
- Complete audit trail of who evaluated what and when
- Justifications are required for all scores
- Recommendation reasoning is fully documented

### Future Enhancements

- Bias auditing dashboard
- Multi-expert consensus scoring
- Blind evaluation modes
- Demographic parity analysis (optional, with consent)

---

##  What EvalEngine Is NOT

It's important to understand what EvalEngine is designed NOT to do:

###  Not an ATS (Applicant Tracking System)

EvalEngine doesn't manage job postings, applications, or candidate pipelines. It focuses purely on evaluation quality.

###  Not an Auto-Rejection Tool

The system never automatically rejects candidates. Low preliminary scores only affect review priority, not final outcomes.

###  Not a Resume Parser

While AI extracts evidence, EvalEngine doesn't try to perfectly parse every resume format. It focuses on signal extraction, not data entry.

###  Not a Replacement for Interviews

EvalEngine improves the evaluation of written materials. It doesn't replace the need for interviews or in-person assessment.

###  Not a Black Box

All scoring logic is transparent and auditable. There are no hidden algorithms or unexplainable AI decisions.

---

## 🔮 Roadmap

### Phase 1: Core System (Current)
-  Role blueprint creation
-  AI evidence extraction
-  Expert evaluation interface
-  Transparent scoring engine
-  Recommendation packet generation

### Phase 2: Enhanced Intelligence
- [ ] Multi-expert consensus scoring
- [ ] Advanced semantic alignment using embeddings
- [ ] Automated conflict detection
- [ ] Signal correlation analysis

### Phase 3: Analytics & Insights
- [ ] Evaluation analytics dashboard
- [ ] Expert performance metrics
- [ ] Signal effectiveness tracking
- [ ] Bias auditing tools

### Phase 4: Integration & Scale
- [ ] Interview performance tracking
- [ ] Reference check integration
- [ ] ATS integration (as plugin)
- [ ] Multi-role comparison views

### Phase 5: Advanced Features
- [ ] Video interview analysis (optional)
- [ ] Code review integration
- [ ] Portfolio analysis tools
- [ ] Team fit modeling

---

##  Contributing

We welcome contributions from the community! Here's how you can help:

### Ways to Contribute

-  **Report bugs** via GitHub Issues
-  **Suggest features** or improvements
-  **Improve documentation**
-  **Submit pull requests**

### Development Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow TypeScript best practices
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

---


