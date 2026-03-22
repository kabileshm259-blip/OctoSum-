document.addEventListener("DOMContentLoaded", () => {
    // 0. Check for protocol (file:// vs http://)
    if (window.location.protocol === 'file:') {
        showError("🐙 <strong>Protocol Error:</strong> You are opening OctoSum as a file.<br><br>Please run the server and access it via <a href='http://localhost:3000' style='color: white; text-decoration: underline;'>http://localhost:3000</a> toreach the ocean.");
    }

    // 1. Rotating placeholder text
    const textArea = document.getElementById("main-textarea");

    // Use an array of placeholders to cycle through.
    const placeholders = [
        "Drop your monstrous paragraph here...\nThe octopus will handle it.",
        "Paste your wall of text.\nOur tentacles are ready."
    ];

    let placeholderIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingTimeout;
    let keepTypewriting = true;

    function typewriterEffect() {
        if (!keepTypewriting) return;

        const currentFullText = placeholders[placeholderIndex];

        if (isDeleting) {
            // Remove a character
            charIndex--;
        } else {
            // Add a character
            charIndex++;
        }

        textArea.placeholder = currentFullText.substring(0, charIndex);

        let typeSpeed = 50; // Base typing speed

        if (isDeleting) {
            typeSpeed /= 2; // Delete faster
        }

        if (!isDeleting && charIndex === currentFullText.length) {
            // Pause at the end before deleting
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            // Move to the next word and pause before typing
            isDeleting = false;
            placeholderIndex = (placeholderIndex + 1) % placeholders.length;
            typeSpeed = 500;
        }

        typingTimeout = setTimeout(typewriterEffect, typeSpeed);
    }

    // Start the effect
    typewriterEffect();

    // Stop the rotation when the user focuses on the textarea and types
    textArea.addEventListener("input", () => {
        keepTypewriting = false;
        clearTimeout(typingTimeout);
        textArea.placeholder = ""; // Clear placeholder instantly so it doesn't get in the way
    }, { once: true });


    // 2. Loading state messages
    const summarizeBtn = document.getElementById("summarize-btn");
    const btnTextSpan = document.getElementById("btn-text");
    const loadingSpinner = document.getElementById("loading-spinner");
    const outputSection = document.getElementById("output-section");
    const summaryIntroMsg = document.getElementById("summary-intro-msg");
    const summaryResults = document.getElementById("summary-results");
    const copyBtn = document.getElementById("copy-btn");

    const loadingMessages = [
        "Tentacles deep in your document.",
        "🐙 Extracting the good stuff...",
        "🐙 Flipping pages aggressively..."
    ];

    let loadingInterval;
    let loadingTimeout;
    const outputCard = document.querySelector('.output-card');

    // Add logic to toggle active states for style and length buttons
    const styleButtons = document.querySelectorAll('#style-buttons button');
    styleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            styleButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    const lengthButtons = document.querySelectorAll('#length-buttons button');
    lengthButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            lengthButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    const pdfUploadBtn = document.getElementById('trigger-upload-btn');
    const pdfUploadInput = document.getElementById('pdf-upload');
    const pdfFileNameDisplay = document.getElementById('pdf-file-name');

    let selectedPdfFile = null;

    function showError(message) {
        // Reset loading state if active
        clearInterval(loadingInterval);
        clearTimeout(loadingTimeout);
        summarizeBtn.style.color = "";
        summarizeBtn.disabled = false;
        summarizeBtn.classList.remove('loading-state');
        loadingSpinner.style.display = "none";
        btnTextSpan.textContent = "Summarize This Beast";

        // Show section and card
        outputSection.style.display = "block";
        // Force reflow so transition fires
        void outputCard.offsetWidth;
        outputCard.classList.add('fade-in-visible');
        outputCard.classList.add('error-card');

        summaryIntroMsg.innerHTML = message;
        summaryIntroMsg.style.color = "var(--btn-primary)";
        summaryResults.innerHTML = "";
        copyBtn.style.display = "none";

        const headerText = document.querySelector('.output-header h3');
        if (headerText) headerText.textContent = "Octo Error";

        outputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function clearError() {
        if (outputCard && outputCard.classList.contains('error-card')) {
            outputCard.classList.remove('fade-in-visible', 'error-card');
            outputSection.style.display = "none";
            summaryIntroMsg.style.color = "var(--text-main)";
            const headerText = document.querySelector('.output-header h3');
            if (headerText) headerText.textContent = "Octo Summary";
        }
    }

    textArea.addEventListener("input", clearError);

    pdfUploadBtn.addEventListener('click', () => {
        pdfUploadInput.click();
    });

    pdfUploadInput.addEventListener('change', (e) => {
        clearError();
        const file = e.target.files[0];
        if (file) {
            if (file.type !== 'application/pdf') {
                showError("🐙 I only eat PDFs. Try uploading a PDF file.");
                pdfUploadInput.value = '';
                selectedPdfFile = null;
                pdfFileNameDisplay.style.display = 'none';
                return;
            }

            // Limit to 5MB
            if (file.size > 5 * 1024 * 1024) {
                showError("🐙 Whoa, that's a massive document. Try a smaller file.");
                pdfUploadInput.value = '';
                selectedPdfFile = null;
                pdfFileNameDisplay.style.display = 'none';
                return;
            }

            selectedPdfFile = file;
            pdfFileNameDisplay.textContent = `Selected: ${file.name}`;
            pdfFileNameDisplay.style.display = 'block';

            // Playfully disable the text area to show focus on PDF
            textArea.value = '';
            textArea.placeholder = `The octopus is holding your PDF:\n${file.name}`;
            textArea.disabled = true;
            textArea.style.opacity = '0.5';
        } else {
            selectedPdfFile = null;
            pdfFileNameDisplay.style.display = 'none';
            textArea.disabled = false;
            textArea.style.opacity = '1';
            textArea.placeholder = placeholders[placeholderIndex];
        }
    });

    summarizeBtn.addEventListener("click", async () => {
        clearError();
        const textToSummarize = textArea.value.trim();
        const textLength = textToSummarize.length;

        // Display empty state message
        if (!selectedPdfFile && textLength === 0) {
            showError("🐙 Hey! Feed the octopus something first.");
            return;
        }

        // Hide output if it was previously visible
        outputSection.style.display = "none";
        outputSection.classList.remove('fade-in-visible');
        copyBtn.style.display = "none";

        // Disable button during "loading"
        summarizeBtn.disabled = true;
        summarizeBtn.classList.add('loading-state');
        loadingSpinner.style.display = "block"; // Show spinner

        let loadingIndex = 0;
        btnTextSpan.textContent = loadingMessages[loadingIndex];
        summarizeBtn.style.color = "var(--btn-text)";

        // Rotate loading messages on the button with a simple text color fade
        loadingInterval = setInterval(() => {
            summarizeBtn.style.color = "transparent";

            loadingTimeout = setTimeout(() => {
                loadingIndex = (loadingIndex + 1) % loadingMessages.length;
                btnTextSpan.textContent = loadingMessages[loadingIndex];
                summarizeBtn.style.color = "var(--btn-text)";
            }, 300); // 300ms allows the 'color' transition to finish fading out
        }, 1500); // Rotate loading message quickly


        // Fetch from actual backend
        try {
            // Early return if text is too short AND no PDF is selected
            if (!selectedPdfFile && textLength < 10) {
                throw new Error("Text is too short. Please provide a longer document or upload a PDF.");
            }

            const activeStyle = document.querySelector('#style-buttons button.active').textContent;
            const activeLength = document.querySelector('#length-buttons button.active').textContent;

            let response;

            if (selectedPdfFile) {
                // 1. Send PDF directly to backend using FormData
                const formData = new FormData();
                formData.append('pdf', selectedPdfFile);
                formData.append('style', activeStyle);
                formData.append('length', activeLength);

                response = await fetch('/summarize-pdf', {
                    method: 'POST',
                    body: formData
                });
            } else {
                // 2. Send plain text to backend
                response = await fetch('/summarize', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        text: textToSummarize,
                        style: activeStyle,
                        length: activeLength
                    })
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // The backend returns { result: "..." }
            let aiSummary = data.result;

            if (!aiSummary) {
                throw new Error(data.error || "Received an unexpected response format from the AI.");
            }

            clearInterval(loadingInterval);
            clearTimeout(loadingTimeout);
            summarizeBtn.style.color = ""; // reset inline color
            summarizeBtn.disabled = false;
            summarizeBtn.classList.remove('loading-state');
            loadingSpinner.style.display = "none"; // Hide spinner
            btnTextSpan.textContent = "Summarize This Beast";

            outputSection.style.display = "block";
            void outputCard.offsetWidth;
            outputCard.classList.add('fade-in-visible');
            outputCard.classList.remove('error-card');

            // Success State
            summaryIntroMsg.innerHTML = "🐙 The octopus did the reading.<br>You're welcome.";
            summaryIntroMsg.style.color = "var(--text-main)";
            copyBtn.style.display = "flex"; // Show copy button for successful result

            // Clean up old results and render AI summary
            // We split by newlines and wrap each meaningful line in an <li>
            // This handles bullet points and paragraphs more gracefully
            const summaryLines = aiSummary.split('\n').filter(line => line.trim().length > 0);
            const formattedHTML = summaryLines.map(line => {
                // Remove Markdown bolding and leading dashes/stars if they exist
                let cleanLine = line.replace(/\*\*/g, '').trim();
                if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
                    cleanLine = cleanLine.substring(2);
                }
                return `<li>${cleanLine}</li>`;
            }).join('');

            summaryResults.innerHTML = formattedHTML;

            // Clear out selection so they can do another document
            if (selectedPdfFile) {
                pdfUploadInput.value = '';
                selectedPdfFile = null;
                pdfFileNameDisplay.style.display = 'none';
                textArea.disabled = false;
                textArea.style.opacity = '1';
                textArea.placeholder = "Drop your monstrous paragraph here...\nThe octopus will handle it.";
            }

        } catch (error) {
            console.error("OctoSum Error Catch:", error);
            let errorMsg = error.message;

            if (errorMsg === "Failed to fetch" || errorMsg.includes("NetworkError")) {
                showError("🐙 I can't reach the ocean right now. Check your connection or ensure the server is running on port 3000.");
            } else if (errorMsg.includes("429") || errorMsg.includes("quota")) {
                showError("🐙 The octopus is tired! Quota exceeded. Please try again later.");
            } else {
                showError("🐙 The octopus dropped the papers. Try again.");
                summaryResults.innerHTML = `<li>Error: ${errorMsg}</li>`;
            }
        }

        // Scroll to the result smoothly
        outputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Handle Copy to Clipboard
    copyBtn.addEventListener("click", () => {
        const textToCopy = summaryResults.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalIcon = copyBtn.innerHTML;
            // Temporarily replace with checkmark
            copyBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="#28a745" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            `;
            setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy text to clipboard.');
        });
    });

    // Feature Card Interactivity
    const featureCards = document.querySelectorAll('.feature-card');

    featureCards.forEach(card => {
        // Add cursor pointer via JS to make them firmly interactive
        card.style.cursor = 'pointer';

        card.addEventListener('click', () => {
            // 1. Scroll back up to the main input area
            document.querySelector('.input-section').scrollIntoView({ behavior: 'smooth', block: 'center' });

            const cardTitle = card.querySelector('h3').textContent;

            if (cardTitle === 'PDF Summaries') {
                // Trigger the PDF upload flow
                pdfUploadBtn.click();
            } else if (cardTitle === 'Bullet Summaries') {
                // Trigger the Bullet Points toggle
                const bulletBtn = Array.from(styleButtons).find(btn => btn.textContent === 'Bullet Points');
                if (bulletBtn) bulletBtn.click();
            } else if (cardTitle === 'Paragraph Summaries') {
                // Trigger the Paragraph toggle
                const paraBtn = Array.from(styleButtons).find(btn => btn.textContent === 'Paragraph');
                if (paraBtn) paraBtn.click();
            }
        });
    });

});
