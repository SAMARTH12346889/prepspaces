import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceIntroSections from "./DataScienceIntroSections";

const PPDAC_STAGES = [
  {
    id: "problem",
    title: "01 — Problem",
    summary: "Define the real-world research problem, knowledge gap, and the exact statistical question to answer.",
    details: [
      "Identify the real-world problem and target population before opening any spreadsheet or writing code.",
      "Ensure the question anticipates variability and defines measurable outcomes and context.",
      "Example: 'Which recorded student characteristics are associated with course completion?'",
    ],
  },
  {
    id: "plan",
    title: "02 — Plan",
    summary: "Select the population, sampling frame, observational unit, variables, measurement scales, and study design.",
    details: [
      "Distinguish target population vs sampling frame to avoid coverage gaps and selection bias.",
      "Classify variables (nominal, ordinal, interval, ratio; discrete vs continuous).",
      "Match the study design (observational vs experimental) to the question (descriptive, associational, causal, or predictive).",
    ],
  },
  {
    id: "data",
    title: "03 — Data",
    summary: "Collect or obtain suitable observations while guarding against measurement, recall, and non-response biases.",
    details: [
      "Document how observations were generated, recorded, and whether records are complete.",
      "Investigate missing values, duplicates, and inconsistent definitions rather than ignoring them.",
      "Remember: more data does not automatically fix systematic bias.",
    ],
  },
  {
    id: "analysis",
    title: "04 — Analysis",
    summary: "Examine patterns, variation, group differences, and relationships using appropriate statistical methods.",
    details: [
      "Choose operations valid for each variable's measurement scale (e.g., never average nominal codes).",
      "Check for confounding variables that could distort observed associations.",
      "Distinguish statistical detectability from practical real-world importance.",
    ],
  },
  {
    id: "conclusion",
    title: "05 — Conclusion",
    summary: "Interpret findings in context, communicate uncertainty and limitations, and avoid unsupported causal claims.",
    details: [
      "Restrict generalizations to the population the sample can legitimately represent.",
      "State study design limitations clearly (association vs causation).",
      "Iterate back to earlier PPDAC stages if interpretation reveals a measurement or design flaw.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "lab1_1", label: "Lab 01 Task 1–3: Formulate research problem, population/sampling frame, and observational unit (5,000 students)" },
  { id: "lab1_2", label: "Lab 01 Task 4: Classify all 10 student variables by type and measurement scale" },
  { id: "lab1_3", label: "Lab 01 Task 5: Write 5 statistical questions (descriptive, comparative, associational, causal, predictive)" },
  { id: "lab1_4", label: "Lab 01 Task 6–7: Justify experimental vs observational design for tutoring & list 5+ dataset limitations" },
  { id: "lab2_1", label: "Lab 02 Tasks 1–5: Classify remote-work productivity claim & verify percentage difference (+35.48%)" },
  { id: "lab2_2", label: "Lab 02 Tasks 6–10: Identify confounding variables (working hours, experience), propose better design & balanced conclusion" },
];

const LAB_REFERENCE_SNIPPET = `Lab 02 — Statistical Claim Investigation Calculations:
  Remote tasks/day  = 42
  Office tasks/day  = 31
  Observed % diff   = ((42 - 31) / 31) × 100 ≈ +35.48%

Confounding Factors in Lab 02 Comparison:
  - Working hours/day: Remote (9 hrs) vs Office (8 hrs) -> Tasks/hr: 4.67 vs 3.88
  - Experience (years): Remote (6 yrs) vs Office (4 yrs)
  - Conclusion: Observational comparison shows a difference, NOT proof that remote work alone caused +35% productivity.

5 Question Types (Online Education Scenario):
  - Descriptive:   What proportion of students complete their courses?
  - Comparative:   Do online and classroom students have different examination scores?
  - Associational: Is weekly study time associated with current examination performance?
  - Causal:        Does introducing an additional tutoring programme improve examination scores?
  - Predictive:    Which enrolled students are likely to discontinue their courses?`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of statistics?",
    options: [
      "To store data",
      "To learn from data while accounting for uncertainty",
      "To create visualizations only",
      "To write programming code",
    ],
    correctIndex: 1,
    explanation:
      "Statistics is the scientific discipline of learning about a larger population from available data while accounting for uncertainty and variation.",
  },
  {
    id: 2,
    question: "What is the complete group a researcher wants to study called?",
    options: ["Sample", "Variable", "Population", "Observation"],
    correctIndex: 2,
    explanation:
      "A population is the complete set of individuals, objects, events, or units that a research question is intended to describe or study.",
  },
  {
    id: 3,
    question: "What does one row represent in a student-level dataset?",
    options: [
      "Always one university",
      "One observational unit",
      "The sample size",
      "A research question",
    ],
    correctIndex: 1,
    explanation:
      "An observational unit is the basic entity on which information is collected, represented by one observation (row) in a dataset.",
  },
  {
    id: 4,
    question: "Which variable is nominal?",
    options: [
      "Temperature",
      "Customer satisfaction ranking",
      "Payment method",
      "Weight",
    ],
    correctIndex: 2,
    explanation:
      "Payment method (e.g., Cash, Card, UPI) consists of distinct categories with no natural ranking or numerical order.",
  },
  {
    id: 5,
    question: "Which measurement scale has equal intervals but no true zero?",
    options: ["Nominal", "Ordinal", "Interval", "Ratio"],
    correctIndex: 2,
    explanation:
      "An interval scale (such as Celsius or Fahrenheit) has equal differences between adjacent units, but zero does not represent the complete absence of the quantity.",
  },
  {
    id: 6,
    question: "Which variable is discrete?",
    options: ["Height", "Time", "Number of orders", "Temperature"],
    correctIndex: 2,
    explanation:
      "Number of orders takes distinct, countable integer values (0, 1, 2, 3...), whereas height, time, and temperature are continuous measurements.",
  },
  {
    id: 7,
    question: "Which research question is associational?",
    options: [
      "What is the average income?",
      "Is study time related to examination scores?",
      "Does a medicine cause recovery?",
      "Which customer will leave?",
    ],
    correctIndex: 1,
    explanation:
      "Associational questions investigate whether two or more variables change together or are related, without claiming causation.",
  },
  {
    id: 8,
    question: "What is the main characteristic of an experimental study?",
    options: [
      "Only existing records are analysed",
      "The researcher assigns an intervention or treatment",
      "No outcome is measured",
      "Only one participant is required",
    ],
    correctIndex: 1,
    explanation:
      "In an experimental study, the researcher deliberately introduces or assigns an intervention, treatment, or condition and observes its effect.",
  },
  {
    id: 9,
    question: "What does random assignment primarily help with?",
    options: [
      "Increasing website traffic",
      "Supporting causal comparisons by balancing groups on average",
      "Guaranteeing perfect measurements",
      "Removing all uncertainty",
    ],
    correctIndex: 1,
    explanation:
      "Random assignment allocates participants by chance, balancing both known and unknown pre-existing characteristics across groups on average.",
  },
  {
    id: 10,
    question: "A company finds that advertising expenditure and sales increase together. What can it conclude immediately?",
    options: [
      "Advertising definitely causes sales",
      "Sales definitely cause advertising",
      "An association is observed",
      "The relationship is meaningless",
    ],
    correctIndex: 2,
    explanation:
      "Observing two variables increasing together establishes an association, not automatically causation, because confounding factors (such as seasonality) may be involved.",
  },
  {
    id: 11,
    question: "Which is an example of survivorship bias?",
    options: [
      "Including unsuccessful businesses",
      "Analysing only successful startups and ignoring failures",
      "Randomly selecting customers",
      "Measuring every transaction",
    ],
    correctIndex: 1,
    explanation:
      "Survivorship bias occurs when analysis focuses only on observations that remain visible (such as surviving startups) while ignoring those that failed or disappeared.",
  },
  {
    id: 12,
    question: "What does PPDAC stand for?",
    options: [
      "Population, Probability, Data, Algorithm, Conclusion",
      "Problem, Plan, Data, Analysis, Conclusion",
      "Problem, Programming, Development, Accuracy, Calculation",
      "Prediction, Planning, Design, Assessment, Control",
    ],
    correctIndex: 1,
    explanation:
      "PPDAC stands for Problem, Plan, Data, Analysis, Conclusion — an iterative framework for statistical investigations.",
  },
];

export default function DataScienceIntro() {
  return (
    <DataScienceModuleLayout
      moduleId="statistical-thinking-data-analysis"
      orangeBadge="DS01 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="STATISTICAL THINKING · RESEARCH DESIGN · MEASUREMENT · BIAS · LABS"
      title="DS01 — Statistical Thinking & Data Analysis"
      description="Beginner to Intermediate · Foundation Module (Theory + Research + Practical Lab). Learn how to formulate statistical questions, define populations and observational units, classify measurement scales, design studies, and evaluate evidence before writing analytical code."
      sectionsComponent={<DataScienceIntroSections />}
      explorerTabLabel="1. PPDAC Investigation Framework"
      explorerHeading="PPDAC Statistical Investigation Framework Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={PPDAC_STAGES}
      labTabLabel="2. DS01 Practical Lab Checklist"
      labHeading="DS01 Practical Labs — Investigation & Claim Evaluation"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. Question Types & Lab 02 Reference"
      formulasHeading="DS01 — Question Types & Lab 02 Calculations Reference"
      formulasSnippet={LAB_REFERENCE_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS01 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Back to Learning Tracks",
        route: "/learning",
      }}
      nextNav={{
        label: "Next: DS02 — Data Quality & Statistical Preprocessing",
        route: "/learning/data-science/data-quality-statistical-preprocessing",
      }}
    />
  );
}
