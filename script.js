const btn = document.getElementById('generate-btn');
const btnText = btn.querySelector('.btn-text');
const loader = btn.querySelector('.loader');
const outputBox = document.getElementById('output-box');
const output = document.getElementById('output');

async function generate() {
    const prompt = document.getElementById('prompt').value.trim();
    const tone = document.getElementById('tone').value;
    const length = document.getElementById('length').value;

    if (!prompt) {
        showError('Please enter something to write about!');
        return;
    }

    setLoading(true);
    outputBox.classList.add('hidden');
    outputBox.classList.remove('error');

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': API_KEY
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Write a ${length} ${tone} text about: ${prompt}. Return only the content, no labels.`
                        }]
                    }]
                })
            }
        );

        if (!response.ok) {
            const body = await response.text();
            throw new Error(`API error: ${response.status} — ${body}`);
        }

        const data = await response.json();
        const result = data.candidates[0].content.parts[0].text;

        output.textContent = result;
        outputBox.classList.remove('hidden');
    } catch (err) {
        showError(err.message);
    } finally {
        setLoading(false);
    }
}

function setLoading(loading) {
    btn.disabled = loading;
    btnText.style.display = loading ? 'none' : '';
    loader.style.display = loading ? '' : 'none';
}

function showError(msg) {
    output.textContent = msg;
    outputBox.classList.remove('hidden');
    outputBox.classList.add('error');
}

function copyText(el) {
    const text = output.textContent;
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        const original = el.innerHTML;
        el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
        setTimeout(() => el.innerHTML = original, 2000);
    });
}