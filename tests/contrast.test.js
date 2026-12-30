import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");

function token(name) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[a-f0-9]{6})\\s*;`, "i"));
  assert.ok(match, `Missing color token: ${name}`);
  return match[1];
}

function luminance(hex) {
  const components = hex.slice(1).match(/../g).map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return components.reduce((sum, component, i) => sum + component * [0.2126, 0.7152, 0.0722][i], 0);
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("form text and focus indicators meet their WCAG contrast thresholds", () => {
  for (const [foreground, background, minimum] of [
    ["white", "blue-900", 4.5],
    ["blue-300", "blue-900", 4.5],
    ["blue-950", "green", 4.5],
    ["blue-950", "green-hover", 4.5],
    ["white", "blue-900", 3],
    ["red", "blue-900", 3],
  ]) {
    assert.ok(contrast(token(foreground), token(background)) >= minimum, `${foreground} / ${background}`);
  }
});

test("feedback and footer accent contrast against the brightest possible mobile overlay", () => {
  // Composite the actual translucent overlay over white, its worst-case backdrop.
  const match = css.match(/--overlay:\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
  assert.ok(match);
  const alpha = Number(match[4]);
  const brightestBackground = "#" + match.slice(1, 4).map((value) =>
    Math.round(Number(value) * alpha + 255 * (1 - alpha)).toString(16).padStart(2, "0")
  ).join("");

  for (const foreground of ["red", "green", "blue-300", "footer-accent"]) {
    assert.ok(contrast(token(foreground), brightestBackground) >= 4.5, foreground);
  }
});
