const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadProgress = document.getElementById('upload-progress');
const progressBar = document.getElementById('progress-bar');
const statusMessage = document.getElementById('upload-status');
const filesList = document.getElementById('files-list');

// Local state for mocked files since we don't have a DB fetching route yet
let uploadedFiles = [];

// Event Listeners for Drag & Drop
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
});

// File Upload Logic
async function handleFile(file) {
    uploadProgress.classList.remove('hidden');
    progressBar.style.width = '10%';
    statusMessage.textContent = 'Requesting pre-signed URL...';
    statusMessage.className = 'status-message';

    try {
        // Step 1: Request pre-signed URL from Spring Boot API
        const response = await fetch(`/api/v1/files/presign-upload?filename=${encodeURIComponent(file.name)}&contentType=${encodeURIComponent(file.type)}`);
        
        if (!response.ok) {
            throw new Error('Failed to get pre-signed URL. Is S3/LocalStack running?');
        }

        const data = await response.json();
        progressBar.style.width = '40%';
        statusMessage.textContent = 'Uploading directly to S3...';

        // Step 2: Upload directly to S3 using the pre-signed URL
        // In a local environment with LocalStack, this PUT request goes directly to the LocalStack S3 container.
        const uploadResponse = await fetch(data.url, {
            method: 'PUT',
            body: file,
            headers: {
                'Content-Type': file.type
            }
        });

        if (!uploadResponse.ok) {
            throw new Error('Failed to upload file to S3.');
        }

        progressBar.style.width = '100%';
        statusMessage.textContent = 'Upload successful!';
        statusMessage.classList.add('success');
        
        // Add to local state and update UI
        addFileToTable(file.name, file.size, data.objectKey);
        
        setTimeout(() => {
            uploadProgress.classList.add('hidden');
            progressBar.style.width = '0%';
        }, 3000);

    } catch (error) {
        console.error(error);
        statusMessage.textContent = error.message;
        statusMessage.classList.add('error');
        progressBar.style.background = 'var(--danger)';
    }
}

// Update UI Table
function addFileToTable(name, size, objectKey) {
    if (uploadedFiles.length === 0) {
        filesList.innerHTML = ''; // Clear empty state
    }

    uploadedFiles.push({ name, size, objectKey, date: new Date() });

    const sizeFormatted = (size / 1024 / 1024).toFixed(2) + ' MB';
    const dateFormatted = new Date().toLocaleDateString();

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${name}</td>
        <td>${sizeFormatted}</td>
        <td>${dateFormatted}</td>
        <td><button class="btn-download" onclick="downloadFile('${objectKey}')">Download</button></td>
    `;
    filesList.prepend(tr);
}

// File Download Logic
async function downloadFile(objectKey) {
    try {
        const response = await fetch(`/api/v1/files/presign-download?objectKey=${encodeURIComponent(objectKey)}`);
        if (!response.ok) throw new Error('Failed to get download URL');
        
        const data = await response.json();
        
        // Open the pre-signed URL to download the file directly from S3
        window.open(data.url, '_blank');
    } catch (error) {
        alert('Error downloading file: ' + error.message);
    }
}
