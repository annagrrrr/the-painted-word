const data = {
  artist: {
    categories: ["abstract", "conceptual", "detailed"],
    tags: ["music", "nature", "love", "colors", "chill"]
  },
  writer: {
    categories: [
      "character", "plot-twist", "world", "dialogue",
      "opening", "ending", "symbolism", "conflict"
    ],
    tags: ["high fantasy", "dark fantasy", "romance", "horror", "sci-fi"]
  }
};

const typeSelect = document.getElementById('type-select');
const categorySelect = document.getElementById('category-select');
const inputElm = document.querySelector('input[name=tags]');

const tagify = new Tagify(inputElm, {
  enforceWhitelist: true,
  whitelist: []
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
  tagify.dropdown.show.call(tagify, '');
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
