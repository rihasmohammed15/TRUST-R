/**
 * admin.js
 * ------------------------------------------------------------------
 * Powers admin.html: login gate, add/edit/delete students, marks
 * updates, search, JSON export/import, and Cloud Sync setup. All
 * data operations go through window.DataLayer (data-layer.js) so the
 * student portal and admin dashboard always agree on grading +
 * storage rules.
 * ------------------------------------------------------------------
 */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.APP_CONFIG || {};
  const SESSION_KEY = "chem_portal_admin_session";

  // ---- Elements ----
  const loginScreen = document.getElementById("loginScreen");
  const dashboardScreen = document.getElementById("dashboardScreen");
  const loginForm = document.getElementById("loginForm");
  const loginUser = document.getElementById("loginUser");
  const loginPass = document.getElementById("loginPass");
  const loginError = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");

  const tableBody = document.getElementById("tableBody");
  const emptyState = document.getElementById("emptyState");
  const tableSearch = document.getElementById("tableSearch");
  const addBtn = document.getElementById("addBtn");
  const exportBtn = document.getElementById("exportBtn");
  const importInput = document.getElementById("importInput");

  const modalOverlay = document.getElementById("modalOverlay");
  const modalTitle = document.getElementById("modalTitle");
  const studentForm = document.getElementById("studentForm");
  const cancelModalBtn = document.getElementById("cancelModalBtn");
  const editingOriginalName = document.getElementById("editingOriginalName");
  const saveStudentBtn = document.getElementById("saveStudentBtn");

  const fName = document.getElementById("fName");
  const fIndex = document.getElementById("fIndex");
  const fNic = document.getElementById("fNic");
  const fBatch = document.getElementById("fBatch");
  const fExam = document.getElementById("fExam");
  const fDate = document.getElementById("fDate");
  const fMarks = document.getElementById("fMarks");

  const cloudSyncStatus = document.getElementById("cloudSyncStatus");
  const enableCloudSyncBtn = document.getElementById("enableCloudSyncBtn");
  const cloudSyncUrlBox = document.getElementById("cloudSyncUrlBox");
  const cloudSyncUrlInput = document.getElementById("cloudSyncUrlInput");
  const copyCloudUrlBtn = document.getElementById("copyCloudUrlBtn");

  // Only allow digits in the index number field, capped at 5 characters.
  fIndex.addEventListener("input", () => {
    fIndex.value = fIndex.value.replace(/\D/g, "").slice(0, 5);
  });

  // Only allow digits in the NIC number field, capped at 12 characters.
  fNic.addEventListener("input", () => {
    fNic.value = fNic.value.replace(/\D/g, "").slice(0, 12);
  });

  // ---- Dark mode (shared behaviour with student portal) ----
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

  // ---- Login / session handling ----
  function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  }

  function showDashboard() {
    loginScreen.style.display = "none";
    dashboardScreen.style.display = "block";
    updateCloudSyncStatus();
    renderTable();
  }

  function showLogin() {
    loginScreen.style.display = "flex";
    dashboardScreen.style.display = "none";
  }

  if (isLoggedIn()) showDashboard(); else showLogin();

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = loginUser.value.trim();
    const p = loginPass.value;
    const validUser = cfg.adminUsername || "admin";
    const validPass = cfg.adminPassword || "admin123";

    if (u === validUser && p === validPass) {
      sessionStorage.setItem(SESSION_KEY, "1");
      loginError.classList.remove("show");
      loginForm.reset();
      showDashboard();
    } else {
      loginError.classList.add("show");
    }
  });

  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
  });

  // ---- Cloud Sync status + one-time setup ----
  function updateCloudSyncStatus() {
    if (window.DataLayer.isCloudSyncEnabled()) {
      cloudSyncStatus.textContent = "On \u2014 results are shared across every device that opens this file.";
      cloudSyncStatus.style.color = "var(--pass)";
      enableCloudSyncBtn.style.display = "none";
    } else {
      cloudSyncStatus.textContent = "Off \u2014 results are only saved on this device/browser.";
      cloudSyncStatus.style.color = "var(--muted)";
      enableCloudSyncBtn.style.display = "";
    }
  }

  enableCloudSyncBtn.addEventListener("click", async () => {
    const confirmed = window.confirm(
      "This creates a shared online store (via jsonbin.io) pre-loaded with your current results.\n\n" +
      "You'll need a free jsonbin.io API key (sign up at jsonbin.io, then copy your \"X-MASTER-KEY\" " +
      "from the API Keys page). Anyone with that key and the resulting Bin ID can read or change the " +
      "data, so keep them reasonably private.\n\nContinue?"
    );
    if (!confirmed) return;

    const apiKey = window.prompt(
      "Paste your jsonbin.io API key (X-MASTER-KEY).\n\n" +
      "Don't have one? Go to jsonbin.io, create a free account, open the \"API Keys\" page, " +
      "and copy the Master Key shown there.\n\nAPI Key:"
    );
    if (!apiKey || !apiKey.trim()) {
      window.alert("Cloud Sync setup was cancelled -- a jsonbin.io API key is required.");
      return;
    }

    enableCloudSyncBtn.disabled = true;
    enableCloudSyncBtn.textContent = "Creating\u2026";
    try {
      const current = await window.DataLayer.loadStudents();
      const binId = await window.DataLayer.createCloudStore(current, apiKey.trim());
      cloudSyncUrlInput.value =
        `cloudSyncApiKey: "${apiKey.trim()}",\ncloudSyncBinId: "${binId}"`;
      cloudSyncUrlBox.style.display = "block";
      window.alert(
        "Cloud store created! Copy the two lines shown below and use them to replace the " +
        "cloudSyncApiKey / cloudSyncBinId lines in config.js -- inside BOTH index.html and admin.html -- " +
        "then re-share the files. See the instructions next to the box."
      );
    } catch (err) {
      console.error(err);
      window.alert("Could not create the cloud store.\n\n" + err.message);
    } finally {
      enableCloudSyncBtn.disabled = false;
      enableCloudSyncBtn.textContent = "Enable Cloud Sync";
    }
  });

  copyCloudUrlBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(cloudSyncUrlInput.value);
      copyCloudUrlBtn.textContent = "Copied!";
      setTimeout(() => { copyCloudUrlBtn.textContent = "Copy"; }, 1500);
    } catch {
      cloudSyncUrlInput.select();
      document.execCommand("copy");
    }
  });

  // ---- Table rendering ----
  let currentFilter = "";

  function getFilteredStudents(all) {
    if (!currentFilter) return all;
    const q = currentFilter.toLowerCase();
    return all.filter((s) =>
      [s.name, s.index_number, s.nic, s.batch, s.exam].some((v) =>
        (v || "").toString().toLowerCase().includes(q)
      )
    );
  }

  function renderStats(all) {
    const total = all.length;
    const withMarks = all.filter((s) => window.DataLayer.hasMarks(s.marks));
    const pendingCount = total - withMarks.length;
    const passCount = withMarks.filter((s) => window.DataLayer.calcResult(Number(s.marks)) === "PASS").length;
    const failCount = withMarks.length - passCount;
    const avg = withMarks.length
      ? Math.round(withMarks.reduce((sum, s) => sum + Number(s.marks), 0) / withMarks.length)
      : 0;

    document.getElementById("statTotal").textContent = total;
    document.getElementById("statPass").textContent = passCount;
    document.getElementById("statFail").textContent = failCount;
    document.getElementById("statAvg").textContent = avg;
    const pendingStat = document.getElementById("statPending");
    if (pendingStat) pendingStat.textContent = pendingCount;
  }

  async function renderTable() {
    let all;
    try {
      all = await window.DataLayer.loadStudents();
    } catch (err) {
      console.error("Could not load students:", err);
      window.alert("Could not load results. Please check your internet connection and try again.");
      all = [];
    }
    renderStats(all);

    const rows = getFilteredStudents(all);
    tableBody.innerHTML = "";

    if (rows.length === 0) {
      emptyState.style.display = "block";
      return;
    }
    emptyState.style.display = "none";

    rows.forEach((student) => {
      const pending = !window.DataLayer.hasMarks(student.marks);
      const marks = pending ? null : Number(student.marks);
      const grade = pending ? null : window.DataLayer.calcGrade(marks);
      const result = window.DataLayer.calcResult(pending ? null : marks);
      const chipClass = pending ? "pending" : (result === "PASS" ? "pass" : "fail");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(student.name)}</td>
        <td class="mono">${escapeHtml(student.index_number || "\u2014")}</td>
        <td class="mono">${escapeHtml(student.nic || "\u2014")}</td>
        <td>${escapeHtml(student.batch || "\u2014")}</td>
        <td>${escapeHtml(student.exam || "\u2014")}</td>
        <td class="mono">${escapeHtml(student.date || "\u2014")}</td>
        <td class="mono">${pending ? "\u2014" : marks}</td>
        <td class="mono">${pending ? "\u2014" : grade}</td>
        <td><span class="chip ${chipClass}">${result}</span></td>
        <td>
          <div class="row-actions">
            <button class="icon-action" data-action="edit" title="Edit">\u270F\uFE0F</button>
            <button class="icon-action danger" data-action="delete" title="Delete">\uD83D\uDDD1\uFE0F</button>
          </div>
        </td>
      `;
      tr.querySelector('[data-action="edit"]').addEventListener("click", () => openEditModal(student));
      tr.querySelector('[data-action="delete"]').addEventListener("click", () => deleteStudent(student));
      tableBody.appendChild(tr);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  tableSearch.addEventListener("input", () => {
    currentFilter = tableSearch.value.trim();
    renderTable();
  });

  // ---- Add / Edit modal ----
  function openAddModal() {
    modalTitle.textContent = "Add Student";
    studentForm.reset();
    editingOriginalName.value = "";
    modalOverlay.classList.add("show");
    fName.focus();
  }

  function openEditModal(student) {
    modalTitle.textContent = "Edit Student";
    fName.value = student.name || "";
    fIndex.value = student.index_number || "";
    fNic.value = student.nic || "";
    fBatch.value = student.batch || "";
    fExam.value = student.exam || "";
    fDate.value = student.date || "";
    fMarks.value = student.marks != null ? student.marks : "";
    editingOriginalName.value = JSON.stringify({
      index_number: student.index_number || "",
      nic: student.nic || ""
    });
    modalOverlay.classList.add("show");
    fName.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove("show");
  }

  addBtn.addEventListener("click", openAddModal);
  cancelModalBtn.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  studentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const indexNumber = fIndex.value.trim();
    if (!window.DataLayer.isValidIndexNumber(indexNumber)) {
      window.alert("Index Number must be exactly 5 digits.");
      fIndex.focus();
      return;
    }

    const nic = fNic.value.trim();
    if (nic && !window.DataLayer.isValidNIC(nic)) {
      window.alert("NIC Number must be exactly 12 digits (leave it blank if not available).");
      fNic.focus();
      return;
    }

    const marksRaw = fMarks.value.trim();
    const marks = marksRaw === "" ? null : Math.max(0, Math.min(100, Number(marksRaw)));
    const originalRaw = editingOriginalName.value;
    const original = originalRaw ? JSON.parse(originalRaw) : null;

    saveStudentBtn.disabled = true;
    saveStudentBtn.textContent = "Saving\u2026";

    try {
      const students = await window.DataLayer.loadStudents();

      function isOriginalRecord(s) {
        if (!original) return false;
        return String(s.index_number || "") === original.index_number && String(s.nic || "") === original.nic;
      }

      // Prevent duplicate index numbers (except when editing the same record).
      const clash = students.find(
        (s) => String(s.index_number || "") === indexNumber && !isOriginalRecord(s)
      );
      if (clash) {
        window.alert(`Index Number ${indexNumber} is already used by ${clash.name}. Please use a unique index number.`);
        fIndex.focus();
        return;
      }

      // Prevent duplicate NIC numbers (except when editing the same record).
      if (nic) {
        const nicClash = students.find(
          (s) => String(s.nic || "") === nic && !isOriginalRecord(s)
        );
        if (nicClash) {
          window.alert(`NIC Number ${nic} is already used by ${nicClash.name}. Please check and try again.`);
          fNic.focus();
          return;
        }
      }

      const newRecord = {
        index_number: indexNumber,
        nic: nic,
        name: fName.value.trim(),
        batch: fBatch.value.trim(),
        exam: fExam.value.trim(),
        date: fDate.value,
        marks: marks
      };

      if (original) {
        const idx = students.findIndex((s) => isOriginalRecord(s));
        if (idx !== -1) {
          students[idx] = newRecord;
        } else {
          students.push(newRecord);
        }
      } else {
        students.push(newRecord);
      }

      await window.DataLayer.saveStudents(students);
      closeModal();
      await renderTable();
    } catch (err) {
      console.error(err);
      window.alert("Could not save this student. Please check your internet connection and try again.\n\n" + err.message);
    } finally {
      saveStudentBtn.disabled = false;
      saveStudentBtn.textContent = "Save Student";
    }
  });

  async function deleteStudent(student) {
    const confirmed = window.confirm(`Delete the result for "${student.name}"? This cannot be undone.`);
    if (!confirmed) return;
    try {
      const students = await window.DataLayer.loadStudents();
      const targetIndex = String(student.index_number || "");
      const targetNic = String(student.nic || "");
      const filtered = students.filter(
        (s) => !(String(s.index_number || "") === targetIndex && String(s.nic || "") === targetNic)
      );
      await window.DataLayer.saveStudents(filtered);
      await renderTable();
    } catch (err) {
      console.error(err);
      window.alert("Could not delete this student. Please check your internet connection and try again.\n\n" + err.message);
    }
  }

  // ---- Export ----
  exportBtn.addEventListener("click", async () => {
    const students = await window.DataLayer.loadStudents();
    const blob = new Blob([JSON.stringify(students, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // ---- Import / Upload results ----
  importInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error("File must contain a JSON array of students.");

        const replace = window.confirm(
          `This file contains ${data.length} record(s).\n\nClick OK to REPLACE all current results, or Cancel to MERGE (add these to the existing list).`
        );

        let finalData;
        if (replace) {
          finalData = data;
        } else {
          const existing = await window.DataLayer.loadStudents();
          finalData = existing.concat(data);
        }
        await window.DataLayer.saveStudents(finalData);
        await renderTable();
        window.alert("Results uploaded successfully.");
      } catch (err) {
        window.alert("Could not read that file. Please upload a valid JSON export from this portal.\n\n" + err.message);
      } finally {
        importInput.value = "";
      }
    };
    reader.readAsText(file);
  });
});
