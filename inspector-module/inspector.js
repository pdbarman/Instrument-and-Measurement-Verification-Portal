// ========================================== PART 1: DASHBOARD PAGE LOGIC (inspector.html) ==========================================
const pendingTbody = document.getElementById("pending-tbody");
const historyTbody = document.getElementById("history-tbody");
const searchInput = document.getElementById("search-input");
const navItems = document.querySelectorAll(".sidebar-nav .nav-item");

// Sidebar link click karne par active class switch karna
navItems.forEach((item) => {
  item.addEventListener("click", function () {
    navItems.forEach((nav) => nav.classList.remove("active"));
    this.classList.add("active");
  });
});

if (pendingTbody) {

  // 1. search filter 
  searchInput.addEventListener("keyup", function () {
    const searchText = searchInput.value.toLowerCase();
    const rows = pendingTbody.querySelectorAll("tr");

    rows.forEach((row) => {
      const rowText = row.innerText.toLowerCase();
      row.style.display = rowText.includes(searchText) ? "" : "none";
    });
  });

  // 2. through inspect button click, data pass to verify-form
  pendingTbody.addEventListener("click", function (event) {
    if (event.target.classList.contains("action-link")) {
      event.preventDefault();

      const row = event.target.closest("tr");
      const cells = row.querySelectorAll("td");

      const selectedRequest = {
        requestId: cells[0].innerText,
        businessName: cells[1].innerText,
        instrumentType: cells[2].innerText,
        serialNo: cells[3].innerText,
        location: cells[4].innerText
      };

      sessionStorage.setItem("currentInspection", JSON.stringify(selectedRequest));
      window.location.href = "verify-form.html";
    }
  });

  // [TEAMMATE BACKEND HOOK]:
  // Teammate yahan fetch('/api/inspector/dashboard') lagakar:
  // 1. Profile details (#prof-name, #prof-email, etc.) fill karega
  // 2. #pending-tbody aur #history-tbody mein rows render karega
  // 3. Counts (#total-count, #stat-pending, #stat-verified, #stat-rejected) update karega
}

// ========================================== PART 2: VERIFICATION FORM LOGIC (verify-form.html) ==========================================
const inspectionForm = document.getElementById("inspection-form");
const rejectBtn = document.getElementById("reject-btn");

if (inspectionForm) {

  // 1. autofill dashboard data to the verify-form page
  const savedData = JSON.parse(sessionStorage.getItem("currentInspection"));

  if (savedData) {
    document.getElementById("request-id").value = savedData.requestId;
    document.getElementById("business-name").value = savedData.businessName;
    document.getElementById("instrument-type").value = savedData.instrumentType;
    document.getElementById("serial-no").value = savedData.serialNo;
    document.getElementById("location").value = savedData.location;
  }

  // 2. form validation
  function handleFormSubmission(decisionStatus) {
    if (!inspectionForm.checkValidity()) {
      inspectionForm.reportValidity();
      return;
    }

    const verificationPayload = {
      requestId: document.getElementById("request-id").value,
      businessName: document.getElementById("business-name").value,
      instrumentType: document.getElementById("instrument-type").value,
      serialNo: document.getElementById("serial-no").value,
      location: document.getElementById("location").value,
      standardWeight: document.getElementById("standard-weight").value,
      observedWeight: document.getElementById("observed-weight").value,
      sealStatus: document.getElementById("seal-status").value,
      inspectionDate: document.getElementById("inspection-date").value,
      remarks: document.getElementById("remarks").value,
      status: decisionStatus
    };

    // [TEAMMATE BACKEND HOOK]:
    // Teammate yahan fetch('/api/inspector/verify', { method: 'POST', body: JSON.stringify(verificationPayload) }) lagayega
    console.log("Ready for Backend API:", verificationPayload);

    sessionStorage.removeItem("currentInspection");
    alert(`Verification submitted as ${decisionStatus}!`);
    window.location.href = "inspector.html";
  }

  // Approve Button Click
  inspectionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    handleFormSubmission("Approved");
  });

  // Reject Button Click
  if (rejectBtn) {
    rejectBtn.addEventListener("click", function () {
      handleFormSubmission("Rejected");
    });
  }
}
