# Frontend Mentor - Pod request access landing page solution

This is my solution to the [Pod request access landing page challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/pod-request-access-landing-page-eyTmdkLSG). The project focuses on responsive design, accessible form interactions, and maintainable vanilla JavaScript.

## Overview

### The challenge

Users should be able to:

- View the landing page on mobile, tablet, and desktop devices.
- See hover and keyboard focus states for interactive elements.
- Request access using an email address.
- Receive clear feedback when the email is missing, invalid, or successfully validated.

The form is a front-end demonstration; it does not send or store email addresses.

### Screenshot

![Pod request access landing page](./screenshot.png)

### Links

- [Live site on GitHub Pages](https://yehudahason.github.io/pod-request-access-landing-page/)
- [Source code on GitHub](https://github.com/yehudahason/pod-request-access-landing-page)

## My process

### Built with

- Semantic HTML5
- CSS custom properties, Flexbox, and mobile-first media queries
- Responsive images with `picture` and `source`
- Vanilla JavaScript (ES modules)
- Node.js built-in test runner
- Playwright and axe-core

### Accessibility

- Native form controls and accessible input labels.
- Full keyboard navigation with visible focus indicators.
- Required-field and email-format validation.
- Dynamic `aria-invalid` and `aria-describedby` for validation feedback.
- Live status announcements using `role="status"`.
- Focus management when validation fails.
- High-contrast text and support for forced-colors mode.
- Responsive, flexible layouts designed to accommodate text resizing.
- Decorative images excluded from the accessibility tree.

### What I learned

- How to build a responsive landing page using a mobile-first CSS approach without a framework.
- How to combine native HTML form validation with custom JavaScript feedback.
- How to communicate validation states to screen-reader users and manage keyboard focus.
- How to separate validation logic from DOM manipulation, making the code easier to maintain and test.
- How to check color contrast against a translucent background and improve accessibility while preserving the original design.
- How to write unit tests and browser-based accessibility regression tests using the Node.js test runner, Playwright, and axe-core.

## Getting started

Clone the repository and install the development dependencies using Node.js 24 or later:

```bash
git clone https://github.com/yehudahason/pod-request-access-landing-page.git
cd pod-request-access-landing-page
npm ci
```

The website does not require a build step. Serve the project with a local HTTP server, such as Live Server or Python:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Testing

Run the email validation and color contrast unit tests:

```bash
npm test
```

Install the Playwright browser and run the browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The browser test suite covers keyboard navigation, validation feedback, focus management, responsive layouts, text resizing, forced colors, and automated WCAG A/AA checks with axe-core.

## Author

Coded by **Yehuda Hason**.

- [GitHub](https://github.com/yehudahason)
- [Frontend Mentor](https://www.frontendmentor.io/profile/yehudahason)
