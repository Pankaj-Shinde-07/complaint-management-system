-- ============================================================
-- College Complaint Management System — Production Schema
-- ============================================================
-- Database: MySQL 8.0+
-- Run this file on any MySQL server to create the schema.
-- Usage:  mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS college_cms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE college_cms;

CREATE TABLE IF NOT EXISTS complaints (
  complaint_id    VARCHAR(36)                                                         NOT NULL,
  student_name    VARCHAR(100)                                                        NOT NULL,
  student_email   VARCHAR(150)                                                        NOT NULL DEFAULT '',
  category        ENUM('Academic','Infrastructure','Admin','Hostel','Other')          NOT NULL,
  description     TEXT                                                                NOT NULL,
  timestamp       DATETIME                                                            NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status          ENUM('Pending','In Progress','Resolved')                            NOT NULL DEFAULT 'Pending',
  priority        ENUM('Low','Medium','High')                                         NOT NULL DEFAULT 'Medium',
  admin_remarks   TEXT                                                                NOT NULL DEFAULT '',
  attachment_url  VARCHAR(500)                                                        NOT NULL DEFAULT '',
  PRIMARY KEY (complaint_id),
  INDEX idx_status   (status),
  INDEX idx_category (category),
  INDEX idx_priority (priority),
  INDEX idx_timestamp(timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Optional: seed 5 sample records ──────────────────────────────────────────
-- Remove this block before running on production.
INSERT IGNORE INTO complaints
  (complaint_id, student_name, student_email, category, description, timestamp, status, priority, admin_remarks, attachment_url)
VALUES
  ('ccms-001','Arjun Mehta',  'arjun@college.edu', 'Academic',       'Mid-semester exam timetable was not released on time.', '2026-04-10 09:30:00','In Progress','High',  'Timetable committee notified.',''),
  ('ccms-002','Priya Sharma', 'priya@college.edu', 'Infrastructure', 'Computer Lab 3 projector non-functional for 2 weeks.', '2026-04-15 11:00:00','Pending',    'Medium','','/uploads/lab3.jpg'),
  ('ccms-003','Rohan Das',    'rohan@college.edu', 'Admin',          'Scholarship disbursement delayed by 3 weeks.',          '2026-04-18 14:45:00','Resolved',   'High',  'Funds transferred 21-April.',''),
  ('ccms-004','Sneha Patil',  'sneha@college.edu', 'Hostel',         'Hot water supply in Block C intermittent for a month.',  '2026-04-20 08:15:00','In Progress','Medium','Plumber scheduled.',''),
  ('ccms-005','Vikram Nair',  'vikram@college.edu','Other',          'Bus route 4 arrives 30-45 min late every morning.',     '2026-04-22 07:00:00','Pending',    'Low',  '','');
