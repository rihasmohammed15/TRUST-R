/**
 * script.js
 * ------------------------------------------------------------------
 * Powers the student-facing homepage (index.html):
 *  - search by full name (Enter key or button)
 *  - grade / pass-fail calculation via data-layer.js
 *  - rendering the result card
 *  - dark mode toggle, print, and "download as PDF"
 * ------------------------------------------------------------------
 */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.APP_CONFIG || {};

  // ---- Branding from config ----
  document.title = cfg.portalTitle || document.title;
  const academyNameLabel = document.getElementById("academyNameLabel");
  const footerAcademyName = document.getElementById("footerAcademyName");
  const subtitleLabel = document.getElementById("subtitleLabel");
  if (academyNameLabel) academyNameLabel.textContent = cfg.academyName || "Academy";
  if (footerAcademyName) footerAcademyName.textContent = cfg.academyName || "Academy";
  if (subtitleLabel && cfg.portalSubtitle) subtitleLabel.textContent = cfg.portalSubtitle;
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- Dark mode ----
  const darkToggle = document.getElementById("darkToggle");
  const THEME_KEY = "chem_portal_theme";
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      darkToggle.textContent = "☀️";
    } else {
      document.documentElement.removeAttribute("data-theme");
      darkToggle.textContent = "🌙";
    }
  }
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  darkToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  // ---- Elements ----
  const form = document.getElementById("searchForm");
  const input = document.getElementById("indexNumber");
  const nameField = document.getElementById("nameField");
  const searchBtn = document.getElementById("searchBtn");
  const notFound = document.getElementById("notFound");
  const notFoundDefaultText = notFound.textContent;
  const heroSection = document.getElementById("heroSection");
  const resultWrap = document.getElementById("resultWrap");
  const newSearchBtn = document.getElementById("newSearchBtn");
  const printBtn = document.getElementById("printBtn");
  const downloadBtn = document.getElementById("downloadBtn");

  function showError(show) {
    nameField.classList.toggle("has-error", show);
  }

  function setLoading(loading) {
    searchBtn.classList.toggle("loading", loading);
    searchBtn.disabled = loading;
  }

  function renderResult(student) {
    const pending = !window.DataLayer.hasMarks(student.marks);
    const marks = pending ? null : Number(student.marks);
    const grade = pending ? null : window.DataLayer.calcGrade(marks);
    const result = window.DataLayer.calcResult(pending ? null : marks);
    const isPass = result === "PASS";
    const statusClass = pending ? "pending" : (isPass ? "pass" : "fail");

    document.getElementById("rStudentName").textContent = student.name;
    document.getElementById("rMeta").textContent = pending
      ? "Registered \u2014 awaiting examination results"
      : `${student.exam || "Examination"} \u00b7 ${window.DataLayer.formatDate(student.date)}`;

    const pill = document.getElementById("rStatusPill");
    pill.textContent = result;
    pill.className = "status-pill " + statusClass;

    document.getElementById("rName").textContent = student.name;
    document.getElementById("rIndex").textContent = student.index_number || "\u2014";
    document.getElementById("rNic").textContent = student.nic || "\u2014";
    document.getElementById("rBatch").textContent = student.batch || "\u2014";
    document.getElementById("rExam").textContent = pending ? "\u2014" : (student.exam || "\u2014");
    document.getElementById("rDate").textContent = pending ? "\u2014" : window.DataLayer.formatDate(student.date);

    document.getElementById("tMarks").textContent = pending ? "\u2014" : `${marks} / 100`;
    document.getElementById("tGrade").textContent = pending ? "\u2014" : grade;
    const chip = document.getElementById("tChip");
    chip.textContent = result;
    chip.className = "chip " + statusClass;

    const tile = document.getElementById("elementTile");
    tile.setAttribute("data-grade", pending ? "PENDING" : grade);
    document.getElementById("elMarks").textContent = pending ? "?" : marks;
    document.getElementById("elGrade").textContent = pending ? "\u23F3" : grade;

    const rPercent = document.getElementById("rPercent");
    rPercent.textContent = pending ? "Pending" : `${marks}%`;
    rPercent.className = "big-percent " + statusClass;
    document.getElementById("rTotal").textContent = pending ? "\u2014" : `${marks} / 100`;
    document.getElementById("rOverall").textContent = result;

    const pendingNotice = document.getElementById("pendingNotice");
    if (pendingNotice) pendingNotice.style.display = pending ? "block" : "none";

    heroSection.style.display = "none";
    resultWrap.classList.add("show");
    resultWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function performSearch() {
    const query = input.value.trim();
    notFound.classList.remove("show");
    notFound.textContent = notFoundDefaultText;

    if (!window.DataLayer.isValidIndexOrNIC(query)) {
      showError(true);
      input.focus();
      return;
    }
    showError(false);
    setLoading(true);

    try {
      const students = await window.DataLayer.loadStudents();
      const student = window.DataLayer.findStudentByIndexOrNIC(students, query);
      setLoading(false);

      if (student) {
        renderResult(student);
      } else {
        notFound.classList.add("show");
      }
    } catch (err) {
      console.error("Could not load results:", err);
      setLoading(false);
      notFound.textContent = "Could not reach the results server. Please check your internet connection and try again.";
      notFound.classList.add("show");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    performSearch();
  });

  // Only allow digits to be typed, and cap at 12 characters
  // (5 for an Index Number, 12 for a NIC Number).
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 12);
    showError(false);
  });

  newSearchBtn.addEventListener("click", () => {
    resultWrap.classList.remove("show");
    heroSection.style.display = "";
    input.value = "";
    notFound.classList.remove("show");
    input.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  printBtn.addEventListener("click", () => window.print());

  // "Download as PDF" — uses the browser's built-in print-to-PDF via
  // the print dialog, which works completely offline with no extra
  // libraries. Most browsers let you choose "Save as PDF" as the
  // printer destination.
  downloadBtn.addEventListener("click", () => {
    window.print();
  });
});
