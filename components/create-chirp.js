//Rita works on this file
const composeForm = document.querySelector('#chirp-form');
const openChirpFormButton = document.getElementById('open-chirp-form-button');
//tapping on Post button in the feed opens the form
openChirpFormButton.addEventListener('click', showChirpForm);
openChirpFormButton.addEventListener("keydown", showChirpForm);

//function to open the feed form
function showChirpForm() {
	document.querySelector('.gray-overlay').classList.remove('hidden');
	document.querySelector('.chirp-form').classList.remove('hidden');
	loadUsernameAndPhotoFromLocalStorage();
}

//function to close the feed form
function hideChirpForm() {
	document.querySelector('.gray-overlay').classList.add('hidden');
	document.querySelector('.chirp-form').classList.add('hidden');
}

export function showLoaderIcon() {
	const divForALoader = document.querySelector('.for-a-loader');
	const loaderImage = document.createElement('img');
	loaderImage.src = './src/images/loader-icon.svg';
	loaderImage.classList.add('loader-icon');
	loaderImage.loading = 'lazy';
	divForALoader.appendChild(loaderImage);
}

export function hideLoaderIcon() {
	const divForALoader = document.querySelector('.for-a-loader');
	divForALoader.removeChild(document.querySelector('.loader-icon'));
}

//tapping on the Post button inside the chirp form submits the form
composeForm.addEventListener('submit', async (e) => {
	e.preventDefault();
	const data = new FormData(composeForm);
	const payload = {
		author_name: data.get('author_name').trim() || 'anonymous',
		is_anonymous: !data.get('author_name').trim(), //this is not an error!  This one is a boolean and will be false when there’s an author name, and true when the field is empty.
		content: data.get('content').trim(),
		tag: data.get('tag').trim() || undefined,
		sentiment: data.get('sentiment')
	};
	const file = data.get('myImage');

	if (file instanceof File && file.size > 0) {
		payload.author_avatar = await uploadAvatar(file);
	}
	postChirp(payload);
	saveUsernameAndPhotoToLocalStorage(payload);
});
//tapping on X button in the chirp form will clear all fields and close the form,
//it will clear the form because X button has type=reset attribute
composeForm.addEventListener('reset', hideChirpForm);
//and the data goes to the server
async function postChirp(payload) {
	try {
		showLoaderIcon();
		const response = await fetch(
			'https://hyperchirp.vercel.app/api/chirps',
			{
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			}
		);
		if (!response.ok) throw new Error('http', response.status);
		hideLoaderIcon();

		// refresh the feed
		if (window.refreshFeed) {
			await window.refreshFeed();
		}

		if (window.loadFilters) {
			await window.loadFilters();
		}

		await classifyChirp(payload.content, 'FED28-DEC1-86D3FB');
		composeForm.reset();
	} catch (error) {
		console.error(error);
		showErrorMessage();
	}
}

function showErrorMessage() {
	showChirpForm();
	hideLoaderIcon();
	const error = document.createElement('p');
	error.classList.add('error');
	error.textContent = 'Something went wrong. Please try again';
	const divForALoader = document.querySelector('.for-a-loader');
	divForALoader.appendChild(error);
	setTimeout(function () {
		divForALoader.removeChild(error);
	}, 1500);
}
let avatarPreviewUrl;

function updateUserPicture(event) {
	const file = event.currentTarget.files[0];
	if (!file) return;

	if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
	avatarPreviewUrl = URL.createObjectURL(file);
	document.querySelector('.username').src = avatarPreviewUrl;
}

document
	.querySelector('#update-username')
	.addEventListener('change', updateUserPicture);

async function uploadAvatar(file) {
	const formData = new FormData();
	formData.append('file', file);
	formData.append('upload_preset', 'ml_default');

	const response = await fetch(
		'https://api.cloudinary.com/v1_1/qodpduxz/image/upload',
		{ method: 'POST', body: formData }
	);

	if (!response.ok) throw new Error('Avatar upload failed');

	const result = await response.json();
	return result.secure_url;
}

async function classifyChirp(content, classCode) {
	const response = await fetch(
		'https://hyperchirp.vercel.app/api/sentiment',
		{
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Class-Code': classCode
			},
			body: JSON.stringify({ content })
		}
	);
	const result = await response.json();
	if (!response.ok)
		throw new Error(result.error || 'HTTP ' + response.status);
	return result;
}

//next time you post the username and picture, if any set them, will persist
function saveUsernameAndPhotoToLocalStorage(payload) {
	let userName = payload.author_name;
	let photo = payload.author_avatar;
	if (userName) {
		localStorage.setItem('authorName', userName);
	}
	if (photo) {
		localStorage.setItem('photo', photo);
	}
}

function loadUsernameAndPhotoFromLocalStorage() {
	let authorFromLocalStorage = localStorage.getItem('authorName');
	console.log(localStorage.getItem('authorName'));
	let photoFromLocalStorage = localStorage.getItem('photo');
	console.log(localStorage.getItem('photo'));

	// Restore liked status after refreshing
	if (authorFromLocalStorage) {
		document.querySelector('#author').value = authorFromLocalStorage;
	}
	if (photoFromLocalStorage) {
		document.querySelector('.username').src = photoFromLocalStorage;
	}
}
