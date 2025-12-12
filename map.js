// Исправленный и рабочий вариант Leaflet-карты
let map, routingControl, userCoords = null;
const bishkekCenter = [42.8746, 74.5997];

// Кастомная иконка урны
const sortixIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3299/3299935.png',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
});

// Кастомная иконка пользователя
const userIcon = L.divIcon({
    className: 'user-location-marker',
    html: `<div style="width:20px; height:20px; background:#6F3BEF; border:3px solid white; border-radius:50%; box-shadow:0 0 10px rgba(111,59,239,0.5);"></div>`
});

async function initMap() {
    try {
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 5000
            });
        });
        userCoords = [position.coords.latitude, position.coords.longitude];
    } catch (error) {
        console.warn("GPS недоступен, используем центр города.");
        userCoords = bishkekCenter;
    }

    // Инициализация карты
    map = L.map('map').setView(userCoords, 14);

    // Обязательный корректный рабочий tileLayer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Маркер пользователя
    L.marker(userCoords, { icon: userIcon }).addTo(map).bindPopup("Вы здесь");

    generateBins();

    setTimeout(() => map.invalidateSize(), 300);
}

// Генерация урн
function generateBins() {
    for (let i = 1; i <= 30; i++) {
        const lat = 42.87 + (Math.random() - 0.5) * 0.08;
        const lng = 74.60 + (Math.random() - 0.5) * 0.12;

        const plastic = Math.floor(Math.random() * 100);
        const paper = Math.floor(Math.random() * 100);

        const marker = L.marker([lat, lng], { icon: sortixIcon }).addTo(map);

        marker.bindPopup(`
            <div class="p-3 font-sans min-w-[200px]">
                <h3 class="font-black text-lg text-[#6F3BEF] mb-2">SORTIX BOX #${i}</h3>
                <div class="space-y-2 mb-3">
                    <div class="flex justify-between text-xs"><span>Пластик:</span> <b>${plastic}%</b></div>
                    <div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden"><div class="h-full bg-green-500" style="width:${plastic}%"></div></div>

                    <div class="flex justify-between text-xs"><span>Бумага:</span> <b>${paper}%</b></div>
                    <div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden"><div class="h-full bg-blue-400" style="width:${paper}%"></div></div>
                </div>
                <button onclick="drawRoute(${lat}, ${lng})" class="w-full py-2 bg-[#6F3BEF] text-white rounded-xl font-bold text-xs shadow-lg active:scale-95 transition">
                    ПОСТРОИТЬ МАРШРУТ
                </button>
            </div>
        `);
    }
}

// Построение маршрута
function drawRoute(destLat, destLng) {
    if (routingControl) map.removeControl(routingControl);
    if (!userCoords) return alert("Местоположение не определено.");

    routingControl = L.Routing.control({
        waypoints: [
            L.latLng(userCoords[0], userCoords[1]),
            L.latLng(destLat, destLng)
        ],
        lineOptions: { styles: [{ color: '#6F3BEF', weight: 6 }] },
        router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
        createMarker: () => null,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true
    }).addTo(map);

    map.closePopup();
}

// Поиск ближайшей урны (заглушка)
function findNearestBin() {
    if (!userCoords) return;
    alert("Ищем ближайшую урну...");
}

// Запуск карты
window.onload = initMap;
