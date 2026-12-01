// Anna works on this file

console.log("filters.js loaded");

import { filterFeed } from './feed.js';

const API_URL = "https://hyperchirp.vercel.app/api/chirps";

async function loadFilters() {
    const response = await fetch(API_URL);
    const chirps = await response.json();

    const tags = [
        ...new Set(
            chirps
                .map((chirp) => chirp.tag)
                .filter(Boolean)
        )
    ];

    renderFilters(tags);
    addFilterListeners();
}

function renderFilters(tags) {
    const filtersContainer = document.querySelector("#filters");

    filtersContainer.innerHTML = `
        <button class="filter-chip active" data-filter="all">
            All
        </button>
    `;

    tags.forEach((tag) => {
        filtersContainer.innerHTML += `
            <button class="filter-chip" data-filter="${tag}">
                #${tag}
            </button>
        `;
    });
}


function addFilterListeners() {
    const filterButtons = document.querySelectorAll(".filter-chip");

    filterButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
            const selectedFilter =
                event.currentTarget.dataset.filter;

            filterFeed(selectedFilter);

            filterButtons.forEach((button) => {
                button.classList.remove("active");
            });

            event.currentTarget.classList.add("active");
        });
    });
}

const filtersContainer = document.querySelector("#filters");

document
    .querySelector("#scroll-left")
    .addEventListener("click", () => {
        filtersContainer.scrollBy({
            left: -300,
            behavior: "smooth"
        });
    });

document
    .querySelector("#scroll-right")
    .addEventListener("click", () => {
        filtersContainer.scrollBy({
            left: 300,
            behavior: "smooth"
        });
    });

loadFilters();