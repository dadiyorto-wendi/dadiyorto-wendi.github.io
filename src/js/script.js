'use strict';



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// email links: the address is written as name[at]domain in the page to deter spam bots
const emailAddress = function (elem) { return elem.dataset.email.replace("[at]", "@"); }

document.querySelectorAll("a[data-email]").forEach(function (link) {
  link.href = "mailto:" + emailAddress(link);
});



// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {

    // check form validation
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }

  });
}



// open the visitor's mail app with the message filled in
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const subject = "Website message from " + form.elements.fullname.value;
  const body = form.elements.message.value + "\n\n" + form.elements.fullname.value + "\n" + form.elements.email.value;

  window.location.href = "mailto:" + emailAddress(form) +
    "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
});



// topic filters on the Portfolio and Publications pages: show only the items that carry the chosen topic
document.querySelectorAll("[data-topic-filter]").forEach(function (page) {
  const items = page.querySelectorAll("[data-topics]");
  const topicButtons = page.querySelectorAll(".topic-btn");
  const status = page.querySelector("[data-topic-status]");
  const noun = status.dataset.noun;

  const filterItems = function (topic) {
    let shown = 0;

    items.forEach(function (item) {
      const match = topic === "all" || item.dataset.topics.split("|").includes(topic);
      item.hidden = !match;
      if (match) shown++;
    });

    topicButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.topicBtn === topic);
    });

    status.textContent = topic === "all"
      ? "All " + shown + " " + noun + "s"
      : shown + " " + noun + (shown === 1 ? "" : "s") + " " + status.dataset.preposition + " " + topic;
  }

  // the buttons at the top, and the topic labels inside each publication
  page.querySelectorAll("[data-topic-btn]").forEach(function (button) {
    button.addEventListener("click", function () {
      filterItems(this.dataset.topicBtn);
      if (!this.classList.contains("topic-btn")) status.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
});



// Contact page: the Google map only loads after the visitor clicks "Show map"
const mapButton = document.querySelector("[data-map-btn]");

mapButton.addEventListener("click", function () {
  const map = document.querySelector("[data-map]");
  map.src = map.dataset.src;
  map.hidden = false;
  this.closest(".mapbox-consent").remove();
});



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// show one page (about, resume, portfolio, publications or contact) and highlight its tab
const showPage = function (name) {
  if (![...pages].some(function (page) { return page.dataset.page === name; })) return;

  for (let i = 0; i < pages.length; i++) {
    const match = pages[i].dataset.page === name;
    pages[i].classList.toggle("active", match);
    navigationLinks[i].classList.toggle("active", match);
  }
  window.scrollTo(0, 0);
}

// clicking a tab also puts its name in the address bar, so the address can be shared
navigationLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    const name = this.innerHTML.toLowerCase();
    showPage(name);
    history.replaceState(null, "", name === "about" ? location.pathname : "#" + name);
  });
});

// a link such as https://dadiyorto-wendi.github.io/#publications opens that page directly
const showPageFromAddress = function () { showPage(location.hash.slice(1).toLowerCase() || "about"); }
showPageFromAddress();
window.addEventListener("hashchange", showPageFromAddress);
