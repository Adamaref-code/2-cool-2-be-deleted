// Adam works on this file
// Anna took over as Adam was sick
// console.log('hello from feed.js');

import { createChirpCard } from './chirps.js';
import { showLoaderIcon } from './create-chirp.js';
import { hideLoaderIcon } from './create-chirp.js';

const API_URL = 'https://hyperchirp.vercel.app/api/chirps';
let allChirps = [];

async function loadFeed() {
	showLoaderIcon();
	try {
		const response = await fetch(API_URL);

		if (!response.ok) {
			throw new Error('Failed to load chirps');
		}

		const chirps = await response.json();
		allChirps = chirps;
		hideLoaderIcon();
		return chirps;
	} catch (error) {
		hideLoaderIcon();
		console.error(error);
		throw error;
	}
}

function renderFeed(chirps) {
	const feed = document.querySelector('#chirps');

	feed.innerHTML = '';

	if (chirps.length === 0) {
		feed.innerHTML = `
      <div class="empty-state">
        It's empty here
      </div>
    `;
		return;
	}

	chirps.forEach((chirp) => {
		// Rubi's created Chirp Card code here
		const chirpCard = createChirpCard(chirp);
		feed.appendChild(chirpCard);
	});
}

async function refreshFeed() {
	const feed = document.querySelector('#chirps');
	showLoaderIcon();
	try {
		const chirps = await loadFeed();
		renderFeed(chirps);
		hideLoaderIcon();
	} catch (error) {
		hideLoaderIcon();
		feed.innerHTML = `
      <div class="error-state">
        <p>Something went wrong. Try reloading.</p>
        <button id="retry-button">Reload</button>
      </div>
    `;

		document
			.querySelector('#retry-button')
			.addEventListener('click', refreshFeed);
	}
}

// Load feed when page starts
refreshFeed();

window.refreshFeed = refreshFeed;

export async function filterFeed(tag) {
	const chirps = await loadFeed();

	if (tag === 'all') {
		renderFeed(chirps);
		return;
	}

	const filteredChirps = allChirps.filter((chirp) => {
		return (
			chirp.tag &&
			chirp.tag.toLowerCase().replace('#', '') === tag.toLowerCase()
		);
	});

	renderFeed(filteredChirps);
}
