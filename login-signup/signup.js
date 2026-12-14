const form = document.getElementById('signupForm');
const signbtn = document.getElementById('signupBtn');
const regrole = document.getElementById('regRole');
const fullname = document.getElementById('fullName');
const orgname = document.getElementById('orgName');
const licenseId = document.getElementById('licenseId');
const regemail = document.getElementById('regEmail');
const regpassword = document.getElementById('regPassword');
const confirmpassword = document.getElementById('confirmPassword');

function validateSignupForm() {
  const hasRole = regrole && regrole.value.trim() !== '';
  const hasFullName = fullname && fullname.value.trim() !== '';
  const hasOrgName = orgname && orgname.value.trim() !== '';
  const hasLicenseId = licenseId && licenseId.value.trim() !== '';
  const hasEmail = regemail && regemail.value.trim() !== '';
  const passVal = regpassword ? regpassword.value : '';
  const confirmVal = confirmpassword ? confirmpassword.value : '';

  const passwordsValid = passVal.length >= 6 && passVal === confirmVal;
  const isValid =
    hasRole && hasFullName && hasOrgName && hasLicenseId && hasEmail && passwordsValid;

  if (signbtn) {
    signbtn.disabled = !isValid;
  }
}

[regrole, fullname, orgname, licenseId, regemail, regpassword, confirmpassword].forEach(
  (field) => {
    if (field) {
      field.addEventListener('input', validateSignupForm);
      field.addEventListener('change', validateSignupForm);
    }
  }
);

validateSignupForm();

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!regpassword || !confirmpassword || regpassword.value !== confirmpassword.value) {
      alert('Passwords do not match');
      validateSignupForm();
      return;
    }

    const trader = {
      role: regrole.value.trim(),
      fullName: fullname.value.trim(),
      orgName: orgname.value.trim(),
      licenseId: licenseId.value.trim(),
      email: regemail.value.trim(),
      password: regpassword.value,
    };

    try {
      if (signbtn) {
        signbtn.disabled = true;
      }

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(trader),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
      }

      const targetUrl = new URL(data.redirectTo || '../index.html', window.location.origin);
      if (data.user?.id) {
        targetUrl.searchParams.set('userId', data.user.id);
      }

      window.location.href = targetUrl.pathname + targetUrl.search;
    } catch (error) {
      console.error('Error submitting form:', error.message);
      alert(error.message || 'Signup failed');
      validateSignupForm();
    }
  });
}