const videoGrid = document.getElementById("videoGrid");
const searchInput = document.getElementById("searchInput");

const uploadModal = document.getElementById("uploadModal");
const playerModal = document.getElementById("playerModal");

const videoPlayer = document.getElementById("videoPlayer");

let videos = [];
let currentVideoURL = null;

const databaseRequest = indexedDB.open(
    "HaiderAliVideos",
    1
);

databaseRequest.onupgradeneeded = function(event) {
    const db = event.target.result;

    if (!db.objectStoreNames.contains("videos")) {
        db.createObjectStore("videos", {
            keyPath: "id",
            autoIncrement: true
        });
    }
};

databaseRequest.onerror = function() {
    alert("Database could not be opened.");
};

databaseRequest.onsuccess = function(event) {
    loadVideos();
};

function getDatabase() {
    return databaseRequest.result;
}

// Load saved videos

function loadVideos() {
    const db = getDatabase();

    const transaction = db.transaction(
        "videos",
        "readonly"
    );

    const store = transaction.objectStore("videos");

    const request = store.getAll();

    request.onsuccess = function() {
        videos = request.result;
        showVideos(videos);
    };
}

// Save uploaded video

function saveVideo(video) {
    const db = getDatabase();

    const transaction = db.transaction(
        "videos",
        "readwrite"
    );

    transaction.objectStore("videos").add(video);

    transaction.oncomplete = function() {
        loadVideos();

        document.getElementById("uploadStatus")
            .textContent = "Video uploaded successfully!";

        document.getElementById("uploadForm").reset();
    };

    transaction.onerror = function() {
        alert("Upload failed. Check available browser storage.");
    };
}

// Display videos

function showVideos(list) {
    videoGrid.innerHTML = "";

    document.getElementById("noResults").style.display =
        list.length === 0 ? "block" : "none";

    list.forEach(video => {
        const card = document.createElement("article");
        card.className = "video-card";

        const thumbnail = document.createElement("div");
        thumbnail.className = "thumbnail";
        thumbnail.textContent = "▶";

        const title = document.createElement("h3");
        title.textContent = video.title;

        const category = document.createElement("p");
        category.textContent = video.category;

        const info = document.createElement("p");
        info.textContent = "Haider Ali Videos";

        card.append(thumbnail, title, category, info);

        card.addEventListener("click", () => {
            openVideo(video);
        });

        videoGrid.appendChild(card);
    });
}

// Open and play video

function openVideo(video) {
    if (currentVideoURL) {
        URL.revokeObjectURL(currentVideoURL);
    }

    currentVideoURL = URL.createObjectURL(video.file);

    videoPlayer.src = currentVideoURL;

    document.getElementById("playerTitle")
        .textContent = video.title;

    const downloadBtn =
        document.getElementById("downloadBtn");

    downloadBtn.href = currentVideoURL;
    downloadBtn.download = video.title + ".mp4";

    playerModal.style.display = "flex";

    videoPlayer.play().catch(() => {
        // Browser may require the user to press Play.
    });
}

// Upload popup

document.getElementById("uploadOpenBtn")
    .addEventListener("click", () => {
        uploadModal.style.display = "flex";
    });

document.getElementById("closeUpload")
    .addEventListener("click", () => {
        uploadModal.style.display = "none";
    });

// Upload form

document.getElementById("uploadForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const title =
            document.getElementById("videoTitle").value.trim();

        const category =
            document.getElementById("videoCategory").value;

        const file =
            document.getElementById("videoFile").files[0];

        if (!file || !file.type.startsWith("video/")) {
            alert("Please select a valid video file.");
            return;
        }

        if (!title) {
            alert("Please enter a video title.");
            return;
        }

        saveVideo({
            title: title,
            category: category,
            file: file,
            uploadedAt: new Date().toISOString()
        });
    });

// Close player

document.getElementById("closePlayer")
    .addEventListener("click", () => {

        videoPlayer.pause();
        videoPlayer.removeAttribute("src");
        videoPlayer.load();

        playerModal.style.display = "none";

        if (currentVideoURL) {
            URL.revokeObjectURL(currentVideoURL);
            currentVideoURL = null;
        }
    });

// Search

function searchVideos() {
    const query = searchInput.value.toLowerCase().trim();

    const results = videos.filter(video =>
        video.title.toLowerCase().includes(query) ||
        video.category.toLowerCase().includes(query)
    );

    showVideos(results);
}

document.getElementById("searchBtn")
    .addEventListener("click", searchVideos);

searchInput.addEventListener("input", searchVideos);

// Category filters

document.querySelectorAll("[data-category]")
    .forEach(button => {

        button.addEventListener("click", event => {
            event.preventDefault();

            const category = button.dataset.category;

            const results = category === "All"
                ? videos
                : videos.filter(video =>
                    video.category === category
                );

            document.querySelectorAll(".categories button")
                .forEach(btn => btn.classList.remove("active"));

            document.querySelectorAll(
                `.categories button[data-category="${category}"]`
            ).forEach(btn => btn.classList.add("active"));

            showVideos(results);
        });
    });

// Dark mode

document.getElementById("themeBtn")
    .addEventListener("click", () => {
        document.body.classList.toggle("dark");
    });

// Close popups by clicking outside

uploadModal.addEventListener("click", event => {
    if (event.target === uploadModal) {
        uploadModal.style.display = "none";
    }
});

playerModal.addEventListener("click", event => {
    if (event.target === playerModal) {
        videoPlayer.pause();
        videoPlayer.removeAttribute("src");
        videoPlayer.load();

        playerModal.style.display = "none";

        if (currentVideoURL) {
            URL.revokeObjectURL(currentVideoURL);
            currentVideoURL = null;
        }
    }
});