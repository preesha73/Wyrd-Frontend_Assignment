# All Work — Production Dashboard

A redesigned production work tracker that helps teams identify critical tasks, manage deadlines and prioritize their daily workload without navigating through a cluttered list of jobs.

## Design rationale

### The three questions at 10 AM

**1. What needs my immediate attention?**

Overdue, blocked and urgent jobs are highlighted through summary cards and a dedicated "Needs attention" section. Critical jobs appear first, with clear visual indicators explaining why they require attention.

**2. What needs to be delivered today?**

A dedicated "Due today" summary card displays the number of unfinished jobs due on the current date. Clicking it reveals the relevant jobs, their assigned owners and deadlines.

**3. What should the team work on next?**

The remaining work is grouped by status and ordered by priority and deadline, allowing the team to identify its next tasks without scanning the entire dataset.

### What I removed, grouped and moved

- **Removed:** The flat, equally weighted presentation of all jobs. No original job fields were removed.
- **Grouped:** Work into Needs attention, In progress, Client review, To do and Completed sections, with priority-based subsections.
- **Moved:** Critical jobs and deadline information to the top of the page, while placing completed work in a collapsed section at the bottom.
- **Simplified:** Search, filters and progressive disclosure reduce visual clutter while keeping every job accessible.

I retained the original colour palette, typography and workspace identity to make the redesign feel like a natural improvement to the existing product.

## Features

- Interactive work summary cards
- Priority and deadline-based sorting
- Search and combined client, priority and status filters
- Collapsible work groups
- Progressive display of critical jobs
- Responsive desktop and mobile layouts
- Persistent light and dark themes
- Normal, empty and overloaded dataset states
- Theme-aware custom dropdown controls

## Dataset states

| State | Number of jobs |
|---|---:|
| Normal | 50 |
| Empty | 0 |
| Overloaded | 250 |

The overloaded state is generated from five copies of the original dataset, with unique job IDs. The original JSON data remains unchanged.

## Technologies

HTML5, CSS3 and vanilla JavaScript.

No additional dependencies or frameworks are required.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser.

## AI usage

I used ChatGPT and Claude to explore dashboard layouts, refine information hierarchy, assist with JavaScript and CSS implementation, and identify edge cases. I guided the design decisions, including retaining the original visual identity and prioritizing critical work over decorative features.

## Links

- GitHub repository: https://github.com/preesha73/Wyrd-Frontend_Assignment
- Live demo: [Demo Link](https://wyrd-frontendassignment.vercel.app/)
