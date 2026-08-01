/**
 * students-data.js
 * ------------------------------------------------------------------
 * This is the portal's "database" of student chemistry results.
 *
 * WHY A .JS FILE INSTEAD OF PLAIN .JSON?
 * Browsers block a local page (opened as file:// ) from reading a
 * .json file with fetch() for security reasons. To keep this project
 * "just open index.html, no server needed", the same data is stored
 * here as a plain JavaScript array assigned to a global variable.
 * A students.json file with identical content is also included in
 * this folder purely as a human-readable reference / backup format,
 * and is what the Admin Dashboard's "Export Data" button produces.
 *
 * HOW TO ADD / EDIT RESULTS BY HAND
 * Just add, edit, or remove an object below. Each student needs:
 *   index_number -> 5-digit exam index number, as a STRING (e.g. "10245").
 *                    This is what students type in to look up their
 *                    result, so it must be unique for every student.
 *   nic          -> Optional 12-digit NIC number, as a STRING. Also
 *                    accepted for lookups. Leave as "" if not available.
 *   name         -> Full name, shown on the result card
 *   batch        -> "2026" | "2027" | "Repeaters" (or any label you use)
 *   exam         -> Name of the examination
 *   date         -> Exam date, format YYYY-MM-DD
 *   marks        -> Whole number 0-100. Percentage/Grade/Result are
 *                   calculated automatically by script.js - do NOT
 *                   store them here.
 *
 * You can also manage all of this visually from admin.html instead
 * of editing this file directly.
 * ------------------------------------------------------------------
 */

window.STUDENTS_DATA = [
  {
    "index_number": "10001",
    "nic": "200145612345",
    "name": "Mohammed Ali",
    "batch": "2027",
    "exam": "Unit Test 01",
    "date": "2026-08-10",
    "marks": 87
  },
  {
    "index_number": "10002",
    "nic": "200267834521",
    "name": "Nadeesha Perera",
    "batch": "2026",
    "exam": "Unit Test 01",
    "date": "2026-08-10",
    "marks": 68
  },
  {
    "index_number": "10003",
    "nic": "200389123456",
    "name": "Kasun Fernando",
    "batch": "2026",
    "exam": "Unit Test 01",
    "date": "2026-08-10",
    "marks": 58
  },
  {
    "index_number": "10004",
    "nic": "200401234567",
    "name": "Amara Silva",
    "batch": "Repeaters",
    "exam": "Unit Test 01",
    "date": "2026-08-10",
    "marks": 46
  },
  {
    "index_number": "10005",
    "nic": "200523456789",
    "name": "Ishan Jayasuriya",
    "batch": "2027",
    "exam": "Unit Test 01",
    "date": "2026-08-10",
    "marks": 32
  }
];
