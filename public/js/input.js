const form = document.getElementById('idea-form');

form.addEventListener('submit', function (e) {
    if (!form.checkValidity()) {
        e.preventDefault();

        const invalidInputs = form.querySelectorAll(':invalid');
        invalidInputs.forEach(input => {
        input.classList.remove('shake');
        void input.offsetWidth;     
        input.classList.add('shake');
    });
    }
});
