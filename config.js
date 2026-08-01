/**
 * config.js
 * ------------------------------------------------------------------
 * Central place for settings a teacher/admin may want to change.
 * Loaded by both the student portal (script.js) and the admin
 * dashboard (admin.js), so you only ever need to edit it here.
 * ------------------------------------------------------------------
 */

window.APP_CONFIG = {
  // Academy branding shown on both index.html and admin.html
  academyName: "Trust Academy Sammanthurai",
  portalTitle: "Advanced Level Chemistry Results Portal",
  portalSubtitle: "Enter your Index Number or NIC Number to view your Chemistry examination results.",

  // --- ADMIN LOGIN ---
  // Change these two values to update the admin username/password.
  // NOTE: This is a client-side-only demo login meant to keep the
  // admin screen out of casual view, NOT real security. Anyone who
  // can view this file's source can see the password. For a real
  // deployment with sensitive data, put the admin panel behind a
  // proper server-side login.
  adminUsername: "admin",
  adminPassword: "admin123",

  // --- GRADE BOUNDARIES ---
  // Each entry needs a minimum mark (inclusive) and a letter grade.
  // Listed highest to lowest. Edit freely; script.js and admin.js
  // both calculate grades from this single list.
  gradeScale: [
    { min: 75, grade: "A" },
    { min: 65, grade: "B" },
    { min: 55, grade: "C" },
    { min: 40, grade: "S" },
    { min: 0,  grade: "F" }
  ],

  // Marks at or above this value are a PASS (S grade and above).
  passMark: 40,

  // --- BATCHES ---
  // Shown as options in the student self-registration form's Batch
  // dropdown. Edit freely to match your academy's intake years.
  batches: ["2026", "2027", "2028", "2029", "2030", "Repeaters"],

  // --- CLOUD SYNC (cross-device results) ---
  // Leave both of these blank ("") to keep results saved only on this
  // device's browser (the original behaviour). To make admin changes
  // visible on every device that opens this project:
  //   1. Open admin.html, log in, click "Enable Cloud Sync".
  //   2. Follow the prompts (you'll need a free jsonbin.io API key --
  //      the button explains exactly where to get one).
  //   3. Copy the two lines it gives you and paste them here, replacing
  //      the two blank lines below, in BOTH index.html and admin.html.
  //   4. Save both files and re-share the whole folder with everyone.
  // See README.md ("Cloud Sync") for full details and important
  // privacy notes (this API key should be kept reasonably private).
  cloudSyncApiKey: "",
  cloudSyncBinId: ""
};
