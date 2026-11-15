const siteNav = document.getElementById("site-nav");
const navToggle = document.querySelector(".nav-toggle");

if (siteNav && navToggle) {
  const closeNav = function () {
    siteNav.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
  };

  navToggle.addEventListener("click", function () {
    const isOpen = siteNav.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });

  siteNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeNav();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860) {
      closeNav();
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealItems.length) {
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach(function (item) {
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach(function (item) {
    item.classList.add("is-visible");
  });
}

const toTop = document.querySelector(".to-top");

if (toTop) {
  const updateToTop = function () {
    if (window.scrollY > 500) {
      toTop.classList.add("is-visible");
    } else {
      toTop.classList.remove("is-visible");
    }
  };

  updateToTop();
  window.addEventListener("scroll", updateToTop, { passive: true });
}

const heroSection = document.querySelector(".hero");
const scene = document.querySelector(".scene");
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroSection && scene && !reduceMotionQuery.matches) {
  let pointerX = 0;
  let pointerY = 0;

  const applyPointer = function () {
    scene.style.setProperty("--px", pointerX.toFixed(3));
    scene.style.setProperty("--py", pointerY.toFixed(3));
  };

  const applyScroll = function () {
    const rect = heroSection.getBoundingClientRect();
    const height = rect.height || 1;
    const progress = Math.min(1, Math.max(0, -rect.top / height));
    scene.style.setProperty("--pscroll", progress.toFixed(3));
  };

  window.addEventListener(
    "mousemove",
    function (event) {
      const rect = scene.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const nextX = (event.clientX - centerX) / (window.innerWidth / 2);
      const nextY = (event.clientY - centerY) / (window.innerHeight / 2);
      pointerX = Math.max(-1, Math.min(1, nextX));
      pointerY = Math.max(-1, Math.min(1, nextY));
      applyPointer();
    },
    { passive: true }
  );

  window.addEventListener("scroll", applyScroll, { passive: true });
  applyScroll();
}

const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbyfZZmupC5m4ushHMKgYwp0EH58ZJ0p5Nk1zy2jGUpy_8pVgKR6Jxt-C5DyTs8ZNOKo/exec";

const signupForm = document.getElementById("signup-form");

if (signupForm) {
  const successMessage = signupForm.querySelector(".form-success");
  const submitButton = signupForm.querySelector('button[type="submit"]');

  const showMessage = function (text, isError) {
    if (!successMessage) {
      return;
    }
    successMessage.hidden = false;
    successMessage.textContent = text;
    successMessage.classList.toggle("is-error", Boolean(isError));
  };

  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = new FormData(signupForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();

    if (!name || !email) {
      return;
    }

    if (!GOOGLE_SHEET_URL) {
      showMessage("Спасибо! Это учебная форма — таблица ещё не подключена.", false);
      signupForm.reset();
      return;
    }

    if (successMessage) {
      successMessage.hidden = true;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Отправляем...";
    }

    const body = new URLSearchParams();
    body.append("name", name);
    body.append("email", email);

    fetch(GOOGLE_SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body: body.toString()
    })
      .then(function () {
        showMessage("Спасибо! Заявка отправлена — скоро напишем.", false);
        signupForm.reset();
      })
      .catch(function () {
        showMessage("Не получилось отправить. Проверь интернет и попробуй ещё раз.", true);
      })
      .finally(function () {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Записаться на курс";
        }
      });
  });
}
