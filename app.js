// Перевод текста
const langDB = {
    ru: { title: "ЧИСТЫЙ <br><span class='text-[var(--primary)]'>БИШКЕК</span> В ОДИН КЛИК", desc: "Умные мусорные автоматы Sortix по всему городу. Сдавай пластик — получай деньги на MBank." },
    kg: { title: "ТАЗА <br><span class='text-[var(--primary)]'>БИШКЕК</span> БИР ЧЫКЫЛДАТУУДА", desc: "Sortix акылдуу таштанды автоматтары бүт шаарда. Пластик тапшырып, акчасын MBank аркылуу алыңыз." },
    en: { title: "CLEAN <br><span class='text-[var(--primary)]'>BISHKEK</span> IN ONE CLICK", desc: "Smart waste machines Sortix across the city. Give plastic — get money to your MBank account." }
};

function changeLang(val) {
    document.getElementById('hero-title').innerHTML = langDB[val].title;
    document.getElementById('hero-desc').innerText = langDB[val].desc;
}

// Управление страницами
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    
    if(id === 'map-page' && window.map) {
        setTimeout(() => window.map.invalidateSize(), 200);
    }
}

// Тема
function toggleTheme() {
    const body = document.body;
    if(body.classList.contains('theme-bright')) {
        body.classList.remove('theme-bright');
        body.classList.add('theme-dark-eco');
    } else {
        body.classList.remove('theme-dark-eco');
        body.classList.add('theme-bright');
    }
}

// Авторизация сотрудников
function openStaffModal() { document.getElementById('login-modal').style.display = 'flex'; }
function closeStaffModal() { document.getElementById('login-modal').style.display = 'none'; }

function checkStaffAuth() {
    const pass = document.getElementById('staff-pass').value;
    if(pass === 'TAZA1') {
        closeStaffModal();
        showPage('staff-panel');
        generateStaffStats();
    } else {
        alert('Неверный код доступа!');
    }
}

