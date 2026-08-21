# Project 16: POST Routes (Create Operations)

**Emganwini Nedbank Hub | Master Project Portfolio**  
*Created by Tonde*

---

## 1. Overview
Implementation of RESTful POST (Create) endpoints for `Users` and `Posts` with input validation, duplicate email detection (HTTP 409 Conflict), bcrypt credential hashing, and HTTP 201 Created response payloads containing generated UUIDs.

---

## 2. Requirements Compliance
- [x] **`POST /api/users`:** Validates fields, hashes password, prevents duplicates, returns 201 Created.
- [x] **`POST /api/posts`:** Validates title, content, price, links author, returns 201 Created.
- [x] **Field Validation:** Enforces non-empty strings, email format, minimum password length.
- [x] **Duplicate Handling:** Explicitly returns HTTP 409 Conflict when email exists.
- [x] **Status Codes:** Standardized HTTP 201 status code on successful record creation.
- [x] **Entity Return:** Returns newly created resource including its database ID.

---

## 3. Deliverables Checklist
- [x] `Updated routes/users.js`
- [x] `Updated routes/posts.js`
- [x] `package.json`
- [x] `README.md`
