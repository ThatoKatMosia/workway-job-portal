const STORAGE_KEY = "workway-portal-state-v2";
const RESUME_DB = "workway-private-files";
const RESUME_STORE = "files";
const MAX_RESUME_SIZE = 10 * 1024 * 1024;
const allowedResumeExtensions = [".pdf", ".doc", ".docx"];
const metros = [
  { name: "Johannesburg", province: "Gauteng", lat: -26.2041, lon: 28.0473 },
  { name: "Pretoria", province: "Gauteng", lat: -25.7479, lon: 28.2293 },
  { name: "Cape Town", province: "Western Cape", lat: -33.9249, lon: 18.4241 },
  { name: "Durban", province: "KwaZulu-Natal", lat: -29.8587, lon: 31.0218 },
  { name: "Gqeberha", province: "Eastern Cape", lat: -33.9608, lon: 25.6022 }
];

const initialJobs = [
  { id: "job-1", title: "Junior UX Designer", company: "Brightside Digital", location: "Johannesburg, Gauteng", type: "Full-time", category: "Design", salary: "R22 000 – R30 000 / month", posted: "2 days ago", logo: "B", logoClass: "logo-blue", tags: ["Figma", "Entry level", "Hybrid"], status: "Active", applicants: 24, lat: -26.2041, lon: 28.0473, verified: true },
  { id: "job-2", title: "Software Developer Intern", company: "MobiTech", location: "Cape Town, Western Cape", type: "Internship", category: "Technology", salary: "R8 000 – R12 000 / month", posted: "1 day ago", logo: "M", logoClass: "logo-orange", tags: ["Graduate", "JavaScript", "Mentorship"], status: "Active", applicants: 36, lat: -33.9249, lon: 18.4241, verified: true, clientListing: true },
  { id: "job-3", title: "Customer Support Consultant", company: "Ubuntu Connect", location: "Durban, KwaZulu-Natal", type: "Full-time", category: "Customer service", salary: "R16 000 – R20 000 / month", posted: "Today", logo: "U", logoClass: "logo-green", tags: ["Training provided", "Entry level"], status: "Active", applicants: 18, lat: -29.8587, lon: 31.0218, verified: true },
  { id: "job-4", title: "Graduate Data Analyst", company: "OpenField Finance", location: "Pretoria, Gauteng", type: "Graduate", category: "Technology", salary: "R25 000 – R32 000 / month", posted: "3 days ago", logo: "O", logoClass: "logo-violet", tags: ["Graduate", "Excel", "SQL"], status: "Active", applicants: 21, lat: -25.7479, lon: 28.2293, verified: true },
  { id: "job-5", title: "Retail Sales Assistant", company: "GoodDay Market", location: "Johannesburg, Gauteng", type: "Part-time", category: "Retail", salary: "R55 – R75 / hour", posted: "4 days ago", logo: "G", logoClass: "logo-pink", tags: ["Part-time", "No experience needed"], status: "Active", applicants: 13, lat: -26.2041, lon: 28.0473, verified: true },
  { id: "job-6", title: "Remote Content Assistant", company: "Small Hours Studio", location: "Remote · South Africa", type: "Contract", category: "Marketing", salary: "R18 000 – R24 000 / month", posted: "5 days ago", logo: "S", logoClass: "logo-teal", tags: ["Remote", "Writing", "Junior"], status: "Active", applicants: 29, verified: true },
  { id: "job-7", title: "Electrical Engineering Intern", company: "Cape Energy Co-op", location: "Cape Town, Western Cape", type: "Internship", category: "Engineering", salary: "R9 500 / month", posted: "1 week ago", logo: "C", logoClass: "logo-blue", tags: ["Internship", "No experience needed"], status: "Active", applicants: 17, lat: -33.9249, lon: 18.4241, verified: true, clientListing: true },
  { id: "job-8", title: "Office Administrator", company: "Northline Logistics", location: "Gqeberha, Eastern Cape", type: "Full-time", category: "Administration", salary: "R17 000 – R21 000 / month", posted: "1 week ago", logo: "N", logoClass: "logo-orange", tags: ["Entry level", "MS Office"], status: "Active", applicants: 11, lat: -33.9608, lon: 25.6022, verified: true }
];

const initialState = {
  jobs: initialJobs,
  applications: [
    { id: "app-1", jobId: "job-1", jobTitle: "Junior UX Designer", company: "Brightside Digital", date: "Nov 08, 2026", status: "In review", name: "Jordan Davis" },
    { id: "app-2", jobId: "job-2", jobTitle: "Software Developer Intern", company: "MobiTech", date: "Nov 06, 2026", status: "Interview", name: "Jordan Davis" }
  ],
  savedJobs: [],
  users: [
    { name: "Jordan Davis", email: "jordan.davis@email.com", role: "Job seeker", status: "Active" },
    { name: "Alex Morgan", email: "alex@northstar.example", role: "Employer", status: "Active" },
    { name: "Sam Lee", email: "sam.lee@email.com", role: "Job seeker", status: "Active" },
    { name: "Casey Taylor", email: "casey@sunday.example", role: "Employer", status: "Active" }
  ],
  companies: [
    { name: "Brightside Digital", website: "", industry: "Technology", status: "Verified" },
    { name: "MobiTech", website: "", industry: "Technology", status: "Verified" },
    { name: "Ubuntu Connect", website: "", industry: "Customer service", status: "Verified" },
    { name: "OpenField Finance", website: "", industry: "Finance", status: "Verified" },
    { name: "GoodDay Market", website: "", industry: "Retail", status: "Verified" },
    { name: "Small Hours Studio", website: "", industry: "Marketing", status: "Verified" },
    { name: "Cape Energy Co-op", website: "", industry: "Engineering", status: "Verified" },
    { name: "Northline Logistics", website: "", industry: "Logistics", status: "Verified" }
  ],
  feeds: [],
  resume: null
};

let state = loadState();
let activeView = "jobs";
let activeCategory = "All fields";
let activeType = "Any type";
let searchTerm = "";
let locationTerm = "";
let nearbyCoords = null;
let sortOrder = "relevant";
let activeJobId = null;
let toastTimer;

const root = document.getElementById("view-root");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalContent = document.getElementById("modal-content");

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return clone(initialState);
    const parsed = JSON.parse(stored);
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : clone(initialState.jobs),
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      savedJobs: Array.isArray(parsed.savedJobs) ? parsed.savedJobs : [],
      users: Array.isArray(parsed.users) ? parsed.users : clone(initialState.users),
      companies: Array.isArray(parsed.companies) ? parsed.companies : clone(initialState.companies),
      feeds: Array.isArray(parsed.feeds) ? parsed.feeds : [],
      resume: parsed.resume && typeof parsed.resume === "object" ? parsed.resume : null
    };
  } catch (error) {
    console.error("Could not load saved Workway data.", error);
    return clone(initialState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Could not save Workway data.", error);
    showToast("Changes could not be saved in this browser.");
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function safeURL(value, requireHttps = false) {
  try {
    const url = new URL(value);
    if (requireHttps ? url.protocol !== "https:" : !["http:", "https:"].includes(url.protocol)) return "";
    return url.href;
  } catch {
    return "";
  }
}

function showToast(message) {
  const region = document.getElementById("toast-region");
  region.innerHTML = `<div class="toast">${escapeHTML(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { region.innerHTML = ""; }, 3200);
}

function setView(view) {
  activeView = view;
  document.querySelectorAll("[data-view]").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view && item.classList.contains("nav-link"));
  });
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function heading(eyebrow, title, subtitle, action = "") {
  return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="heading-subtitle">${subtitle}</p></div>${action}</div>`;
}

function metricCard(label, value, note = "") {
  return `<article class="metric-card"><span class="metric-label">${label}</span><strong class="metric-value">${value}</strong>${note ? `<span class="metric-foot">${note}</span>` : ""}</article>`;
}

function render() {
  if (activeView === "jobs") root.innerHTML = renderJobs();
  if (activeView === "seeker") root.innerHTML = renderSeeker();
  if (activeView === "employer") root.innerHTML = renderEmployer();
  if (activeView === "admin") root.innerHTML = renderAdmin();
}

function distanceKm(a, b) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const dLat = radians(b.lat - a.lat);
  const dLon = radians(b.lon - a.lon);
  const value = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function postingAgeHours(job) {
  const value = String(job.posted || "").toLowerCase();
  if (/today|just added|just now|now/.test(value)) return 0;
  const relative = value.match(/(\d+)\s*(minute|hour|day|week|month)s?\s*ago/);
  if (relative) {
    const units = { minute: 1 / 60, hour: 1, day: 24, week: 168, month: 720 };
    return Number(relative[1]) * units[relative[2]];
  }
  const date = Date.parse(value);
  return Number.isNaN(date) ? Number.MAX_SAFE_INTEGER : Math.max(0, (Date.now() - date) / 3600000);
}

function renderJobs() {
  const activeJobs = state.jobs.filter((job) => job.status === "Active");
  const locationOptions = [...new Set(activeJobs.map((job) => job.location))];
  const filtered = activeJobs.filter((job) => {
    const haystack = [job.title, job.company, job.location, job.category, job.type, ...(job.tags || [])].join(" ").toLowerCase();
    const matchesText = !searchTerm || haystack.includes(searchTerm.toLowerCase());
    const matchesLocation = !locationTerm || job.location.toLowerCase().includes(locationTerm.toLowerCase());
    const matchesCategory = activeCategory === "All fields" || job.category === activeCategory;
    const matchesType = activeType === "Any type" || job.type === activeType;
    const matchesNearby = !nearbyCoords || job.location.toLowerCase().includes("remote")
      || (Number.isFinite(job.lat) && Number.isFinite(job.lon) && distanceKm(nearbyCoords, job) <= 100);
    return matchesText && matchesLocation && matchesCategory && matchesType && matchesNearby;
  });
  const sorted = [...filtered].sort((a, b) => sortOrder === "newest"
    ? postingAgeHours(a) - postingAgeHours(b)
    : state.jobs.indexOf(a) - state.jobs.indexOf(b));
  const categories = ["All fields", ...new Set(activeJobs.map((job) => job.category))];
  const types = ["Any type", "Full-time", "Part-time", "Contract", "Internship", "Graduate"];
  return `
    <section class="search-hero">
      <div class="hero-copy"><span class="hero-kicker"><span class="live-dot"></span> A better way to find your next move</span>
        <h1>Find a job that<br><span>fits your life.</span></h1>
        <p>Real opportunities, close to home. Search local jobs, internships and starter roles — all in one place.</p>
      </div>
      <form class="hero-search" id="search-form">
        <label class="hero-search-field"><span class="field-icon">⌕</span><span class="field-copy"><span>What are you looking for?</span><input id="search-keyword" aria-label="Job title, company, or skill" placeholder="Job title, skill or company" value="${escapeHTML(searchTerm)}"></span></label>
        <label class="hero-search-field location-search-field"><span class="field-icon">⌖</span><span class="field-copy"><span>Where do you want to work?</span><input id="search-location" list="location-options" aria-label="City or province" placeholder="City, province or remote" value="${escapeHTML(locationTerm)}"></span></label>
        <button class="nearby-button" type="button" id="use-location" title="Find jobs within 100 km">◎ <span>Near me</span></button>
        <button class="search-submit" type="submit">Search jobs <span>→</span></button>
        <datalist id="location-options">${locationOptions.map((location) => `<option value="${escapeHTML(location)}"></option>`).join("")}</datalist>
      </form>
      <div class="popular-searches"><span>Popular:</span>${["Internship", "No experience", "Remote", "Graduate"].map((term) => `<button type="button" data-quick-search="${term}">${term}</button>`).join("")}</div>
      <div class="hero-trust"><span>✓</span> Free for job seekers <span>·</span> Verified employers <span>·</span> Apply in minutes</div>
    </section>

    <section class="welcome-strip">
      <div class="welcome-icon">✦</div><div><strong>New to job hunting? You’re in the right place.</strong><span>Upload your CV once, then apply to jobs with a few clicks.</span></div>
      <button class="secondary-button" data-view="seeker">Set up my profile <span>→</span></button>
    </section>

    <div class="results-heading">
      <div><p class="eyebrow">MADE FOR YOUR NEXT STEP</p><h2>Jobs picked for you</h2><p class="results-subtitle">${nearbyCoords ? "Showing jobs within 100 km, plus remote roles." : locationTerm ? `Showing opportunities near ${escapeHTML(locationTerm)}.` : "Start with a location, or explore opportunities across South Africa."}</p></div>
      <div class="results-tools"><span class="results-count"><strong>${sorted.length}</strong> jobs</span><label class="sort-select">Sort <select id="sort-order"><option value="relevant" ${sortOrder === "relevant" ? "selected" : ""}>Most relevant</option><option value="newest" ${sortOrder === "newest" ? "selected" : ""}>Recently posted</option></select></label></div>
    </div>

    <div class="jobs-layout">
      <aside class="filter-panel">
        <div class="filter-head"><h3>Filters</h3><button class="text-button" id="clear-filters">Reset</button></div>
        <label class="filter-label" for="category-filter">Job category</label>
        <select class="filter-select" id="category-filter">${categories.map((category) => `<option ${activeCategory === category ? "selected" : ""}>${escapeHTML(category)}</option>`).join("")}</select>
        <label class="filter-label" for="type-filter">Employment type</label>
        <select class="filter-select" id="type-filter">${types.map((type) => `<option ${activeType === type ? "selected" : ""}>${type}</option>`).join("")}</select>
        <div class="filter-divider"></div>
        <p class="filter-note"><span>✦</span> <strong>Good to know</strong><br>Internships and entry-level roles are welcome here. No experience? No problem.</p>
      </aside>
      <section class="job-list" aria-label="Job listings">
        ${sorted.length ? sorted.map(renderJobCard).join("") : `<div class="empty-state"><div class="empty-symbol">⌕</div><strong>No jobs found in this search</strong><p>Try a nearby city, remove a filter, or browse all current roles.</p><button class="secondary-button" id="clear-filters">Show all jobs</button></div>`}
      </section>
      <aside class="right-rail">
        <section class="rail-card cv-promo"><div class="rail-icon">↥</div><p class="rail-eyebrow">YOUR PROFILE</p><h3>One CV.<br>More possibilities.</h3><p>Upload your CV once and make applying easier every time.</p><button class="primary-button" data-view="seeker">${state.resume ? "View my CV" : "Upload my CV"} <span>→</span></button></section>
        <section class="rail-card employer-promo"><span class="partner-label">HIRING?</span><h3>Meet your next great hire.</h3><p>Reach local talent and manage every application in one place.</p><button class="text-button" data-view="employer">Post a job for free →</button></section>
        <p class="privacy-note">Your CV is private and only shared when you apply.</p>
      </aside>
    </div>`;
}

function renderJobCard(job) {
  const saved = state.savedJobs.includes(job.id);
  const applyURL = safeURL(job.applicationUrl);
  return `<article class="job-card">
    <div class="job-card-top"><div class="company-logo ${escapeHTML(job.logoClass || "logo-blue")}">${escapeHTML(job.logo || job.company.slice(0, 1))}</div>
      <div class="job-main"><div class="job-title-row"><h3 class="job-title">${escapeHTML(job.title)}</h3>${job.verified ? `<span class="verified-badge" title="Verified employer">✓ Verified</span>` : ""}</div>
        <div class="company-name">${escapeHTML(job.company)} <span class="meta-dot">·</span> ${escapeHTML(job.location)}</div></div>
      <button class="save-button ${saved ? "saved" : ""}" data-save="${escapeHTML(job.id)}" aria-label="${saved ? "Remove saved job" : "Save job"}">${saved ? "♥" : "♡"}</button>
    </div>
    <div class="job-meta"><span class="job-type">${escapeHTML(job.type)}</span><span>◷ ${escapeHTML(job.posted || "just now")}</span>${job.clientListing || job.sourceName ? `<span class="source-label">Client listing</span>` : ""}</div>
    <div class="job-tags">${(job.tags || []).slice(0, 4).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("")}</div>
    <div class="job-card-footer"><strong class="salary">${escapeHTML(job.salary || "Salary not listed")}</strong><div class="job-footer-right"><span>${job.applicants || 0} applicants</span><button class="apply-button" data-apply="${escapeHTML(job.id)}">View & apply <span>→</span></button></div></div>
  </article>`;
}

function renderSeeker() {
  const inReview = state.applications.filter((application) => application.status === "In review").length;
  const interviews = state.applications.filter((application) => application.status === "Interview").length;
  const applications = state.applications.length ? state.applications.map((application) => {
    const statusClass = application.status === "Interview" ? "status-interview" : application.status === "Declined" ? "status-declined" : "status-review";
    return `<div class="application-row"><div class="company-logo logo-blue">${escapeHTML(application.company.slice(0, 1))}</div><div class="application-info"><strong>${escapeHTML(application.jobTitle)}</strong><span>${escapeHTML(application.company)} · Applied ${escapeHTML(application.date)}</span></div><span class="status-pill ${statusClass}">${escapeHTML(application.status)}</span></div>`;
  }).join("") : `<div class="empty-state"><strong>Your first application is one search away.</strong><p>Find a role that feels right and apply with your saved CV.</p><button class="secondary-button" data-view="jobs">Find a job →</button></div>`;
  const resumeCard = state.resume
    ? `<div class="resume-file"><div class="file-icon">PDF</div><div class="resume-details"><strong>${escapeHTML(state.resume.name)}</strong><span>${formatBytes(state.resume.size)} · Uploaded ${escapeHTML(state.resume.date)}</span></div><button class="small-button delete" data-remove-resume>Remove</button></div>`
    : `<label class="upload-drop" for="resume-upload"><span class="upload-icon">↥</span><strong>Choose a CV to upload</strong><span>PDF, DOC or DOCX · up to 10 MB</span><span class="upload-choose">Browse files</span></label>`;
  return `
    ${heading("YOUR JOB SEARCH", "Your profile & applications", "Keep your CV ready, track your progress and pick up where you left off.")}
    <section class="profile-summary"><div class="avatar avatar-large">JD</div><div class="profile-summary-copy"><span class="profile-label">JOB SEEKER PROFILE</span><h2>Jordan Davis</h2><p>Johannesburg, Gauteng <span>·</span> Open to opportunities</p></div><button class="secondary-button" data-view="jobs">Browse jobs <span>→</span></button></section>
    <section class="metrics-grid seeker-metrics">${metricCard("Applications", state.applications.length)}${metricCard("In review", inReview)}${metricCard("Interviews", interviews)}${metricCard("Saved jobs", state.savedJobs.length)}</section>
    <div class="dashboard-columns">
      <section class="content-card"><div class="section-title-row"><div><h2>Application tracker</h2><p class="section-subtitle">A simple view of where things stand.</p></div><span class="results-count">${state.applications.length} total</span></div><div class="application-list">${applications}</div></section>
      <div>
        <section class="content-card"><div class="section-title-row"><div><h2>Your CV</h2><p class="section-subtitle">Keep it ready for quick applications.</p></div></div>
          <input class="visually-hidden" type="file" id="resume-upload" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
          ${resumeCard}<p class="privacy-note">Stored in this browser for this demo. Your file is not sent to a server.</p>
        </section>
        <section class="content-card"><div class="section-title-row"><div><h2>Saved jobs</h2><p class="section-subtitle">Roles you want to come back to.</p></div><span class="results-count">${state.savedJobs.length}</span></div>
          ${state.jobs.filter((job) => state.savedJobs.includes(job.id)).map((job) => `<div class="application-row"><div class="company-logo ${escapeHTML(job.logoClass || "logo-blue")}">${escapeHTML(job.logo || "W")}</div><div class="application-info"><strong>${escapeHTML(job.title)}</strong><span>${escapeHTML(job.company)} · ${escapeHTML(job.location)}</span></div><button class="text-button" data-apply="${escapeHTML(job.id)}">View</button></div>`).join("") || `<p class="section-subtitle">Tap the heart on a job to save it here.</p>`}
        </section>
      </div>
    </div>`;
}

function renderEmployer() {
  const employerJobs = state.jobs.filter((job) => job.createdBy === "you");
  const employerApplications = state.applications.filter((application) => employerJobs.some((job) => job.id === application.jobId));
  const active = employerJobs.filter((job) => job.status === "Active").length;
  const postButton = `<button class="primary-button" data-action="post-job">＋ Post a job</button>`;
  return `
    ${heading("EMPLOYER WORKSPACE", "A simpler way to find your people.", "Post jobs, connect your client feed and keep every applicant in one place.", postButton)}
    <section class="employer-welcome"><div><span class="partner-label">FOR EMPLOYERS</span><h2>Good people are closer than you think.</h2><p>Reach job seekers in your area — from experienced hires to first-time applicants.</p></div><div class="welcome-illustration">✳</div></section>
    <section class="metrics-grid employer-metrics">${metricCard("Active job posts", active, "Currently visible to candidates")}${metricCard("Applicants", employerApplications.length, "Across your listings")}${metricCard("Companies", state.companies.length, "In your employer directory")}${metricCard("Client feeds", state.feeds.length, "Connected job sources")}</section>
    <div class="section-title-row"><div><h2>Employer tools</h2><p class="section-subtitle">Manage the whole hiring journey from here.</p></div></div>
    <div class="employer-tools">
      <button class="tool-card" data-action="post-job"><span class="tool-icon">＋</span><strong>Create a job listing</strong><span>Publish a role for local candidates, graduates and interns.</span><span class="tool-link">Post a job →</span></button>
      <button class="tool-card" data-action="connect-feed"><span class="tool-icon">↗</span><strong>Import client jobs</strong><span>Connect a public JSON job feed to bring client opportunities into the portal.</span><span class="tool-link">Connect a feed →</span></button>
      <button class="tool-card" data-view="admin"><span class="tool-icon">▤</span><strong>Employer directory</strong><span>${state.companies.length} employer profiles are in the demo database.</span><span class="tool-link">Manage directory →</span></button>
    </div>
    <section class="content-card"><div class="section-title-row"><div><h2>Your job listings</h2><p class="section-subtitle">Pause, reopen or remove a role at any time.</p></div><span class="results-count">${employerJobs.length} listings</span></div>
      ${employerJobs.length ? `<div class="management-list">${employerJobs.map((job) => `<div class="management-row"><div class="company-logo logo-violet">${escapeHTML(job.logo || "Y")}</div><div class="management-main"><strong>${escapeHTML(job.title)}</strong><span>${escapeHTML(job.location)} · ${escapeHTML(job.type)} · ${job.applicants || 0} applicants</span></div><span class="status-pill ${job.status === "Active" ? "status-interview" : "status-review"}">${escapeHTML(job.status)}</span><div class="row-actions">${job.status === "Active" ? `<button class="small-button" data-toggle-job="${escapeHTML(job.id)}">Pause</button>` : `<button class="small-button" data-toggle-job="${escapeHTML(job.id)}">Reopen</button>`}<button class="small-button delete" data-delete-job="${escapeHTML(job.id)}">Delete</button></div></div>`).join("")}</div>` : `<div class="empty-state"><strong>No job posts yet</strong><p>Post your first role to meet job seekers near you.</p><button class="primary-button" data-action="post-job">Post your first job</button></div>`}
    </section>
    <section class="content-card"><div class="section-title-row"><div><h2>Applicant inbox</h2><p class="section-subtitle">Review candidates who applied to your own listings.</p></div><span class="results-count">${employerApplications.length} candidates</span></div>
      ${employerApplications.length ? `<div class="management-list">${employerApplications.map((application) => `<div class="management-row"><div class="avatar avatar-purple">${escapeHTML((application.name || "Candidate").split(" ").map((part) => part[0]).join("").slice(0, 2))}</div><div class="management-main"><strong>${escapeHTML(application.name || "Candidate")} · ${escapeHTML(application.jobTitle)}</strong><span>${escapeHTML(application.email || "")} · ${escapeHTML(application.date)}</span></div><span class="status-pill ${application.status === "Interview" ? "status-interview" : "status-review"}">${escapeHTML(application.status)}</span><div class="row-actions">${application.resumeFileId ? `<button class="small-button" data-download-resume="${escapeHTML(application.resumeFileId)}">Download CV</button>` : ""}<button class="small-button" data-review-app="${escapeHTML(application.id)}">${application.status === "Interview" ? "Move to review" : "Invite to interview"}</button></div></div>`).join("")}</div>` : `<div class="empty-state"><strong>No applicants yet</strong><p>Applications to your job listings will appear here.</p></div>`}
    </section>
    <section class="content-card"><div class="section-title-row"><div><h2>Connected client feeds</h2><p class="section-subtitle">Refresh to sync client listings. Public feeds must allow browser access (CORS) and return JSON.</p></div><button class="secondary-button" data-action="connect-feed">＋ Connect feed</button></div>
      ${state.feeds.length ? `<div class="management-list">${state.feeds.map((feed) => `<div class="management-row"><div class="tool-icon compact">↗</div><div class="management-main"><strong>${escapeHTML(feed.name)}</strong><span>${escapeHTML(feed.url)} · ${feed.imported || 0} jobs · Last synced ${escapeHTML(feed.lastSynced || "not yet")}</span></div><span class="status-pill status-interview">Connected</span><div class="row-actions"><button class="small-button" data-refresh-feed="${escapeHTML(feed.id)}">Refresh</button><button class="small-button delete" data-remove-feed="${escapeHTML(feed.id)}">Remove</button></div></div>`).join("")}</div>` : `<div class="empty-state"><strong>No client feeds connected</strong><p>Connect a public JSON feed to import up-to-date roles from your clients.</p></div>`}
    </section>
    <section class="content-card"><div class="section-title-row"><div><h2>Employer directory</h2><p class="section-subtitle">Companies represented in the marketplace.</p></div><span class="results-count">${state.companies.length} companies</span></div>
      <div class="company-directory">${state.companies.slice(0, 8).map((company) => `<div class="directory-row"><div class="company-logo logo-blue">${escapeHTML(company.name.slice(0, 1))}</div><div class="management-main"><strong>${escapeHTML(company.name)}</strong><span>${escapeHTML(company.industry || "Employer")}</span></div><span class="status-pill status-interview">${escapeHTML(company.status || "Active")}</span></div>`).join("") || `<div class="empty-state"><strong>Your employer directory is ready</strong><p>Company profiles are added as employers publish jobs.</p></div>`}</div>
    </section>`;
}

function renderAdmin() {
  const activeJobs = state.jobs.filter((job) => job.status === "Active");
  const pendingJobs = state.jobs.filter((job) => job.status === "Pending");
  const totalApplicants = state.jobs.reduce((total, job) => total + (job.applicants || 0), 0);
  return `
    ${heading("PLATFORM ADMIN", "Marketplace at a glance.", "Keep an eye on listings, employers and candidate activity.")}
    <section class="admin-grid">${metricCard("Registered users", state.users.length)}${metricCard("Active listings", activeJobs.length)}${metricCard("Employers", state.companies.length)}${metricCard("Applications", totalApplicants)}</section>
    <div class="admin-layout">
      <section class="content-card"><div class="section-title-row"><div><h2>Job listings</h2><p class="section-subtitle">Approve or remove marketplace listings.</p></div><span class="results-count">${state.jobs.length} total</span></div>
        ${state.jobs.length ? `<div class="management-list">${state.jobs.map((job) => `<div class="management-row"><div class="company-logo ${escapeHTML(job.logoClass || "logo-blue")}">${escapeHTML(job.logo || job.company.slice(0, 1))}</div><div class="management-main"><strong>${escapeHTML(job.title)}</strong><span>${escapeHTML(job.company)} · ${escapeHTML(job.location)}</span></div><span class="status-pill ${job.status === "Active" ? "status-interview" : job.status === "Pending" ? "status-review" : "status-declined"}">${escapeHTML(job.status)}</span><div class="row-actions">${job.status === "Pending" ? `<button class="small-button" data-approve-job="${escapeHTML(job.id)}">Approve</button>` : ""}<button class="small-button delete" data-delete-job="${escapeHTML(job.id)}">Remove</button></div></div>`).join("")}</div>` : `<div class="empty-state"><strong>No listings to manage</strong><p>New job posts will appear here.</p></div>`}
      </section>
      <aside class="content-card"><div class="section-title-row"><div><h2>Employer directory</h2><p class="section-subtitle">Company database</p></div></div>
        <div class="management-list">${state.companies.map((company) => `<div class="directory-row"><div class="company-logo logo-blue">${escapeHTML(company.name.slice(0, 1))}</div><div class="management-main"><strong>${escapeHTML(company.name)}</strong><span>${escapeHTML(company.industry || "Employer")}</span></div><span class="status-pill status-interview">${escapeHTML(company.status || "Verified")}</span></div>`).join("") || `<div class="empty-state"><strong>No employers yet</strong><p>Company profiles will appear when jobs are posted.</p></div>`}</div>
      </aside>
    </div>
    <section class="content-card"><div class="section-title-row"><div><h2>Members</h2><p class="section-subtitle">Manage seeker and employer access.</p></div><span class="results-count">${state.users.length} accounts</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>${state.users.map((user, index) => `<tr><td><div class="user-chip"><div class="avatar ${index % 2 ? "avatar-purple" : ""}">${escapeHTML(user.name.split(" ").map((part) => part[0]).join("").slice(0, 2))}</div><span>${escapeHTML(user.name)}<br><span class="member-email">${escapeHTML(user.email)}</span></span></div></td><td>${escapeHTML(user.role)}</td><td><span class="status-pill ${user.status === "Active" ? "status-interview" : "status-declined"}">${escapeHTML(user.status)}</span></td><td><button class="small-button" data-toggle-user="${escapeHTML(user.email)}">${user.status === "Active" ? "Suspend" : "Restore"}</button></td></tr>`).join("")}</tbody></table></div>
    </section>
    ${pendingJobs.length ? `<section class="content-card"><div class="section-title-row"><div><h2>Listings needing review</h2><p class="section-subtitle">Client and employer submissions awaiting approval.</p></div><span class="results-count">${pendingJobs.length} pending</span></div>${pendingJobs.map((job) => `<div class="moderation-item"><strong>${escapeHTML(job.title)}</strong><span>${escapeHTML(job.company)} · ${escapeHTML(job.location)}</span><div class="moderation-actions"><button class="small-button" data-approve-job="${escapeHTML(job.id)}">Approve</button><button class="small-button delete" data-delete-job="${escapeHTML(job.id)}">Reject</button></div></div>`).join("")}</section>` : ""}
    <p class="demo-disclaimer">Demo mode: data is stored in this browser only. Connect a backend before using real candidate or employer records.</p>`;
}

function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate() {
  return new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", year: "numeric" }).format(new Date());
}

function openModal(content) {
  modalContent.innerHTML = content;
  modalBackdrop.hidden = false;
  modalContent.querySelector("input, select, textarea, button")?.focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  modalContent.innerHTML = "";
  activeJobId = null;
}

function openApplyModal(jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return;
  activeJobId = jobId;
  const applyURL = safeURL(job.applicationUrl);
  const resumeOption = state.resume
    ? `<div class="saved-resume-choice"><span class="file-icon">CV</span><span><strong>${escapeHTML(state.resume.name)}</strong><small>Saved CV · ${formatBytes(state.resume.size)}</small></span><span class="status-pill status-interview">Ready</span></div>`
    : `<label class="upload-drop compact-upload" for="application-resume"><span class="upload-icon">↥</span><strong>Upload your CV to apply</strong><span>PDF, DOC or DOCX · up to 10 MB</span></label>`;
  openModal(`<p class="eyebrow">QUICK APPLICATION</p><h2 id="modal-title">Apply for ${escapeHTML(job.title)}</h2><p class="modal-intro">${escapeHTML(job.company)} · ${escapeHTML(job.location)} · ${escapeHTML(job.type)}</p>
    <form id="application-form"><div class="form-grid">
      <div class="form-field"><label for="applicant-name">Your name *</label><input id="applicant-name" name="name" required value="Jordan Davis" autocomplete="name"></div>
      <div class="form-field"><label for="applicant-email">Email address *</label><input id="applicant-email" name="email" type="email" required value="jordan.davis@email.com" autocomplete="email"></div>
      <div class="form-field full"><label>Your CV *</label>${resumeOption}<input class="visually-hidden" type="file" id="application-resume" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" ${state.resume ? "" : "required"}></div>
      <div class="form-field full"><label for="cover-note">A short note <span class="optional-label">Optional</span></label><textarea id="cover-note" name="note" placeholder="What interests you about this role?"></textarea></div>
    </div>
    ${applyURL ? `<div class="external-apply-note"><span>↗</span><span>This employer also accepts applications on their website.</span><a href="${escapeHTML(applyURL)}" target="_blank" rel="noopener noreferrer">Visit employer site</a></div>` : ""}
    <div class="form-footer"><span class="privacy-note">Your CV is shared with this employer only.</span><button class="primary-button" type="submit">Send application <span>→</span></button></div></form>`);
}

function openPostModal() {
  openModal(`<p class="eyebrow">EMPLOYER WORKSPACE</p><h2 id="modal-title">Post a job</h2><p class="modal-intro">Share the important details and help local candidates find the right role.</p>
    <form id="job-form"><div class="form-grid">
      <div class="form-field full"><label for="job-title-input">Job title *</label><input id="job-title-input" name="title" required placeholder="e.g. Junior Software Developer"></div>
      <div class="form-field"><label for="company-input">Company *</label><input id="company-input" name="company" required placeholder="Your company name"></div>
      <div class="form-field"><label for="location-input">Location *</label><input id="location-input" name="location" list="metros" required placeholder="City, province or Remote"><datalist id="metros">${metros.map((metro) => `<option value="${metro.name}, ${metro.province}"></option>`).join("")}</datalist></div>
      <div class="form-field"><label for="type-input">Employment type *</label><select id="type-input" name="type" required><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Graduate</option></select></div>
      <div class="form-field"><label for="category-input">Job category *</label><select id="category-input" name="category" required><option>Technology</option><option>Design</option><option>Engineering</option><option>Marketing</option><option>Customer service</option><option>Retail</option><option>Administration</option><option>Other</option></select></div>
      <div class="form-field"><label for="salary-input">Pay range</label><input id="salary-input" name="salary" placeholder="e.g. R20 000 / month"></div>
      <div class="form-field"><label for="tags-input">Skills / tags</label><input id="tags-input" name="tags" placeholder="Entry level, Excel, training"></div>
      <div class="form-field full"><label for="apply-url-input">Client application link <span class="optional-label">Optional</span></label><input id="apply-url-input" name="applicationUrl" type="url" placeholder="https://company.co.za/careers/role"></div>
      <div class="form-field full"><label for="description-input">About the role</label><textarea id="description-input" name="description" placeholder="What will the person do? Is training provided?"></textarea></div>
    </div><div class="form-footer"><span class="privacy-note">Listings are visible to job seekers right away.</span><button class="primary-button" type="submit">Publish listing <span>→</span></button></div></form>`);
}

function openFeedModal() {
  openModal(`<p class="eyebrow">CLIENT INTEGRATION</p><h2 id="modal-title">Connect a client job feed</h2><p class="modal-intro">Import current roles from a public JSON feed. The feed must allow browser requests (CORS) and contain a list of jobs.</p>
    <form id="feed-form"><div class="form-grid">
      <div class="form-field full"><label for="feed-name">Client or feed name *</label><input id="feed-name" name="name" required placeholder="e.g. CityTech careers"></div>
      <div class="form-field full"><label for="feed-url">Public JSON feed URL *</label><input id="feed-url" name="url" type="url" required placeholder="https://client.co.za/api/jobs"></div>
      <div class="feed-format-note"><strong>Expected fields</strong><span>title, company, location, type, category, salary, applicationUrl and tags. Jobs can also be added by employers above.</span></div>
    </div><div class="form-footer"><span class="privacy-note">Only public HTTPS feeds are supported in this demo.</span><button class="primary-button" type="submit">Import client jobs <span>→</span></button></div></form>`);
}

function openLocation() {
  const button = document.getElementById("use-location");
  if (!navigator.geolocation) {
    showToast("Location is unavailable. Enter your city to search nearby.");
    return;
  }
  button.disabled = true;
  button.innerHTML = "Finding you…";
  navigator.geolocation.getCurrentPosition((position) => {
    nearbyCoords = { lat: position.coords.latitude, lon: position.coords.longitude };
    locationTerm = "";
    render();
    showToast("Showing jobs near your location, including remote roles.");
  }, (error) => {
    console.warn("Location was not available.", error);
    showToast(error.code === error.PERMISSION_DENIED
      ? "Location permission was denied. Enter your city to search."
      : "Could not find your location. Enter your city to search.");
    button.disabled = false;
    button.innerHTML = "◎ <span>Near me</span>";
  }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
}

function openResumeDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser does not support secure local file storage."));
      return;
    }
    const request = indexedDB.open(RESUME_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(RESUME_STORE)) request.result.createObjectStore(RESUME_STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open private file storage."));
  });
}

async function storeResume(file, id = "profile") {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!allowedResumeExtensions.includes(extension)) throw new Error("Choose a PDF, DOC or DOCX file.");
  if (file.size > MAX_RESUME_SIZE) throw new Error("Your CV must be 10 MB or smaller.");
  if (file.size === 0) throw new Error("That file is empty. Choose another CV.");
  const database = await openResumeDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE, "readwrite");
    transaction.objectStore(RESUME_STORE).put({ id, name: file.name, type: file.type, size: file.size, blob: file, updatedAt: Date.now() });
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not save your CV."));
    transaction.onabort = () => reject(transaction.error || new Error("Saving your CV was cancelled."));
  });
  database.close();
  return { name: file.name, type: file.type, size: file.size, date: formatDate() };
}

async function removeStoredResume(id = "profile") {
  const database = await openResumeDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE, "readwrite");
    transaction.objectStore(RESUME_STORE).delete(id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not remove the saved CV."));
  });
  database.close();
}

async function getStoredResume(id) {
  const database = await openResumeDatabase();
  const record = await new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE, "readonly");
    const request = transaction.objectStore(RESUME_STORE).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not retrieve the candidate CV."));
  });
  database.close();
  return record;
}

function addOrUpdateCompany(name) {
  const existing = state.companies.find((company) => company.name.toLowerCase() === name.toLowerCase());
  if (!existing) state.companies.unshift({ name, website: "", industry: "Employer", status: "New" });
}

function normalizeFeedJob(input, feedName, feedIndex, feedId) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const title = String(input.title || input.jobTitle || "").trim();
  const company = String(input.company || input.employer || feedName).trim();
  const location = String(input.location || "").trim();
  if (!title || !company || !location) return null;
  const applicationUrl = input.applicationUrl || input.applyUrl || input.url || "";
  const sourceUrl = input.sourceUrl || "";
  const safeApplyURL = applicationUrl ? safeURL(String(applicationUrl)) : "";
  const safeSourceURL = sourceUrl ? safeURL(String(sourceUrl)) : "";
  const tags = Array.isArray(input.tags) ? input.tags : typeof input.tags === "string" ? input.tags.split(",") : [];
  const externalId = String(input.id || input.jobId || `${title}-${company}-${location}`)
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    id: `${feedId}-${externalId || feedIndex}`, title, company, location,
    type: String(input.type || "Full-time"), category: String(input.category || "Other"),
    salary: String(input.salary || "Salary not listed"), posted: String(input.posted || "just added"),
    logo: company.slice(0, 1).toUpperCase(), logoClass: "logo-teal",
    tags: tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 5),
    status: "Active", applicants: Number.isFinite(Number(input.applicants)) ? Number(input.applicants) : 0,
    applicationUrl: safeApplyURL, sourceUrl: safeSourceURL, sourceName: feedName,
    sourceFeedId: feedId, clientListing: true, verified: true
  };
}

async function syncClientFeed(feedName, rawFeedURL, existingFeedId = "") {
  const feedURL = safeURL(rawFeedURL, true);
  if (!feedName || !feedURL) throw new Error("Enter a feed name and a valid HTTPS URL.");
  const response = await fetch(feedURL, { headers: { Accept: "application/json" }, mode: "cors", credentials: "omit" });
  if (!response.ok) throw new Error(`The client feed returned HTTP ${response.status}.`);
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload.jobs) ? payload.jobs : null;
  if (!rows) throw new Error("The feed must return a JSON array or an object with a jobs array.");
  const feedId = existingFeedId || `feed-${Date.now()}`;
  const importedJobs = rows.map((row, index) => normalizeFeedJob(row, feedName, index, feedId)).filter(Boolean);
  if (!importedJobs.length) throw new Error("No usable jobs found. Each job needs a title, company and location.");
  const previousJobs = state.jobs.filter((job) => job.sourceFeedId === feedId);
  const updatedIds = new Set(importedJobs.map((job) => job.id));
  const updatedJobs = importedJobs.map((job) => {
    const previous = previousJobs.find((oldJob) => oldJob.id === job.id);
    return previous ? { ...job, applicants: previous.applicants || 0, status: previous.status === "Paused" ? "Paused" : "Active" } : job;
  });
  const expiredJobs = previousJobs
    .filter((job) => !updatedIds.has(job.id))
    .map((job) => ({ ...job, status: "Expired" }));
  state.jobs = [...state.jobs.filter((job) => job.sourceFeedId !== feedId), ...updatedJobs, ...expiredJobs];
  const existingFeed = state.feeds.find((feed) => feed.id === feedId);
  const feedRecord = {
    id: feedId, name: feedName, url: feedURL, imported: importedJobs.length,
    checkedAt: Date.now(), lastSynced: formatDate()
  };
  state.feeds = existingFeed
    ? state.feeds.map((feed) => feed.id === feedId ? feedRecord : feed)
    : [feedRecord, ...state.feeds];
  importedJobs.forEach((job) => addOrUpdateCompany(job.company));
  saveState();
  return importedJobs.length;
}

async function importClientFeed(form) {
  const formData = new FormData(form);
  const feedName = String(formData.get("name")).trim();
  const feedURL = String(formData.get("url")).trim();
  const importedCount = await syncClientFeed(feedName, feedURL);
  closeModal();
  setView("employer");
  showToast(`${importedCount} ${importedCount === 1 ? "job" : "jobs"} synced from ${feedName}.`);
}

async function refreshClientFeed(feedId, button) {
  const feed = state.feeds.find((item) => item.id === feedId);
  if (!feed) return;
  button.disabled = true;
  button.textContent = "Syncing…";
  try {
    const importedCount = await syncClientFeed(feed.name, feed.url, feed.id);
    render();
    showToast(`${importedCount} ${importedCount === 1 ? "job" : "jobs"} synced from ${feed.name}.`);
  } catch (error) {
    console.error("Could not refresh client job feed.", error);
    showToast(error.message || "Could not refresh this client feed.");
    button.disabled = false;
    button.textContent = "Refresh";
  }
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.dataset.view) {
    event.preventDefault();
    setView(target.dataset.view);
    return;
  }
  if (target.dataset.quickSearch) {
    searchTerm = target.dataset.quickSearch;
    nearbyCoords = null;
    locationTerm = "";
    render();
    document.getElementById("search-keyword").focus();
    return;
  }
  if (target.id === "use-location") return openLocation();
  if (target.dataset.apply) {
    const job = state.jobs.find((item) => item.id === target.dataset.apply);
    const applicationURL = job && safeURL(job.applicationUrl);
    if (applicationURL) {
      window.location.assign(applicationURL);
      return;
    }
    return openApplyModal(target.dataset.apply);
  }
  if (target.dataset.action === "post-job") return openPostModal();
  if (target.dataset.action === "connect-feed") return openFeedModal();
  if (target.dataset.save) {
    const id = target.dataset.save;
    state.savedJobs = state.savedJobs.includes(id) ? state.savedJobs.filter((savedId) => savedId !== id) : [...state.savedJobs, id];
    saveState();
    render();
    showToast(state.savedJobs.includes(id) ? "Job saved to your list." : "Job removed from saved jobs.");
    return;
  }
  if (target.dataset.toggleJob) {
    const job = state.jobs.find((item) => item.id === target.dataset.toggleJob);
    if (!job) return;
    job.status = job.status === "Active" ? "Paused" : "Active";
    saveState();
    render();
    showToast(`Listing ${job.status.toLowerCase()}.`);
    return;
  }
  if (target.dataset.deleteJob) {
    const job = state.jobs.find((item) => item.id === target.dataset.deleteJob);
    if (!job || !window.confirm(`Remove "${job.title}" from the marketplace?`)) return;
    state.jobs = state.jobs.filter((item) => item.id !== job.id);
    state.savedJobs = state.savedJobs.filter((id) => id !== job.id);
    saveState();
    render();
    showToast("Job listing removed.");
    return;
  }
  if (target.dataset.approveJob) {
    const job = state.jobs.find((item) => item.id === target.dataset.approveJob);
    if (!job) return;
    job.status = "Active";
    saveState();
    render();
    showToast("Job listing approved.");
    return;
  }
  if (target.dataset.reviewApp) {
    const application = state.applications.find((item) => item.id === target.dataset.reviewApp);
    if (!application) return;
    application.status = application.status === "Interview" ? "In review" : "Interview";
    saveState();
    render();
    showToast(`Application moved to ${application.status.toLowerCase()}.`);
    return;
  }
  if (target.dataset.downloadResume) {
    try {
      const resume = await getStoredResume(target.dataset.downloadResume);
      if (!resume || !(resume.blob instanceof Blob)) throw new Error("The CV file is not available in this browser.");
      const downloadURL = URL.createObjectURL(resume.blob);
      const link = document.createElement("a");
      link.href = downloadURL;
      link.download = resume.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(downloadURL), 1000);
    } catch (error) {
      console.error("Could not download the applicant CV.", error);
      showToast(error.message || "Could not download this CV.");
    }
    return;
  }
  if (target.dataset.toggleUser) {
    const user = state.users.find((item) => item.email === target.dataset.toggleUser);
    if (!user) return;
    user.status = user.status === "Active" ? "Suspended" : "Active";
    saveState();
    render();
    showToast(`Account ${user.status.toLowerCase()}.`);
    return;
  }
  if (target.dataset.removeFeed) {
    const feed = state.feeds.find((item) => item.id === target.dataset.removeFeed);
    if (!feed || !window.confirm(`Disconnect the ${feed.name} feed? Existing imported jobs will remain.`)) return;
    state.feeds = state.feeds.filter((item) => item.id !== feed.id);
    saveState();
    render();
    showToast("Client feed disconnected.");
    return;
  }
  if (target.dataset.refreshFeed) {
    await refreshClientFeed(target.dataset.refreshFeed, target);
    return;
  }
  if (target.hasAttribute("data-remove-resume")) {
    try {
      await removeStoredResume("profile");
      state.resume = null;
      saveState();
      render();
      showToast("Saved CV removed from this browser.");
    } catch (error) {
      console.error("Could not remove the saved CV.", error);
      showToast(error.message || "Could not remove your CV.");
    }
    return;
  }
  if (target.id === "clear-filters") {
    searchTerm = "";
    locationTerm = "";
    nearbyCoords = null;
    activeCategory = "All fields";
    activeType = "Any type";
    sortOrder = "relevant";
    render();
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (form.id === "search-form") {
    event.preventDefault();
    searchTerm = document.getElementById("search-keyword").value.trim();
    locationTerm = document.getElementById("search-location").value.trim();
    nearbyCoords = null;
    render();
    return;
  }
  if (form.id === "application-form") {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const fileInput = document.getElementById("application-resume");
      let resume = state.resume;
      let resumeFileId = "profile";
      if (fileInput?.files?.[0]) {
        resumeFileId = `application-${activeJobId}-${Date.now()}`;
        resume = await storeResume(fileInput.files[0], resumeFileId);
      }
      if (!resume) {
        showToast("Upload a CV or add one to your profile before applying.");
        submitButton.disabled = false;
        return;
      }
      const job = state.jobs.find((item) => item.id === activeJobId);
      if (!job) throw new Error("This job is no longer available.");
      const formData = new FormData(form);
      state.applications.unshift({
        id: `app-${Date.now()}`, jobId: job.id, jobTitle: job.title, company: job.company,
        date: formatDate(), status: "In review",
        name: String(formData.get("name")).trim(), email: String(formData.get("email")).trim(),
        note: String(formData.get("note")).trim(), resume: resume.name, resumeFileId
      });
      job.applicants = (job.applicants || 0) + 1;
      saveState();
      closeModal();
      render();
      showToast("Application sent. Good luck with your next step!");
    } catch (error) {
      console.error("Could not complete the application.", error);
      showToast(error.message || "Could not send your application.");
      submitButton.disabled = false;
    }
    return;
  }
  if (form.id === "job-form") {
    event.preventDefault();
    const formData = new FormData(form);
    const title = String(formData.get("title")).trim();
    const company = String(formData.get("company")).trim();
    const applicationUrlValue = String(formData.get("applicationUrl")).trim();
    const applicationUrl = applicationUrlValue ? safeURL(applicationUrlValue) : "";
    if (applicationUrlValue && !applicationUrl) {
      document.getElementById("apply-url-input").setCustomValidity("Use a valid http or https link.");
      document.getElementById("apply-url-input").reportValidity();
      return;
    }
    const location = String(formData.get("location")).trim();
    const metro = metros.find((item) => location.toLowerCase().includes(item.name.toLowerCase()));
    const job = {
      id: `job-${Date.now()}`, title, company, location, type: String(formData.get("type")),
      category: String(formData.get("category")), salary: String(formData.get("salary")).trim() || "Salary not listed",
      tags: String(formData.get("tags")).split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 5),
      description: String(formData.get("description")).trim(), applicationUrl,
      posted: "Just added", logo: company.slice(0, 1).toUpperCase(), logoClass: "logo-violet",
      status: "Active", employer: company, createdBy: "you", applicants: 0, verified: false,
      ...(metro ? { lat: metro.lat, lon: metro.lon } : {})
    };
    state.jobs.unshift(job);
    addOrUpdateCompany(company);
    saveState();
    closeModal();
    render();
    showToast("Your listing is live and ready for applications.");
    return;
  }
  if (form.id === "feed-form") {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Connecting…";
    try {
      await importClientFeed(form);
    } catch (error) {
      console.error("Could not import client job feed.", error);
      showToast(error.message || "Could not connect to that job feed.");
      submitButton.disabled = false;
      submitButton.innerHTML = "Import client jobs <span>→</span>";
    }
  }
});

document.addEventListener("change", async (event) => {
  const target = event.target;
  if (target.id === "category-filter") {
    activeCategory = target.value;
    render();
  } else if (target.id === "type-filter") {
    activeType = target.value;
    render();
  } else if (target.id === "sort-order") {
    sortOrder = target.value;
    render();
  } else if (target.id === "resume-upload" || target.id === "application-resume") {
    const file = target.files?.[0];
    if (!file) return;
    try {
      const metadata = await storeResume(file);
      if (target.id === "resume-upload") {
        state.resume = metadata;
        saveState();
        render();
        showToast("Your CV is saved and ready for quick applications.");
      } else {
        state.resume = metadata;
        saveState();
        const label = modalContent.querySelector(".compact-upload");
        if (label) label.outerHTML = `<div class="saved-resume-choice"><span class="file-icon">CV</span><span><strong>${escapeHTML(file.name)}</strong><small>${formatBytes(file.size)} · ready to attach</small></span><span class="status-pill status-interview">Ready</span></div>`;
      }
    } catch (error) {
      console.error("Could not save the selected CV.", error);
      showToast(error.message || "Could not save this CV.");
      target.value = "";
    }
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "apply-url-input") event.target.setCustomValidity("");
});

document.getElementById("modal-close").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
});

render();
