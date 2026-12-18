// Renders the "All work" page from data/work-items.json.
// This is the starting point of the assignment: change anything you like.

const dashboard = {
  today: "",
  items: [],
  originalItems: [],
  mode: "normal",

  filters: {
    search: "",
    client: "all",
    priority: "all",
    status: "all",
    summary: "all"
  }
};


const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}


function renderRow(item, today) {

  const done = item.status === "done";
  const overdue = !done && item.due < today;

  return `
    <tr class="${done ? "is-done" : ""}">

      <td class="id" data-label="ID">
        ${escapeHtml(item.id)}
      </td>

      <td class="title" data-label="Title">
        ${escapeHtml(item.title)}
      </td>

      <td class="client" data-label="Client">
        ${escapeHtml(item.client)}
      </td>

      <td class="brand-cell" data-label="Brand">
        ${escapeHtml(item.brand)}
      </td>

      <td class="type" data-label="Type">
        ${escapeHtml(item.type)}
      </td>

      <td data-label="Status">
        <span class="status ${escapeHtml(item.status)}">
          ${escapeHtml(STATUS_LABELS[item.status])}
        </span>
      </td>

      <td data-label="Priority">
        <span class="priority ${escapeHtml(item.priority)}">
          ${escapeHtml(item.priority)}
        </span>
      </td>

      <td class="owners" data-label="Owners">
        ${item.owners.map(escapeHtml).join(" · ")}
      </td>

      <td class="due ${overdue ? "is-overdue" : ""}"
          data-label="Due">
        ${formatDue(item.due)}
      </td>

    </tr>
  `;
}


// Calculate the work overview from the real dataset.
function renderOverview(items, today) {

  const overdue = items.filter(item =>
    item.status !== "done" && item.due < today
  ).length;

  const blocked = items.filter(item =>
    item.status === "blocked"
  ).length;

  const dueToday = items.filter(item =>
    item.status !== "done" && item.due === today
  ).length;

  const completed = items.filter(item =>
    item.status === "done"
  ).length;

  const urgent = items.filter(item =>
    item.status !== "done" &&
    item.priority === "urgent"
  ).length;

document.getElementById("urgent-count").textContent = urgent;

  document.getElementById("overdue-count").textContent = overdue;

  document.getElementById("blocked-count").textContent = blocked;

  document.getElementById("today-count").textContent = dueToday;

  document.getElementById("done-count").textContent = completed;
}


// ==========================================
// Priority and deadline logic
// ==========================================

const PRIORITY_ORDER = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3
};

const PRIORITY_LABELS = {
  urgent: "Urgent priority",
  high: "High priority",
  normal: "Normal priority",
  low: "Low priority"
};

function isOverdue(item, today) {
  return item.status !== "done" && item.due < today;
}

function isDueToday(item, today) {
  return item.status !== "done" && item.due === today;
}

// Determine whether a job requires immediate attention.
function needsAttention(item, today) {
  if (item.status === "done") {
    return false;
  }

  return (
    isOverdue(item, today) ||
    item.status === "blocked" ||
    item.priority === "urgent" ||
    isDueToday(item, today)
  );
}

// Overdue first, then blocked, due today and urgent.
function attentionRank(item, today) {
  if (isOverdue(item, today)) return 0;
  if (item.status === "blocked") return 1;
  if (isDueToday(item, today)) return 2;
  if (item.priority === "urgent") return 3;

  return 4;
}

// Sort by priority, then earliest deadline.
function sortByPriority(items) {
  return [...items].sort((a, b) => {
    return (
      PRIORITY_ORDER[a.priority] -
      PRIORITY_ORDER[b.priority] ||
      a.due.localeCompare(b.due) ||
      a.id.localeCompare(b.id)
    );
  });
}

function sortAttention(items, today) {
  return [...items].sort((a, b) => {
    return (
      attentionRank(a, today) -
      attentionRank(b, today) ||
      PRIORITY_ORDER[a.priority] -
      PRIORITY_ORDER[b.priority] ||
      a.due.localeCompare(b.due) ||
      a.id.localeCompare(b.id)
    );
  });
}

// Calculate the number of overdue days.
function daysOverdue(item, today) {
  const dueDate = Date.parse(item.due);
  const currentDate = Date.parse(today);

  return Math.round(
    (currentDate - dueDate) / 86400000
  );
}


// ==========================================
// Render attention project cards
// ==========================================

function renderAttentionCard(item, today) {

  const overdue = isOverdue(item, today);
  const blocked = item.status === "blocked";
  const urgent = item.priority === "urgent";
  const dueToday = isDueToday(item, today);

  const indicators = [];

  if (overdue) {
    indicators.push(
      '<span class="attention-tag overdue">Overdue</span>'
    );
  }

  if (blocked) {
    indicators.push(
      '<span class="attention-tag blocked">Blocked</span>'
    );
  }

  if (urgent) {
    indicators.push(
      '<span class="attention-tag urgent">Urgent</span>'
    );
  }

  if (dueToday) {
    indicators.push(
      '<span class="attention-tag today">Due today</span>'
    );
  }

  const lateDays = overdue
    ? daysOverdue(item, today)
    : 0;

  const deadline = overdue
    ? `${lateDays} ${lateDays === 1 ? "day" : "days"} overdue`
    : dueToday
      ? "Due today"
      : `Due ${formatDue(item.due)}`;

  const cardClass = overdue
    ? "is-overdue"
    : blocked
      ? "is-blocked"
      : urgent
        ? "is-urgent"
        : "";

  return `
    <article class="attention-card ${cardClass}">

      <div class="card-indicators">
        ${indicators.join("")}
      </div>

      <span class="card-id">
        ${escapeHtml(item.id)}
      </span>

      <h3 class="card-title">
        ${escapeHtml(item.title)}
      </h3>

      <p class="card-client">
        ${escapeHtml(item.client)}
        ·
        ${escapeHtml(item.brand)}
      </p>

      <p class="card-type">
        ${escapeHtml(item.type)}
      </p>

      <div class="card-status-row">

        <span class="status ${escapeHtml(item.status)}">
          ${escapeHtml(STATUS_LABELS[item.status])}
        </span>

        <span class="priority ${escapeHtml(item.priority)}">
          ${escapeHtml(item.priority)}
        </span>

      </div>

      <div class="card-footer">

        <div class="owner-avatars">
          ${item.owners.map(owner => `
            <span class="owner-avatar"
                  title="${escapeHtml(owner)}">
              ${escapeHtml(owner)}
            </span>
          `).join("")}
        </div>

        <span
          class="card-deadline ${overdue ? "is-overdue" : ""}"
          title="Due ${escapeHtml(item.due)}"
        >
          ${escapeHtml(deadline)}
        </span>

      </div>

    </article>
  `;
}


// ==========================================
// Attention section with progressive display
// ==========================================

function renderAttentionSection(items, today) {

  const attentionItems = sortAttention(
    items.filter(item => needsAttention(item, today)),
    today
  );

  const grid = document.getElementById("attention-grid");

  const count = document.getElementById("attention-count");

  const toggle = document.getElementById("attention-toggle");

  const pageSize = 3;
  let visibleCount = pageSize;

  count.textContent = `${attentionItems.length} items`;

  function updateCards() {

    if (attentionItems.length === 0) {

      grid.innerHTML = `
        <div class="section-empty">
          No work currently requires immediate attention.
        </div>
      `;

      toggle.hidden = true;
      return;
    }

    grid.innerHTML = attentionItems
      .slice(0, visibleCount)
      .map(item => renderAttentionCard(item, today))
      .join("");

    toggle.hidden = attentionItems.length <= pageSize;

    const remaining =
      attentionItems.length - visibleCount;

    toggle.textContent = remaining > 0
      ? `Show ${Math.min(pageSize, remaining)} more (${remaining} remaining)`
      : "Show less";

    toggle.setAttribute(
      "aria-expanded",
      String(visibleCount > pageSize)
    );
  }

  toggle.onclick = () => {

    if (visibleCount >= attentionItems.length) {
      visibleCount = pageSize;
    } else {
      visibleCount += pageSize;
    }

    updateCards();
  };

  updateCards();
}


// ==========================================
// Reusable table for grouped work
// ==========================================

function renderTable(items, today) {

  return `
    <div class="table-wrapper">

      <table class="work-table">

        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Client</th>
            <th>Brand</th>
            <th>Type</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Owners</th>
            <th>Due</th>
          </tr>
        </thead>

        <tbody>
          ${items.map(item =>
            renderRow(item, today)
          ).join("")}
        </tbody>

      </table>

    </div>
  `;
}

// Organize jobs into priority subsections.
function renderPriorityGroups(items, today) {

  const priorities = [
    "urgent",
    "high",
    "normal",
    "low"
  ];

  return priorities.map(priority => {

    const priorityItems = sortByPriority(
      items.filter(item => item.priority === priority)
    );

    if (priorityItems.length === 0) {
      return "";
    }

    
return `
  <details class="priority-group"
           ${priority === "high" || priority === "urgent"
             ? "open"
             : ""}>

    <summary class="priority-heading ${priority}">

      ${PRIORITY_LABELS[priority]}
      · ${priorityItems.length} items

      <span class="priority-chevron"
            aria-hidden="true">
        ⌄
      </span>

    </summary>

    ${renderTable(priorityItems, today)}

  </details>
`;


  }).join("");
}

// Render the main collapsible groups.
function renderWorkGroups(items, today) {

  // Avoid duplicating jobs already shown in attention.
  const remainingItems = items.filter(
    item => !needsAttention(item, today)
  );

  const groups = [
    {
      title: "In progress",
      status: "in_progress",
      open: true
    },
    {
      title: "Client review",
      status: "client_review",
      open: false
    },
    {
      title: "To do",
      status: "todo",
      open: false
    },
    {
      title: "Completed",
      status: "done",
      open: false
    }
  ];

  document.getElementById("work-groups").innerHTML =
    groups.map(group => {

      const groupItems = sortByPriority(
        remainingItems.filter(
          item => item.status === group.status
        )
      );

      const content = groupItems.length === 0
        ? `<p class="section-empty">
             No items in this section.
           </p>`
        : group.status === "done"
          ? renderTable(groupItems, today)
          : renderPriorityGroups(groupItems, today);

      return `
        <details
          class="work-group ${
            group.status === "done"
              ? "completed-group"
              : ""
          }"
          ${group.open ? "open" : ""}
        >

          <summary class="group-summary">

            <span class="group-title">

              ${group.title}

              <span class="group-count">
                ${groupItems.length} items
              </span>

            </span>

            <span class="group-chevron"
                  aria-hidden="true">
              ⌄
            </span>

          </summary>

          ${content}

        </details>
      `;

    }).join("");
}


// ==========================================
// Dashboard filtering
// ==========================================

const SUMMARY_LABELS = {
  overdue: "Overdue work",
  blocked: "Blocked work",
  today: "Due today",
  urgent: "Urgent work",
  done: "Completed work"
};

function matchesSummary(item) {

  switch (dashboard.filters.summary) {

    case "overdue":
      return isOverdue(item, dashboard.today);

    case "blocked":
      return item.status === "blocked";

    case "today":
      return isDueToday(item, dashboard.today);

    case "urgent":
      return item.status !== "done" &&
             item.priority === "urgent";

    case "done":
      return item.status === "done";

    default:
      return true;
  }
}

function getFilteredItems() {

  const filters = dashboard.filters;

  const query = filters.search.trim().toLowerCase();

  return dashboard.items.filter(item => {

    const searchableText = [
      item.id,
      item.title,
      item.client,
      item.brand,
      item.type,
      STATUS_LABELS[item.status],
      item.priority,
      ...item.owners
    ].join(" ").toLowerCase();

    const matchesSearch =
      !query || searchableText.includes(query);

    const matchesClient =
      filters.client === "all" ||
      item.client === filters.client;

    const matchesPriority =
      filters.priority === "all" ||
      item.priority === filters.priority;

    const matchesStatus =
      filters.status === "all" ||
      item.status === filters.status;

    return (
      matchesSearch &&
      matchesClient &&
      matchesPriority &&
      matchesStatus &&
      matchesSummary(item)
    );

  });
}


function renderDashboard() {

  const filteredItems = getFilteredItems();

  const summary = dashboard.filters.summary;

  const attentionSection =
    document.getElementById("attention-section");

  const workGroups =
    document.getElementById("work-groups");

  const noResults =
    document.getElementById("no-results");

  // Summary counts represent the entire current dataset.
  renderOverview(dashboard.items, dashboard.today);

  // Update selected summary cards.
  document.querySelectorAll(".overview-card")
    .forEach(card => {

      card.setAttribute(
        "aria-pressed",
        String(card.dataset.filter === summary)
      );

    });

  document.getElementById("results-count").textContent =
    `Showing ${filteredItems.length} of ${dashboard.items.length} jobs`;

  document.getElementById("active-filter").textContent =
    SUMMARY_LABELS[summary] || "";

  document.getElementById("attention-heading").textContent =
    summary === "all"
      ? "Needs attention"
      : SUMMARY_LABELS[summary];

  // Update client navigation selection.
  document.querySelectorAll("#client-links .nav-link")
    .forEach(link => {
      link.classList.toggle(
        "is-active",
        link.dataset.client === dashboard.filters.client
      );
    });


// Handle an empty dataset separately from filtered results.

const isEmptyDataset = dashboard.items.length === 0;

const emptyState = document.getElementById("empty-state");

emptyState.hidden = !isEmptyDataset;

document.querySelectorAll(
  ".filter-toolbar input, " +
  ".filter-toolbar select, " +
  ".filter-toolbar button, " +
  ".overview-card"
).forEach(control => {

  control.disabled = isEmptyDataset;

});

syncCustomDropdowns();

if (isEmptyDataset) {

  attentionSection.hidden = true;
  workGroups.hidden = true;
  noResults.hidden = true;

  document.getElementById("results-count").textContent =
    "No jobs available";

  document.getElementById("active-filter").textContent = "";

  return;

}

  // Handle no matching results.
  noResults.hidden = filteredItems.length !== 0;

  if (filteredItems.length === 0) {

    attentionSection.hidden = true;
    workGroups.hidden = true;

    return;
  }

  // Show completed work separately.
  if (summary === "done") {

    attentionSection.hidden = true;
    workGroups.hidden = false;

    renderWorkGroups(filteredItems, dashboard.today);

    workGroups.querySelectorAll(".work-group")
      .forEach(group => {

        const completed =
          group.classList.contains("completed-group");

        group.hidden = !completed;
        group.open = completed;

      });

    return;
  }

  // Summary filters show only relevant attention cards.
  if (summary !== "all") {

    attentionSection.hidden = false;
    workGroups.hidden = true;

    renderAttentionSection(
      filteredItems,
      dashboard.today
    );

    return;
  }

  // Default dashboard view.
  attentionSection.hidden = false;
  workGroups.hidden = false;

  renderAttentionSection(
    filteredItems,
    dashboard.today
  );

  renderWorkGroups(
    filteredItems,
    dashboard.today
  );

  // Expand matching groups when searching or filtering.
  const hasFilters =
    dashboard.filters.search !== "" ||
    dashboard.filters.client !== "all" ||
    dashboard.filters.priority !== "all" ||
    dashboard.filters.status !== "all";

  if (hasFilters) {

    workGroups.querySelectorAll(".work-group, .priority-group")
      .forEach(group => {
        group.open = true;
      });

  }
}


// ==========================================
// Dashboard interactions
// ==========================================

function scrollToResults() {

  const target =
    !document.getElementById("no-results").hidden
      ? document.getElementById("no-results")
      : dashboard.filters.summary === "done"
        ? document.querySelector(".completed-group")
        : document.getElementById("attention-section");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  target?.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "start"
  });
}

function resetFilters() {

  dashboard.filters = {
    search: "",
    client: "all",
    priority: "all",
    status: "all",
    summary: "all"
  };

  document.getElementById("search-input").value = "";

  document.getElementById("client-filter").value = "all";

  document.getElementById("priority-filter").value = "all";

  document.getElementById("status-filter").value = "all";

  renderDashboard();
}

function setupInteractions() {

  // Clickable overview cards.
  document.querySelectorAll(".overview-card")
    .forEach(card => {

      card.addEventListener("click", () => {

        const selected = card.dataset.filter;

        dashboard.filters.summary =
          dashboard.filters.summary === selected
            ? "all"
            : selected;

        renderDashboard();

        scrollToResults();

      });

    });

  // Live search.
  document.getElementById("search-input")
    .addEventListener("input", event => {

      dashboard.filters.search = event.target.value;

      renderDashboard();

    });

  // Dropdown filters.
  const filterControls = {
    "client-filter": "client",
    "priority-filter": "priority",
    "status-filter": "status"
  };

  Object.entries(filterControls)
    .forEach(([id, key]) => {

      document.getElementById(id)
        .addEventListener("change", event => {

          dashboard.filters[key] = event.target.value;

          renderDashboard();

        });

    });

  // Clear all filters.
  document.getElementById("clear-filters")
    .addEventListener("click", resetFilters);

  // Client sidebar navigation.
  document.querySelectorAll("#client-links .nav-link")
    .forEach(link => {

      link.addEventListener("click", event => {

        event.preventDefault();

        dashboard.filters.client = link.dataset.client;

        document.getElementById("client-filter").value =
          link.dataset.client;

        renderDashboard();

      });

    });

  // Restore all work from sidebar.
  document.querySelector(".nav-link.is-active")
    .addEventListener("click", event => {

      event.preventDefault();

      resetFilters();

      window.scrollTo({ top: 0 });

    });
}


// ==========================================
// Theme management
// ==========================================

function setupTheme() {

  const root = document.documentElement;

  const toggle = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  const label = document.getElementById("theme-label");

  function updateTheme(theme) {

    root.dataset.theme = theme;

    const isDark = theme === "dark";

    icon.textContent = isDark ? "☀" : "☾";

    label.textContent = isDark
      ? "Light mode"
      : "Dark mode";

    toggle.setAttribute(
      "aria-label",
      isDark
        ? "Switch to light theme"
        : "Switch to dark theme"
    );

  }

  toggle.addEventListener("click", () => {

    const nextTheme =
      root.dataset.theme === "dark"
        ? "light"
        : "dark";

    updateTheme(nextTheme);

    try {
      localStorage.setItem(
        "workspace-theme",
        nextTheme
      );
    } catch {
      // Theme still works if storage is unavailable.
    }

  });

  updateTheme(
    root.dataset.theme === "dark"
      ? "dark"
      : "light"
  );
}


// ==========================================
// Mobile navigation
// ==========================================

function setupMobileNavigation() {

  const toggle = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");

  function setMenu(open) {

    sidebar.classList.toggle("is-open", open);

    toggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    toggle.textContent = open
      ? "✕ Close"
      : "☰ Menu";

  }

  toggle.addEventListener("click", () => {

    setMenu(
      !sidebar.classList.contains("is-open")
    );

  });

  sidebar.addEventListener("click", event => {

    if (event.target.closest(".nav-link")) {
      setMenu(false);
    }

  });

  document.addEventListener("keydown", event => {

    if (
      event.key === "Escape" &&
      sidebar.classList.contains("is-open")
    ) {
      setMenu(false);
      toggle.focus();
    }

  });

}


// ==========================================
// Dataset simulation
// ==========================================

function generateOverloadedData(items) {

  return Array.from({ length: 5 }, (_, batch) => {

    return items.map(item => ({

      ...item,

      id: batch === 0
        ? item.id
        : `${item.id}-B${batch + 1}`,

      owners: [...item.owners]

    }));

  }).flat();

}

function updateDatasetSubtitle() {

  const clients = new Set(
    dashboard.items.map(item => item.client)
  );

  document.getElementById("subtitle").textContent =
    `${dashboard.items.length} items across ${clients.size} clients`;

}

function setDatasetMode(mode) {

  dashboard.mode = mode;

  switch (mode) {

    case "empty":

      dashboard.items = [];
      break;

    case "overloaded":

      dashboard.items = generateOverloadedData(
        dashboard.originalItems
      );

      break;

    default:

      dashboard.items = [...dashboard.originalItems];

  }

  document.getElementById("dataset-select").value = mode;

  updateDatasetSubtitle();

  // Reset filters when switching datasets.
  resetFilters();

}

function setupDatasetControls() {
  document.getElementById("dataset-select")
    .addEventListener("change", event => {
      setDatasetMode(event.target.value);
    });

  document.getElementById("restore-data")
    .addEventListener("click", () => {
      setDatasetMode("normal");
    });
}


// ==========================================
// Custom dropdown controls
// ==========================================

function setupCustomDropdowns() {

  const selectIds = [
    "dataset-select",
    "client-filter",
    "priority-filter",
    "status-filter"
  ];

  selectIds.forEach(id => {

    const select = document.getElementById(id);

    const wrapper = document.createElement("div");
    wrapper.className = "custom-dropdown";

    select.before(wrapper);
    wrapper.appendChild(select);

    select.hidden = true;

    // Create the dropdown trigger.
    const trigger = document.createElement("button");

    trigger.type = "button";
    trigger.className = "dropdown-trigger";

    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-controls", `${id}-options`);

    trigger.innerHTML = `
      ${id === "dataset-select" ? `
        <svg width="16" height="16"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.5"
             stroke-linejoin="round"
             aria-hidden="true">
          <path d="m12 2 10 5-10 5L2 7l10-5Z"/>
          <path d="m2 12 10 5 10-5"/>
          <path d="m2 17 10 5 10-5"/>
        </svg>
      ` : ""}

      <span class="dropdown-value"></span>

      <svg class="dropdown-arrow"
           width="14" height="14"
           viewBox="0 0 24 24"
           fill="none"
           stroke="currentColor"
           stroke-width="1.6"
           aria-hidden="true">
        <path d="m6 9 6 6 6-6"/>
      </svg>
    `;

    // Create the options panel.
    const menu = document.createElement("div");

    menu.className = "dropdown-menu";
    menu.id = `${id}-options`;
    menu.hidden = true;

    menu.setAttribute("role", "listbox");
    menu.setAttribute(
      "aria-label",
      select.getAttribute("aria-label")
    );

    wrapper.append(trigger, menu);

    function closeMenu(restoreFocus = false) {

      menu.hidden = true;

      trigger.setAttribute("aria-expanded", "false");

      if (restoreFocus) trigger.focus();
    }

    wrapper.closeDropdown = closeMenu;

    function openMenu() {

      if (select.disabled) return;

      document.querySelectorAll(".custom-dropdown")
        .forEach(dropdown => {
          dropdown.closeDropdown?.();
        });

      menu.hidden = false;

      trigger.setAttribute("aria-expanded", "true");

      const selected = menu.querySelector(
        '[aria-selected="true"]'
      );

      (selected || menu.firstElementChild)?.focus();
    }

    function syncDropdown() {

      const selectedOption =
        select.options[select.selectedIndex];

      const label = selectedOption?.textContent.trim() || "";

      trigger.querySelector(".dropdown-value")
        .textContent = label;

      trigger.setAttribute(
        "aria-label",
        `${select.getAttribute("aria-label")}: ${label}`
      );

      trigger.disabled = select.disabled;

      menu.querySelectorAll(".dropdown-option")
        .forEach(option => {

          const selected =
            option.dataset.value === select.value;

          option.setAttribute(
            "aria-selected",
            String(selected)
          );

        });

      if (select.disabled) closeMenu();
    }

    // Generate options from the original select.
    Array.from(select.options).forEach(option => {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "dropdown-option";
      button.dataset.value = option.value;
      button.tabIndex = -1;

      button.setAttribute("role", "option");

      const label = document.createElement("span");
      label.textContent = option.textContent.trim();

      const check = document.createElement("span");

      check.className = "dropdown-check";
      check.textContent = "✓";
      check.setAttribute("aria-hidden", "true");

      button.append(label, check);

      button.addEventListener("click", () => {

        select.value = option.value;

        closeMenu(true);

        select.dispatchEvent(
          new Event("change", { bubbles: true })
        );

        syncDropdown();

      });

      menu.appendChild(button);

    });

    trigger.addEventListener("click", () => {

      if (menu.hidden) {
        openMenu();
      } else {
        closeMenu();
      }

    });

    // Keyboard accessibility.
    trigger.addEventListener("keydown", event => {

      if (["ArrowDown", "ArrowUp"].includes(event.key)) {

        event.preventDefault();
        openMenu();

      }

    });

    menu.addEventListener("keydown", event => {

      const options = [
        ...menu.querySelectorAll(".dropdown-option")
      ];

      const index = options.indexOf(document.activeElement);

      switch (event.key) {

        case "ArrowDown":
          event.preventDefault();
          options[(index + 1) % options.length]?.focus();
          break;

        case "ArrowUp":
          event.preventDefault();
          options[
            (index - 1 + options.length) % options.length
          ]?.focus();
          break;

        case "Home":
          event.preventDefault();
          options[0]?.focus();
          break;

        case "End":
          event.preventDefault();
          options[options.length - 1]?.focus();
          break;

        case "Escape":
          event.preventDefault();
          closeMenu(true);
          break;

        case "Tab":
          closeMenu(true);
          break;

      }

    });

    document.addEventListener("click", event => {

      if (!wrapper.contains(event.target)) {
        closeMenu();
      }

    });

    wrapper.addEventListener("focusout", event => {

      if (!wrapper.contains(event.relatedTarget)) {
        closeMenu();
      }

    });

    select.addEventListener("change", syncDropdown);

    wrapper.syncDropdown = syncDropdown;

    syncDropdown();

  });

}

function syncCustomDropdowns() {

  document.querySelectorAll(".custom-dropdown")
    .forEach(dropdown => {
      dropdown.syncDropdown?.();
    });

}


async function main() {

  try {

    const res = await fetch("data/work-items.json");

    if (!res.ok) {
      throw new Error("Unable to load work data.");
    }

    const { today, items } = await res.json();

    dashboard.today = today;
    dashboard.originalItems = items;
    dashboard.items = [...items];

    const clients = [
      ...new Set(items.map(item => item.client))
    ];

    document.getElementById("subtitle").textContent =
      `${items.length} items across ${clients.length} clients`;

    // Generate client sidebar links.
    document.getElementById("client-links").innerHTML =
      clients.map(client => `
        <a class="nav-link"
           href="#"
           data-client="${escapeHtml(client)}">
          ${escapeHtml(client)}
        </a>
      `).join("");

    // Generate client dropdown options.
    document.getElementById("client-filter").innerHTML =
      '<option value="all">All clients</option>' +
      clients.map(client => `
        <option value="${escapeHtml(client)}">
          ${escapeHtml(client)}
        </option>
      `).join("");


    setupInteractions();
setupDatasetControls();
setupCustomDropdowns();
renderDashboard();

  } catch (error) {

    console.error(error);

    document.getElementById("attention-grid").textContent =
      "Unable to load work data. Please refresh the page.";

  }
}

setupTheme();
setupMobileNavigation();

main();