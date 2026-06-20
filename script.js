let currentPage = 1;
let isLoading = false;
let currentQuery = '';

function searchImages() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();

    if (query === '') {
        alert('Please enter a search term.');
        return;
    }

    if (isLoading) return;
    isLoading = true;

    // If query changed, reset page and clear old results
    if (query !== currentQuery) {
        currentPage = 1;
        currentQuery = query;
        document.getElementById('imageContainer').innerHTML = '';
    }

    const apiKey = 'Fa1U4fP53h508vwQ-3heXRlmxknIisgNfZID6-kTFrA'; // Replace with your own key
    const apiUrl =
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${currentPage}&client_id=${apiKey}`;

    document.getElementById('loadingSpinner').classList.add('active');

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) throw new Error('API error: ' + response.status);
            return response.json();
        })
        .then(data => {
            displayImages(data.results);
            document.querySelector('.button-container').style.display = 'block';
            isLoading = false;
            document.getElementById('loadingSpinner').classList.remove('active');
        })
        .catch(error => {
            console.error('Error fetching images:', error);
            alert('Failed to fetch images. Please try again.');
            isLoading = false;
            document.getElementById('loadingSpinner').classList.remove('active');
        });
}

function displayImages(images) {
    const imageContainer = document.getElementById('imageContainer');

    if (currentPage === 1) {
        imageContainer.innerHTML = '';
    }

    images.forEach((image, index) => {
        const imgElement = document.createElement('img');
        imgElement.src = image.urls.regular;
        imgElement.alt = image.alt_description || 'Image';
        imgElement.loading = 'lazy';

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'download-btn';
        downloadBtn.innerHTML = '⬇';
        downloadBtn.setAttribute('aria-label', 'Download image');
        downloadBtn.dataset.url = image.urls.regular;
        downloadBtn.dataset.filename = image.alt_description ? image.alt_description.replace(/\s+/g, '_') : 'image';

        downloadBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const url = this.dataset.url;
            const name = this.dataset.filename || 'image';
            downloadImage(url, name);
        });

        const cardElement = document.createElement('div');
        cardElement.classList.add('image-card');
        cardElement.style.setProperty('--i', index + (currentPage - 1) * 10);
        cardElement.appendChild(imgElement);
        cardElement.appendChild(downloadBtn);

        imageContainer.appendChild(cardElement);
    });

    currentPage++;
}

function downloadImage(url, filename) {
    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.blob();
        })
        .then(blob => {
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = filename + '.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(objectUrl);
        })
        .catch(error => {
            console.error('Download failed:', error);
            alert('Failed to download image. Please try again.');
        });
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelector('.button-container').style.display = 'none';
    document.getElementById('searchInput').focus();
});

function showMore() {
    searchImages();
}

document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchImages();
    }
});