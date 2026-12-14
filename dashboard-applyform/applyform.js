const applicationForm = document.getElementById("application-form");

if (applicationForm) {
  applicationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // 1. Instrument Type and Capacity added element
    const category = document.getElementById("instrument-type").value;
    const capacity = document.getElementById("capacity").value.trim();
    const fullInstrumentName = `${category} (${capacity})`;

    // 2. Role picking to redirect to the correct applicant page
    const role = document.getElementById("applicant-role").value;

    // 3. JSON payload ready
    const applicationPayload = {
      applicantRole: role,
      licenseId: document.getElementById("license-id").value.trim(),
      businessName: document.getElementById("business-name").value.trim(),
      location: document.getElementById("location").value.trim(),
      instrumentType: fullInstrumentName,
      serialNo: document.getElementById("serial-no").value.trim(),
      modelNo: document.getElementById("model-no").value.trim(),
      preferredDate: document.getElementById("preferred-date").value,
      requestType: document.getElementById("request-type").value,
      notes: document.getElementById("notes").value.trim(),
      status: "Pending"
    };

    // [BACKEND HOOK]:
    // yahan fetch('/api/applications/create', { method: 'POST', body: JSON.stringify(applicationPayload) }) lagayega
    console.log("Application Ready for Backend:", applicationPayload);

    alert("Verification application submitted successfully!");

    // 4. redirecting back to the respective html pages
    if (role === "Manufacturer") {
      window.location.href = "../manufacturer-module/manufacturer.html";
    } else if (role === "Factory Owner") {
      window.location.href = "../factory-owner-module/owner.html";
    } else {
      window.history.back();
    }
  });
}
