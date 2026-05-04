document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const usernameInput = document.getElementById('usernameInput');
    const loader = document.getElementById('loader');
    const resultCard = document.getElementById('resultCard');
    const errorMessage = document.getElementById('errorMessage');

    const profileImg = document.getElementById('profileImg');
    const fullName = document.getElementById('fullName');
    const bio = document.getElementById('bio');
    const repoCount = document.getElementById('repoCount');
    const topLanguage = document.getElementById('topLanguage');
    const topProjectLink = document.getElementById('topProjectLink');
    const aiSummaryText = document.getElementById('aiSummaryText');

    // ✅ Same server (no base URL needed)
    const BASE_URL = "";

    const analyzeProfile = async () => {
        const username = usernameInput.value.trim();

        if (!username) {
            alert('Please enter a GitHub username');
            return;
        }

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

            profileImg.src = data.profile_image || 'https://via.placeholder.com/150';
            fullName.textContent = data.name || username;
            bio.textContent = data.bio || 'No bio available for this user.';

            repoCount.textContent = data.total_repositories || 0;
            topLanguage.textContent = data.top_language || 'N/A';

            if (data.top_project && data.top_project.url) {
                topProjectLink.textContent = data.top_project.name;
                topProjectLink.href = data.top_project.url;
            } else {
                topProjectLink.textContent = 'No public projects';
                topProjectLink.href = '#';
            }

            aiSummaryText.textContent = data.ai_summary || 'No summary generated.';

            resultCard.classList.remove('hidden');

        } catch (error) {
            console.error('Error:', error);
            errorMessage.textContent = 'Failed to fetch data';
            errorMessage.classList.remove('hidden');
        } finally {
            loader.classList.add('hidden');
            analyzeBtn.disabled = false;
        }
    };

    analyzeBtn.addEventListener('click', analyzeProfile);

    usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            analyzeProfile();
        }
    });
});