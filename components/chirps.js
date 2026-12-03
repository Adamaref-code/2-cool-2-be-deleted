// Ruby works on this file

// Format the chirp creation time
function formatRelativeTime(createdAt) {
  if (!createdAt) return "";

  const createdTime = new Date(createdAt).getTime();

  if (Number.isNaN(createdTime)) return "";

  const currentTime = Date.now();

  const seconds = Math.max(
    0, Math.floor((currentTime - createdTime) / 1000)
  );

  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) {
    return "Just now";
  }

  if (minutes < 60) {
    return minutes === 1
      ? "1 minute ago"
      : `${minutes} minutes ago`;
  }

  if (hours < 24) {
    return hours === 1
      ? "1 hour ago"
      : `${hours} hours ago`;
  }

  if (days < 7) {
    return days === 1
      ? "1 day ago"
      : `${days} days ago`;
  }

  if (days < 30) {
    return weeks === 1
      ? "1 week ago"
      : `${weeks} weeks ago`;
  }

  if (days < 365) {
    return months === 1
      ? "1 month ago"
      : `${months} months ago`;
  }

  return years === 1
    ? "1 year ago"
    : `${years} years ago`;
}


export function createChirpCard(chirp) {

  // Create the main card
  const card = document.createElement("article");
  card.className = "chirp-card";

  // Get the author's name
  const authorName = chirp.is_anonymous
    ? "Anonymous"
    : chirp.author_name || "Unknown";

  // Create avatar
  const avatar = document.createElement("div");
  avatar.className = "chirp-avatar";

  // Display uploaded avatar if available
  if (!chirp.is_anonymous && chirp.author_avatar) {
    const avatarImage = document.createElement("img");
    avatarImage.src = chirp.author_avatar;
    avatarImage.alt = authorName;
    avatar.appendChild(avatarImage);
  } else {
  const segmenter = new Intl.Segmenter();

  const characters = [...segmenter.segment(authorName)];

  avatar.textContent =
    characters[0]?.segment.toUpperCase() || "?";
  }

  // Create author name
  const author = document.createElement("h3");
  author.className = "chirp-author";
  author.textContent = authorName;

  // Display relative creation time
  const date = document.createElement("small");
  date.className = "chirp-date";

  date.textContent = formatRelativeTime(chirp.created_at);

  // Create header
  const header = document.createElement("div");
  header.className = "chirp-header";

  const authorInfo = document.createElement("div");
  authorInfo.className = "chirp-author-info";

  // Container for username and mood
  const authorRow = document.createElement("div");
  authorRow.className = "chirp-author-row";

  authorRow.appendChild(author);

  authorInfo.append(authorRow, date);
  header.append(avatar, authorInfo);

  // Create chirp message
  const message = document.createElement("p");
  message.className = "chirp-content";
  message.textContent = chirp.content || "";

  // Create mood badge
  const mood = document.createElement("span");
  mood.className = "chirp-mood";

  if (chirp.sentiment) {
    mood.textContent = chirp.sentiment;
    mood.classList.add(
      `mood-${chirp.sentiment.toLowerCase()}`
    );
  }

  // Create category tag
  const category = document.createElement("span");
  category.className = "chirp-category";

  if (chirp.tag) {
    category.textContent = `#${chirp.tag.replace(/^#/, "")}`;
  }

  // Add mood next to the username
  if (chirp.sentiment) {
  const feeling = document.createElement("span");
  feeling.className = "chirp-feeling";
  feeling.textContent = " is feeling";

  authorRow.append(feeling, mood);
  }

  // Add category to the top-right corner
  if (chirp.tag) {
  header.appendChild(category);
  }

  // Create like button
  const likeButton = document.createElement("button");
  likeButton.className = "chirp-like-button";
  likeButton.type = "button";
  likeButton.setAttribute("aria-label", "Like chirp");

  // Create heart icon
  const likeIcon = document.createElement("span");
  likeIcon.className = "chirp-like-icon";
  likeIcon.textContent = "♡";
  likeIcon.setAttribute("aria-hidden", "true");

  // Create like count
  const likeCount = document.createElement("span");
  likeCount.className = "chirp-like-count";
  likeCount.textContent = chirp.likes ?? 0;

  // Add icon and count to the button
  likeButton.append(likeIcon, likeCount);

  // Create a unique storage key for each chirp
  const likeKey = `liked-chirp-${chirp.id}`;

  // Check whether the user has already liked this chirp
  const alreadyLiked = localStorage.getItem(likeKey) === "true";

  // Restore liked status after refreshing
  if (alreadyLiked) {
  likeIcon.textContent = "♥";
  likeButton.classList.add("liked");
  likeButton.disabled = true;
  }

  // Handle like button click
  likeButton.addEventListener("click", async () => {

  // Prevent duplicate likes
  if (localStorage.getItem(likeKey) === "true") {
    return;
  }

  try {
    likeButton.disabled = true;

    const response = await fetch(
      `https://hyperchirp.vercel.app/api/chirps/${chirp.id}/like`,
      {
        method: "POST"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to like chirp");
    }

    // Update like count
    chirp.likes = (chirp.likes ?? 0) + 1;
    likeCount.textContent = chirp.likes;

    // Change heart appearance
    likeIcon.textContent = "♥";
    likeButton.classList.add("liked");

    // Remember that the user liked this chirp
    localStorage.setItem(likeKey, "true");

  } catch (error) {
    console.error("Error liking chirp:", error);
    alert("Unable to like chirp. Please try again.");
    likeButton.disabled = false;
  }
  });

  // Add everything to the card
  card.append(header, message, likeButton);

  // Return completed card
  return card;
  }
