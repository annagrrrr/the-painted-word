document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("idea-form");
    const submitButton = document.getElementById("submit-btn");
    const popup = document.getElementById("popup");
    const closeButton = document.getElementById("close-popup-btn");
    if (form) {

        form.addEventListener("submit", async function(e) {
            e.preventDefault();
            const formData = new FormData(form);
            const tagsInput = formData.get("tags");

            let parsedTags = [];
            try {
                parsedTags = JSON.parse(tagsInput).map(tag => ({
                    value: tag.value.trim().toLowerCase()
                }));
            } catch (err) {
                console.error("Invalid tags format");
                return;
            }

            const body = {
                idea: formData.get("idea"),
                category: formData.get("category"),
                type: formData.get("type"),
                tags: JSON.stringify(parsedTags),
                isAnonymous: formData.get("isAnonymous")
            };

            try {
                console.log("Sending body:", body);
                const response = await fetch("/submit", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                });

                if (response.ok) {
                    form.reset();
                } else {
                    console.error("Server error");
                }
            } catch (error) {
                console.error("Fetch failed:", error);
            }
        });


        submitButton.addEventListener("click", function() {
            popup.classList.add('open-popup');
        });
        closeButton.addEventListener("click", function() {
            popup.classList.remove('open-popup');
            console.log("meow");
        });

    }
});
