const root = document.documentElement;
const themeButton = document.querySelector(".theme-button");
function syncThemeLabel() {
  themeButton.setAttribute(
    "aria-label",
    root.dataset.theme === "dark"
      ? "Switch to light theme"
      : "Switch to dark theme",
  );
}
syncThemeLabel();
function toggleTheme() {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("mj-theme", root.dataset.theme);
  } catch {}
  syncThemeLabel();
}
// Cross-fade the whole page between themes where the browser supports it.
themeButton.addEventListener("click", () => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !still) document.startViewTransition(toggleTheme);
  else toggleTheme();
});
const notes = {
  jdauto: {
    title: "JD Auto",
    intro: "A car detailing website concept I built as part of my web design work.",
    sections: [
      [
        "The idea",
        "Give a detailing studio a place to explain its services, show its work, and help visitors get in touch.",
      ],
      [
        "What I worked on",
        "The page layout, service sections, photo gallery, and navigation. I wanted visitors to be able to browse the site and find the contact details without digging around.",
      ],
      [
        "Design choices",
        "I used a dark layout to keep the attention on the cars and detailing work. The navigation brings the services, gallery, and contact sections together in one website.",
      ],
      [
        "Project type",
        "This is a concept project from my web design work, included here to show the website I built.",
      ],
    ],
    url: "http://jdauto.primeridgestudios.com/",
  },
  wedding: {
    title: "Wedding RSVP",
    intro:
      "A wedding invitation with a little more going on behind the scenes.",
    sections: [
      [
        "The idea",
        "Give guests a personal invitation they can open on their phone, and give the couple one place to manage replies.",
      ],
      [
        "What I worked on",
        "The album-style invitation, personalised guest links, RSVP editing, guest messages, and the admin dashboard. Supabase stores the RSVP and message data.",
      ],
      [
        "The details that mattered",
        "Guests need to be able to update their reply without creating duplicates. The invitation also needs to feel comfortable on a phone, including swiping through the album and scrolling longer pages.",
      ],
      [
        "About the demo",
        "This separate template uses fictional names, dates, venue information, and sample artwork. Replies and messages save only in your browser. The demo dashboard shows a fictional guest list, RSVP counts, and message moderation. Both views use local browser storage and have no connection to the original database.",
      ],
    ],
    url: "demos/wedding/",
    linkLabel: "Guest demo",
    dashboardUrl: "demos/wedding/dashboard/",
  },
  ridge: {
    title: "PrimeRidge Studios",
    intro: "My own space for website and system projects.",
    sections: [
      [
        "The idea",
        "Keep my website and system projects in one place, with examples of my work.",
      ],
      [
        "What I worked on",
        "Page structure, service descriptions, project presentation, mobile layouts, and the contact flow.",
      ],
      [
        "What it taught me",
        "A website needs to explain itself clearly. Working on my own site made me spend more time on the order of information and what a visitor actually needs to know.",
      ],
      [
        "Next improvement",
        "Keep the project examples current and give each one enough context to explain the work behind it.",
      ],
    ],
    url: "https://primeridgestudios.com",
  },
};
const dialog = document.querySelector("#project-dialog");
let lastTrigger;
document.querySelectorAll("[data-project]").forEach((button) =>
  button.addEventListener("click", () => {
    lastTrigger = button;
    const project = notes[button.dataset.project];
    const content = document.querySelector("#dialog-content");
    content.replaceChildren();
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = project.title;
    content.append(title);
    const intro = document.createElement("p");
    intro.className = "dialog-intro";
    intro.textContent = project.intro;
    content.append(intro);
    project.sections.forEach(([heading, copy]) => {
      const section = document.createElement("section");
      const h = document.createElement("h3");
      h.textContent = heading;
      const p = document.createElement("p");
      p.textContent = copy;
      section.append(h, p);
      content.append(section);
    });
    if (project.url) {
      const a = document.createElement("a");
      a.href = project.url;
      a.textContent = project.linkLabel || "Visit website";
      a.className = "text-link";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      content.append(a);
    }
    if (project.dashboardUrl) {
      const a = document.createElement("a");
      a.href = project.dashboardUrl;
      a.textContent = "Dashboard demo";
      a.className = "text-link dashboard-link";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      content.append(a);
    }
    dialog.showModal();
    document.body.classList.add("modal-open");
  }),
);
function closeDialog() {
  dialog.close();
}
document.querySelector(".close-dialog").addEventListener("click", closeDialog);
dialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  lastTrigger?.focus();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      closeDialog();
  }
});

// View supplied screenshots at their original proportions.
const screenshotDialog = document.querySelector("#screenshot-dialog");
let screenshotTrigger;
document.querySelectorAll("[data-screenshot]").forEach((button) =>
  button.addEventListener("click", () => {
    screenshotTrigger = button;
    const image = document.querySelector("#screenshot-full");
    image.src = button.dataset.screenshot;
    image.alt = button.querySelector("img").alt;
    document.querySelector("#screenshot-title").textContent =
      button.dataset.caption;
    screenshotDialog.showModal();
    document.body.classList.add("modal-open");
  }),
);
document
  .querySelector(".screenshot-close")
  .addEventListener("click", () => screenshotDialog.close());
screenshotDialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  screenshotTrigger?.focus();
});
screenshotDialog.addEventListener("click", (event) => {
  if (event.target !== screenshotDialog) return;
  const box = screenshotDialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    screenshotDialog.close();
});

// The email button copies the address, then cross-fades to "Copied".
const emailButton = document.querySelector("button.contact-email");
let copyTimer;
if (emailButton) {
  const email = emailButton.dataset.email;
  const label = emailButton.querySelector("span");
  // Both labels sit on top of each other so one can fade into the other.
  const done = document.createElement("span");
  done.textContent = "Copied \u2713";
  done.className = "copied-label";
  done.setAttribute("aria-hidden", "true");
  emailButton.append(done);

  const showCopied = (copied) => {
    emailButton.classList.toggle("copied", copied);
    label.setAttribute("aria-hidden", String(copied));
    done.setAttribute("aria-hidden", String(!copied));
  };

  emailButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Copying is blocked: open the mail app instead.
      window.location.href = `mailto:${email}`;
      return;
    }
    showCopied(true);
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => showCopied(false), 2000);
  });
}

// Underline the section you're reading in the header.
const navLinks = document.querySelectorAll(".header nav a");
function markSection() {
  const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 4;
  let current;
  navLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section.getBoundingClientRect().top < window.innerHeight * 0.4) current = link;
  });
  if (atBottom) current = navLinks[navLinks.length - 1];
  navLinks.forEach((link) =>
    link === current ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"),
  );
}
window.addEventListener("scroll", markSection, { passive: true });
markSection();
