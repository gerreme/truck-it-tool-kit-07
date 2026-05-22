        // Initialize PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        
        // Tab Switching
        const pdfTab = document.getElementById('pdfTab');
        const imageTab = document.getElementById('imageTab');
        const pdfConverter = document.getElementById('pdfConverter');
        const imageConverter = document.getElementById('imageConverter');
        
        pdfTab.addEventListener('click', () => {
            pdfTab.classList.add('active');
            imageTab.classList.remove('active');
            pdfConverter.classList.add('active');
            imageConverter.classList.remove('active');
        });
        
        imageTab.addEventListener('click', () => {
            imageTab.classList.add('active');
            pdfTab.classList.remove('active');
            imageConverter.classList.add('active');
            pdfConverter.classList.remove('active');
        });
        
        // PDF Converter Elements
        const pdfDropArea = document.getElementById('pdfDropArea');
        const pdfInput = document.getElementById('pdfInput');
        const selectPdfBtn = document.getElementById('selectPdfBtn');
        const pdfQualitySlider = document.getElementById('pdfQualitySlider');
        const pdfQualityValue = document.getElementById('pdfQualityValue');
        const pdfDpiOptions = document.querySelectorAll('#pdfConverter .dpi-option');
        const pdfPreviewSection = document.getElementById('pdfPreviewSection');
        const pdfPreviewContainer = document.getElementById('pdfPreviewContainer');
        const downloadAllPdfBtn = document.getElementById('downloadAllPdfBtn');
        const resetPdfBtn = document.getElementById('resetPdfBtn');
        const pdfStatusMessage = document.getElementById('pdfStatusMessage');
        const pdfProgressContainer = document.getElementById('pdfProgressContainer');
        const pdfProgressBar = document.getElementById('pdfProgressBar');
        
        // Image Converter Elements
        const imageDropArea = document.getElementById('imageDropArea');
        const imageInput = document.getElementById('imageInput');
        const selectImageBtn = document.getElementById('selectImageBtn');
        const imageQualitySlider = document.getElementById('imageQualitySlider');
        const imageQualityValue = document.getElementById('imageQualityValue');
        const imagePreviewSection = document.getElementById('imagePreviewSection');
        const imagePreviewContainer = document.getElementById('imagePreviewContainer');
        const downloadAllImageBtn = document.getElementById('downloadAllImageBtn');
        const resetImageBtn = document.getElementById('resetImageBtn');
        const imageStatusMessage = document.getElementById('imageStatusMessage');
        const imageProgressContainer = document.getElementById('imageProgressContainer');
        const imageProgressBar = document.getElementById('imageProgressBar');
        
        // State variables for PDF converter
        let pdfFile = null;
        let pdfCurrentDPI = 300;
        let pdfCurrentQuality = 95;
        let pdfConvertedImages = [];
        
        // State variables for Image converter
        let imageFiles = [];
        let imageCurrentQuality = 90;
        let imageConvertedFiles = [];
        
        // PDF Converter Functions
        selectPdfBtn.addEventListener('click', () => pdfInput.click());
        pdfInput.addEventListener('change', handlePdfFileSelect);
        pdfQualitySlider.addEventListener('input', updatePdfQuality);
        downloadAllPdfBtn.addEventListener('click', downloadAllPdfImages);
        resetPdfBtn.addEventListener('click', resetPdfConverter);
        
        // Set up DPI selection for PDF
        pdfDpiOptions.forEach(option => {
            option.addEventListener('click', () => {
                pdfDpiOptions.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                pdfCurrentDPI = parseInt(option.dataset.dpi);
            });
        });
        
        function handlePdfFileSelect(e) {
            const file = e.target.files[0];
            handlePdfFile(file);
        }
        
        function handlePdfFile(file) {
            if (file && file.type === 'application/pdf') {
                pdfFile = file;
                pdfStatusMessage.textContent = `PDF selected: ${file.name}`;
                resetPdfPreview();
                convertPdfToJpg();
            } else {
                pdfStatusMessage.textContent = 'Please select a valid PDF file.';
            }
        }
        
        function updatePdfQuality() {
            pdfCurrentQuality = parseInt(pdfQualitySlider.value);
            pdfQualityValue.textContent = `${pdfCurrentQuality}%`;
        }
        
        async function convertPdfToJpg() {
            if (!pdfFile) return;
            
            pdfStatusMessage.textContent = "Converting PDF to JPG...";
            pdfProgressContainer.style.display = 'block';
            
            try {
                const pdfData = await readFileAsArrayBuffer(pdfFile);
                const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
                const numPages = pdf.numPages;
                pdfConvertedImages = [];
                pdfPreviewContainer.innerHTML = '';
                
                for (let i = 1; i <= numPages; i++) {
                    updatePdfProgress((i / numPages) * 100);
                    pdfStatusMessage.textContent = `Processing page ${i} of ${numPages}...`;
                    
                    const page = await pdf.getPage(i);
                    const viewport = page.getViewport({ scale: pdfCurrentDPI / 72 });
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    
                    await page.render({
                        canvasContext: context,
                        viewport: viewport
                    }).promise;
                    
                    // Convert to JPG with specified quality
                    const imgData = canvas.toDataURL('image/jpeg', pdfCurrentQuality / 100);
                    
                    // Store the image data and create preview
                    pdfConvertedImages.push({
                        dataUrl: imgData,
                        pageNum: i
                    });
                    
                    // Create preview element
                    const previewElement = document.createElement('div');
                    previewElement.className = 'page-preview';
                    previewElement.innerHTML = `
                        <img src="${imgData}" alt="Page ${i}" class="preview-img">
                        <div class="page-info">Page ${i} of ${numPages}</div>
                        <button class="download-btn" data-index="${i-1}">
                            <i class="fas fa-download"></i> Download Page
                        </button>
                    `;
                    pdfPreviewContainer.appendChild(previewElement);
                    
                    // Add download event listener
                    previewElement.querySelector('.download-btn').addEventListener('click', (e) => {
                        const index = parseInt(e.target.dataset.index);
                        downloadPdfImage(index);
                    });
                }
                
                pdfPreviewSection.style.display = 'block';
                downloadAllPdfBtn.disabled = false;
                pdfStatusMessage.textContent = `PDF conversion complete! ${numPages} pages converted to JPG.`;
            } catch (error) {
                console.error('PDF conversion error:', error);
                pdfStatusMessage.textContent = 'Error during PDF conversion. Please try another file.';
            } finally {
                pdfProgressContainer.style.display = 'none';
            }
        }
        
        function downloadPdfImage(index) {
            if (!pdfConvertedImages[index]) return;
            
            const imgData = pdfConvertedImages[index].dataUrl;
            const pageNum = pdfConvertedImages[index].pageNum;
            
            const link = document.createElement('a');
            link.href = imgData;
            link.download = `page-${pageNum}-${pdfFile.name.replace('.pdf', '')}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            pdfStatusMessage.textContent = `Downloaded page ${pageNum} as JPG`;
        }
        
        function downloadAllPdfImages() {
            if (pdfConvertedImages.length === 0) return;
            
            pdfStatusMessage.textContent = "Starting downloads...";
            
            // Download each image with a small delay to avoid browser blocking
            pdfConvertedImages.forEach((img, index) => {
                setTimeout(() => {
                    downloadPdfImage(index);
                }, index * 300);
            });
            
            // Final message after all downloads
            setTimeout(() => {
                pdfStatusMessage.textContent = `All ${pdfConvertedImages.length} pages downloaded!`;
            }, pdfConvertedImages.length * 300 + 500);
        }
        
        function resetPdfConverter() {
            pdfFile = null;
            pdfInput.value = '';
            pdfConvertedImages = [];
            pdfPreviewContainer.innerHTML = '';
            pdfPreviewSection.style.display = 'none';
            downloadAllPdfBtn.disabled = true;
            pdfStatusMessage.textContent = 'Ready to convert PDF files';
        }
        
        function updatePdfProgress(percent) {
            pdfProgressBar.style.width = `${percent}%`;
        }
        
        function resetPdfPreview() {
            pdfPreviewContainer.innerHTML = '';
            pdfPreviewSection.style.display = 'none';
            downloadAllPdfBtn.disabled = true;
        }
        
        // Image Converter Functions
        selectImageBtn.addEventListener('click', () => imageInput.click());
        imageInput.addEventListener('change', handleImageFileSelect);
        imageQualitySlider.addEventListener('input', updateImageQuality);
        downloadAllImageBtn.addEventListener('click', downloadAllImageFiles);
        resetImageBtn.addEventListener('click', resetImageConverter);
        
        function handleImageFileSelect(e) {
            const files = Array.from(e.target.files);
            handleImageFiles(files);
        }
        
        function handleImageFiles(files) {
            if (files.length > 0) {
                imageFiles = files.filter(file => file.type.startsWith('image/'));
                if (imageFiles.length > 0) {
                    imageStatusMessage.textContent = `${imageFiles.length} image(s) selected`;
                    resetImagePreview();
                    convertImagesToJpg();
                } else {
                    imageStatusMessage.textContent = 'Please select valid image files.';
                }
            }
        }
        
        function updateImageQuality() {
            imageCurrentQuality = parseInt(imageQualitySlider.value);
            imageQualityValue.textContent = `${imageCurrentQuality}%`;
        }
        
        async function convertImagesToJpg() {
            if (imageFiles.length === 0) return;
            
            imageStatusMessage.textContent = "Converting images to JPG...";
            imageProgressContainer.style.display = 'block';
            imageConvertedFiles = [];
            imagePreviewContainer.innerHTML = '';
            
            for (let i = 0; i < imageFiles.length; i++) {
                updateImageProgress(((i + 1) / imageFiles.length) * 100);
                imageStatusMessage.textContent = `Processing image ${i+1} of ${imageFiles.length}...`;
                
                const file = imageFiles[i];
                const img = await createImageBitmap(file);
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Set canvas dimensions to match image
                canvas.width = img.width;
                canvas.height = img.height;
                
                // Draw image on canvas
                ctx.drawImage(img, 0, 0);
                
                // Convert to JPG with specified quality
                const imgData = canvas.toDataURL('image/jpeg', imageCurrentQuality / 100);
                
                // Store converted image
                imageConvertedFiles.push({
                    dataUrl: imgData,
                    fileName: file.name.replace(/\.[^/.]+$/, "") + ".jpg",
                    originalName: file.name
                });
                
                // Create preview element
                const previewElement = document.createElement('div');
                previewElement.className = 'page-preview';
                previewElement.innerHTML = `
                    <img src="${imgData}" alt="${file.name}" class="preview-img">
                    <div class="page-info">${file.name}</div>
                    <button class="download-btn" data-index="${i}">
                        <i class="fas fa-download"></i> Download Image
                    </button>
                `;
                imagePreviewContainer.appendChild(previewElement);
                
                // Add download event listener
                previewElement.querySelector('.download-btn').addEventListener('click', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    downloadImageFile(index);
                });
            }
            
            imagePreviewSection.style.display = 'block';
            downloadAllImageBtn.disabled = false;
            imageStatusMessage.textContent = `Conversion complete! ${imageFiles.length} images converted to JPG.`;
            imageProgressContainer.style.display = 'none';
        }
        
        function downloadImageFile(index) {
            if (!imageConvertedFiles[index]) return;
            
            const imgData = imageConvertedFiles[index].dataUrl;
            const fileName = imageConvertedFiles[index].fileName;
            
            const link = document.createElement('a');
            link.href = imgData;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            imageStatusMessage.textContent = `Downloaded ${fileName}`;
        }
        
        function downloadAllImageFiles() {
            if (imageConvertedFiles.length === 0) return;
            
            imageStatusMessage.textContent = "Starting downloads...";
            
            // Download each image with a small delay to avoid browser blocking
            imageConvertedFiles.forEach((img, index) => {
                setTimeout(() => {
                    downloadImageFile(index);
                }, index * 300);
            });
            
            // Final message after all downloads
            setTimeout(() => {
                imageStatusMessage.textContent = `All ${imageConvertedFiles.length} images downloaded!`;
            }, imageConvertedFiles.length * 300 + 500);
        }
        
        function resetImageConverter() {
            imageFiles = [];
            imageInput.value = '';
            imageConvertedFiles = [];
            imagePreviewContainer.innerHTML = '';
            imagePreviewSection.style.display = 'none';
            downloadAllImageBtn.disabled = true;
            imageStatusMessage.textContent = 'Ready to convert images';
        }
        
        function updateImageProgress(percent) {
            imageProgressBar.style.width = `${percent}%`;
        }
        
        function resetImagePreview() {
            imagePreviewContainer.innerHTML = '';
            imagePreviewSection.style.display = 'none';
            downloadAllImageBtn.disabled = true;
        }
        
        // Helper functions
        function readFileAsArrayBuffer(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsArrayBuffer(file);
            });
        }
        
        // Drag and drop functionality for PDF
        setupDragAndDrop(pdfDropArea, handlePdfFile);
        
        // Drag and drop functionality for Images
        setupDragAndDrop(imageDropArea, (file) => {
            if (file.type.startsWith('image/')) {
                handleImageFiles([file]);
            } else {
                imageStatusMessage.textContent = 'Please drop a valid image file.';
            }
        });
        
        function setupDragAndDrop(dropArea, handler) {
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                dropArea.addEventListener(eventName, preventDefaults, false);
            });
            
            function preventDefaults(e) {
                e.preventDefault();
                e.stopPropagation();
            }
            
            ['dragenter', 'dragover'].forEach(eventName => {
                dropArea.addEventListener(eventName, highlight, false);
            });
            
            ['dragleave', 'drop'].forEach(eventName => {
                dropArea.addEventListener(eventName, unhighlight, false);
            });
            
            function highlight() {
                dropArea.classList.add('highlight');
            }
            
            function unhighlight() {
                dropArea.classList.remove('highlight');
            }
            
            dropArea.addEventListener('drop', handleDrop, false);
            
            function handleDrop(e) {
                const dt = e.dataTransfer;
                const file = dt.files[0];
                handler(file);
            }
        }