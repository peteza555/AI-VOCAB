document.addEventListener("DOMContentLoaded", () => {
  const API_BASE = "http://localhost:5000"; // backend port

  const cardsContainer = document.getElementById("cards");
  const wordInput = document.getElementById("wordInput");
  const getWordBtn = document.getElementById("getWordBtn");
  const wordDetails = document.getElementById("wordDetails");
  const hoverDetails = document.getElementById("hoverDetails");

  const allBtn = document.getElementById("allBtn");
  const favBtn = document.getElementById("favBtn");

  let notes = [];
  let filter = "all";

  async function fetchNotes() {
    try {
      const url = filter === "fav" ? `${API_BASE}/api/notes?fav=true` : `${API_BASE}/api/notes`;
      const res = await fetch(url);
      notes = await res.json();
      renderNotes();
    } catch (err) {
      console.error("Error fetching notes:", err);
    }
  }

  allBtn.onclick = () => {
    filter = "all";
    allBtn.classList.add("selected");
    favBtn.classList.remove("selected");
    fetchNotes();
  };

  favBtn.onclick = () => {
    filter = "fav";
    favBtn.classList.add("selected");
    allBtn.classList.remove("selected");
    fetchNotes();
  };

  function renderNotes() {
    cardsContainer.innerHTML = "";
    notes.forEach(item => {
      const card = document.createElement("article");
      card.className = "card";

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const favBtn = document.createElement("div");
      favBtn.className = item.favorite ? "star filled" : "star";
      favBtn.onclick = () => toggleFavorite(item);

      const delBtn = document.createElement("div");
      delBtn.className = "x-btn";
      delBtn.onclick = () => deleteNote(item);

      actions.appendChild(favBtn);
      actions.appendChild(delBtn);

      const title = document.createElement("h3");
      title.innerHTML = `${item.word} <span class="word-type">(${item.wordType})</span>`;

      const meaning = document.createElement("p");
      meaning.textContent = item.meaning;

      card.appendChild(actions);
      card.appendChild(title);
      card.appendChild(meaning);

      card.addEventListener("mouseenter", () => showHoverDetails(item));
      card.addEventListener("mouseleave", () => hideHoverDetails());

      cardsContainer.appendChild(card);
    });
  }

  async function toggleFavorite(item) {
    try {
      const res = await fetch(`${API_BASE}/api/notes/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: !item.favorite }),
      });
      const updated = await res.json();
      notes = notes.map(n => (n._id === updated._id ? updated : n));
      renderNotes();
    } catch (err) {
      console.error("Error updating favorite:", err);
    }
  }

  async function deleteNote(item) {
    try {
      await fetch(`${API_BASE}/api/notes/${item._id}`, { method: "DELETE" });
      notes = notes.filter(n => n._id !== item._id);
      renderNotes();
      hideHoverDetails();
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  }

  // -------------------------------
  // New: Fetch word info directly from LLM
  // -------------------------------
  getWordBtn.onclick = async () => {
    const word = wordInput.value.trim();
    if (!word) return;

    // Use LLM to get wordType, meaning, and examples
    const data = await fetchWordLLM(word);
    if (!data) {
      alert("Failed to fetch word info from LLM.");
      return;
    }

    const wordType = data.wordType || "N/A";
    const meaningText = data.meaning || "No definition found";
    const examples = data.examples || [
      `I always try to use the word "${word}" in my daily conversations.`,
      `Learning how to use "${word}" can improve your English skills.`,
      `"${word}" is an important term in academic writing.`,
    ];

    wordDetails.style.display = "block";
    wordDetails.innerHTML = `
      <h3>${word} <span class="word-type">(${wordType})</span></h3>
      <p>${meaningText}</p>
      <section class="example-sentences">
        <h4>Example Sentences</h4>
        <ul>
          ${examples.map(e => `<li>${e}</li>`).join("")}
        </ul>
      </section>
      <button id="saveBtn">Save to Vocabulary</button>
    `;

    const saveBtn = document.getElementById("saveBtn");
    saveBtn.onclick = () => saveWord(word, meaningText, examples, wordType);
  };


  async function fetchWordLLM(word, retries = 3) {
    try {
      const res = await fetch(`${API_BASE}/api/generate-examples`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word }),
      });

      if (res.status === 429 && retries > 0) {
        console.warn("Rate limit hit, retrying...");
        await delay(1000);
        return fetchWordLLM(word, retries - 1);
      }

      if (!res.ok) throw new Error("Failed to get word info from LLM");

      const data = await res.json();
      console.log("LLM response for word info:", data);

      // Expect LLM backend to return:
      // { wordType: "noun", meaning: "...", examples: ["...", "...", "..."] }
      return data;

    } catch (err) {
      console.error("Error fetching word info from LLM:", err);
      return null;
    }
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function saveWord(word, meaning, examples = [], wordType = "noun") {
    try {
      const note = { word, meaning, examples, wordType, favorite: false };
      const res = await fetch(`${API_BASE}/api/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      });
      if (!res.ok) throw new Error("Failed to save note");
      const saved = await res.json();
      notes.unshift(saved);
      renderNotes();
      alert(`Saved "${word}" successfully!`);
    } catch (err) {
      console.error("Error saving note:", err);
      alert("Error saving note. Check console for details.");
    }
  }

  function showHoverDetails(item) {
    hoverDetails.style.display = "block";
    hoverDetails.innerHTML = `
      <h3>${item.word} <span class="word-type">(${item.wordType})</span></h3>
      <p>${item.meaning}</p>
      <section class="example-sentences">
        <h4>Example Sentences</h4>
        <ul>
          ${item.examples.map(e => `<li>${e}</li>`).join("")}
        </ul>
      </section>
    `;
  }

  function hideHoverDetails() {
    hoverDetails.style.display = "none";
  }

  fetchNotes();
});
