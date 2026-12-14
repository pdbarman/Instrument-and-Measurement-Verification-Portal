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

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (regpassword.value !== confirmpassword.value) {
    console.error('Passwords do not match');
    return;
  }

  const trader = {
    role: regrole.value,
    fullName: fullname.value,
    orgName: orgname.value,
    licenseId: licenseId.value,
    email: regemail.value,
    password: regpassword.value,
  };

  try {
    if (signbtn) {
      signbtn.disabled = true;
    }

    const response = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(trader),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    console.log('Success:', data);
  } catch (error) {
    console.error('Error submitting form:', error.message);
    validateSignupForm();
  }
});