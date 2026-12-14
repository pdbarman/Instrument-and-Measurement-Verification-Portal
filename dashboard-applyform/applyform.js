const applicationForm = document.getElementById("application-form");

function getUserIdParam() {
  return new URLSearchParams(window.location.search).get("userId");
}

function withUserId(path) {
  const userId = getUserIdParam();
  if (!userId) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}userId=${encodeURIComponent(userId)}`;
}

if (applicationForm) {
  applicationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const category = document.getElementById("instrument-type").value;
    const capacity = document.getElementById("capacity").value.trim();
    const fullInstrumentName = capacity ? `${category} (${capacity})` : category;
    const role = document.getElementById("applicant-role").value;
    const userId = getUserIdParam();

    const applicationPayload = {
      userId,
      applicantRole: role,
      licenseId: document.getElementById("license-id").value.trim(),
      businessName: document.getElementById("business-name").value.trim(),
      location: document.getElementById("location").value.trim(),
      instrumentType: fullInstrumentName,
      capacity,
      serialNo: document.getElementById("serial-no").value.trim(),
      modelNo: document.getElementById("model-no").value.trim(),
      preferredDate: document.getElementById("preferred-date").value,
      requestType: document.getElementById("request-type").value,
      notes: document.getElementById("notes").value.trim(),
    };

    try {
      const apiUrl = userId
        ? `/api/applications/create?userId=${encodeURIComponent(userId)}`
        : "/api/applications/create";

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(applicationPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit application");
      }

      alert(data.message || "Verification application submitted successfully!");

      if (role === "Manufacturer") {
        window.location.href = withUserId("../manufacturer-module/manufacturer.html");
      } else if (role === "Factory Owner") {
        window.location.href = withUserId("../factory-owner-module/owner.html");
      } else {
        window.history.back();
      }
    } catch (err) {
      console.error("Application submit error:", err);
      alert(err.message);
    }
  });
}