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

const typeSelect = document.getElementById('type-select');
const categorySelect = document.getElementById('category-select');
const inputElm = document.querySelector('input[name=tags]');

const tagify = new Tagify(inputElm, {
  enforceWhitelist: true,
  whitelist: [],
  placeholder: "enter",
  dropdown: {
    maxItems: 1000,
  }
});

function updateFields(type) {
  tagify.removeAllTags();

  categorySelect.innerHTML = '';
  data[type].categories.forEach(category => {
    const opt = document.createElement('option');
    opt.value = category;
    opt.textContent = category;
    categorySelect.appendChild(opt);
  });

  tagify.settings.whitelist = [...data[type].tags];
  tagify.dropdown.hide(); 
  // tagify.dropdown.show.call(tagify, '');
}

const mockAjax = (() => {
  let timeout;
  return function(duration = 700) {
    clearTimeout(timeout);
    return new Promise(resolve => {
      timeout = setTimeout(() => {
        resolve([...tagify.settings.whitelist]);
      }, duration);
    });
  };
})();

function onAddTag(e) {
  console.log("onAddTag: ", e.detail);
  console.log("input value: ", inputElm.value);
}

function onRemoveTag(e) {
  console.log("onRemoveTag:", e.detail, "tagify value:", tagify.value);
}

function onInput(e) {
  console.log("onInput: ", e.detail);
  tagify.loading(true).dropdown.hide.call(tagify);

  mockAjax().then(result => {
    tagify.settings.whitelist = result;
    tagify.loading(false).dropdown.show.call(tagify, e.detail.value);
  });
}

function onInvalidTag(e) {
  console.log("onInvalidTag: ", e.detail);
}

function onDropdownSelect(e) {
  console.log("onDropdownSelect: ", e.detail);
}

tagify
  .on('add', onAddTag)
  .on('remove', onRemoveTag)
  .on('input', onInput)
  .on('invalid', onInvalidTag)
  .on('dropdown:select', onDropdownSelect);

typeSelect.addEventListener('change', (e) => {
  updateFields(e.target.value);
});

updateFields(typeSelect.value);
