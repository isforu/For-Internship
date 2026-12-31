export const INTERNSHIP_DOMAINS = [
  { id: 'web-development', name: 'Web Development', icon: 'Globe', countHint: 'Full-featured sites' },
  { id: 'frontend-development', name: 'Frontend Development', icon: 'Layout', countHint: 'Modern UI engineering' },
  { id: 'backend-development', name: 'Backend Development', icon: 'Server', countHint: 'APIs & databases' },
  { id: 'full-stack-development', name: 'Full Stack Development', icon: 'Layers', countHint: 'End-to-end MERN apps' },
  { id: 'artificial-intelligence', name: 'Artificial Intelligence', icon: 'Brain', countHint: 'Applied AI systems' },
  { id: 'machine-learning', name: 'Machine Learning', icon: 'Cpu', countHint: 'Models & evaluation' },
  { id: 'data-science', name: 'Data Science', icon: 'LineChart', countHint: 'Pipelines & modeling' },
  { id: 'data-analytics', name: 'Data Analytics', icon: 'BarChart3', countHint: 'BI & SQL insights' },
  { id: 'python-development', name: 'Python Development', icon: 'Terminal', countHint: 'Automation & APIs' },
  { id: 'java-development', name: 'Java Development', icon: 'Coffee', countHint: 'Spring & OOP systems' },
  { id: 'app-development', name: 'App Development', icon: 'Smartphone', countHint: 'Cross-platform mobile' },
  { id: 'ui-ux-design', name: 'UI/UX Design', icon: 'Palette', countHint: 'Wireframes & systems' },
  { id: 'cybersecurity', name: 'Cybersecurity', icon: 'ShieldCheck', countHint: 'AppSec & auditing' },
  { id: 'cloud-computing', name: 'Cloud Computing', icon: 'Cloud', countHint: 'Scalable deployments' },
  { id: 'devops', name: 'DevOps', icon: 'GitBranch', countHint: 'CI/CD & containers' },
];

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const DURATION_OPTIONS = ['4 Weeks', '6 Weeks', '8 Weeks', '12 Weeks'];

export const WORKFLOW_STEPS = [
  {
    step: 1,
    title: 'Register',
    shortDesc: 'Create your student account with academic details and accept platform policies.',
    actor: 'Student',
    icon: 'UserPlus',
    details: 'Sign up using your full name, verified email, college/institution, branch, and graduation year. Review the platform terms before activating your account.',
  },
  {
    step: 2,
    title: 'Explore',
    shortDesc: 'Browse available technical domains, durations, tasks, and disclosed certificate fees.',
    actor: 'Student',
    icon: 'Compass',
    details: 'Filter open programs by domain, difficulty, and duration. Read every syllabus requirement, eligibility rule, and the upfront fee disclosure.',
  },
  {
    step: 3,
    title: 'Enroll',
    shortDesc: 'Confirm unpaid participation terms and enroll in an open internship track.',
    actor: 'Student',
    icon: 'CheckSquare',
    details: 'Explicitly confirm that the internship is unpaid (no stipend) and that a certificate fee applies only if you choose to obtain a certificate after completion. Duplicate enrollments are automatically prevented.',
  },
  {
    step: 4,
    title: 'Complete Tasks',
    shortDesc: 'Build real, structured projects following detailed specifications and deadlines.',
    actor: 'Student',
    icon: 'Code2',
    details: 'Access ordered mandatory and optional tasks in your dashboard. Implement clean source code, documentation, and deploy a working live demo where required.',
  },
  {
    step: 5,
    title: 'Submit Projects',
    shortDesc: 'Submit GitHub repository links, live deployment URLs, and project notes.',
    actor: 'Student',
    icon: 'UploadCloud',
    details: 'Validate and submit your repository URL, live URL, tech stack summary, and optional attachments. Every submission version is saved for complete auditability.',
  },
  {
    step: 6,
    title: 'Admin Review',
    shortDesc: 'Authorized reviewers evaluate submissions, provide feedback, or request revisions.',
    actor: 'Admin',
    icon: 'ClipboardCheck',
    details: 'Admins inspect code quality, functionality, and requirements. Decisions are Approve, Request Revision (with actionable feedback), or Reject (with reason).',
  },
  {
    step: 7,
    title: 'Complete Internship',
    shortDesc: 'Backend completion engine marks the internship complete once all mandatory tasks pass.',
    actor: 'System',
    icon: 'Trophy',
    details: 'Once every mandatory task submission is approved with zero pending revisions, the server automatically marks your internship complete and unlocks fee eligibility.',
  },
  {
    step: 8,
    title: 'Pay Certificate Fee',
    shortDesc: 'Pay the disclosed mandatory certificate fee securely via Razorpay after completion.',
    actor: 'Student',
    icon: 'CreditCard',
    details: 'Payment is processed server-side with Razorpay order creation, signature verification, and independent webhook confirmation. Payment alone does not issue a certificate.',
  },
  {
    step: 9,
    title: 'Admin Approval',
    shortDesc: 'Final authorized administrator verifies completion, review history, and payment.',
    actor: 'Admin',
    icon: 'ShieldCheck',
    details: 'Before issuance, an authorized admin confirms all eligibility conditions are satisfied and formally approves certificate generation.',
  },
  {
    step: 10,
    title: 'Download Certificate',
    shortDesc: 'Receive a QR-enabled PDF certificate with a unique publicly verifiable ID.',
    actor: 'Student',
    icon: 'Award',
    details: 'Download your A4 landscape PDF certificate anytime from your dashboard. Employers and peers can verify it instantly on the public verification portal.',
  },
];

export const FAQ_ITEMS = [
  {
    category: 'General',
    question: 'What is INTERNIQO?',
    answer: 'INTERNIQO is a task-based internship and certification management platform where students build real-world technical projects, submit GitHub and live URLs for admin evaluation, and earn verifiable completion certificates upon fulfilling all program requirements.',
  },
  {
    category: 'General',
    question: 'Is this internship paid or unpaid?',
    answer: 'All internships on INTERNIQO are unpaid. Students do not receive a stipend, salary, or monetary compensation. The program is designed for structured project practice, portfolio building, and documented evaluation.',
  },
  {
    category: 'Payments & Fees',
    question: 'Is there a fee to enroll or receive a certificate?',
    answer: 'Enrollment is open to eligible registered students at no upfront cost. However, a clearly disclosed mandatory certificate fee applies after successful internship completion if you wish to receive a verified completion certificate. The exact fee is shown on every internship card and detail page prior to enrollment.',
  },
  {
    category: 'Payments & Fees',
    question: 'Does paying the certificate fee guarantee a certificate?',
    answer: 'No. Successful payment alone never guarantees certificate issuance. A certificate is generated only when (1) all mandatory tasks are submitted and approved, (2) the backend completion engine marks the internship complete, (3) payment is verified via Razorpay signature/webhook, and (4) an authorized administrator approves issuance.',
  },
  {
    category: 'General',
    question: 'Is INTERNIQO an accredited university or stipend-paying employer?',
    answer: 'No. INTERNIQO does not claim university accreditation, degree-granting authority, or employment/stipend status. Certificates confirm completion of INTERNIQO’s task-based project program and are publicly verifiable via a unique credential ID.',
  },
  {
    category: 'Enrollment',
    question: 'Can I enroll in more than one internship?',
    answer: 'Yes, you can enroll in multiple distinct internships where enrollment is open, provided you can meet the task requirements and deadlines. Duplicate enrollments in the same internship are prevented by database constraints.',
  },
  {
    category: 'Tasks & Submissions',
    question: 'What do I need to submit for each task?',
    answer: 'Each submission requires a valid GitHub repository URL, a working live project URL (HTTPS recommended and required for production deployments), a concise project description, and the list of technologies used. Optional supporting attachments may be included within file limits.',
  },
  {
    category: 'Reviews & Revisions',
    question: 'What happens if my submission receives a Revision Required status?',
    answer: 'Administrators include specific, actionable feedback explaining what needs improvement. You can update your code, redeploy, and submit a new version. Every version is preserved in your submission history for transparent review.',
  },
  {
    category: 'Certificates',
    question: 'How does public certificate verification work?',
    answer: 'Each issued certificate has a unique ID (for example, INTQ-2026-000001) and an embedded QR code linking to /verify-certificate. Anyone can verify whether a certificate is Valid, Revoked, or Not Found without accessing private student information like email or phone numbers.',
  },
  {
    category: 'Certificates',
    question: 'Can a certificate be revoked after issuance?',
    answer: 'Yes. Administrators may revoke a certificate with a documented reason if plagiarism, fraudulent submissions, or policy violations are discovered after issuance. The public verification page immediately reflects the Revoked status.',
  },
  {
    category: 'Payments & Fees',
    question: 'What payment methods are supported for the certificate fee?',
    answer: 'Payments are powered by Razorpay, supporting UPI, debit/credit cards, net banking, and supported wallets in INR. Card details are never stored on INTERNIQO servers.',
  },
  {
    category: 'Technical',
    question: 'Why might I see a "Demo Preview" badge on the site?',
    answer: 'When the frontend runs without a live MongoDB backend connection (such as in a static preview), clearly labeled demo seed records are displayed so you can explore the interface. Once connected to the Express/MongoDB backend, all data is served directly from the database.',
  },
];
