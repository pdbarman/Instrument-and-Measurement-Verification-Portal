const pendingTbody = document.getElementById("pending-tbody");
const historyTbody = document.getElementById("history-tbody");
const searchInput = document.getElementById("search-input");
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

function setText(id, value, fallback = "—") {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value !== undefined && value !== null && value !== "" ? value : fallback;
  }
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

function renderPendingRows(requests = []) {
  if (!pendingTbody) return;
  pendingTbody.innerHTML = "";

  if (!requests.length) {
    pendingTbody.innerHTML = `<tr><td colspan="6">No pending verification requests.</td></tr>`;
    return;
  }

  requests.forEach((req) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${req.requestId || ""}</td>
      <td>${req.businessName || ""}</td>
      <td>${req.instrumentType || ""}</td>
      <td>${req.serialNo || ""}</td>
      <td>${req.location || ""}</td>
      <td><a href="${withUserId("verify-form.html")}" class="action-link">Inspect</a></td>
    `;
    pendingTbody.appendChild(tr);
  });
}

function renderHistoryRows(historyItems = []) {
  if (!historyTbody) return;
  historyTbody.innerHTML = "";

  if (!historyItems.length) {
    historyTbody.innerHTML = `<tr><td colspan="5">No inspection history yet.</td></tr>`;
    return;
  }

  historyItems.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.requestId || ""}</td>
      <td>${item.businessName || ""}</td>
      <td>${item.serialNo || ""}</td>
      <td>${item.inspectionDate || ""}</td>
      <td>${item.status || ""}</td>
    `;
    historyTbody.appendChild(tr);
  });
}

async function loadInspectorDashboard() {
  if (!pendingTbody) return;

  try {
    const userId = getUserIdParam();
    const apiUrl = userId
      ? `/api/inspector/dashboard?userId=${encodeURIComponent(userId)}`
      : "/api/inspector/dashboard";

    const res = await fetch(apiUrl, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401 || res.status === 403) {
      window.location.href = "../login-signup/login.html";
      return;
    }

    if (!res.ok) {
      throw new Error("Failed to load inspector dashboard");
    }

    const data = await res.json();
    const user = data.user || {};
    const stats = data.stats || {};

    setText("topbar-name", user.fullName);
    setText("topbar-id", user.inspectorCode);

    setText("prof-status", "Verified Account");
    setText("prof-name", user.fullName);
    setText("prof-id", user.licenseId);
    setText("prof-role", user.role);
    setText("prof-email", user.email);
    setText("prof-zone", user.assignedZone || user.orgName);

    setText("total-count", stats.totalInspected ?? 0, "0");
    setText("stat-pending", stats.pending ?? 0, "0");
    setText("stat-verified", stats.verified ?? 0, "0");
    setText("stat-rejected", stats.rejected ?? 0, "0");

    renderPendingRows(data.pendingRequests || []);
    renderHistoryRows(data.history || []);
  } catch (err) {
    console.error("Dashboard load error:", err);
    setText("prof-status", "Unable to load");
  }
}

if (pendingTbody) {
  loadInspectorDashboard();

  if (searchInput) {
    searchInput.addEventListener("keyup", function () {
      const searchText = searchInput.value.toLowerCase();
      const rows = pendingTbody.querySelectorAll("tr");

      rows.forEach((row) => {
        if (row.children.length < 6) return;
        const rowText = row.innerText.toLowerCase();
        row.style.display = rowText.includes(searchText) ? "" : "none";
      });
    });
  }

  pendingTbody.addEventListener("click", function (event) {
    if (event.target.classList.contains("action-link")) {
      event.preventDefault();

      const row = event.target.closest("tr");
      const cells = row.querySelectorAll("td");
      if (cells.length < 5) return;

      const selectedRequest = {
        requestId: cells[0].innerText.trim(),
        businessName: cells[1].innerText.trim(),
        instrumentType: cells[2].innerText.trim(),
        serialNo: cells[3].innerText.trim(),
        location: cells[4].innerText.trim(),
      };

      sessionStorage.setItem("currentInspection", JSON.stringify(selectedRequest));
      window.location.href = withUserId("verify-form.html");
    }
  });
}

const inspectionForm = document.getElementById("inspection-form");
const rejectBtn = document.getElementById("reject-btn");

if (inspectionForm) {
  const savedData = JSON.parse(sessionStorage.getItem("currentInspection"));

  if (savedData) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    };

    setVal("request-id", savedData.requestId);
    setVal("business-name", savedData.businessName);
    setVal("instrument-type", savedData.instrumentType);
    setVal("serial-no", savedData.serialNo);
    setVal("location", savedData.location);
  }

  async function handleFormSubmission(decisionStatus) {
    if (!inspectionForm.checkValidity()) {
      inspectionForm.reportValidity();
      return;
    }

    const verificationPayload = {
      requestId: document.getElementById("request-id")?.value.trim(),
      businessName: document.getElementById("business-name")?.value.trim(),
      instrumentType: document.getElementById("instrument-type")?.value.trim(),
      serialNo: document.getElementById("serial-no")?.value.trim(),
      location: document.getElementById("location")?.value.trim(),
      standardWeight: document.getElementById("standard-weight")?.value,
      observedWeight: document.getElementById("observed-weight")?.value,
      sealStatus: document.getElementById("seal-status")?.value,
      inspectionDate: document.getElementById("inspection-date")?.value,
      remarks: document.getElementById("remarks")?.value.trim(),
      status: decisionStatus,
    };

    try {
      const res = await fetch("/api/inspector/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(verificationPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit verification");
      }

      sessionStorage.removeItem("currentInspection");
      alert(`Verification submitted as ${decisionStatus}!`);
      window.location.href = withUserId("inspector.html");
    } catch (err) {
      console.error("Verification submit error:", err);
      alert(err.message);
    }
  }

  inspectionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    handleFormSubmission("Approved");
  });

  if (rejectBtn) {
    rejectBtn.addEventListener("click", function () {
      handleFormSubmission("Rejected");
    });
  }
}