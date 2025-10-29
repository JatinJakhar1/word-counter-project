const textInput = document.getElementById("textInput");
const wordCount = document.getElementById("wordCount");
const charCount = document.getElementById("charCount");
const sentenceCount = document.getElementById("sentenceCount");
const paraCount = document.getElementById("paraCount");
const readTime = document.getElementById("readTime");
const uniqueCount = document.getElementById("uniqueCount");
const avgLength = document.getElementById("avgLength");
const longestWord = document.getElementById("longestWord");
const readability = document.getElementById("readability");
const freqList = document.getElementById("freqList");
const darkModeToggle = document.getElementById("darkModeToggle");

let chart;

// Auto-load saved text
window.onload = () => {
  const savedText = localStorage.getItem("savedText");
  if (savedText) textInput.value = savedText;
  analyzeText();
};

// Analyze on input
textInput.addEventListener("input", () => {
  analyzeText();
  localStorage.setItem("savedText", textInput.value);
});

function analyzeText() {
  const text = textInput.value.trim();
  const words = text.match(/\b\w+\b/g) || [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n+/).filter(p => p.trim().length > 0);

  wordCount.textContent = words.length;
  charCount.textContent = text.length;
  sentenceCount.textContent = sentences.length;
  paraCount.textContent = paragraphs.length;
  readTime.textContent = (words.length / 200).toFixed(2) + " min";

  const unique = new Set(words.map(w => w.toLowerCase()));
  uniqueCount.textContent = unique.size;

  const avg = words.length ? (words.join("").length / words.length).toFixed(2) : 0;
  avgLength.textContent = avg;

  const longest = words.sort((a, b) => b.length - a.length)[0] || "-";
  longestWord.textContent = longest;

  const syllables = text.match(/[aeiouy]+/gi)?.length || 0;
  const readabilityScore = Math.round(206.835 - 1.015 * (words.length / sentences.length || 1) - 84.6 * (syllables / words.length || 1));
  readability.textContent = readabilityScore;

  displayWordFrequency(words);
}

function displayWordFrequency(words) {
  const freq = {};
  words.forEach(w => {
    w = w.toLowerCase();
    freq[w] = (freq[w] || 0) + 1;
  });

  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10);
  freqList.innerHTML = sorted.map(([word, count]) => `<li>${word}: ${count}</li>`).join("");

  if (chart) chart.destroy();
  const ctx = document.getElementById("wordChart").getContext("2d");
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: sorted.map(([word]) => word),
      datasets: [{
        label: "Word Frequency",
        data: sorted.map(([_, count]) => count),
      }]
    }
  });
}

// Utility functions
function toUppercase() { textInput.value = textInput.value.toUpperCase(); analyzeText(); }
function toLowercase() { textInput.value = textInput.value.toLowerCase(); analyzeText(); }
function capitalizeText() { textInput.value = textInput.value.replace(/\b\w/g, c => c.toUpperCase()); analyzeText(); }
function copyText() { navigator.clipboard.writeText(textInput.value); alert("Copied to clipboard!"); }
function clearText() { textInput.value = ""; localStorage.removeItem("savedText"); analyzeText(); }
function exportReport() {
  const report = `
Words: ${wordCount.textContent}
Characters: ${charCount.textContent}
Sentences: ${sentenceCount.textContent}
Paragraphs: ${paraCount.textContent}
Reading Time: ${readTime.textContent}
Unique Words: ${uniqueCount.textContent}
Average Word Length: ${avgLength.textContent}
Longest Word: ${longestWord.textContent}
Readability: ${readability.textContent}
  `;
  const blob = new Blob([report], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Word_Analysis_Report.txt";
  link.click();
}

// Dark Mode
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});
