document.addEventListener('DOMContentLoaded', async function () {
    const data = {
        artist: {
            categories: ["abstract", "conceptual", "detailed"],
            tags: ["music", "nature", "love", "colors", "chill", "digital", "traditional", "surreal", "nostalgia", "liminal", "isolation",
            "growth", "transformation", "dreams", "myth", "duality", "chaos", "symmetry", "monochrome", "vibrant", "pastel", "neon", "cold", "warm",
            "dark", "soft", "minimalism", "lineart", "pixel", "expressionism", "forest", "cityscape", "desert", "mountains", "peace", "rage", "serenity",
            "sadness", "anxiety", "death", "joy", "confusion", "longing", "hope", "brightness", "wonder", "mute", "books", "water", "fire", "air", "earth",
            "elemental", "humanisation", "unsettling", "animalistic", "animals", "gothic", "stylized", "sorrow", "clothing", "style", "architecture", "landscape",
            "escapism", "glitch", "pop art", "celebrities", "ink", "collage", "sketch", "cubism", "personification", "anthropomorphism", "fantasy creature", "creature",
            "divine being", "divine", "masks", "hybrid being", "hybrid", "grayscale", "gradient", "paradox", "cosmic horror", "underwater", "organic",
            "metal", "glass", "wood", "smoke", "mystical", "liquid", "witchcraft", "bestiary", "low-poly", "mosaic", "impressionism", "pointilism",
            "engraving", "3D", "euphoria", "solitude", "fear", "fearless", "danger", "frenzy", "bliss", "paranoia", "defiance", "illness", "deconstructed reality",
            "parallels", "void", "deities", "chromatic aberration", "iridescent", "solar flare", "force", "invisible", "tired", "cottagecore", "goblincore",
            "dreamcore", "weirdcore", "cursed", "eldritch", "universe", "cosmic", "performance", "phobia", "retro", "celestial", "modern", "tumblr",
            "girly", "alien", "anime", "winter", "spring", "summer", "autumn", "bohemian", "brutalism", "punk", "emo", "y2k", "hippie", "hipster",
            "industrial", "weaponry", "indie", "kidcore", "cartoon", "medieval", "ancient", "nerd", "bully", "friendship", "savior", "martyr", "paint"
        ]
    },
    writer: {
        categories: [
        "character", "plot-twist", "world", "dialogue",
        "opening", "ending", "symbolism", "conflict"
        ],
        tags: ["high fantasy", "dark fantasy", "romance", "horror", "sci-fi", "historical fiction", "dystopian", "satire", "irony", "comedy", "slice of life", "mystery", "cyberpunk", "post-apocalyptic", "coming of age", "betrayal", "forbidden love", "generational trauma", "power dynamics",
        "family", "isolation", "redemption", "revenge", "melancholic", "hopeful", "hopeless", "tense", "bittersweet", "whimsical", "unsettling", "dark",
        "soft", "heartwarming", "nonlinear", "unreliable narrator", "dual POV", "epistolary", "introspective", "twist ending", "dream sequence",
        "open ending", "antihero", "chosen one", "destiny", "fate", "morally grey", "tragic hero", "villain protagonist", "sidekick", "mentor", "secret identity",
        "found family", "high stakes", "utopian", "single location", "alternate history", "urban fantasy", "steampunk", "technology", "grief",
        "peace", "rage", "serenity", "sadness", "anxiety", "death", "joy", "confusion", "longing", "hope", "brightness", "wonder", "thriller",
        "paradox", "time loop", "cosmic horror", "inner child", "underwater", "witchcraft", "bestiary", "euphoria", "solitude", "fear", "fearless",
        "danger", "frenzy", "defiance", "illness", "deconstructed reality", "parallels", "grimdark", "solarpunk", "biopunk", "cottagecore",
        "goblincore", "dreamcore", "weirdcore", "dark academia", "light academia", "hidden society", "cozy fantasy", "sword & sorcery", "forbidden knowledge",
        "cursed", "collective consciousness", "eldritch", "space", "performance", "repetitive motifs", "no dialogue", "reverse chronology", "body swap",
        "phobia", "retro", "celestial", "modern", "anime", "winter", "spring", "summer", "autumn", "hippie", "industrial", "kidcore", "medieval",
        "ancient", "nerd", "bully", "fluff", "friendship", "savior", "martyr", "mission", "quest", "separation"
        ]
    }
    };
    const tagsList = document.getElementById("tags-filter-form-list");
    const form = document.getElementById("tags-filter-form");
    const modalContainer = document.getElementById("modal-container-index");
    const filterBtn = document.getElementById("filter-main-btn");
    const resetBtn = document.getElementById("filter-reset");
    const generateBtn = document.getElementById("generate-btn");

    if(!modalContainer) return;

    data.artist.tags.forEach(tag => {
        const label = document.createElement("label");
        label.classList.add("tag-checkbox");

        const input = document.createElement("input");
        input.type = "checkbox";
        input.name = "tags";
        input.value = tag;

        label.appendChild(input);
        label.appendChild(document.createTextNode(" " + tag));

        tagsList.appendChild(label);
    });

    filterBtn.addEventListener("click", () => {
        modalContainer.classList.add("show");
    });

    modalContainer.addEventListener('click', (e) => {
        if (e.target === modalContainer) {
            modalContainer.classList.remove('show');
        }
    });

    resetBtn.addEventListener("click", () => {
        form.querySelectorAll("input[type='checkbox']").forEach(cb => cb.checked = false);
    });

    generateBtn.addEventListener("click", async () => {
        await fetchIdea();
    });

    async function fetchIdea() {
        const formData = new FormData(form);
        const selectedTags = formData.getAll("tags");

        const params = new URLSearchParams();
        selectedTags.forEach(tag => params.append("tag", tag));

        try {
            const res = await fetch("/random-idea-artists?" + params.toString());
            const data = await res.json();

            if (data.error) throw new Error(data.error);

            const authorWrapper = document.getElementById("idea-card-author-wrapper");
            if (data.isAnonymous) {
                authorWrapper.innerHTML = `<p>anon</p>`;
            } else {
                authorWrapper.innerHTML = `<p><a href="/u/${data.author}" id="idea-card-author">${data.author}</a></p>`;
            }

            document.getElementById("idea-card-idea").textContent = data.idea;
            document.getElementById("idea-card-category").textContent = data.category;
            document.getElementById("idea-card-tags").textContent = Array.isArray(data.tags) ? data.tags.join(", ") : "No tags";
        } catch (err) {
            console.error("Error fetching idea:", err);
            document.getElementById("idea-card-idea").textContent = "err";
        }
    }

})