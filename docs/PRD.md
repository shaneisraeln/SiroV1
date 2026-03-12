# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## 1. Product Name

**SIRO**

SIRO is an **offline-first project time tracking platform** designed for freelancers, remote teams, and agencies to track time spent on projects and tasks.

The product is inspired by tools like Toggl and Clockify but introduces **offline-first tracking and deeper project analytics**.

---

## 2. Problem Statement

Freelancers and remote teams often struggle to accurately track time spent across multiple projects and tasks.

Many existing time tracking tools either:

- require constant internet connectivity
- focus on attendance instead of project work
- lack detailed project-level reporting

SIRO solves this by providing a **project-centric time tracking system** that works **even without internet connectivity**.

Users can track work hours, log manual entries, and generate reports while the system automatically synchronizes data when connectivity returns.

---

## 3. Product Vision

The vision of SIRO is to create a **simple, reliable, and scalable time tracking system** that helps individuals and teams understand how their time is spent across projects.

SIRO aims to:

- simplify project time tracking
- enable productivity insights for remote teams
- provide accurate reporting for billing and payroll
- work seamlessly in offline environments

---

## 4. Target Users

### Primary Users

Freelancers who need to track billable hours across multiple clients.

### Secondary Users

Remote teams working across distributed environments.

### Tertiary Users

Managers and HR teams monitoring project progress and workforce productivity.

---

## 5. User Roles

SIRO supports multiple user roles:

### Worker

Tracks time, updates tasks, and logs work entries.

### Manager

Assigns tasks and monitors project progress.

### HR

Manages employees and productivity analytics.

### Finance

Handles payroll approvals and payout management.

### Admin

Manages system configuration and access control.

---

## 6. Core Features

### 6.1 Project Time Tracking

Users can track time spent on specific projects and tasks.

Workflow:

1. User selects a project
2. User selects a task category
3. User optionally adds a description
4. User taps **Start Timer**

The timer begins counting immediately.

While running, a persistent timer bar displays:

- elapsed time
- project name
- task name
- stop button

When stopped, SIRO saves a time entry containing:

```text
Project
Task
Start Time
End Time
Duration
Description
```

Rules:

- Only one active timer per user
- Timer can be paused and resumed
- Timer must be associated with a task

---

### 6.2 Manual Time Entry

Users can log work manually if time was not tracked live.

Example:

```text
Worked from: 10:00
Worked to: 11:30
Task: Client Meeting
```

SIRO automatically calculates the total duration.

---

### 6.3 Time Entry Management

Users can manage time entries through the **Daily Timesheet** interface.

Available actions:

- edit entries
- delete entries
- change project or task
- update description

---

### 6.4 Reports Dashboard

SIRO provides detailed productivity reports.

#### Daily Timesheet

Displays all time entries logged for the current day.

Information shown:

- project name
- task category
- start time
- end time
- duration

Entries can be edited or deleted.

#### Weekly Report

A bar chart visualizing **hours spent per project during the week**.

Purpose:

Helps users understand how work is distributed across projects.

#### Project Summary

Displays the total time spent on each project.

Example:

```text
Website Redesign → 42h
Mobile Application → 18h
Meetings → 9h
```

---

### 6.5 Task Management

Each project contains tasks assigned to workers.

Task properties:

```text
title
description
priority
deadline
assigned user
status
attachments
```

Task workflow stages:

```text
Todo
In Progress
Review
Done
```

Tasks may include subtasks.

---

### 6.6 Calendar

The calendar provides a timeline view of work activities.

It displays:

- task deadlines
- assigned tasks
- upcoming work schedules

Managers and HR can assign tasks through the calendar interface.

---

### 6.7 Todo List

SIRO supports two types of todo lists.

#### Personal Todo

Personal reminders or notes.

#### Task Linked Todo

Todos associated with project tasks.

---

### 6.8 Offline Mode

SIRO supports **partial offline functionality**.

Available offline features:

- start timer
- stop timer
- view tasks
- create tasks
- add manual time entries

Offline data is stored locally.

When internet connectivity returns, SIRO synchronizes the data with the server automatically.

---

### 6.9 Team Chat

SIRO includes a simple internal messaging system.

MVP features:

- team chat channels
- text messaging

Future versions may support:

- file sharing
- images
- voice messages

---

### 6.10 Payroll and Payout

HR can configure payout models such as:

- hourly rate
- per task payment
- project contract payment

Finance personnel approve payouts based on logged hours.

---

### 6.11 HR Dashboard

The HR dashboard provides insights into workforce productivity.

Features include:

- employee directory
- active timers
- project progress tracking
- productivity analytics
- payroll reports

---

### 6.12 Notifications

SIRO sends notifications via:

- push notifications
- email

Examples:

- task deadline reminders
- long running timer alerts
- offline data sync reminders

---

### 6.13 Slack Integration

SIRO integrates with Slack to notify teams about project activities.

Examples:

- new task assigned
- project updates
- team announcements

---

## 7. Platforms

SIRO is available on two platforms.

### Mobile Application

Used by workers for time tracking and task management.

### Web Dashboard

Used by HR, managers, and finance teams for monitoring and analytics.

---

## 8. Success Metrics

Key success indicators include:

- daily active users
- average tracked hours per user
- number of projects tracked
- timer accuracy
- offline synchronization success rate

