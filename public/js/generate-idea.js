document.getElementById('generate-btn').addEventListener('click', async () => {
    try {
        const response = await fetch('/random-idea-artists');
        const data = await response.json();

        if (data.error) throw new Error(data.error);

        document.getElementById('idea-card-idea').textContent = data.idea;
        document.getElementById('idea-card-category').textContent = data.category;
        document.getElementById('idea-card-tags').textContent = data.tags;
    } catch (err) {
        console.error(err);
        document.getElementById('idea-card-idea').textContent = "err";
    }

    

})