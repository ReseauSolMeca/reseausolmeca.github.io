// Initialisation de la carte
const map = L.map('map').setView([46.6, 2.4], 5);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const markers = [];

// Création des marqueurs et de l'entrée dans la liste latérale
function addProject(project) {
  const lat = parseFloat(project.lat);
  const lng = parseFloat(project.lng);

  if (Number.isNaN(lat) || Number.isNaN(lng)) return;

  const marker = L.marker([lat, lng]).addTo(map);

  marker.bindPopup(`
    <div style="min-width:180px">
      <strong>${project.name || ""}</strong>
      <p>${project.location || ""}</p>
      <p>${project.description || ""}</p>
    </div>
  `);

  markers.push(marker);

  const item = document.createElement('div');
  item.className = 'project-item';

  const title = document.createElement('strong');
  title.textContent = project.name || "";

  const location = document.createElement('span');
  location.textContent = project.location || "";

  item.append(title, location);

  item.addEventListener('click', () => {
    map.flyTo([lat, lng], 9);
    marker.openPopup();
  });

  const projectList = document.getElementById('projectList');
  if (projectList) {
    projectList.appendChild(item);
  }
}

// Chargement des chantiers depuis le fichier CSV (colonnes : name;location;lat;lng;description)
Papa.parse("chantiers.csv", {
  download: true,
  header: true,
  delimiter: ";",
  skipEmptyLines: true,
  complete: function(results) {
    results.data.forEach(project => {
      addProject(project);
    });
  },
  error: function(err) {
    console.error("Erreur lors du chargement du fichier chantiers.csv :", err);
  }
});