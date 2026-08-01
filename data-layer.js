/**
 * data-layer.js
 * ------------------------------------------------------------------
 * Shared "database" logic used by both index.html (student portal)
 * and admin.html (admin dashboard). Keeping this in one file means
 * grading rules and storage behaviour only need to be written once.
 *
 * WHY RESULTS DIDN'T SHOW UP ON OTHER DEVICES BEFORE
 * This project has no server, so by default it saves everything into
 * the browser's own localStorage. localStorage never leaves the
 * browser it was written in -- that's just how browsers work. So
 * admin edits made on the school computer stayed on the school
 * computer, and a student's phone (a completely different browser)
 * never saw them.
 *
 * THE FIX: OPTIONAL CLOUD SYNC
 * This file can also read/write a small shared JSON store on the
 * internet (via jsonbin.io -- a well-documented store that
 * authenticates every request with your own personal API key, rather
 * than relying on anonymous access) so every device that opens this
 * same HTML file sees the same results. This is OFF by default. To
 * turn it on:
 *   1. Open admin.html, log in, and click "Enable Cloud Sync" near
 *      the top of the dashboard.
 *   2. Follow the prompts (you'll need a free jsonbin.io API key --
 *      the prompt tells you exactly where to get one).
 *   3. Copy the two lines it gives you and paste them into
 *      `window.APP_CONFIG` (search for `cloudSyncApiKey` in both
 *      index.html and admin.html), replacing the two blank lines.
 *   4. Re-share the updated files with everyone (students + admin).
 * From then on, every admin change is pushed to that shared store, and
 * every visitor's search pulls the latest results from it -- no
 * per-device copying needed. See README.md section "Cloud Sync" for
 * full details and caveats (an internet connection is required, and
 * the API key should be kept reasonably private since anyone with it
 * and the Bin ID can read/write the data).
 *
 * If `cloudSyncApiKey` or `cloudSyncBinId` is left blank, everything
 * falls back to the original localStorage-only behaviour (fine for
 * single-device use, e.g. testing on one computer).
 * ------------------------------------------------------------------
 */

(function () {
  const STORAGE_KEY = "chem_portal_students_v1";
  const CLOUD_CACHE_KEY = "chem_portal_cloud_cache_v1";
  const JSONBIN_BASE = "https://api.jsonbin.io/v3/b";

  function getApiKey() {
    const key = window.APP_CONFIG && window.APP_CONFIG.cloudSyncApiKey;
    return typeof key === "string" ? key.trim() : "";
  }

  function getBinId() {
    const id = window.APP_CONFIG && window.APP_CONFIG.cloudSyncBinId;
    return typeof id === "string" ? id.trim() : "";
  }

  function isCloudSyncEnabled() {
    return getApiKey().length > 0 && getBinId().length > 0;
  }

  function seedIfEmpty() {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing === null) {
      const seed = Array.isArray(window.STUDENTS_DATA) ? window.STUDENTS_DATA : [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    }
  }

  function readLocal() {
    seedIfEmpty();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Could not read student data from local storage:", e);
      return [];
    }
  }

  function writeLocal(students) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  /**
   * Load the current list of students.
   * - If Cloud Sync is configured, fetches the shared copy from the
   *   internet (so every device sees the same data), caching it
   *   locally as a fallback for when the device is offline.
   * - Otherwise, just reads from localStorage on this device.
   * Always returns a Promise that resolves to an array.
   */
  async function loadStudents() {
    if (!isCloudSyncEnabled()) {
      return readLocal();
    }
    try {
      const res = await fetch(`${JSONBIN_BASE}/${getBinId()}/latest`, {
        method: "GET",
        headers: { "X-Master-Key": getApiKey() },
        cache: "no-store"
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`status ${res.status}${detail ? ": " + detail.slice(0, 200) : ""}`);
      }
      const json = await res.json();
      const data = json && json.record;
      const students = Array.isArray(data) ? data : [];
      localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(students));
      return students;
    } catch (e) {
      console.warn("Cloud Sync unreachable, using last known copy:", e);
      try {
        const cached = JSON.parse(localStorage.getItem(CLOUD_CACHE_KEY));
        return Array.isArray(cached) ? cached : [];
      } catch {
        return [];
      }
    }
  }

  /**
   * Save the full list of students.
   * - If Cloud Sync is configured, pushes to the shared online copy
   *   (so every device picks it up) AND updates the local cache.
   * - Otherwise, just writes to localStorage on this device.
   * Returns a Promise. Throws if a configured cloud push fails, so
   * the admin UI can warn the teacher that a save didn't go through.
   */
  async function saveStudents(students) {
    if (!isCloudSyncEnabled()) {
      writeLocal(students);
      return;
    }
    localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(students));
    const res = await fetch(`${JSONBIN_BASE}/${getBinId()}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Master-Key": getApiKey() },
      body: JSON.stringify(students)
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Cloud save failed (status ${res.status})${detail ? ": " + detail.slice(0, 200) : ""}`);
    }
  }

  /**
   * One-time setup helper for the admin "Enable Cloud Sync" button.
   * Creates a new JSON store ("bin") on jsonbin.io pre-loaded with the
   * given data, and returns its ID. The admin still needs to paste the
   * API key and this ID into config.js (see the notice above) -- a
   * page cannot rewrite its own saved HTML file on disk, so this last
   * step can't be fully automatic.
   *
   * jsonbin.io is used because every request is authenticated with a
   * personal API key (the "X-Master-Key" header) rather than being
   * anonymous. Free anonymous key-value stores often apply hidden
   * anti-abuse rules that block writes from pages opened as local
   * files (origin "null") in ways that are undocumented and
   * inconsistent between providers. Authenticating with your own key
   * avoids that whole class of problem, and jsonbin.io's request
   * format (POST to create, PUT to update, GET to read, all
   * documented) is followed exactly here.
   */
  async function createCloudStore(initialStudents, apiKey) {
    const key = (apiKey || "").trim();
    if (!key) {
      throw new Error("A jsonbin.io API key is required to create a cloud store.");
    }

    const res = await fetch(JSONBIN_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": key,
        "X-Bin-Private": "false"
      },
      body: JSON.stringify(initialStudents || [])
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Could not create a cloud store (status ${res.status}).` +
        (detail ? " Server said: " + detail.slice(0, 200) : " Please double-check your API key and try again.")
      );
    }
    const json = await res.json();
    const binId = json && json.metadata && json.metadata.id;
    if (!binId) {
      throw new Error("Cloud store was created, but no bin ID was returned. Please try again.");
    }
    return binId;
  }

  function resetToSeed() {
    const seed = Array.isArray(window.STUDENTS_DATA) ? window.STUDENTS_DATA : [];
    return saveStudents(seed);
  }

  /** True if a student has had marks entered yet (vs. just self-registered). */
  function hasMarks(marks) {
    return marks !== null && marks !== undefined && marks !== "";
  }

  /** Calculate a letter grade for a numeric mark using config.js's gradeScale. Returns null if marks aren't in yet. */
  function calcGrade(marks) {
    if (!hasMarks(marks)) return null;
    const scale = (window.APP_CONFIG && window.APP_CONFIG.gradeScale) || [
      { min: 75, grade: "A" },
      { min: 65, grade: "B" },
      { min: 55, grade: "C" },
      { min: 40, grade: "S" },
      { min: 0, grade: "F" }
    ];
    const sorted = [...scale].sort((a, b) => b.min - a.min);
    for (const band of sorted) {
      if (marks >= band.min) return band.grade;
    }
    return sorted.length ? sorted[sorted.length - 1].grade : "F";
  }

  /** Returns "PASS", "FAIL", or "PENDING" (marks not entered yet) for a given mark. */
  function calcResult(marks) {
    if (!hasMarks(marks)) return "PENDING";
    const passMark = (window.APP_CONFIG && typeof window.APP_CONFIG.passMark === "number")
      ? window.APP_CONFIG.passMark
      : 40;
    return marks >= passMark ? "PASS" : "FAIL";
  }

  /** Format a YYYY-MM-DD string as a friendlier date, fallback to raw string. */
  function formatDate(dateStr) {
    if (!dateStr) return "\u2014";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  /** Exact match on the 5-digit index number (whitespace-tolerant). */
  function findStudentByIndexNumber(students, indexNumber) {
    const target = String(indexNumber).trim();
    return students.find((s) => String(s.index_number || "").trim() === target);
  }

  /** Exact match on the 12-digit NIC number (whitespace-tolerant). */
  function findStudentByNIC(students, nic) {
    const target = String(nic).trim();
    return students.find((s) => String(s.nic || "").trim() === target);
  }

  /**
   * Looks a student up by whatever they typed: a 5-digit Index Number
   * OR a 12-digit NIC Number. Tries Index Number first, then NIC.
   */
  function findStudentByIndexOrNIC(students, query) {
    const target = String(query).trim();
    if (isValidIndexNumber(target)) {
      const byIndex = findStudentByIndexNumber(students, target);
      if (byIndex) return byIndex;
    }
    if (isValidNIC(target)) {
      const byNic = findStudentByNIC(students, target);
      if (byNic) return byNic;
    }
    return undefined;
  }

  /** True if the given string is exactly 5 digits. */
  function isValidIndexNumber(value) {
    return /^\d{5}$/.test(String(value).trim());
  }

  /** True if the given string is exactly 12 digits. */
  function isValidNIC(value) {
    return /^\d{12}$/.test(String(value).trim());
  }

  /** True if the given string is a valid 5-digit Index Number OR 12-digit NIC. */
  function isValidIndexOrNIC(value) {
    return isValidIndexNumber(value) || isValidNIC(value);
  }

  window.DataLayer = {
    STORAGE_KEY,
    loadStudents,
    saveStudents,
    resetToSeed,
    createCloudStore,
    isCloudSyncEnabled,
    getApiKey,
    getBinId,
    calcGrade,
    calcResult,
    hasMarks,
    formatDate,
    findStudentByIndexNumber,
    findStudentByNIC,
    findStudentByIndexOrNIC,
    isValidIndexNumber,
    isValidNIC,
    isValidIndexOrNIC
  };
})();
