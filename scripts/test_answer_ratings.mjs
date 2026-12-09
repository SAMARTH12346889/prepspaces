import { evaluateAnswerWithRubric } from '../src/services/questionBankService.js';
import { evaluateWithLocalRubric, buildFinalReport } from '../backend/src/services/aiEvaluationService.js';

const q1 = {
  id: "M01-001",
  questionText: "How do AI, machine learning, deep learning, and generative AI relate to one another?",
  context: "Expected focus areas: Position AI as broad field; Describe ML as data-driven learning; Explain DL layered representations; Describe GenAI as producing new content.",
  expectedPoints: [
    "Position AI as the broad field of intelligent systems",
    "Describe machine learning as data driven model learning",
    "Explain deep learning through layered neural representations",
    "Describe generative AI as producing new content"
  ],
  keywords: ["broad", "machine", "learning", "deep", "layers", "generative", "content"]
};

const q2 = {
  id: "M02-001",
  questionText: "Why is vectorized computation in NumPy dramatically faster than pure Python loops, and how does memory layout affect CPU cache performance?",
  context: "Expected focus areas: Contiguous memory blocks; SIMD processor instructions; CPU cache locality; Eliminating interpreter overhead.",
  expectedPoints: [
    "Explain contiguous memory layout in C vs Python object pointers",
    "Describe SIMD single instruction multiple data execution",
    "Detail CPU cache line hits and temporal spatial locality",
    "Explain eliminating Python interpreter dynamic dispatch"
  ],
  keywords: ["contiguous", "simd", "cache", "locality", "strides", "pointer"]
};

console.log("=== TESTING STANDARDIZED 0-4 & 0-100 ANSWER RATINGS (FRONTEND) ===");

const feEmpty = evaluateAnswerWithRubric(q1, "");
console.log("Empty:", feEmpty.rating_0_4, feEmpty.score_100, "=> Expected: 0/4 (0/100)");
if (feEmpty.rating_0_4 !== 0 || feEmpty.score_100 !== 0) throw new Error("Frontend empty rating failed");

const feShort = evaluateAnswerWithRubric(q1, "Just hello");
console.log("Short (<3 words):", feShort.rating_0_4, feShort.score_100, "=> Expected: 0/4");
if (feShort.rating_0_4 !== 0 || feShort.score_100 !== 0) throw new Error("Frontend short rating failed");

const feEcho = evaluateAnswerWithRubric(q1, "How do AI, machine learning, deep learning, and generative AI relate to one another?");
console.log("Question echo:", feEcho.rating_0_4, feEcho.score_100, "echo=", feEcho.isQuestionEcho, "=> Expected: 0/4 (0/100)");
if (feEcho.rating_0_4 !== 0 || feEcho.score_100 !== 0 || !feEcho.isQuestionEcho) {
  throw new Error("Frontend question echo rating failed");
}

const feOffTopic = evaluateAnswerWithRubric(q1, "I really like to eat pizza and watch movies");
console.log("Off-topic:", feOffTopic.rating_0_4, feOffTopic.score_100, "=> Expected: <= 1/4");
if (feOffTopic.rating_0_4 < 0 || feOffTopic.rating_0_4 > 1) throw new Error("Frontend off-topic rating failed: " + feOffTopic.rating_0_4);

const feConfusion = evaluateAnswerWithRubric(q1, "I don't know the answer to this question");
console.log("Confusion / Don't know:", feConfusion.rating_0_4, "=> Expected: <= 1/4");
if (feConfusion.rating_0_4 > 1) throw new Error("Frontend confusion rating failed: " + feConfusion.rating_0_4);

const feBrief = evaluateAnswerWithRubric(q2, "NumPy uses contiguous arrays in C.");
console.log("Brief (1 phrase):", feBrief.rating_0_4, feBrief.score_100, "=> Expected: 1-2/4");
if (feBrief.rating_0_4 < 1 || feBrief.rating_0_4 > 2) throw new Error("Frontend brief rating failed: " + feBrief.rating_0_4);

const feSolid = evaluateAnswerWithRubric(q2, "NumPy stores elements in contiguous memory blocks in C, which enables CPU cache hits and leverages SIMD vector processor instructions. This avoids the Python loop interpreter overhead and dynamic type checking.");
console.log("Solid answer:", feSolid.rating_0_4, feSolid.score_100, "=> Expected: 3-4/4");
if (feSolid.rating_0_4 < 3 || feSolid.rating_0_4 > 4 || feSolid.score_100 < 65) {
  throw new Error("Frontend solid rating failed: " + feSolid.rating_0_4 + " / " + feSolid.score_100);
}

const feComprehensive = evaluateAnswerWithRubric(q1, "Artificial intelligence is the broad overarching domain of machines exhibiting intelligent behavior. Machine learning is a specific subset of AI where algorithms learn patterns directly from data rather than being explicitly programmed. Deep learning is a specialized branch of machine learning utilizing multi-layered artificial neural networks to automatically extract hierarchical feature representations. Finally, Generative AI is a subset of deep learning focused on synthesizing novel content, such as text, images, and audio, using models like transformers and diffusion models.");
console.log("Comprehensive answer:", feComprehensive.rating_0_4, feComprehensive.score_100, "=> Expected: 4/4 (85-100)");
if (feComprehensive.rating_0_4 !== 4 || feComprehensive.score_100 < 85) {
  throw new Error("Frontend comprehensive rating failed: " + feComprehensive.rating_0_4 + " / " + feComprehensive.score_100);
}

console.log("\n=== TESTING BACKEND LOCAL RUBRIC RATINGS (0-4 & 0-100) ===");

const beEmpty = evaluateWithLocalRubric(q1, "");
console.log("Backend Empty:", beEmpty.rating_0_4, beEmpty.score_100, "=> Expected: 0/4");
if (beEmpty.rating_0_4 !== 0 || beEmpty.score_100 !== 0) throw new Error("Backend empty rating failed");

const beEcho = evaluateWithLocalRubric(q1, q1.questionText);
console.log("Backend Question Echo:", beEcho.rating_0_4, beEcho.score_100, "echo=", beEcho.is_question_echo, "=> Expected: 0/4 (0/100)");
if (beEcho.rating_0_4 !== 0 || beEcho.score_100 !== 0 || !beEcho.is_question_echo) {
  throw new Error("Backend question echo rating failed");
}

const beOffTopic = evaluateWithLocalRubric(q1, "I like pizza and sunshine");
console.log("Backend Off-topic:", beOffTopic.rating_0_4, "=> Expected: <= 1/4");
if (beOffTopic.rating_0_4 > 1) throw new Error("Backend off-topic rating failed");

const beConfusion = evaluateWithLocalRubric(q1, "I don't know");
console.log("Backend Don't know:", beConfusion.rating_0_4, "=> Expected: <= 1/4");
if (beConfusion.rating_0_4 > 1) throw new Error("Backend confusion rating failed");

const beSolid = evaluateWithLocalRubric(q1, "Artificial intelligence is the broad field of intelligent systems. Machine learning allows algorithms to learn from data patterns. Deep learning uses layered neural network representations, and Generative AI produces novel content like images and text.");
console.log("Backend Solid:", beSolid.rating_0_4, beSolid.score_100, "=> Expected: 3-4/4");
if (beSolid.rating_0_4 < 3 || beSolid.rating_0_4 > 4 || beSolid.score_100 < 70) {
  throw new Error("Backend solid rating failed: " + beSolid.rating_0_4 + " / " + beSolid.score_100);
}

console.log("\n=== TESTING FINAL REPORT OVERALL RATING CALCULATION (0-4 & 0-100) ===");

const report1 = buildFinalReport([
  { questionText: q1.questionText, candidateTranscript: "Artificial intelligence is the broad field of intelligent systems. Machine learning allows algorithms to learn from data patterns. Deep learning uses layered neural network representations, and Generative AI produces novel content like images and text.", rating_0_4: 4, score_100: 100 },
  { questionText: q2.questionText, candidateTranscript: "NumPy is faster.", rating_0_4: 1, score_100: 25 }
]);
console.log("Report (100, 25) overall_score:", report1.overall_score, "overall_rating_0_4:", report1.overall_rating_0_4);
if (report1.overall_score !== 63 || report1.overall_rating_0_4 !== 2.52) {
  throw new Error(`Report average mismatch: overall_score=${report1.overall_score}, overall_rating_0_4=${report1.overall_rating_0_4}`);
}

const report2 = buildFinalReport([
  { questionText: q1.questionText, candidateTranscript: "", rating_0_4: 0, score_100: 0 },
  { questionText: q2.questionText, candidateTranscript: "", rating_0_4: 0, score_100: 0 }
]);
console.log("Report (0, 0) overall_score:", report2.overall_score, "=> Expected: 0");
if (report2.overall_score !== 0 || report2.overall_rating_0_4 !== 0) throw new Error("Report 0 average failed");

const report3 = buildFinalReport([]);
console.log("Report empty overall_score:", report3.overall_score, "=> Expected: 0");
if (report3.overall_score !== 0 || report3.overall_rating_0_4 !== 0) throw new Error("Report empty average failed");

console.log("\n>>> ALL TESTS PASSED SUCCESSFULLY! <<<");
