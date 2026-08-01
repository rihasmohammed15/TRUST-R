/**
 * register.js
 * ------------------------------------------------------------------
 * Powers register.html: lets a student add themselves to the results
 * system ahead of time, so the admin only has to fill in marks later
 * rather than creating every student record by hand.
 *
 * A self-registered student is saved with marks left empty, which
 * script.js / data-layer.js treat as "Result Pending" until an admin
 * edits the record to add an exam, date, and marks.
 * ------------------------------------------------------------------
 */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.APP_CONFIG || {};

  // ---- Branding from config (shared with index.html) ----
  const academyNameLabel = document.getElementById("academyNameLabel");
  const footerAcademyName = document.getElementById("footerAcademyName");
  if (academyNameLabel) academyNameLabel.textContent = cfg.academyName || "Academy";
  if (footerAcademyName) footerAcademyName.textContent = cfg.academyName || "Academy";
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- Dark mode (shared behaviour with the rest of the portal) ----
  const darkToggle = document.getElementById("darkToggle");
  const THEME_KEY = "chem_portal_theme";
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      darkToggle.textContent = "\u2600\uFE0F";
    } else {
      document.documentElement.removeAttribute("data-theme");
      darkToggle.textContent = "\uD83C\uDF19";
    }
  }
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  darkToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  // ---- Populate batch dropdown from config ----
  const batchSelect = document.getElementById("rgBatch");
  const batches = Array.isArray(cfg.batches) && cfg.batches.length ? cfg.batches : ["2026", "2027", "Repeaters"];
  batchSelect.innerHTML = batches.map((b) => `<option value="${b}">${b}</option>`).join("");

  // ---- Elements ----
  const form = document.getElementById("registerForm");
  const formCard = document.getElementById("registerFormCard");
  const successCard = document.getElementById("registerSuccessCard");
  const submitBtn = document.getElementById("registerBtn");
  const errorBox = document.getElementById("registerError");

  const rgName = document.getElementById("rgName");
  const rgIndex = document.getElementById("rgIndex");
  const rgNic = document.getElementById("rgNic");

  // Only allow digits, capped at 5/12 characters respectively.
  rgIndex.addEventListener("input", () => {
    rgIndex.value = rgIndex.value.replace(/\D/g, "").slice(0, 5);
  });
  rgNic.addEventListener("input", () => {
    rgNic.value = rgNic.value.replace(/\D/g, "").slice(0, 12);
  });

  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.add("show");
  }
  function clearError() {
    errorBox.classList.remove("show");
    errorBox.textContent = "";
  }

  function setLoading(loading) {
    submitBtn.classList.toggle("loading", loading);
    submitBtn.disabled = loading;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const name = rgName.value.trim();
    const indexNumber = rgIndex.value.trim();
    const nic = rgNic.value.trim();
    const batch = batchSelect.value;

    if (!name) {
      showError("Please enter your full name.");
      rgName.focus();
      return;
    }
    if (!window.DataLayer.isValidNIC(nic)) {
      showError("NIC Number is required and must be exactly 12 digits.");
      rgNic.focus();
      return;
    }
    if (indexNumber && !window.DataLayer.isValidIndexNumber(indexNumber)) {
      showError("Index Number must be exactly 5 digits (or leave it blank).");
      rgIndex.focus();
      return;
    }

    setLoading(true);
    try {
      const students = await window.DataLayer.loadStudents();

      const nicClash = window.DataLayer.findStudentByNIC(students, nic);
      if (nicClash) {
        showError(`That NIC Number is already registered. If this is you, contact your teacher to check your details; otherwise, double-check the number.`);
        setLoading(false);
        return;
      }
      if (indexNumber) {
        const indexClash = window.DataLayer.findStudentByIndexNumber(students, indexNumber);
        if (indexClash) {
          showError(`Index Number ${indexNumber} is already registered under a different NIC Number. Please check and try again.`);
          setLoading(false);
          return;
        }
      }

      const newRecord = {
        index_number: indexNumber,
        nic: nic,
        name: name,
        batch: batch,
        exam: "",
        date: "",
        marks: null
      };

      await window.DataLayer.saveStudents([...students, newRecord]);

      document.getElementById("successIndex").textContent = indexNumber || nic;
      document.getElementById("successIndexLabel").textContent = indexNumber ? "Your Index Number" : "Your NIC Number";
      document.getElementById("successName").textContent = name;
      formCard.style.display = "none";
      successCard.style.display = "block";
      successCard.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      console.error("Registration failed:", err);
      showError("Could not save your registration. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  });

  const registerAnotherBtn = document.getElementById("registerAnotherBtn");
  if (registerAnotherBtn) {
    registerAnotherBtn.addEventListener("click", () => {
      form.reset();
      batchSelect.innerHTML = batches.map((b) => `<option value="${b}">${b}</option>`).join("");
      clearError();
      successCard.style.display = "none";
      formCard.style.display = "block";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
