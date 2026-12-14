const form = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const role = document.getElementById('role');
const username = document.getElementById('username');
const password = document.getElementById('password');

function checkInputs() {
  const filled =
    role.value.trim() !== '' &&
    username.value.trim() !== '' &&
    password.value.trim() !== '';

  loginBtn.disabled = !filled;
}

role.addEventListener('change', checkInputs);
username.addEventListener('input', checkInputs);
password.addEventListener('input', checkInputs);

checkInputs();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginBtn.disabled = true;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        role: role.value.trim(),
        username: username.value.trim(),
        password: password.value,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Login failed');
    }

    const targetUrl = new URL(data.redirectTo || '../index.html', window.location.origin);
    if (data.user?.id) {
      targetUrl.searchParams.set('userId', data.user.id);
    }
    window.location.href = targetUrl.pathname + targetUrl.search;
  } catch (err) {
    console.error(err.message);
    alert(err.message);
    checkInputs();
  }
});