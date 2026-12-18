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



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}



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



// publications: filter the list by topic
const topicButtons = document.querySelectorAll(".topic-btn[data-topic-btn]");
const topicStatus = document.querySelector("[data-topic-status]");
const publicationItems = document.querySelectorAll("[data-topics]");

const filterPublications = function (topic) {
  let shown = 0;

  publicationItems.forEach(function (item) {
    const match = topic === "all" || item.dataset.topics.split("|").includes(topic);
    item.hidden = !match;
    if (match) shown++;
  });

  topicButtons.forEach(function (button) {
    button.setAttribute("aria-pressed", button.dataset.topicBtn === topic);
  });

  topicStatus.textContent = topic === "all"
    ? "All " + shown + " publications"
    : shown + (shown === 1 ? " publication" : " publications") + " on " + topic;
}

// the topic buttons at the top, and the topic labels inside each publication
document.querySelectorAll("[data-topic-btn]").forEach(function (button) {
  button.addEventListener("click", function () {
    filterPublications(this.dataset.topicBtn);
    if (!this.classList.contains("topic-btn")) topicStatus.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {

    for (let i = 0; i < pages.length; i++) {
      if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
        pages[i].classList.add("active");
        navigationLinks[i].classList.add("active");
        window.scrollTo(0, 0);
      } else {
        pages[i].classList.remove("active");
        navigationLinks[i].classList.remove("active");
      }
    }

  });
}
