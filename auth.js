(() => {
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const alertEl = document.getElementById("authAlert");

  function showAlert(type, message, link) {
    if (!alertEl) return;

    const iconClass =
      type === "success"
        ? "bx-check-circle"
        : type === "error"
          ? "bx-error-circle"
          : "bx-info-circle";

    alertEl.className = `auth-alert auth-alert--${type}`;
    alertEl.textContent = "";

    const icon = document.createElement("i");
    icon.className = `bx ${iconClass}`;
    icon.setAttribute("aria-hidden", "true");

    const textWrap = document.createElement("span");
    textWrap.append(document.createTextNode(message));

    if (link) {
      textWrap.append(document.createTextNode(" "));
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.textContent = link.label;
      textWrap.append(anchor);
    }

    alertEl.append(icon, textWrap);
    alertEl.hidden = false;
  }

  function clearAlert() {
    if (!alertEl) return;
    alertEl.hidden = true;
    alertEl.textContent = "";
  }

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      if (input && input.type !== "checkbox") {
        input.classList.add("is-invalid");
      }
      if (input) {
        input.setAttribute("aria-invalid", "true");
      }
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("is-visible");
      }
      return false;
    }

    if (input) {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
    }
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("is-visible");
    }
    return true;
  }

  function wireClearOnInput(input, errorId) {
    if (!input) return;
    const eventName = input.type === "checkbox" ? "change" : "input";
    input.addEventListener(eventName, () => {
      setFieldError(input, errorId, "");
      if (alertEl && alertEl.classList.contains("auth-alert--error")) {
        clearAlert();
      }
    });
  }

  // Password show/hide toggles
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    const targetId = btn.getAttribute("data-toggle-password");
    const input = document.getElementById(targetId);
    const icon = btn.querySelector("i");
    if (!input || !icon) return;

    btn.addEventListener("click", () => {
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      icon.classList.toggle("bx-hide", showing);
      icon.classList.toggle("bx-show", !showing);
      btn.setAttribute("aria-pressed", String(!showing));
      const fieldLabel = targetId.toLowerCase().includes("confirm")
        ? "confirm password"
        : "password";
      btn.setAttribute(
        "aria-label",
        showing ? `Show ${fieldLabel}` : `Hide ${fieldLabel}`
      );
    });
  });

  // Demo handlers for forgot password & social buttons
  document.querySelectorAll("[data-demo-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-demo-action");
      if (action === "forgot") {
        showAlert(
          "info",
          "Password reset is not connected yet. Wire this button to your backend reset endpoint when ready."
        );
      } else if (action === "social") {
        const provider = btn.getAttribute("data-provider") || "Social";
        showAlert(
          "info",
          `${provider} sign-in is a UI preview. Connect an OAuth provider to enable it.`
        );
      }
    });
  });

  // Password strength meter (Sign Up)
  const signupPassword = document.getElementById("signupPassword");
  const strengthBar = document.getElementById("strengthBar");
  const strengthLabel = document.getElementById("strengthLabel");

  function updateStrength(value) {
    if (!strengthBar || !strengthLabel) return;
    strengthBar.className = "strength-bar";

    if (!value) {
      strengthLabel.textContent = "Strength";
      return;
    }

    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;

    if (score <= 1) {
      strengthBar.classList.add("is-weak");
      strengthLabel.textContent = "Weak";
    } else if (score <= 3) {
      strengthBar.classList.add("is-fair");
      strengthLabel.textContent = "Fair";
    } else {
      strengthBar.classList.add("is-strong");
      strengthLabel.textContent = "Strong";
    }
  }

  if (signupPassword) {
    signupPassword.addEventListener("input", () => {
      updateStrength(signupPassword.value);
    });
  }

  // Sign In validation
  const signinForm = document.getElementById("signinForm");
  if (signinForm) {
    const emailInput = document.getElementById("signinEmail");
    const passwordInput = document.getElementById("signinPassword");

    wireClearOnInput(emailInput, "signinEmailError");
    wireClearOnInput(passwordInput, "signinPasswordError");

    signinForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearAlert();

      const email = emailInput.value.trim();
      const password = passwordInput.value;

      let valid = true;

      if (!email) {
        valid = setFieldError(
          emailInput,
          "signinEmailError",
          "Please enter your email address."
        ) && valid;
      } else if (!EMAIL_PATTERN.test(email)) {
        valid = setFieldError(
          emailInput,
          "signinEmailError",
          "Please enter a valid email address."
        ) && valid;
      } else {
        setFieldError(emailInput, "signinEmailError", "");
      }

      if (!password) {
        valid = setFieldError(
          passwordInput,
          "signinPasswordError",
          "Please enter your password."
        ) && valid;
      } else if (password.length < 6) {
        valid = setFieldError(
          passwordInput,
          "signinPasswordError",
          "Password must be at least 6 characters."
        ) && valid;
      } else {
        setFieldError(passwordInput, "signinPasswordError", "");
      }

      if (!valid) {
        showAlert("error", "Please fix the highlighted fields and try again.");
        return;
      }

      showAlert(
        "success",
        `Welcome back, ${email}! This is a front-end demo — connect a backend to authenticate real accounts.`,
        { href: "./index.html", label: "Back to home" }
      );
      signinForm.reset();
    });
  }

  // Sign Up validation
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    const nameInput = document.getElementById("signupName");
    const emailInput = document.getElementById("signupEmail");
    const passwordInput = document.getElementById("signupPassword");
    const confirmInput = document.getElementById("signupConfirm");
    const termsInput = document.getElementById("signupTerms");

    wireClearOnInput(nameInput, "signupNameError");
    wireClearOnInput(emailInput, "signupEmailError");
    wireClearOnInput(passwordInput, "signupPasswordError");
    wireClearOnInput(confirmInput, "signupConfirmError");
    wireClearOnInput(termsInput, "signupTermsError");

    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearAlert();

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      const confirm = confirmInput.value;

      let valid = true;

      if (name.length < 2) {
        valid = setFieldError(
          nameInput,
          "signupNameError",
          "Please enter your full name (at least 2 characters)."
        ) && valid;
      } else {
        setFieldError(nameInput, "signupNameError", "");
      }

      if (!email) {
        valid = setFieldError(
          emailInput,
          "signupEmailError",
          "Please enter your email address."
        ) && valid;
      } else if (!EMAIL_PATTERN.test(email)) {
        valid = setFieldError(
          emailInput,
          "signupEmailError",
          "Please enter a valid email address."
        ) && valid;
      } else {
        setFieldError(emailInput, "signupEmailError", "");
      }

      if (password.length < 8) {
        valid = setFieldError(
          passwordInput,
          "signupPasswordError",
          "Password must be at least 8 characters."
        ) && valid;
      } else {
        setFieldError(passwordInput, "signupPasswordError", "");
      }

      if (!confirm) {
        valid = setFieldError(
          confirmInput,
          "signupConfirmError",
          "Please confirm your password."
        ) && valid;
      } else if (confirm !== password) {
        valid = setFieldError(
          confirmInput,
          "signupConfirmError",
          "Passwords do not match."
        ) && valid;
      } else {
        setFieldError(confirmInput, "signupConfirmError", "");
      }

      if (!termsInput.checked) {
        valid = setFieldError(
          termsInput,
          "signupTermsError",
          "Please agree to the Terms of Service and Privacy Policy."
        ) && valid;
      } else {
        setFieldError(termsInput, "signupTermsError", "");
      }

      if (!valid) {
        showAlert("error", "Please fix the highlighted fields and try again.");
        return;
      }

      showAlert(
        "success",
        `Account details look great, ${name}! This is a front-end demo — connect a backend to register accounts.`,
        { href: "./signin.html", label: "Go to Sign In" }
      );
      signupForm.reset();
      updateStrength("");
    });
  }
})();
