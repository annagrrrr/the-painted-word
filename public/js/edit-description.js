document.addEventListener('DOMContentLoaded', async function () {
    const editBtn = document.getElementById('description-edit-btn');
    const saveBtn = document.getElementById('description-save-btn');
    const descInput = document.getElementById('description-input');
    const descStatus = document.getElementById('description-status');
    const desc = document.getElementById('description');
    if (editBtn) {
        editBtn.addEventListener('click', () => {
            descInput.classList.remove('hidden');
            saveBtn.classList.remove('hidden');
        })
    }
    else {
        console.log('help');
    }
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const newDesc = descInput.value;
            try {
                const res = await fetch('/update-description', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json;charset=utf-8'
                    },
                    body: JSON.stringify({ description: newDesc})
                });
                const data = await res.json();
                if (res.ok) {
                    descStatus.classList.remove('hidden');
                    descInput.classList.add('hidden');
                    saveBtn.classList.add('hidden');
                    descStatus.textContent = 'description updated!';
                    desc.textContent = newDesc;
                } else {
                    descStatus.classList.remove('hidden');
                    descInput.classList.add('hidden');
                    descStatus.textContent = 'oh no:( update failed';
                }
            } catch (error) {
                console.error(error);
                descStatus.classList.remove('hidden');
                descInput.classList.add('hidden');
                descStatus.textContent = 'something went wrong..';
            }
        })
    }

    const avatarInput = document.getElementById('avatar-input');
    const editIcon = document.getElementById('edit-avatar-icon');
    const avatarForm = document.getElementById('avatar-form');

    if(editIcon && avatarInput && avatarForm) {
        editIcon.addEventListener('click', () => {
            avatarInput.click();
            console.log('lol');
        });
        avatarInput.addEventListener('change', () => {
            if (avatarInput.files.length > 0) {
                avatarForm.submit();
            }
        });
    }
})