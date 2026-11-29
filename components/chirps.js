
// Ruby works on this file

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
    avatar.textContent = authorName.charAt(0).toUpperCase();
  }

  // Create author name
  const author = document.createElement("h3");
  author.className = "chirp-author";
  author.textContent = authorName;

  // Create date
  const date = document.createElement("small");
  date.className = "chirp-date";

  date.textContent = chirp.created_at
    ? new Date(chirp.created_at).toLocaleString()
    : "";

  // Create header
  const header = document.createElement("div");
  header.className = "chirp-header";

  const authorInfo = document.createElement("div");
  authorInfo.className = "chirp-author-info";

  authorInfo.append(author, date);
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

  // Create badge container
  const metadata = document.createElement("div");
  metadata.className = "chirp-metadata";

  if (chirp.sentiment) metadata.appendChild(mood);
  if (chirp.tag) metadata.appendChild(category);

  // Add everything to the card
  card.append(header, message);

  if (metadata.children.length > 0) {
    card.appendChild(metadata);
  }

  // Return completed card
  return card;
}
