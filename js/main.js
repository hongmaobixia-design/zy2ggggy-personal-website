document.addEventListener('DOMContentLoaded', () => {
    const menu = document.querySelector('.menu-btn'), nav = document.querySelector('.nav-links');
    if (menu && nav) menu.addEventListener('click', () => {
        nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
    const clock = document.querySelector('#clock');
    const updateClock = () => {
        if (clock) {
            const d = new Date();
            clock.textContent = d.toLocaleDateString('zh-CN') + '  /  ' + d.toLocaleTimeString('zh-CN', {hour12: false});
        }
    };
    updateClock();
    setInterval(updateClock, 1000);

    document.querySelectorAll('.contact-form').forEach(form => form.addEventListener('submit', e => {
        e.preventDefault();
        const email = form.querySelector('[name="email"]')?.value.trim() || '';
        const password = form.querySelector('[name="password"]')?.value || '';
        const msg = form.querySelector('.form-message');
        const emailOK = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);
        const passOK = password.length === 0 || /^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*._-]{8,20}$/.test(password);
        if (!emailOK) {
            msg.textContent = '邮箱格式不正确，请检查后再提交。';
            msg.className = 'form-message error';
            return;
        }
        if (!passOK) {
            msg.textContent = '密码需为8-20位，并同时包含字母和数字。';
            msg.className = 'form-message error';
            return;
        }
        msg.textContent = '提交成功！这是前端演示表单，暂未连接服务器。';
        msg.className = 'form-message success';
        form.reset();
    }));

    document.querySelectorAll('[data-modal]').forEach(btn => btn.addEventListener('click', () => document.querySelector('#site-modal')?.classList.add('show')));
    document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => document.querySelector('#site-modal')?.classList.remove('show')));
    document.querySelector('#site-modal')?.addEventListener('click', e => {
        if (e.target.id === 'site-modal') e.currentTarget.classList.remove('show')
    });

    document.querySelectorAll('.play-btn').forEach(btn => btn.addEventListener('click', () => {
        const was = btn.classList.contains('is-playing');
        document.querySelectorAll('.play-btn').forEach(b => {
            b.classList.remove('is-playing');
            b.textContent = 'VIEW NOTE ↗';
        });
        if (!was) {
            btn.classList.add('is-playing');
            btn.textContent = 'SELECTED ✓';
            const status = document.querySelector('#music-status');
            if (status) status.textContent = 'NOW VIEWING: ' + btn.dataset.title;
        } else {
            const status = document.querySelector('#music-status');
            if (status) status.textContent = 'SELECT A TRACK TO VIEW';
        }
    }));

    document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
        const group = btn.closest('.filter-area');
        const filter = btn.dataset.filter;
        group.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b === btn));
        group.querySelectorAll('[data-category]').forEach(card => {
            card.hidden = filter !== 'all' && card.dataset.category !== filter;
        });
    }));
});


/* =================================
   3D ROTATING ALBUM ORBIT
================================= */

document.addEventListener("DOMContentLoaded", function () {
    const vault = document.getElementById("albumVault");
    const stage = document.getElementById("vaultStage");
    const cards = document.querySelectorAll(".vault-card");

    const playerIndex = document.getElementById("playerIndex");
    const playerTitle = document.getElementById("playerTitle");
    const playerArtist = document.getElementById("playerArtist");
    const playButton = document.getElementById("vaultPlay");

    if (!vault || !stage || !cards.length) return;

    let rotation = 0;
    let autoRotate = true;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let lastTime = 0;
    let selectedCard = null;
    let currentAudio = null;

    // 让专辑围成宽而浅的立体环，正面卡片自然重叠，侧边卡片转向内侧
    function arrangeAlbums() {
        const width = vault.clientWidth;
        const radius = Math.min(width * 0.39, 420);

        cards.forEach(function (card, index) {
            const angle = (360 / cards.length) * index;
            card.style.setProperty("--angle", angle + "deg");
            card.style.setProperty("--radius", radius + "px");
            card.style.setProperty("--lift", "0px");
            card.style.setProperty("--tilt", "0deg");
        });
    }

    arrangeAlbums();
    window.addEventListener("resize", arrangeAlbums);

    // 圆环自动缓慢旋转
    function animate(time) {
        if (!lastTime) lastTime = time;

        const delta = time - lastTime;
        lastTime = time;

        if (autoRotate && !dragging) {
            rotation += delta * 0.006;
        }

        stage.style.transform = `rotateY(${rotation}deg)`;

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);

    // 鼠标按住开始拖动
    vault.addEventListener("pointerdown", function (event) {
        dragging = true;
        moved = false;
        startX = event.clientX;
        autoRotate = false;

        event.target.setPointerCapture(event.pointerId);
    });

    // 拖动圆环
    vault.addEventListener("pointermove", function (event) {
        if (!dragging) return;

        const difference = event.clientX - startX;

        if (Math.abs(difference) > 2) {
            moved = true;
        }

        rotation += difference * 0.45;
        startX = event.clientX;
    });

    // 松开鼠标，恢复自动旋转
    function stopDragging() {
        if (!dragging) return;

        dragging = false;

        setTimeout(function () {
            moved = false;
        }, 80);

        autoRotate = true;
    }

    vault.addEventListener("pointerup", stopDragging);
    vault.addEventListener("pointercancel", stopDragging);

    // 点击专辑，显示选中信息
    cards.forEach(function (card) {
        card.addEventListener("click", function (event) {
            if (moved) {
                event.preventDefault();
                return;
            }

            cards.forEach(function (item) {
                item.classList.remove("selected");
            });

            card.classList.add("selected");
            selectedCard = card;

            playerIndex.textContent =
                "NOW SELECTED / " + card.dataset.index;

            playerTitle.textContent =
                card.dataset.title;

            playerArtist.textContent =
                card.dataset.artist;
        });
    });

    // 播放按钮：选择专辑后播放对应音频
    playButton.addEventListener("click", function () {
        if (!selectedCard) {
            playerArtist.textContent =
                "PLEASE SELECT AN ALBUM FIRST.";
            return;
        }

        // 获取当前专辑的 QQ 音乐链接
const musicUrl = selectedCard.dataset.url;

if (!musicUrl) {
    playerArtist.textContent = "QQ MUSIC LINK NOT ADDED YET.";
    return;
}

// 跳转到 QQ 音乐
window.open(musicUrl, "_blank");

playerArtist.textContent = "OPENING QQ MUSIC...";

playButton.innerHTML = 'OPENED <span>↗</span>';
    });
});


/* JOURNAL CATEGORY FILTER */
document.addEventListener("DOMContentLoaded", function () {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const journalCards = document.querySelectorAll(".journal-card");

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const filter = button.dataset.filter;

            filterButtons.forEach(function (item) {
                item.classList.remove("active");
            });

            button.classList.add("active");

            journalCards.forEach(function (card) {
                const category = card.dataset.category;

                if (filter === "all" || category === filter) {
                    card.style.display = "block";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });
});
