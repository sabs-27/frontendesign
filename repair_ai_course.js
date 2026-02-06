
import fs from 'fs';
import path from 'path';

const API_BASE = 'https://learning-platform-api.sabareeshrao.workers.dev';
const COURSE_ID = 'ai-engineer';

// --- SYLLABUS DATA (Same as before) ---
const SYLLABUS_TEXT = `
SECTION 1: AI ENGINEERING OVERVIEW
1.1 Introduction to Artificial Intelligence (intelligent systems, machine intelligence)
1.2 Role of an AI Engineer (system building, deployment focus)
1.3 AI Engineer vs ML Engineer (scope, responsibilities, outcomes)
1.4 Core Skills and Responsibilities (engineering, modeling, deployment)

SECTION 2: MATHEMATICAL FOUNDATIONS
2.1 Calculus Fundamentals (optimization, gradients)
2.2 Linear Algebra Essentials (vectors, matrices, transformations)
2.3 Probability Theory (uncertainty, likelihood modeling)
2.4 Statistics for AI (data-driven reasoning)

SECTION 3: CALCULUS FOR AI
3.1 Derivatives and Optimization (loss minimization)
3.2 Partial Derivatives (multivariable systems)
3.3 Chain Rule Applications (neural computation graphs)
3.4 Gradient-Based Optimization (learning dynamics)
3.5 Second-Order Methods (curvature understanding)

SECTION 4: LINEAR ALGEBRA FOR AI
4.1 Matrix Operations (transformations and projections)
4.2 Vector Spaces and Tensors (data representation)
4.3 Eigenvalues and Eigenvectors (system behavior)
4.4 Matrix Decompositions (dimensional efficiency)
4.5 Singular Value Decomposition (information compression)

SECTION 5: PROBABILITY AND STATISTICS
5.1 Random Variables and Distributions (data uncertainty)
5.2 Bayesian Reasoning (belief updating)
5.3 Statistical Inference (estimation principles)
5.4 Sampling Techniques (data approximation)

SECTION 6: PROGRAMMING FOUNDATIONS
6.1 Python for AI Development (core programming language)
6.2 Programming Paradigms (procedural and object-oriented)

SECTION 7: PYTHON CORE CONCEPTS
7.1 Variables and Data Types (primitive representations)
7.2 Control Flow Structures (decision logic)
7.3 Iteration Mechanisms (repetitive computation)
7.4 Functions and Modularity (reusable logic)
7.5 Exception Handling (runtime robustness)

SECTION 8: OBJECT ORIENTED PROGRAMMING
8.1 Classes and Objects (abstraction modeling)
8.2 Inheritance and Polymorphism (code reuse patterns)
8.3 Encapsulation Principles (system design hygiene)

SECTION 9: ESSENTIAL AI LIBRARIES
9.1 NumPy (numerical computation)
9.2 Pandas (data manipulation)
9.3 Matplotlib (visual analysis)
9.4 Seaborn (statistical visualization)

SECTION 10: DATA HANDLING AND PIPELINES
10.1 Data Sources and Acquisition (raw data intake)
10.2 Structured and Unstructured Data (format diversity)
10.3 Data Storage Systems (databases and files)
10.4 Data Pipelines (end-to-end flow)

SECTION 11: DATA PREPROCESSING
11.1 Data Cleaning Techniques (noise handling)
11.2 Feature Engineering (signal extraction)
11.3 Feature Scaling and Normalization (numerical stability)
11.4 Feature Selection (relevance filtering)
11.5 Dimensionality Reduction (compact representations)

SECTION 12: MACHINE LEARNING FOUNDATIONS
12.1 Machine Learning Concepts (pattern learning)
12.2 Learning Paradigms (training strategies)

SECTION 13: TYPES OF MACHINE LEARNING
13.1 Supervised Learning (labeled data learning)
13.2 Unsupervised Learning (structure discovery)
13.3 Semi-Supervised Learning (partial supervision)
13.4 Self-Supervised Learning (representation learning)
13.5 Reinforcement Learning (reward-driven learning)

SECTION 14: CLASSICAL MACHINE LEARNING MODELS
14.1 Linear Models (baseline predictors)
14.2 Tree-Based Models (decision structures)
14.3 Distance-Based Models (similarity reasoning)
14.4 Ensemble Methods (model aggregation)

SECTION 15: MODEL TRAINING AND EVALUATION
15.1 Training and Validation Strategies (generalization control)
15.2 Model Evaluation Metrics (performance measurement)
15.3 Bias-Variance Tradeoff (error balancing)

SECTION 16: MODEL OPTIMIZATION
16.1 Loss Functions (objective formulation)
16.2 Optimization Algorithms (parameter updates)
16.3 Regularization Techniques (overfitting control)
16.4 Hyperparameter Tuning (model refinement)

SECTION 17: DEEP LEARNING FOUNDATIONS
17.1 Neural Network Fundamentals (layered computation)
17.2 Perceptrons and MLPs (feedforward networks)
17.3 Forward and Backward Propagation (learning mechanics)

SECTION 18: DEEP LEARNING LIBRARIES
18.1 TensorFlow (production-ready framework)
18.2 Keras (high-level modeling APIs)
18.3 PyTorch (dynamic deep learning)

SECTION 19: CONVOLUTIONAL NEURAL NETWORKS
19.1 Convolution Operations (spatial feature extraction)
19.2 Pooling and Padding (resolution control)
19.3 CNN Architectures (vision-focused networks)

SECTION 20: SEQUENCE MODELS
20.1 Recurrent Neural Networks (temporal modeling)
20.2 Long Short-Term Memory Networks (long dependencies)
20.3 Gated Recurrent Units (efficient sequences)

SECTION 21: ATTENTION AND TRANSFORMERS
21.1 Attention Mechanisms (context weighting)
21.2 Self-Attention Models (sequence relevance)
21.3 Transformer Architectures (attention-only systems)

SECTION 22: NATURAL LANGUAGE PROCESSING
22.1 Text Preprocessing Techniques (token handling)
22.2 Word and Sentence Embeddings (semantic vectors)
22.3 Language Models (probabilistic text modeling)
22.4 Transformer-Based NLP Models (modern NLP)

SECTION 23: COMPUTER VISION
23.1 Image Representation (pixel-based data)
23.2 Image Classification (visual labeling)
23.3 Object Detection (region localization)
23.4 Image Segmentation (pixel-level prediction)

SECTION 24: GENERATIVE AI MODELS
24.1 Autoencoders (latent representations)
24.2 Variational Autoencoders (probabilistic generation)
24.3 Generative Adversarial Networks (synthetic data)
24.4 Diffusion Models (iterative generation)

SECTION 25: REINFORCEMENT LEARNING
25.1 Reinforcement Learning Concepts (agent-environment loop)
25.2 Value-Based Methods (state-action valuation)
25.3 Policy-Based Methods (direct policy learning)
25.4 Actor-Critic Architectures (hybrid control)

SECTION 26: AI SYSTEM DESIGN
26.1 End-to-End AI Systems (pipeline integration)
26.2 Model Serving Architectures (inference delivery)
26.3 Latency and Scalability Considerations (production constraints)

SECTION 27: MLOPS AND DEPLOYMENT
27.1 Model Packaging and Versioning (artifact management)
27.2 Deployment Strategies (batch and real-time inference)
27.3 Monitoring and Logging (performance tracking)
27.4 Model Retraining Pipelines (continuous learning)

SECTION 28: CLOUD AND EDGE AI
28.1 Cloud-Based AI Systems (scalable infrastructure)
28.2 GPU and Accelerator Usage (hardware optimization)
28.3 Edge AI Deployment (on-device inference)

SECTION 29: AI ETHICS AND GOVERNANCE
29.1 Responsible AI Principles (ethical deployment)
29.2 Bias and Fairness (equitable systems)
29.3 Privacy and Security (data protection)

SECTION 30: EXPLAINABLE AI
30.1 Model Interpretability (decision transparency)
30.2 Explainability Techniques (trust and validation)

SECTION 31: ADVANCED AI TOPICS
31.1 Multimodal AI Systems (vision-language models)
31.2 Large Language Models (foundation models)
31.3 AI Agents and Tool Use (autonomous systems)

SECTION 32: CAPSTONE AND REAL-WORLD SYSTEMS
32.1 End-to-End AI Project Design (problem to deployment)
32.2 Production AI Case Studies (industry applications)
`;

// --- FILE PATHS (Same as before) ---
const FILE_PATHS = [
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\31.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\31.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\31.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\32.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\32.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\1.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\1.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\1.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\1.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\2.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\2.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\2.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\2.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\3.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\3.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\3.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\3.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\3.5.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\4.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\4.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\4.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\4.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\4.5.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\5.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\5.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\5.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\5.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\6.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\6.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\7.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\7.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\7.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\7.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\7.5.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\8.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\8.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\8.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\9.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\9.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\9.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\9.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\10.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\10.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\10.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\10.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\11.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\11.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\11.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\11.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\11.5.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\12.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\12.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\13.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\13.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\13.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\13.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\13.5.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\14.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\14.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\14.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\14.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\15.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\15.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\15.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\16.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\16.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\16.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\16.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\17.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\17.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\17.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\18.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\18.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\18.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\19.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\19.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\19.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\20.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\20.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\20.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\21.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\21.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\21.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\22.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\22.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\22.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\22.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\23.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\23.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\23.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\23.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\24.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\24.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\24.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\24.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\25.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\25.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\25.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\25.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\26.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\26.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\26.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\27.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\27.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\27.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\27.4.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\28.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\28.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\28.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\29.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\29.2.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\29.3.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\30.1.html",
    "C:\\Users\\sabar\\OneDrive\\Desktop\\Ai Engineer\\30.2.html"
];

// --- PARSING ---
const sections = {};
const topics = {};

function parseSyllabus() {
    const lines = SYLLABUS_TEXT.split('\n').filter(l => l.trim().length > 0);
    let currentSection = 0;
    for (const line of lines) {
        const sectionMatch = line.match(/^SECTION (\d+):\s*(.*)/);
        if (sectionMatch) {
            currentSection = parseInt(sectionMatch[1]);
            sections[currentSection] = {
                title: sectionMatch[2].trim(),
                id: null
            };
            continue;
        }
        const topicMatch = line.match(/^(\d+\.\d+)\s+(.*)/);
        if (topicMatch) {
            topics[topicMatch[1]] = topicMatch[2].trim();
        }
    }
}

// --- UTILS ---
const delay = ms => new Promise(res => setTimeout(res, ms));

async function fetchCourseData() {
    console.log('Fetching existing course data...');
    try {
        const res = await fetch(`${API_BASE}/api/courses/${COURSE_ID}`);
        if (!res.ok) {
            console.log('Course not found or other error. Trying to create just in case.');
            // Try create course logic here if needed, but assuming it exists from previous run
            return { sections: [], simulations: [] };
        }
        return await res.json();
    } catch (e) {
        console.error('Fetch Check Failed:', e);
        return { sections: [], simulations: [] };
    }
}

async function createSections(existingSections) {
    const sectionNums = Object.keys(sections).map(Number).sort((a, b) => a - b);

    // Map existing sections to our local object
    existingSections.forEach(s => {
        // Find which section num matches the title or display_order
        // We rely on display_order
        if (sections[s.display_order]) {
            sections[s.display_order].id = s.id;
        }
    });

    for (const num of sectionNums) {
        if (sections[num].id) {
            console.log(`Section ${num} already exists (${sections[num].id}). Skipping.`);
            continue;
        }

        const title = sections[num].title;
        console.log(`Creating Section ${num}: ${title}...`);

        try {
            await delay(1000); // Backoff for rate limit
            const res = await fetch(API_BASE + '/api/admin/sections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    course_id: COURSE_ID,
                    title: title,
                    display_order: num
                })
            });
            const d = await res.json();
            if (d.success) {
                sections[num].id = d.id;
                console.log(`  -> ID: ${d.id}`);
            } else {
                console.error(`  -> Failed: ${d.error}`);
            }
        } catch (e) {
            console.error(`  -> Error: ${e.message}`);
        }
    }
}

async function uploadFiles(existingSimulations) {
    // Map existing simulations
    const existingSimMap = new Set(); // Stores "sectionId:title" or sim.slug
    existingSimulations.forEach(sim => {
        existingSimMap.add(sim.title); // Simplest check by title
    });

    console.log('Uploading Files...');

    for (const filePath of FILE_PATHS) {
        const basename = path.basename(filePath);
        const match = basename.match(/^(\d+)\.(\d+)/);

        if (!match) continue;

        const sectionNum = parseInt(match[1]);
        const minorNum = parseInt(match[2]);
        const topicKey = `${sectionNum}.${minorNum}`;
        const sectionId = sections[sectionNum]?.id;
        const topicTitle = topics[topicKey] || `${topicKey} (No Syllabus Title)`;

        if (!sectionId) {
            console.warn(`Skipping ${basename}: Section ${sectionNum} ID missing.`);
            continue;
        }

        if (existingSimMap.has(topicTitle)) {
            console.log(`Skipping ${basename}: "${topicTitle}" already exists.`);
            continue;
        }

        if (!fs.existsSync(filePath)) {
            console.warn(`Skipping ${basename}: File not found.`);
            continue;
        }

        console.log(`Uploading ${basename} -> [Sec: ${sectionNum}] "${topicTitle}"...`);

        try {
            await delay(1000); // Backoff
            const blob = new Blob([fs.readFileSync(filePath)], { type: 'text/html' });
            const formData = new FormData();
            formData.append('file', blob, basename);
            formData.append('course_id', COURSE_ID);
            formData.append('section_id', sectionId);
            formData.append('title', topicTitle);
            formData.append('display_order', minorNum);
            formData.append('has_simulation', '1');

            const res = await fetch(API_BASE + '/api/admin/upload-simulation', {
                method: 'POST',
                body: formData
            });
            const d = await res.json();

            if (d.success) {
                console.log(`  -> Success: ${d.id}`);
            } else {
                console.error(`  -> Failed: ${d.error}`);
            }

        } catch (e) {
            console.error(`  -> Error: ${e.message}`);
        }
    }
}

async function run() {
    parseSyllabus();
    const courseData = await fetchCourseData();
    await createSections(courseData.sections || []);
    await uploadFiles(courseData.simulations || []);
    console.log('Repair/Initial Upload Complete!');
}

run();
