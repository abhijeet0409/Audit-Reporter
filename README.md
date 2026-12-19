# Kasparro – Multi-Agent Content Generation System

## 📌 Overview
This project implements a **modular, agentic automation system** that converts structured product data into **machine-readable JSON content pages** using a **multi-agent architecture**.  
It is designed as per the *Kasparro – Applied AI Engineer Challenge* requirements :contentReference[oaicite:0]{index=0}.

The system demonstrates **agent orchestration, reusable logic blocks, custom templates, and LLM-powered generation**, without relying on a monolithic script.

---

## 🎯 Objective
- Parse structured product data
- Generate categorized user questions
- Produce multiple content pages autonomously
- Output clean, structured JSON
- Showcase scalable agentic system design

---

## 📦 Input Data
Single structured product dataset:
- Product Name: GlowBoost Vitamin C Serum
- Concentration: 10% Vitamin C
- Skin Type: Oily, Combination
- Key Ingredients: Vitamin C, Hyaluronic Acid
- Benefits: Brightening, Fades dark spots
- How to Use: Apply 2–3 drops in the morning before sunscreen
- Side Effects: Mild tingling for sensitive skin
- Price: ₹699

---

## 🧠 System Architecture

### Agents
Each agent has a **single responsibility** with defined input/output:

1. **Data Parser Agent**  
   - Converts raw product data into internal structured schema

2. **Question Generation Agent**  
   - Generates 15+ categorized user questions  
   - Categories: Informational, Usage, Safety, Purchase, Comparison

3. **Content Logic Agents (Reusable Blocks)**  
   - Benefits Block  
   - Usage Block  
   - Ingredients Block  
   - Safety Block  
   - Pricing Block  
   - Comparison Logic Block

4. **Template Engine Agent**  
   - Applies custom templates
   - Resolves dependencies between logic blocks

5. **Page Assembly Agent**  
   - Builds final pages using templates + logic blocks

6. **Orchestrator Agent**  
   - Controls workflow execution (DAG / pipeline based)

---

## 📄 Generated Outputs (JSON)
The system autonomously produces:

- `faq.json`  
  - Minimum 5 Q&A entries
- `product_page.json`  
  - Structured product description
- `comparison_page.json`  
  - GlowBoost vs fictional Product B

All outputs are **strictly machine-readable JSON**.

---

## 🤖 LLM Models Used
Custom-built LLM-powered agents using:

- **GPT-4 / GPT-4-Turbo**  
  - Content generation
  - Question synthesis
  - Comparison reasoning

---

## ⚙️ Supporting Models & Components
- Prompt abstraction layers
- Rule-based content transformers
- Template resolution engine
- Agent message-passing interface
- Orchestration graph (pipeline-based)

---

## License

© 2025 Abhijeet. All rights reserved.

This project and its contents are the intellectual property of Abhijeet.  
Unauthorized copying, modification, distribution, or use of this software, in whole or in part, without explicit permission from the author is strictly prohibited.

For permission or licensing inquiries, please contact the author directly.


## 📁 Repository Structure

## Build directory

Run these commands from a fresh clone. The application and its lockfile are in `kasparro-agentic-Abhijeet/`, not the repository root.

```sh
cd "kasparro-agentic-Abhijeet"
pnpm install --frozen-lockfile
pnpm run dev
```

Use the same directory as the base for a deployment build.
