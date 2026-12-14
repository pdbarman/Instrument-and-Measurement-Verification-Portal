const applicationsTbody = document.getElementById("applications-tbody");
const historyTbody = document.getElementById("history-tbody");
const searchInput = document.getElementById("search-input");
const applyBtn = document.getElementById("apply-btn");
const navItems = document.querySelectorAll(".sidebar-nav .nav-item[data-section]");
const tabPanels = document.querySelectorAll(".tab-panel");

function openTab(sectionId) {
  if (!sectionId) return;

  navItems.forEach((nav) => {
    nav.classList.toggle("active", nav.dataset.section === sectionId);
  });

  tabPanels.forEach((panel) => {
    const isTarget = panel.id === sectionId;
    panel.hidden = !isTarget;
    panel.style.display = isTarget ? (panel.id === "overview" ? "grid" : "block") : "none";
  });
}

navItems.forEach((item) => {
  item.addEventListener("click", function (event) {
    event.preventDefault();
    const targetId = this.dataset.section;
    openTab(targetId);
    history.replaceState(null, "", `#${targetId}`);
  });
});

const initialHash = window.location.hash.replace("#", "");
const validIds = Array.from(tabPanels).map((panel) => panel.id);
if (initialHash && validIds.includes(initialHash)) {
  openTab(initialHash);
} else if (validIds.length > 0) {
  openTab(validIds[0]);
}

function getUserIdParam() {
  return new URLSearchParams(window.location.search).get("userId");
}

function withUserId(path) {
  const userId = getUserIdParam();
  if (!userId) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}userId=${encodeURIComponent(userId)}`;
}

if (applyBtn) {
  applyBtn.setAttribute("href", withUserId("../dashboard-applyform/applyform.html"));
}

function setText(id, value, fallback = "—") {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value !== undefined && value !== null && value !== "" ? value : fallback;
  }
}

function renderApplicationRows(apps = []) {
  if (!applicationsTbody) return;
  applicationsTbody.innerHTML = "";

  if (!apps.length) {
    applicationsTbody.innerHTML = `<tr><td colspan="6">No submitted verification applications.</td></tr>`;
    return;
  }

  apps.forEach((appItem) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${appItem.requestId || ""}</td>
      <td>${appItem.instrumentType || ""}</td>
      <td>${appItem.serialNo || ""}</td>
      <td>${appItem.location || ""}</td>
      <td>${appItem.scheduledDate || ""}</td>
      <td>${appItem.status || ""}</td>
    `;
    applicationsTbody.appendChild(tr);
  });
}

function renderHistoryRows(historyItems = []) {
  if (!historyTbody) return;
  historyTbody.innerHTML = "";

  if (!historyItems.length) {
    historyTbody.innerHTML = `<tr><td colspan="5">No verification history yet.</td></tr>`;
    return;
  }

  historyItems.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.requestId || ""}</td>
      <td>${item.instrumentType || ""}</td>
      <td>${item.serialNo || ""}</td>
      <td>${item.inspectionDate || ""}</td>
      <td>${item.status || ""}</td>
    `;
    historyTbody.appendChild(tr);
  });
}

async function loadManufacturerDashboard() {
  if (!applicationsTbody) return;

  try {
    const userId = getUserIdParam();
    const apiUrl = userId
      ? `/api/manufacturer/dashboard?userId=${encodeURIComponent(userId)}`
      : "/api/manufacturer/dashboard";

    const res = await fetch(apiUrl, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401 || res.status === 403) {
      window.location.href = "../login-signup/login.html";
      return;
    }

    if (!res.ok) {
      throw new Error("Failed to load manufacturer dashboard");
    }

    const data = await res.json();
    const user = data.user || {};
    const stats = data.stats || {};

    setText("topbar-name", user.orgName || user.fullName);
setText("topbar-id", user.manufacturerCode);

setText("prof-status", "Registered Manufacturer");
setText("prof-name", user.orgName || user.fullName);
setText("prof-id", user.licenseId);
setText("prof-role", user.role);
setText("prof-email", user.email);
setText("prof-zone", user.assignedZone || user.orgName);
    setText("total-count", stats.totalFiled ?? 0, "0");
    setText("stat-pending", stats.pending ?? 0, "0");
    setText("stat-verified", stats.verified ?? 0, "0");
    setText("stat-rejected", stats.rejected ?? 0, "0");

    renderApplicationRows(data.applications || []);
    renderHistoryRows(data.history || []);
  } catch (err) {
    console.error("Manufacturer dashboard error:", err);
    setText("prof-status", "Unable to load");
  }
}

loadManufacturerDashboard();

if (searchInput && applicationsTbody) {
  searchInput.addEventListener("keyup", function () {
    const searchText = searchInput.value.toLowerCase();
    const rows = applicationsTbody.querySelectorAll("tr");

    rows.forEach((row) => {
      if (row.children.length < 6) return;
      const rowText = row.innerText.toLowerCase();
      row.style.display = rowText.includes(searchText) ? "" : "none";
    });
  });
}