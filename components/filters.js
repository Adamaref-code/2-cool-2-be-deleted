// Anna works on this file
console.log('filters.js loaded');

import { filterFeed } from './feed.js';

const API_URL = 'https://hyperchirp.vercel.app/api/chirps';

const filtersContainer = document.querySelector('#filters');
const leftChevron = document.querySelector('#scroll-left');
const rightChevron = document.querySelector('#scroll-right');

async function loadFilters() {
    const response = await fetch(API_URL);
    const chirps = await response.json();

    const tags = [
        ...new Set(chirps.map((chirp) => chirp.tag).filter(Boolean))
    ];

    renderFilters(tags);
    addFilterListeners();
    updateChevronVisibility();
}

window.loadFilters = loadFilters;

function renderFilters(tags) {
    filtersContainer.innerHTML = `
        <button class="filter-chip active" data-filter="all" aria-pressed="true">
            All
        </button>
    `;

    tags.forEach((tag) => {
        filtersContainer.innerHTML += `
            <button class="filter-chip" data-filter="${tag}" aria-pressed="false">
                #${tag}
            </button>
        `;
    });
}

function addFilterListeners() {
    const filterButtons = document.querySelectorAll('.filter-chip');

    filterButtons.forEach((button) => {
        button.addEventListener('click', (event) => {
            const selectedFilter = event.currentTarget.dataset.filter;

            filterFeed(selectedFilter);

            filterButtons.forEach((button) => {
                button.classList.remove('active');
                button.setAttribute('aria-pressed', 'false');
            });

            event.currentTarget.classList.add('active');
            event.currentTarget.setAttribute('aria-pressed', 'true');
        });
    });
}

function updateChevronVisibility() {
    const maxScrollLeft =
        filtersContainer.scrollWidth - filtersContainer.clientWidth;

    const atStart = filtersContainer.scrollLeft <= 0;
    const atEnd = filtersContainer.scrollLeft >= maxScrollLeft - 5;

    setChevronHidden(leftChevron, atStart);
    setChevronHidden(rightChevron, atEnd);
}

function setChevronHidden(chevron, hidden) {
    chevron.classList.toggle('hidden', hidden);
    chevron.disabled = hidden;
}

filtersContainer.addEventListener('scroll', updateChevronVisibility);

leftChevron.addEventListener('click', () => {
    filtersContainer.scrollBy({
        left: -300,
        behavior: 'smooth'
    });
});

rightChevron.addEventListener('click', () => {
    filtersContainer.scrollBy({
        left: 300,
        behavior: 'smooth'
    });
});

loadFilters();