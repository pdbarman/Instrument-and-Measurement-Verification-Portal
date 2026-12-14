const applicationsTbody = document.getElementById("applications-tbody");
const historyTbody = document.getElementById("history-tbody");
const searchInput = document.getElementById("search-input");
const navItems = document.querySelectorAll(".sidebar-nav .nav-item");

// 1. sidebar active
navItems.forEach((item) => {
  item.addEventListener("click", function () {
    navItems.forEach((nav) => nav.classList.remove("active"));
    this.classList.add("active");
  });
});

// 2. search filter
if (searchInput && applicationsTbody) {
  searchInput.addEventListener("keyup", function () {
    const searchText = searchInput.value.toLowerCase();
    const rows = applicationsTbody.querySelectorAll("tr");

    rows.forEach((row) => {
      const rowText = row.innerText.toLowerCase();
      row.style.display = rowText.includes(searchText) ? "" : "none";
    });
  });
}

// [BACKEND HOOK]:
// yahan fetch('/api/owner/dashboard') lagakar:
// 1. Profile details (#prof-name, #prof-id, #prof-email, #prof-phone, #prof-zone) fill karega
// 2. #applications-tbody (Pending/Scheduled) aur #history-tbody (Approved/Rejected) mein rows render karega
// 3. Counts (#total-count, #stat-pending, #stat-verified, #stat-rejected) update karega
