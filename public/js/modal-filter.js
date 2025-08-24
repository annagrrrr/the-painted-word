document.addEventListener('DOMContentLoaded', async function () {
    const filterBtn = document.getElementById('filter-btn');
    const applyFilterBtn = document.getElementById('filter-apply');
    const resetFilterBtn = document.getElementById('filter-reset');
    const modalContainer = document.getElementById('modal-container');
    const filterForm = document.getElementById('filter-form');
    const ideasContainer = document.getElementById('ideas-container');

    if(!modalContainer) return;

    filterBtn.addEventListener('click', () => {
        modalContainer.classList.add('show');

    });

    modalContainer.addEventListener('click', (e) => {
        if (e.target === modalContainer) {
            modalContainer.classList.remove('show');
        }
    });

    applyFilterBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const formData = new FormData(filterForm);
        const selectedTypes = formData.getAll('types');

        const params = new URLSearchParams();
        selectedTypes.forEach(type => params.append('type', type));

        try {
            const response = await fetch('/filter?' + params.toString());
            const ideas = await response.json();

            ideasContainer.innerHTML = '';

            if (ideas.length === 0) {
                ideasContainer.innerHTML = '<p>No ideas found.</p>';
            } else {
                ideas.forEach(idea => {
                    const div = document.createElement('div');
                    div.classList.add('card-idea');
                    div.innerHTML = `
                        <p class="card-idea-idea">${idea.idea}</p>
                        <p class="card-idea-idea">category: ${idea.category}</p>
                        <p class="card-idea-idea">tags: ${idea.tags.join(', ')}</p>
                        <p class="card-idea-idea">Status: ${idea.isApproved}</p>
                    `;
                    ideasContainer.appendChild(div);
                });
            }

            modalContainer.classList.remove('show');
        } catch (err) {
            console.error('Error fetching ideas:', err);
        }
    });

    resetFilterBtn.addEventListener('click', () => {
        filterForm.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        fetch('/filter')
            .then(res => res.json())
            .then(ideas => {
                ideasContainer.innerHTML = '';
                ideas.forEach(idea => {
                    const div = document.createElement('div');
                    div.classList.add('card-idea');
                    div.innerHTML = `
                        <p class="card-idea-idea">${idea.idea}</p>
                        <p class="card-idea-idea">category: ${idea.category}</p>
                        <p class="card-idea-idea">tags: ${idea.tags.join(', ')}</p>
                        <p class="card-idea-idea">Status: ${idea.isApproved}</p>
                    `;
                    ideasContainer.appendChild(div);
                });
                modalContainer.classList.remove('show');
            })
            .catch(err => {
                console.error('Error resetting ideas:', err);
            });
    });
})