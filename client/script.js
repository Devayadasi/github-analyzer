document.addEventListener('DOMContentLoaded', () => {

    const analyzeBtn = document.getElementById('analyzeBtn');
    const usernameInput = document.getElementById('usernameInput');

    const loader = document.getElementById('loader');
    const resultCard = document.getElementById('resultCard');
    const errorMessage = document.getElementById('errorMessage');

    // Profile
    const profileImg = document.getElementById('profileImg');
    const fullName = document.getElementById('fullName');
    const bio = document.getElementById('bio');

    // Stats
    const repoCount = document.getElementById('repoCount');
    const topLanguage = document.getElementById('topLanguage');

    // 🔥 Projects container
    const projectsContainer = document.getElementById('projectsContainer');

    // AI Summary
    const aiSummaryText = document.getElementById('aiSummaryText');

    const analyzeProfile = async () => {

        const username = usernameInput.value.trim();

        if (!username) {
            alert('Please enter a GitHub username');
            return;
        }

        // Reset UI
        errorMessage.classList.add('hidden');
        resultCard.classList.add('hidden');
        loader.classList.remove('hidden');

        analyzeBtn.disabled = true;

        try {

            const response = await fetch(`/analyze/${username}`);

            if (!response.ok) {
                throw new Error('User not found or API error');
            }

            const data = await response.json();

            // 🖼 Profile
            profileImg.src =
                data.profile_image || 'https://via.placeholder.com/150';

            fullName.textContent =
                data.name || username;

            bio.textContent =
                data.bio || 'No bio available for this user.';

            // 📊 Stats
            repoCount.textContent =
                data.total_repositories || 0;

            topLanguage.textContent =
                data.top_language || 'N/A';

            // 🔥 Show ALL Projects
            projectsContainer.innerHTML = "";

            if (data.projects && data.projects.length > 0) {

                data.projects.forEach(project => {

                    const projectLink = document.createElement('a');

                    projectLink.href = project.url;
                    projectLink.textContent = project.name;

                    projectLink.target = "_blank";

                    projectLink.style.display = "block";
                    projectLink.style.marginBottom = "10px";

                    projectsContainer.appendChild(projectLink);
                });

            } else {

                projectsContainer.textContent =
                    "No public projects found.";
            }

            // 🤖 AI Summary
            aiSummaryText.textContent =
                data.ai_summary || 'No summary generated.';

            // ✅ Show card
            resultCard.classList.remove('hidden');

        } catch (error) {

            console.error('Error:', error);

            errorMessage.textContent =
                'Failed to fetch data';

            errorMessage.classList.remove('hidden');

        } finally {

            loader.classList.add('hidden');
            analyzeBtn.disabled = false;
        }
    };

    // 🔘 Button click
    analyzeBtn.addEventListener('click', analyzeProfile);

    // ⌨️ Enter key
    usernameInput.addEventListener('keypress', (e) => {

        if (e.key === 'Enter') {
            analyzeProfile();
        }
    });
});