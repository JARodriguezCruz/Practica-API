const API = axios.create({
  baseURL: "https://api.jikan.moe/v4",
});

async function getData(endpoint) {
  try {
    const response = await API.get(endpoint);
    return response.data.data;
  } catch (error) {
    console.error("Error API:", error);
    return [];
  }
}
const API_BASE = "https://api.jikan.moe/v4";
const animeGrid = document.getElementById("anime-grid");
const sideMenu = document.getElementById("side-menu");

// --- LÓGICA DE NAVEGACIÓN ---
document.getElementById("open-side-menu").addEventListener("click", () => {
  sideMenu.classList.add("active");
});

document.getElementById("close-side-menu").addEventListener("click", () => {
  sideMenu.classList.remove("active");
});

// --- OBTENCIÓN DE DATOS (Axios + Async/Await) ---
async function fetchAnimeData() {
  // Identificamos qué endpoint usar según la URL de la página
  const path = window.location.pathname;
  let endpoint = `${API_BASE}/top/anime`; // Default: Index

  if (path.includes("movies.html")) {
    endpoint = `${API_BASE}/anime?type=movie&order_by=score&sort=desc`;
  } else if (path.includes("upcoming.html")) {
    endpoint = `${API_BASE}/seasons/upcoming`;
  }

  try {
    const response = await axios.get(endpoint);
    renderCards(response.data.data);
  } catch (error) {
    console.error("Error al obtener datos:", error);
    animeGrid.innerHTML = `<p class="error">Error al cargar contenido. Intenta de nuevo más tarde.</p>`;
  }
}

// --- RENDERIZADO DE TARJETAS ---
function renderCards(animeList) {
  animeGrid.innerHTML = ""; // Limpiar loader

  animeList.forEach((anime) => {
    const card = document.createElement("article");
    card.className = "anime-card";
    card.innerHTML = `
            <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
            <div class="info">
                <h3>${anime.title}</h3>
                <div class="meta">
                    <span>⭐ ${anime.score || "N/A"}</span>
                    <p>${anime.type} • ${anime.episodes || "?"} Eps</p>
                </div>
            </div>
        `;
    animeGrid.appendChild(card);
  });
}

// --- BÚSQUEDA ---
const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("search-input");

async function handleSearch() {
  const query = searchInput.value.trim();
  if (query.length < 3) return alert("Escribe al menos 3 caracteres");

  try {
    animeGrid.innerHTML = '<div class="loader">Buscando...</div>';
    const response = await axios.get(`${API_BASE}/anime?q=${query}`);
    renderCards(response.data.data);
    document.getElementById(
      "page-title"
    ).innerText = `Resultados para: ${query}`;
  } catch (error) {
    console.error("Error en la búsqueda:", error);
  }
}

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleSearch();
});

// Inicializar carga
fetchAnimeData();
