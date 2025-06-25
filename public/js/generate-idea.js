const generateArtistBtn = document.getElementById('generate-btn');
if (generateArtistBtn) {
    generateArtistBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/random-idea-artists');
            const data = await response.json();

            if (data.error) throw new Error(data.error);

            document.getElementById('idea-card-idea').textContent = data.idea;
            document.getElementById('idea-card-category').textContent = data.category;
            document.getElementById('idea-card-tags').textContent = Array.isArray(data.tags) ? data.tags.join(', ') : 'No tags';
        } catch (err) {
            console.error(err);
            document.getElementById('idea-card-idea').textContent = "err";
        }
    });
}

const generateWriterBtn = document.getElementById('generate-writers-idea-btn');
if (generateWriterBtn) {
    generateWriterBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/random-idea-writers');
            const data = await response.json();

            if (data.error) throw new Error(data.error);

            document.getElementById('idea-card-idea').textContent = data.idea;
            document.getElementById('idea-card-category').textContent = data.category;
            document.getElementById('idea-card-tags').textContent = Array.isArray(data.tags) ? data.tags.join(', ') : 'No tags';
        } catch (err) {
            console.error(err);
            document.getElementById('idea-card-idea').textContent = "err";
        }
    });
}
