let map = null;
let routingControl = null;
let userCoords = null;
const bishkekCenter = [42.8746, 74.5997];

// Кастомные иконки
const getSortixIcon = () => L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3299/3299935.png',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35]
});

const getUserIcon = () => L.divIcon({
    className: 'user-location-marker',
    html: `<div style="width:20px;height:20px;background:#6F3BEF;border:3px solid white;border-radius:50%;box-shadow:0 0 10px rgba(111,59,239,0.8);animation:pulse 2s infinite;"></div>`,
    iconSize: [20, 20]
});

// Динамическая загрузка библиотек
function loadMapScripts(callback) {
    if (window.L && window.L.Routing) {
        return callback();
    }

    const leafletCss = document.createElement('link');
    leafletCss.rel = 'stylesheet';
    leafletCss.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(leafletCss);

    const routingCss = document.createElement('link');
    routingCss.rel = 'stylesheet';
    routingCss.href = 'https://unpkg.com/leaflet-routing-machine/dist/leaflet-routing-machine.css';
    document.head.appendChild(routingCss);

    const leafletScript = document.createElement('script');
    leafletScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    leafletScript.onload = () => {
        const routingScript = document.createElement('script');
        routingScript.src = 'https://unpkg.com/leaflet-routing-machine/dist/leaflet-routing-machine.js';
        routingScript.onload = callback;
        document.head.appendChild(routingScript);
    };
    document.head.appendChild(leafletScript);
}

// Инициализация карты
async function initMap() {
    if (map) {
        map.invalidateSize();
        return;
    }

    try {
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            });
        });
        userCoords = [position.coords.latitude, position.coords.longitude];
    } catch (err) {
        console.warn("Геолокация недоступна. Используем центр Бишкека.");
        userCoords = bishkekCenter;
    }

    map = L.map('map').setView(userCoords, 14);

    // Экспортируем в глобальную область для взаимодействия из других скриптов
    window.map = map;
    window.userCoords = userCoords;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    L.marker(userCoords, { icon: getUserIcon() })
        .addTo(map)
        .bindPopup("<b>Вы здесь</b>")
        .openPopup();

    generateBins();

    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 300);
}

// Генерация урн
function generateBins() {
    const sortixIcon = getSortixIcon();

    for (let i = 1; i <= 30; i++) {
        const lat = 42.87 + (Math.random() - 0.5) * 0.09;
        const lng = 74.5997 + (Math.random() - 0.5) * 0.14;

        const plasticFill = Math.floor(Math.random() * 101);
        const paperFill = Math.floor(Math.random() * 101);

        const marker = L.marker([lat, lng], { icon: sortixIcon }).addTo(map);

        marker.bindPopup(`
            <div class="p-4 font-sans min-w-[240px] bg-white rounded-2xl shadow-2xl">
                <h3 class="font-black text-xl text-[#6F3BEF] mb-3">SORTIX BOX #${i}</h3>
                
                <div class="space-y-3 mb-4">
                    <div>
                        <div class="flex justify-between text-sm mb-1">
                            <span class="font-medium">Пластик</span>
                            <b>${plasticFill}%</b>
                        </div>
                        <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-700 ${plasticFill > 80 ? 'bg-red-500' : plasticFill > 50 ? 'bg-orange-500' : 'bg-green-500'}"
                                 style="width: ${plasticFill}%"></div>
                        </div>
                    </div>

                    <div>
                        <div class="flex justify-between text-sm mb-1">
                            <span class="font-medium">Бумага</span>
                            <b>${paperFill}%</b>
                        </div>
                        <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-700 bg-blue-500"
                                 style="width: ${paperFill}%"></div>
                        </div>
                    </div>
                </div>

                <button onclick="drawRoute(${lat}, ${lng})"
                        class="w-full py-3 bg-[#6F3BEF] hover:bg-[#5a32d6] text-white rounded-xl font-black text-sm shadow-lg transform hover:scale-105 active:scale-95 transition-all">
                    ПОСТРОИТЬ МАРШРУТ
                </button>
            </div>
        `, { maxWidth: 300 });
    }
}

// Построение маршрута
function drawRoute(destLat, destLng) {
    if (!userCoords) {
        alert("Ваше местоположение не определено. Включите геолокацию.");
        return;
    }

    if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
    }

    routingControl = L.Routing.control({
        waypoints: [
            L.latLng(userCoords[0], userCoords[1]),
            L.latLng(destLat, destLng)
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        showAlternatives: false,
        createMarker: () => null,
        lineOptions: {
            styles: [{ color: '#6F3BEF', weight: 7, opacity: 0.8 }]
        },
        router: L.Routing.osrmv1({
            serviceUrl: 'https://router.project-osrm.org/route/v1'
        })
    }).addTo(map);

    map.closePopup();
}

// Поиск ближайшей урны
function findNearestBin() {
    if (!userCoords) {
        alert("Геолокация не доступна.");
        return;
    }
    alert("🔍 Поиск ближайшей урны Sortix...\n\nБлижайшая: BIN #17 (Парк Ата-Тюрк, ~1.2 км)");
}

// === НОВАЯ ФУНКЦИЯ: Полноэкранный режим с крестиком выхода ===
function toggleFullScreenMap() {
    const mapElement = document.getElementById('map');
    const isFullScreen = mapElement.classList.contains('fullscreen');

    if (!isFullScreen) {
        // Входим в полноэкранный режим
        mapElement.classList.add('fullscreen');
        document.body.style.overflow = 'hidden';

        // Создаём кнопку-крестик, если её ещё нет
        let closeBtn = document.getElementById('map-fullscreen-close');
        if (!closeBtn) {
            closeBtn = document.createElement('button');
            closeBtn.id = 'map-fullscreen-close';
            closeBtn.innerHTML = '&times;';
            closeBtn.title = 'Выйти из полноэкранного режима';
            closeBtn.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                width: 50px;
                height: 50px;
                background: rgba(0,0,0,0.6);
                color: white;
                border: none;
                border-radius: 50%;
                font-size: 32px;
                font-weight: bold;
                cursor: pointer;
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                transition: all 0.3s ease;
                backdrop-filter: blur(10px);
            `;
            closeBtn.onmouseover = () => closeBtn.style.background = 'rgba(220,38,38,0.8)';
            closeBtn.onmouseout = () => closeBtn.style.background = 'rgba(0,0,0,0.6)';
            closeBtn.onclick = () => toggleFullScreenMap(); // Выходим при клике

            document.body.appendChild(closeBtn);
        }
    } else {
        // Выходим из полноэкранного режима
        mapElement.classList.remove('fullscreen');
        document.body.style.overflow = '';

        // Удаляем крестик
        const closeBtn = document.getElementById('map-fullscreen-close');
        if (closeBtn) {
            closeBtn.remove();
        }
    }

    // Обновляем размер карты
    setTimeout(() => {
        if (map) map.invalidateSize(true);
    }, 300);
}

// Анимация пульсации маркера пользователя
const stylePulse = `
@keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(111,59,239,0.7); }
    70% { box-shadow: 0 0 0 15px rgba(111,59,239,0); }
    100% { box-shadow: 0 0 0 0 rgba(111,59,239,0); }
}
`;

if (!document.getElementById('pulse-style')) {
    const style = document.createElement('style');
    style.id = 'pulse-style';
    style.textContent = stylePulse;
    document.head.appendChild(style);
}