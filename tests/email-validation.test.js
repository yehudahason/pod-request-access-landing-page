import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEmail } from "../js/email-validation.js";

test("requires a non-empty email address", () => {
  for (const value of ["", " ", "\t\n"]) {
    assert.deepEqual(validateEmail(value), {
      state: "error",
      message: "Oops! Please add your email",
    });
  }
});

test("rejects addresses without a valid basic email structure", () => {
  for (const value of ["pod", "user@", "@example.com", "user@example", "user @example.com", "a@@example.com"]) {
    assert.deepEqual(validateEmail(value), {
      state: "error",
      message: "Oops! Please check your email",
    });
  }
});

test("honors the browser's native email type validation", () => {
  assert.equal(validateEmail("user@example..com", true).state, "error");
});

test("accepts valid addresses, including padding and plus aliases", () => {
  for (const value of ["user@example.com", "  user@example.com  ", "user+pod@sub.example.co.uk"]) {
    assert.deepEqual(validateEmail(value), {
      state: "success",
      message: "Thanks! We'll be in touch soon.",
    });
  }
});
