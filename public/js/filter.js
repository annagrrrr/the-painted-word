document.addEventListener('DOMContentLoaded', async function() {

    const artistsBtn = document.getElementById('artists-btn');
    const writersBtn = document.getElementById('writers-btn');
    const container = document.getElementById('ideas-container');

    if (!artistsBtn || !writersBtn || !container) return;
    const isSubmissionsPage = window.location.pathname.includes('/submissions');
    const baseUrl = isSubmissionsPage ? '/filtersubmissions' : '/filter';
    async function filterIdeas (type) {
        try {
            const response = await fetch(`${baseUrl}?type=${type}`);
            const ideas = await response.json();

            container.innerHTML = '';
            if (ideas.length === 0) {
                    container.innerHTML = '<p>nothing here! :P</p>';
                    return;
            }

            ideas.forEach(idea => {
                const ideaDiv = document.createElement('div');
                ideaDiv.innerHTML = `
                    <p>${idea.idea}</p>
                    <p>category: ${idea.category}</p>
                    <p>tags: ${idea.tags.join(', ')}</p>
                    <p>Status: ${idea.isApproved}</p>
                `;
                container.appendChild(ideaDiv);
            });
        } catch (error) {
            console.error(error);
            container.innerHTML = '<p>o_0 some kind of error...</p>';
        }    
    }

    artistsBtn.addEventListener('click', () => {
        filterIdeas('artist');
    });

    writersBtn.addEventListener('click', () => {
        filterIdeas('writer');
    });

});