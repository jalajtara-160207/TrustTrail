const API_BASE_URL = "http://localhost:8000";

/**
 * Common function to communicate with the TrustTrail backend.
 */
async function authRequest(endpoint, method = "POST", body = null) {
  const options = {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  } catch (error) {
    console.error("Authentication network error:", error);
    throw new Error(
      "Unable to connect to TrustTrail server. Please check whether the backend is running."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from the server.");
  }

  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : typeof data.message === "string"
          ? data.message
          : "Something went wrong. Please try again.";

    throw new Error(message);
  }

  return data;
}

/**
 * Registration: request OTP using full name and email.
 */
export function requestRegisterOtp(fullName, email) {
  return authRequest(
    "/auth/register/request-otp",
    "POST",
    {
      full_name: fullName,
      email: email,
    }
  );
}

/**
 * Registration: verify OTP and create the account.
 */
export function verifyRegisterOtp(fullName, email, otp) {
  return authRequest(
    "/auth/register/verify-otp",
    "POST",
    {
      full_name: fullName,
      email: email,
      otp: otp,
    }
  );
}

/**
 * Login: request OTP using email only.
 */
export function requestLoginOtp(email) {
  return authRequest(
    "/auth/login/request-otp",
    "POST",
    {
      email: email,
    }
  );
}

/**
 * Login: verify OTP.
 */
export function verifyLoginOtp(email, otp) {
  return authRequest(
    "/auth/login/verify-otp",
    "POST",
    {
      email: email,
      otp: otp,
    }
  );
}

/**
 * Retrieve currently authenticated user details.
 */
export function getCurrentUser() {
  return authRequest("/auth/me", "GET");
}

/**
 * Logout the currently authenticated user.
 */
export function logoutUser() {
  return authRequest("/auth/logout", "POST");
}
/**
 * Update the authenticated user's display name.
 */
export function updateUserProfile(fullName) {
  return authRequest(
    "/auth/profile",
    "PATCH",
    {
      full_name: fullName,
    }
  );
}