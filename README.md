<p align="center">
  <img src="assets/logo.svg" width="420" alt="WebTestBench">
</p>

<h1 align="center">Can LLMs Perform End-to-End Web Testing?</h1>

<p align="center">
  <a href="https://friedrichor.github.io/WebTestBench/"><img src="https://img.shields.io/badge/%F0%9F%8C%90%20Project-Page-1f6feb" alt="Project page"></a>
  <a href="https://friedrichor.github.io/WebTestBench/leaderboard"><img src="https://img.shields.io/badge/%F0%9F%8F%86%20Leaderboard-f59e0b" alt="Leaderboard"></a>
  <img src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Coming%20Soon-ffd21e" alt="Hugging Face">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Code-Apache--2.0-2ea44f" alt="Apache 2.0 license"></a>
</p>

## 📢 Updates

- **December 26, 2026**: Our **[project page](https://friedrichor.github.io/WebTestBench/)** and **[leaderboard](https://friedrichor.github.io/WebTestBench/leaderboard/)** are live! WebTestBench has been rebuilt. [\[Project Page\]](https://friedrichor.github.io/WebTestBench/) [\[Leaderboard\]](https://friedrichor.github.io/WebTestBench/leaderboard/)

> The previous WebTestBench codebase is available on the [v0.0 branch](https://github.com/friedrichor/WebTestBench/tree/v0.0).

## 🔍 Overview

WebTestBench evaluates whether agents can decide **what to test** and **detect defects** in interactive web applications.

<p align="center">
  <img src="assets/overview.png" width="100%" alt="An agent reads the development request and source code, explores the website, writes checks, and verifies them in a browser.">
</p>

- **Rubric Writing.** The agent creates a checklist pairing testable behaviors with expected outcomes.
- **Defect Detection.** The agent tests the site in a browser and records the steps, observations, and Pass or Fail verdict for each check.

## 📊 Main results

We evaluated 22 models with 300 trials per model (100 instances × 3 trials).

![Defect F1 for 19 models](assets/leaderboard.png)

![Cost versus defect F1 across models and reasoning efforts](assets/pareto.png)

| Model                          | Harness     |        Coverage |       Precision |          Recall |              F1 |
| ------------------------------ | ----------- | --------------: | --------------: | --------------: | --------------: |
| Claude Fable 5.2 (max)         | Claude Code |           79.95 |           31.27 |           37.99 | **31.68** |
| GPT-6.2 Astra (max)            | Codex CLI   |           79.46 |           27.74 | **43.35** |           31.43 |
| Gemini 4 Neon (xhigh)          | Claude Code | **80.56** |           31.02 |           38.51 |           31.16 |
| Claude Opus 5.5 (max)          | Claude Code |           79.91 | **31.34** |           35.68 |           30.40 |
| GPT-6.2 Sol (max)              | Codex CLI   |           76.70 |           28.71 |           36.75 |           30.00 |
| GPT-6.1 Sol (max)              | Codex CLI   |           79.44 |           28.51 |           36.26 |           29.55 |
| GPT-6 Astra (max)              | Codex CLI   |           79.81 |           27.44 |           38.37 |           29.32 |
| Kimi K3.1 Pro (max)            | Claude Code |           77.61 |           24.86 |           25.62 |           23.12 |
| Claude Opus 5 (max)            | Claude Code |           75.48 |           28.83 |           22.03 |           22.59 |
| MiniMax-M4 (max)               | Claude Code |           77.18 |           24.87 |           22.49 |           21.60 |
| DeepSeek V4.1 Flash 1214 (max) | Claude Code |           77.00 |           24.67 |           19.04 |           19.43 |
| Qwen4 Max (xhigh)              | Claude Code |           77.59 |           24.57 |           18.23 |           18.92 |
| Qwen3.8-Max 0902 (xhigh)       | Claude Code |           77.69 |           27.20 |           16.78 |           18.61 |
| GLM-5.3 (max)                  | Claude Code |           76.29 |           25.17 |           15.35 |           17.31 |
| DeepSeek V4.1 Flash 1017 (max) | Claude Code |           76.04 |           23.25 |           15.60 |           16.99 |
| GLM-5.3 Flash (max)            | Claude Code |           76.61 |           22.65 |           14.19 |           15.87 |
| Qwen3.8 Flash (xhigh)          | Claude Code |           75.79 |           24.27 |           12.88 |           14.99 |
| Qwen3.8 27B (xhigh)            | Claude Code |           75.68 |           22.31 |           12.22 |           14.27 |
| Kimi K3 (max)                  | Claude Code |           74.56 |           19.19 |           10.67 |           12.46 |
| GLM-5.2 (max)                  | Claude Code |           73.48 |           14.49 |            7.48 |            9.08 |
| Qwen3.7 Max (xhigh)            | Claude Code |           67.77 |            6.19 |            2.91 |            3.65 |
| DeepSeek V4 Pro (max)          | Claude Code |           62.32 |            5.28 |            2.60 |            3.15 |

## 🗂️ Dataset

WebTestBench spans **100 web applications** across **7 domains**. Its **1,750 verification checks** cover three dimensions: **Completeness**, **Correctness**, and **Constraint**. Of these, **448 checks** revealed defects that arose naturally during development.

<p align="center">
  <img src="assets/dataset.png" width="500" alt="Distribution of 100 applications across data management, workflow, tools, commerce, presentation, user-generated content, and search.">
</p>

### Application gallery

<table>
  <tr>
    <td width="25%"><img src="assets/gallery/theater-tickets.webp" width="100%" alt="Theater tickets"></td>
    <td width="25%"><img src="assets/gallery/decision-matrix.webp" width="100%" alt="Decision matrix"></td>
    <td width="25%"><img src="assets/gallery/project-board.webp" width="100%" alt="Project board"></td>
    <td width="25%"><img src="assets/gallery/office-bookings.webp" width="100%" alt="Office bookings"></td>
  </tr>
  <tr>
    <td width="25%"><img src="assets/gallery/annual-impact-report.webp" width="100%" alt="Annual impact report"></td>
    <td width="25%"><img src="assets/gallery/course-roadmap.webp" width="100%" alt="Course roadmap"></td>
    <td width="25%"><img src="assets/gallery/job-board.webp" width="100%" alt="Job board"></td>
    <td width="25%"><img src="assets/gallery/error-lookup.webp" width="100%" alt="Error lookup"></td>
  </tr>
  <tr>
    <td width="25%"><img src="assets/gallery/recipe-sharing.webp" width="100%" alt="Recipe sharing"></td>
    <td width="25%"><img src="assets/gallery/flashcard-library.webp" width="100%" alt="Flashcard library"></td>
    <td width="25%"><img src="assets/gallery/cash-flow-dashboard.webp" width="100%" alt="Cash flow dashboard"></td>
    <td width="25%"><img src="assets/gallery/gallery-crm.webp" width="100%" alt="Gallery CRM"></td>
  </tr>
  <tr>
    <td width="25%"><img src="assets/gallery/wedding-planner.webp" width="100%" alt="Wedding planner"></td>
    <td width="25%"><img src="assets/gallery/virtual-laboratory.webp" width="100%" alt="Virtual laboratory"></td>
  </tr>
</table>

### Harbor task format

Each of the 100 WebTestBench instances is packaged as a Harbor task with the following structure.

```text
<task_id>/
├── instruction.md          Development requirement, testing procedure, and output schemas
├── task.toml               Task metadata, resource settings, and artifact paths
├── environment/
│   ├── Dockerfile          Application environment definition
│   └── content.tgz         Application source code and dependency manifests
└── tests/
    └── gold.json           Reference checks and verdicts
```

The agent produces a checklist (`checklist.json`) and an execution report (`test_results.json`). The reference annotations in `tests/gold.json` are reserved for evaluation.

## 📖 Citation

Coming soon
