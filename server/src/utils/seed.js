import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Internship } from '../models/Internship.js';
import { Task } from '../models/Task.js';
import { Certificate } from '../models/Certificate.js';
import { generateCertificatePdf } from '../services/certificateService.js';

// Clearly labeled DEMO/DEVELOPMENT seed records only
const SEED_INTERNSHIPS = [
  {
    title: 'Full Stack MERN Development Internship',
    slug: 'full-stack-mern-development-internship',
    domain: 'Full Stack Development',
    summary:
      'Design, build, and deploy a production-ready MERN web application with authentication, REST APIs, and responsive dashboards.',
    description:
      'Gain hands-on experience across the full JavaScript stack. Over 8 structured weeks you will architect a MongoDB schema, develop secure Express REST endpoints with JWT authentication, integrate a modern React + Tailwind frontend, and ship your project live with clean documentation.',
    objectives: [
      'Design normalized and indexed MongoDB schemas using Mongoose.',
      'Build RESTful APIs with Express, Zod validation, and role-based middleware.',
      'Develop responsive, accessible React 18 user interfaces with state management.',
      'Implement authentication, error handling, and production deployment practices.',
    ],
    learningOutcomes: [
      'Deployable full-stack MERN portfolio project with live URL',
      'Clean Git commit history and modular architecture',
      'Practical understanding of API security and validation',
    ],
    eligibility: 'Open to students comfortable with HTML, CSS, and basic JavaScript.',
    duration: '8 Weeks',
    durationWeeks: 8,
    difficulty: 'Intermediate',
    certificateFee: 49,
    skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'JWT', 'REST API'],
    startCondition: 'Self-paced start immediately after enrollment confirmation.',
    taskReleasePolicy: 'All core task specs unlock inside the student dashboard upon enrollment.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'Responsive Portfolio & Design System', description: 'Build a mobile-first React + Tailwind web app implementing reusable cards and navigation.', estimatedTime: 'Week 1–2', isMandatory: true },
      { order: 2, title: 'REST API with Validation & MongoDB', description: 'Create an Express ES Module backend connected to MongoDB with Mongoose models and Zod.', estimatedTime: 'Week 3–4', isMandatory: true },
      { order: 3, title: 'Secure Authentication & Role Guard', description: 'Implement registration, login, bcrypt hashing, JWT cookies, and protected API routes.', estimatedTime: 'Week 5–6', isMandatory: true },
      { order: 4, title: 'Full-Stack Capstone Deployment', description: 'Connect frontend and backend, deploy live with proper env vars, and document clearly.', estimatedTime: 'Week 7–8', isMandatory: true },
    ],
  },
  {
    title: 'Frontend React & UI Engineering Internship',
    slug: 'frontend-react-ui-engineering-internship',
    domain: 'Frontend Development',
    summary:
      'Master modern React 18, Tailwind CSS, reusable component systems, API integration, and mobile-first responsive engineering.',
    description:
      'Focus on crafting fast, accessible, SaaS-grade user interfaces. Build interactive multi-page apps, work with real REST endpoints, implement form validation using React Hook Form + Zod, and optimize rendering performance.',
    objectives: [
      'Architect reusable, accessible React component libraries.',
      'Build responsive layouts from 390px mobile to desktop displays.',
      'Handle loading, skeleton, empty, and error states gracefully.',
    ],
    learningOutcomes: [
      'Polished UI portfolio with live interactive demos',
      'Strong command of Tailwind CSS design tokens',
    ],
    eligibility: 'Students with foundational HTML, CSS, and ES6 JavaScript knowledge.',
    duration: '6 Weeks',
    durationWeeks: 6,
    difficulty: 'Beginner',
    certificateFee: 49,
    skills: ['React 18', 'Vite', 'Tailwind CSS', 'React Router', 'Redux Toolkit', 'Axios'],
    startCondition: 'Begins immediately after enrollment acceptance.',
    taskReleasePolicy: 'All 3 mandatory projects viewable immediately on enrollment.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'SaaS Landing Page & Design Tokens', description: 'Develop a cohesive landing page with navbar, hero, feature grid, and footer.', estimatedTime: 'Week 1–2', isMandatory: true },
      { order: 2, title: 'Searchable Catalog with Filters & Pagination', description: 'Build a filterable listing interface with debounced search and URL query sync.', estimatedTime: 'Week 3–4', isMandatory: true },
      { order: 3, title: 'Dashboard UI with Charts & Forms', description: 'Create an interactive dashboard featuring charts, modals, and validated forms.', estimatedTime: 'Week 5–6', isMandatory: true },
    ],
  },
  {
    title: 'Backend Node.js & API Architecture Internship',
    slug: 'backend-nodejs-api-architecture-internship',
    domain: 'Backend Development',
    summary:
      'Build secure, scalable REST APIs using Node.js, Express, MongoDB, authentication workflows, rate limiting, and testing.',
    description:
      'Learn how real-world platforms enforce validation, role-based access control, idempotent operations, database indexing, structured logging, and automated integration tests.',
    objectives: [
      'Design clean controller-service-model backend architectures.',
      'Enforce Zod request validation, Helmet, CORS, and rate limiting.',
      'Test critical API routes using Vitest and Supertest.',
    ],
    learningOutcomes: ['Production-patterned Express API repository', 'Automated API test suite'],
    eligibility: 'Learners familiar with JavaScript fundamentals and basic HTTP concepts.',
    duration: '6 Weeks',
    durationWeeks: 6,
    difficulty: 'Intermediate',
    certificateFee: 49,
    skills: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT', 'Vitest'],
    startCondition: 'Available immediately after accepting unpaid & fee terms.',
    taskReleasePolicy: 'Tasks unlock sequentially with reviewer feedback.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'Core CRUD API & Schema Indexing', description: 'Build a resource API with pagination, filtering, and unique indexes.', estimatedTime: 'Week 1–2', isMandatory: true },
      { order: 2, title: 'Auth, RBAC & Audit Logging', description: 'Implement cookie-based JWT auth, admin-only guards, and audit logs.', estimatedTime: 'Week 3–4', isMandatory: true },
      { order: 3, title: 'Integration Testing & API Docs', description: 'Write automated Supertest suites and document endpoints clearly.', estimatedTime: 'Week 5–6', isMandatory: true },
    ],
  },
  {
    title: 'Python Data Analytics & Visualization Internship',
    slug: 'python-data-analytics-visualization-internship',
    domain: 'Data Analytics',
    summary:
      'Clean, analyze, and visualize real-world datasets using Python, Pandas, SQL, and interactive executive dashboards.',
    description:
      'Transform raw CSV and database records into actionable insights through systematic data cleaning, SQL querying, and clear visual storytelling.',
    objectives: [
      'Perform data cleaning and missing-value handling.',
      'Query structured datasets with SQL joins and CTEs.',
      'Create clear visual narratives communicating KPIs.',
    ],
    learningOutcomes: ['3 documented analytics case studies', 'Fluency with Pandas and SQL'],
    eligibility: 'Open to students from any discipline with basic Python familiarity.',
    duration: '4 Weeks',
    durationWeeks: 4,
    difficulty: 'Beginner',
    certificateFee: 49,
    skills: ['Python', 'Pandas', 'SQL', 'Data Cleaning', 'Matplotlib', 'Dashboarding'],
    startCondition: 'Immediate start on enrollment.',
    taskReleasePolicy: 'Dataset briefs and rubrics are provided inside each task.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'Exploratory Data Cleaning Pipeline', description: 'Audit a messy dataset, fix anomalies, and document steps.', estimatedTime: 'Week 1', isMandatory: true },
      { order: 2, title: 'SQL KPI Reporting & Segmentation', description: 'Write analytical SQL queries answering retention and trend questions.', estimatedTime: 'Week 2–3', isMandatory: true },
      { order: 3, title: 'Interactive Insights Dashboard', description: 'Build a visual summary dashboard with clear recommendations.', estimatedTime: 'Week 4', isMandatory: true },
    ],
  },
  {
    title: 'Applied Machine Learning Foundations Internship',
    slug: 'applied-machine-learning-foundations-internship',
    domain: 'Machine Learning',
    summary:
      'Train, evaluate, and document supervised ML models using scikit-learn, proper cross-validation, and error analysis.',
    description:
      'Focus on rigorous data splitting, baseline benchmarking, feature engineering, metric selection, and reproducible deployment notebooks.',
    objectives: [
      'Prevent data leakage with clean train/validation/test splits.',
      'Compare baseline and tuned supervised models.',
      'Package a trained model behind a clean inference demo.',
    ],
    learningOutcomes: ['End-to-end ML project with evaluation report'],
    eligibility: 'Familiarity with Python, NumPy, Pandas, and introductory statistics.',
    duration: '8 Weeks',
    durationWeeks: 8,
    difficulty: 'Advanced',
    certificateFee: 49,
    skills: ['Python', 'scikit-learn', 'Pandas', 'Feature Engineering', 'FastAPI', 'Evaluation'],
    startCondition: 'Immediate access after enrollment.',
    taskReleasePolicy: 'Recommended milestone pace: 1 task every 2 weeks.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'Problem Framing & EDA Report', description: 'Define target metrics and establish a naive baseline.', estimatedTime: 'Week 1–2', isMandatory: true },
      { order: 2, title: 'Feature Pipeline & Model Benchmarks', description: 'Compare three algorithms inside scikit-learn Pipelines.', estimatedTime: 'Week 3–4', isMandatory: true },
      { order: 3, title: 'Hyperparameter Tuning & Error Analysis', description: 'Tune with cross-validation and analyze error slices.', estimatedTime: 'Week 5–6', isMandatory: true },
      { order: 4, title: 'Lightweight Model Inference App', description: 'Serve the model via a clean web demo with documented caveats.', estimatedTime: 'Week 7–8', isMandatory: true },
    ],
  },
  {
    title: 'UI/UX Product Design Systems Internship',
    slug: 'ui-ux-product-design-systems-internship',
    domain: 'UI/UX Design',
    summary:
      'Craft research-backed user flows, accessible wireframes, scalable design tokens, and interactive SaaS prototypes.',
    description:
      'Practice product design workflows from discovery to developer handoff with clear case study documentation.',
    objectives: [
      'Map intuitive user flows and responsive wireframes.',
      'Create accessible design tokens and component libraries.',
    ],
    learningOutcomes: ['Complete SaaS UI/UX case study and Figma library'],
    eligibility: 'Open to beginners and intermediate designers using Figma or equivalent tools.',
    duration: '6 Weeks',
    durationWeeks: 6,
    difficulty: 'Beginner',
    certificateFee: 49,
    skills: ['Figma', 'Wireframing', 'Design Systems', 'Prototyping', 'Accessibility'],
    startCondition: 'Open enrollment; immediate brief access.',
    taskReleasePolicy: 'Submit public view prototype links and rationale docs.',
    enrollmentStatus: 'Open',
    isPublished: true,
    isFeatured: true,
    tasks: [
      { order: 1, title: 'User Flows & Wireframes', description: 'Sketch clear desktop and mobile wireframes.', estimatedTime: 'Week 1–2', isMandatory: true },
      { order: 2, title: 'Component Library & Tokens', description: 'Design accessible core UI variants and tokens.', estimatedTime: 'Week 3–4', isMandatory: true },
      { order: 3, title: 'Interactive Prototype & Case Study', description: 'Deliver clickable prototype and design trade-offs summary.', estimatedTime: 'Week 5–6', isMandatory: true },
    ],
  },
];

async function seed() {
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    throw new Error(
      'Refusing to run demo seed script in production. Pass --force only if you explicitly intend to seed demo records.'
    );
  }
  await connectDB();

  const demoPasswordHash = await bcrypt.hash('DemoPass@2026!', 10);

  const demoStudent = await User.findOneAndUpdate(
    { email: 'demo.student@interniqo.example' },
    {
      fullName: 'Aarav Sharma (Demo Record)',
      email: 'demo.student@interniqo.example',
      passwordHash: demoPasswordHash,
      role: 'student',
      college: 'Demo Institute of Technology',
      branch: 'Computer Engineering',
      graduationYear: 2027,
      isVerified: true,
    },
    { upsert: true, new: true }
  );

  const createdInternships = [];
  for (const data of SEED_INTERNSHIPS) {
    const { tasks, ...internshipFields } = data;
    const doc = await Internship.findOneAndUpdate(
      { slug: internshipFields.slug },
      internshipFields,
      { upsert: true, new: true }
    );
    for (const task of tasks) {
      await Task.findOneAndUpdate(
        { internshipId: doc._id, order: task.order },
        { ...task, internshipId: doc._id },
        { upsert: true, new: true }
      );
    }
    createdInternships.push(doc);
  }

  // Seed clearly labeled sample certificates (valid + revoked) for verification testing
  const validIssueDate = new Date('2026-11-18T10:30:00.000Z');
  const validStartDate = new Date('2026-09-23T10:30:00.000Z');
  const verifyBase = (process.env.CLIENT_URL || 'http://127.0.0.1:5173').split(',')[0].trim();
  const { pdfPath: demoPdfPath } = await generateCertificatePdf({
    certificateNumber: 'INTQ-2026-000001',
    studentName: 'Aarav Sharma (Demo Record)',
    internshipTitle: createdInternships[0].title,
    domain: createdInternships[0].domain,
    duration: createdInternships[0].duration,
    startDate: validStartDate,
    endDate: validIssueDate,
    issueDate: validIssueDate,
    verificationUrl: `${verifyBase}/verify-certificate?id=INTQ-2026-000001`,
  });

  await Certificate.findOneAndUpdate(
    { certificateNumber: 'INTQ-2026-000001' },
    {
      studentId: demoStudent._id,
      internshipId: createdInternships[0]._id,
      certificateNumber: 'INTQ-2026-000001',
      recipientNameSnapshot: 'Aarav Sharma (Demo Record)',
      internshipTitleSnapshot: createdInternships[0].title,
      domainSnapshot: createdInternships[0].domain,
      durationSnapshot: createdInternships[0].duration,
      issuingOrganization: 'INTERNIQO',
      startDate: validStartDate,
      endDate: validIssueDate,
      completionDate: validIssueDate,
      issueDate: validIssueDate,
      pdfUrl: '/api/certificates/INTQ-2026-000001/download',
      pdfPath: demoPdfPath,
      status: 'Valid',
    },
    { upsert: true, new: true }
  );

  await Certificate.findOneAndUpdate(
    { certificateNumber: 'INTQ-2026-000099' },
    {
      studentId: demoStudent._id,
      internshipId: createdInternships[2]._id,
      certificateNumber: 'INTQ-2026-000099',
      recipientNameSnapshot: 'Demo Revoked Credential',
      internshipTitleSnapshot: createdInternships[2].title,
      domainSnapshot: createdInternships[2].domain,
      durationSnapshot: createdInternships[2].duration,
      issuingOrganization: 'INTERNIQO',
      issueDate: new Date('2026-10-14T09:00:00.000Z'),
      revokedAt: new Date('2026-11-05T16:45:00.000Z'),
      revocationReason: 'Demo example: revoked due to post-issuance academic integrity review.',
      status: 'Revoked',
    },
    { upsert: true, new: true }
  );

  console.log(`Seed complete: ${createdInternships.length} demo internships, 2 demo certificates.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
