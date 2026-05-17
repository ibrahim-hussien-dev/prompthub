// just a small script for any simple interactivity

// highlight the active nav link based on current page
document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll(".navbar ul a");
    const currentPath = window.location.pathname;

    links.forEach((link) => {
        // check if the link href matches current path
        if (link.getAttribute("href") === currentPath) {
            link.style.color = "#7c5cfc";
        }
    });
});
