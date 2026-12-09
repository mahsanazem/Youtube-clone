const videos = [
  { id: "focus", title: "Focus Music for Work and Studying", channel: "4K Video Nature – Focus Music", category: "Focus", image: "hq720.webp" },
  { id: "soul", title: "Soul Connection", channel: "Clara Sophia", category: "Acoustic", image: "hq720 (5).webp" },
  { id: "frequency", title: "432 Hz + 741 Hz Ambient Music", channel: "Remove Negative Energy", category: "Ambient", image: "hq720 (4).webp", search: "Full Body Healing Frequency 432 Hz 741 Hz Remove Negative Energy" },
  { id: "handpan", title: "Handpan Meditation", channel: "Malte Marten & Lynxk", category: "Acoustic", image: "hq720 (3).webp", search: "Healing Frequency Meditation 1111 Hz Malte Marten Lynxk" },
  { id: "restoration", title: "Restoration of the Nervous System", channel: "Gentle music", category: "Ambient", image: "hq720 (2).webp", search: "Restoration of the Nervous System Gentle music that calms the nervous system" },
  { id: "adele", title: "Adele Greatest Hits", channel: "Feeling Good Playlist", category: "Playlists", image: "hq720 (1).webp" }
];

const storageKey = "stillroom-saved-videos";
const featured = videos.find((video) => video.id === "restoration");
const categories = ["All", ...new Set(videos.map((video) => video.category))];

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey));
    return new Set(Array.isArray(ids) ? ids.filter((id) => videos.some((video) => video.id === id)) : []);
  } catch {
    return new Set();
  }
}

const saved = readSaved();
let view = "browse";
let category = "All";
let currentVideo;
let previewTrigger;

const search = document.querySelector("#video-search");
const hero = document.querySelector(".hero");
const filters = document.querySelector("#filters");
const grid = document.querySelector("#video-grid");
const template = document.querySelector("#video-template");
const dialog = document.querySelector("#video-dialog");
const previewSave = document.querySelector("#preview-save");
const empty = document.querySelector("#empty");
const emptyMessage = document.querySelector("#empty-message");
const reset = document.querySelector("#reset-button");
const viewButtons = [...document.querySelectorAll("[data-view]")];

function updateSaveButton(button, video) {
  button.setAttribute("aria-label", `Save ${video.title}`);
  button.setAttribute("aria-pressed", saved.has(video.id));
  button.textContent = saved.has(video.id) ? "Saved" : "Save";
}

function render() {
  const query = search.value.trim().toLowerCase();
  hero.hidden = view === "saved" || Boolean(query);
  const matches = videos.filter((video) =>
    (view === "browse" || saved.has(video.id)) &&
    (category === "All" || video.category === category) &&
    `${video.title} ${video.channel}`.toLowerCase().includes(query)
  );

  document.querySelector("#saved-count").textContent = saved.size;
  document.querySelector("#collection-title").textContent = view === "saved" ? "Saved videos" : "Explore videos";
  document.querySelector("#result-count").textContent = `${matches.length} ${matches.length === 1 ? "video" : "videos"}`;
  viewButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.view === view));
  [...filters.children].forEach((button) => button.setAttribute("aria-pressed", button.textContent === category));

  grid.replaceChildren();
  matches.forEach((video) => {
    const card = template.content.cloneNode(true);
    const thumbnail = card.querySelector(".thumbnail");
    thumbnail.src = `thumbnails/${video.image}`;
    card.querySelector(".card-category").textContent = video.category;
    card.querySelector("h3").textContent = video.title;
    card.querySelector(".card-channel").textContent = video.channel;

    const preview = card.querySelector(".thumbnail-button");
    preview.setAttribute("aria-label", `Preview ${video.title}`);
    preview.dataset.preview = video.id;
    preview.addEventListener("click", () => openPreview(video, preview));
    const save = card.querySelector(".save-button");
    save.dataset.video = video.id;
    updateSaveButton(save, video);
    save.addEventListener("click", () => toggleSaved(video, true));

    grid.append(card);
  });

  empty.hidden = matches.length > 0;
  const noSaved = view === "saved" && !saved.size;
  emptyMessage.textContent = noSaved ? "You haven’t saved any videos yet." : "No videos match your search and filters.";
  reset.textContent = noSaved ? "Browse videos" : "Clear filters";
}

function toggleSaved(video, restoreFocus = false) {
  if (saved.has(video.id)) {
    saved.delete(video.id);
  } else {
    saved.add(video.id);
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    // Saving remains available for this visit.
  }

  render();
  if (dialog.open) updateSaveButton(previewSave, video);
  if (restoreFocus) {
    const nextFocus = grid.querySelector(`[data-video="${video.id}"]`) ||
      grid.querySelector(".save-button") || reset;
    nextFocus.focus();
  }
}

function openPreview(video, trigger) {
  previewTrigger = trigger;
  currentVideo = video;
  document.querySelector("#preview-image").src = `thumbnails/${video.image}`;
  document.querySelector("#preview-category").textContent = video.category;
  document.querySelector("#preview-title").textContent = video.title;
  document.querySelector("#preview-channel").textContent = video.channel;
  document.querySelector("#preview-link").href =
    `https://www.youtube.com/results?${new URLSearchParams({ search_query: video.search || `${video.title} ${video.channel}` })}`;
  updateSaveButton(previewSave, video);
  dialog.showModal();
}

categories.forEach((name) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.addEventListener("click", () => {
    category = name;
    render();
  });
  filters.append(button);
});

viewButtons.forEach((button) => button.addEventListener("click", () => {
  view = button.dataset.view;
  category = "All";
  search.value = "";
  render();
}));

search.addEventListener("input", render);
document.querySelector("#featured-button").addEventListener("click", (event) => {
  openPreview(featured, event.currentTarget);
});
previewSave.addEventListener("click", () => toggleSaved(currentVideo));
dialog.addEventListener("close", () => {
  const trigger = previewTrigger.isConnected
    ? previewTrigger
    : grid.querySelector(`[data-preview="${currentVideo.id}"]`) ||
      viewButtons.find((button) => button.dataset.view === view);
  trigger.focus();
});
reset.addEventListener("click", () => {
  if (view === "saved" && !saved.size) view = "browse";
  category = "All";
  search.value = "";
  render();
  search.focus();
});

render();
