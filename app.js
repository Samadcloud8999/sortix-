lucide.createIcons();

// База переводов
const langDB = {
    ru: { 
        title: "ЧИСТЫЙ <br><span class='text-[var(--primary)]'>БИШКЕК</span> В ОДИН КЛИК", 
        desc: "Умные мусорные автоматы Sortix по всему городу. Сдавай пластик — получай деньги на MBank." 
    },
    kg: { 
        title: "ТАЗА <br><span class='text-[var(--primary)]'>БИШКЕК</span> БИР ЧЫКЫЛДАТУУДА", 
        desc: "Sortix акылдуу таштанды автоматтары бүт шаарда. Пластик тапшырып, акчасын MBank аркылуу алыңыз." 
    },
    en: { 
        title: "CLEAN <br><span class='text-[var(--primary)]'>BISHKEK</span> IN ONE CLICK", 
        desc: "Smart waste machines Sortix across the city. Give plastic — get money to your MBank account." 
    }
};

function changeLang(val) {
    const titleEl = document.getElementById('hero-title');
    const descEl = document.getElementById('hero-desc');
    if (titleEl && descEl) {
        titleEl.innerHTML = langDB[val]?.title || langDB.ru.title;
        descEl.innerText = langDB[val]?.desc || langDB.ru.desc;
    }
}

// Переключение страниц
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(id);
    if (page) page.classList.add('active');

    // Если открываем карту — инициализируем её
    if (id === 'map-page') {
        loadMapScripts(() => {
            initMap();
            setTimeout(() => { if (window.map) window.map.invalidateSize(); }, 200);
        });
    }

    // Если открываем staff-панель — генерируем статистику и карточки с мини-картами
    if (id === 'staff-panel') {
        generateStaffStats();
    }

    // Для домашней страницы — загружаем 3D, если нужно
    if (id === 'home') {
        loadThreeJS(() => init3D());
    }
}

// Переключение темы
function toggleTheme() {
    const body = document.body;
    if (body.classList.contains('theme-bright')) {
        body.classList.replace('theme-bright', 'theme-dark-eco');
    } else {
        body.classList.replace('theme-dark-eco', 'theme-bright');
    }
}

// Модальное окно входа персонала
function openStaffModal() {
    document.getElementById('login-modal').style.display = 'flex';
}

function closeStaffModal() {
    document.getElementById('login-modal').style.display = 'none';
}

// Авторизация (пароль: TAZA1)
function checkStaffAuth() {
    const pass = document.getElementById('staff-pass').value.trim();
    if (pass === 'TAZA1') {
        closeStaffModal();
        showPage('staff-panel');
    } else {
        alert('Неверный код доступа!');
        document.getElementById('staff-pass').value = '';
    }
}

// Список локаций для реализма
const locations = [
    "Парк Ата-Тюрк", "ТЦ Бишкек Парк", "ул. Советская 12", "Ошский рынок", "Ж/М Кок-Жар",
    "Парк Ынтымак", "ТЦ Азия Молл", "ул. Манаса 45", "Центральный Гум", "Аллея Молодёжи",
    "ул. Киевская 88", "ТРК Космопарк", "Парк Победы", "ул. Токтогула 123", "Ж/М Арча-Бешик",
    "ТЦ Томми Молл", "ул. Ахунбаева 100", "Парк Карагачевая роща", "ТЦ Вефа Центр", "ул. Ибраимова 42",
    "Филармония", "ул. Чуй 150", "Железнодорожный вокзал", "ТЦ Детский мир", "ул. Горького 25",
    "Парк Дубовый", "ТЦ Гоин", "ул. Фрунзе 87", "Площадь Ала-Тоо", "Ж/М Ак-Ордо"
];

// Генерация данных для staff-панели
function generateStaffStats() {
    const grid = document.getElementById('staff-bins-grid');
    if (!grid) return;
    grid.innerHTML = '';

    let totalFill = 0;
    let urgentCount = 0;

    // Загружаем Leaflet один раз для всех мини-карт
    loadMapScripts(() => {
        for (let i = 1; i <= 30; i++) {
            const fill = Math.floor(Math.random() * 100);
            totalFill += fill;
            if (fill > 80) urgentCount++;

            const location = locations[i - 1];
            const status = fill > 80 ? 'urgent' : fill > 60 ? 'high' : fill > 20 ? 'normal' : 'low';
            const statusText = fill > 80 ? '🚨 Срочно!' : fill > 60 ? '⚠️ Высокая' : fill > 20 ? '✅ Норма' : '🟢 Низкая';
            const statusColor = fill > 80 ? 'text-red-500' : fill > 60 ? 'text-orange-500' : fill > 20 ? 'text-green-500' : 'text-blue-500';

            // Случайные координаты в Бишкеке
            const lat = 42.87 + (Math.random() - 0.5) * 0.09;
            const lng = 74.5997 + (Math.random() - 0.5) * 0.14;

            const card = document.createElement('div');
            card.className = 'p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl hover:shadow-3xl transition-all';
            card.dataset.fill = fill;
            card.dataset.status = status;
            card.dataset.location = location.toLowerCase();
            card.dataset.lat = lat;
            card.dataset.lng = lng;

            card.innerHTML = `
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="font-black text-2xl mb-1">BIN #${i}</h3>
                        <p class="text-sm opacity-70">${location}</p>
                    </div>
                    <span class="px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-black ${statusColor}">
                        ${statusText}
                    </span>
                </div>

                <div class="space-y-4 mb-6">
                    <div>
                        <div class="flex justify-between text-sm mb-1">
                            <span>Заполненность</span>
                            <b>${fill}%</b>
                        </div>
                        <div class="h-4 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-1000" 
                                 style="width:${fill}%; background: linear-gradient(90deg, #10B981, #3BCB67);"></div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div><span class="opacity-60">Пластик</span><br><b>${Math.floor(Math.random() * 50 + 30)} кг</b></div>
                        <div><span class="opacity-60">Бумага</span><br><b>${Math.floor(Math.random() * 30 + 10)} кг</b></div>
                    </div>

                    <!-- Мини-карта -->
                    <div class="w-full h-64 rounded-2xl overflow-hidden shadow-inner mt-6" id="mini-map-${i}"></div>
                </div>

                <div class="flex gap-3">
                    <button onclick="alert('Отправлена заявка на очистку BIN #${i}\\nАдрес: ${location}')" 
                            class="flex-1 py-4 bg-[var(--secondary)] text-white rounded-2xl font-black shadow-lg hover:scale-105 transition-all">
                        ОЧИСТИТЬ
                    </button>
                    <button onclick="alert('Диагностика BIN #${i} запущена...')" 
                            class="p-4 bg-slate-100 dark:bg-slate-700 rounded-2xl hover:scale-110 transition-all">
                        <i data-lucide="settings"></i>
                    </button>
                </div>
            `;

            grid.appendChild(card);

            // Инициализируем мини-карту после вставки в DOM
            setTimeout(() => {
                initMiniMap(i, lat, lng);
            }, 100);
        }

        // Обновляем статистику сверху
        document.getElementById('avg-fill').textContent = Math.round(totalFill / 30) + '%';
        document.getElementById('urgent-count').textContent = urgentCount;
        document.getElementById('last-update').textContent = new Date().toLocaleString('ru-RU');

        lucide.createIcons();
    });
}

// Инициализация мини-карты в карточке
function initMiniMap(binId, lat, lng) {
    const mapId = `mini-map-${binId}`;
    const mapEl = document.getElementById(mapId);
    if (!mapEl) return;

    const miniMap = L.map(mapId, { zoomControl: false, attributionControl: false }).setView([lat, lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18
    }).addTo(miniMap);

    // Маркер урны
    L.marker([lat, lng], {
        icon: L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/3299/3299935.png',
            iconSize: [32, 32],
            iconAnchor: [16, 32]
        })
    }).addTo(miniMap);

    // Если известно положение пользователя — показываем и его
    if (window.userCoords) {
        L.marker(window.userCoords, {
            icon: L.divIcon({
                className: 'user-mini-marker',
                html: `<div style="width:12px;height:12px;background:#6F3BEF;border:2px solid white;border-radius:50%;box-shadow:0 0 8px rgba(111,59,239,0.8);"></div>`,
                iconSize: [12, 12]
            })
        }).addTo(miniMap);
    }
}

// Фильтр и поиск в staff-панели
function filterBins() {
    const searchValue = document.getElementById('staff-search')?.value.toLowerCase() || '';
    const filterValue = document.getElementById('staff-filter')?.value || '';
    const cards = document.querySelectorAll('#staff-bins-grid > div');

    cards.forEach(card => {
        const idText = card.querySelector('h3').textContent.toLowerCase();
        const locationText = card.dataset.location || '';
        const status = card.dataset.status || '';

        let matchesSearch = true;
        let matchesFilter = true;

        if (searchValue) {
            matchesSearch = idText.includes(searchValue) || locationText.includes(searchValue);
        }

        if (filterValue) {
            matchesFilter = status === filterValue;
        }

        card.style.display = (matchesSearch && matchesFilter) ? 'block' : 'none';
    });
}

// Прокрутка к разделу "О проекте"
function scrollToAbout() {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
}

// Динамическая загрузка Three.js (только для главной)
function loadThreeJS(callback) {
    if (window.THREE) return callback();
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.onload = callback;
    document.head.appendChild(script);
}

function init3D() {
    const container = document.getElementById('3d-container');
    if (!container || container.children.length > 0) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.TorusKnotGeometry(1, 0.4, 100, 16);
    const material = new THREE.MeshBasicMaterial({ color: 0x3BCB67, wireframe: true });
    const knot = new THREE.Mesh(geometry, material);
    scene.add(knot);

    camera.position.z = 5;

    function animate() {
        requestAnimationFrame(animate);
        knot.rotation.x += 0.01;
        knot.rotation.y += 0.01;
        renderer.render(scene, camera);
    }
    animate();
}

// Ресайз
window.addEventListener('resize', () => {
    if (window.map) window.map.invalidateSize();
});

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    showPage('home');
    lucide.createIcons();
});