document.addEventListener('DOMContentLoaded', () => {

    // --- 0. 动态注入导航栏 ---
    (function injectNavbar() {
        const currentPath = window.location.pathname.replace(/\\/g, '/');
        const pageName = currentPath.split('/').pop() || 'index.html';
        const prefix = currentPath.includes('/posts/') ? '../' : '';

        const navItems = [
            { href: prefix + 'index.html', label: '首页', match: ['index.html', ''] },
            { href: prefix + 'archives.html', label: '归档', match: ['archives.html'] },
            { href: prefix + 'photos.html', label: '照片墙', match: ['photos.html'] },
            { href: prefix + 'friends.html', label: '友人帐', match: ['friends.html'] },
            { href: prefix + 'about.html', label: '关于', match: ['about.html'] },
        ];

        let navLinksHtml = '';
        navItems.forEach(item => {
            const isActive = item.match.some(m => pageName === m);
            navLinksHtml += `<li><a href="${item.href}"${isActive ? ' class="active"' : ''}>${item.label}</a></li>`;
        });

        const navbarHtml = `
            <nav class="navbar">
                <div class="logo">从不玩原神</div>
                <button class="hamburger" id="hamburger-btn" aria-label="菜单">☰</button>
                <ul class="nav-links" id="nav-links">
                    ${navLinksHtml}
                    <li><button id="dark-mode-toggle" title="切换深色模式" style="background:none; border:none; cursor:pointer; font-size:1.2rem; padding:0 10px;">🌓</button></li>
                </ul>
            </nav>
        `;

        const banner = document.getElementById('banner');
        if (banner) {
            banner.insertAdjacentHTML('afterend', navbarHtml);
        } else {
            document.body.insertAdjacentHTML('afterbegin', navbarHtml);
        }
    })();

    // 汉堡菜单切换
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navLinks = document.getElementById('nav-links');
    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            hamburgerBtn.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
        });
    }

    // --- 1. Banner 粒子星空动画 ---
    const bannerCanvas = document.getElementById('banner-canvas');
    if (bannerCanvas) {
        const ctx = bannerCanvas.getContext('2d');
        let particles = [];
        let animationId;

        function resizeCanvas() {
            bannerCanvas.width = bannerCanvas.offsetWidth;
            bannerCanvas.height = bannerCanvas.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', () => {
            resizeCanvas();
            initParticles();
        });

        function initParticles() {
            const count = Math.floor((bannerCanvas.width * bannerCanvas.height) / 4000);
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * bannerCanvas.width,
                    y: Math.random() * bannerCanvas.height,
                    r: Math.random() * 2.2 + 0.5,
                    speedX: (Math.random() - 0.5) * 0.3,
                    speedY: (Math.random() - 0.5) * 0.3,
                    opacity: Math.random() * 0.6 + 0.2,
                    pulse: Math.random() * Math.PI * 2,
                    pulseSpeed: Math.random() * 0.02 + 0.005,
                    color: Math.random() > 0.7
                        ? `rgba(255, 133, 162, VAR)`    // pink star
                        : `rgba(255, 255, 255, VAR)`,    // white star
                });
            }
        }
        initParticles();

        function draw() {
            ctx.clearRect(0, 0, bannerCanvas.width, bannerCanvas.height);

            particles.forEach(p => {
                p.pulse += p.pulseSpeed;
                const currentOpacity = p.opacity + Math.sin(p.pulse) * 0.15;
                const alpha = Math.max(0, Math.min(1, currentOpacity));

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color.replace('VAR', alpha.toString());
                ctx.fill();

                // glow for larger particles
                if (p.r > 1.2) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
                    const glowColor = p.color.includes('255,255,255')
                        ? `rgba(255,255,255,${alpha * 0.1})`
                        : `rgba(255,133,162,${alpha * 0.15})`;
                    ctx.fillStyle = glowColor;
                    ctx.fill();
                }
            });

            // draw connection lines between close particles
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(255,255,255,${0.06 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            animationId = requestAnimationFrame(draw);
        }

        function update() {
            particles.forEach(p => {
                p.x += p.speedX;
                p.y += p.speedY;

                if (p.x < 0) p.x = bannerCanvas.width;
                if (p.x > bannerCanvas.width) p.x = 0;
                if (p.y < 0) p.y = bannerCanvas.height;
                if (p.y > bannerCanvas.height) p.y = 0;
            });
        }

        function animate() {
            update();
            draw();
            animationId = requestAnimationFrame(animate);
        }
        animate();

        // Banner mouse parallax —— 鼠标移动时粒子跟随偏移
        const bannerWrapper = document.getElementById('banner');
        if (bannerWrapper) {
            let mouseX = 0, mouseY = 0;
            bannerWrapper.addEventListener('mousemove', (e) => {
                const rect = bannerWrapper.getBoundingClientRect();
                mouseX = (e.clientX - rect.left) / rect.width - 0.5;
                mouseY = (e.clientY - rect.top) / rect.height - 0.5;
            });
            bannerWrapper.addEventListener('mouseleave', () => { mouseX = 0; mouseY = 0; });

            const origUpdate = update;
            update = function () {
                particles.forEach(p => {
                    p.x += p.speedX + mouseX * 0.5;
                    p.y += p.speedY + mouseY * 0.5;
                    if (p.x < 0) p.x = bannerCanvas.width;
                    if (p.x > bannerCanvas.width) p.x = 0;
                    if (p.y < 0) p.y = bannerCanvas.height;
                    if (p.y > bannerCanvas.height) p.y = 0;
                });
            };
        }
    }

    // --- 1. 打字机效果 ---
    const textElement = document.querySelector('.typewriter');
    if (textElement) {
        const content = textElement.innerHTML;
        textElement.innerHTML = '';
        let i = 0;
        function typing() {
            if (i < content.length) {
                textElement.innerHTML += content.charAt(i);
                i++;
                setTimeout(typing, 120);
            }
        }
        typing();
    }

    // --- 2. B站风格 Banner 视差移动 ---
    const banner = document.getElementById('banner');
    const layers = document.querySelectorAll('.banner-layer');
    
    if (banner) {
        banner.addEventListener('mousemove', (e) => {
            let percentage = e.clientX / window.innerWidth;
            let offset = percentage - 0.5;
            
            layers.forEach((layer, index) => {
                // 不同层速度不同，产生 3D 感
                const speed = (index + 1) * 35; 
                const x = offset * speed;
                layer.style.transform = `translateX(${x}px)`;
            });
        });

        banner.addEventListener('mouseleave', () => {
            layers.forEach(layer => {
                layer.style.transform = `translateX(0px)`;
            });
        });
    }

    // --- 3. 点击页面产生樱花效果 ---
    document.addEventListener('click', (e) => {
        const sakura = document.createElement('span');
        sakura.innerHTML = '🌸';
        sakura.style.position = 'absolute';
        sakura.style.left = e.pageX + 'px';
        sakura.style.top = e.pageY + 'px';
        sakura.style.fontSize = Math.random() * 15 + 10 + 'px';
        sakura.style.pointerEvents = 'none';
        sakura.style.zIndex = '9999';
        sakura.style.transition = 'all 1s cubic-bezier(0.12, 0.4, 0.29, 1.46)';
        sakura.style.opacity = '1';
        
        document.body.appendChild(sakura);

        setTimeout(() => {
            sakura.style.transform = `translateY(-60px) rotate(${Math.random() * 360}deg) scale(1.5)`;
            sakura.style.opacity = '0';
        }, 20);

        setTimeout(() => { sakura.remove(); }, 1000);
    });

    // --- 4. 滚动进入动画 (Intersection Observer) ---
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.post-card, .sidebar-box').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'all 0.8s ease-out';
        observer.observe(el);
    });

    // 5. 回到顶部功能
    const btt = document.createElement('div');
    btt.id = 'back-to-top';
    btt.innerHTML = `
        <svg class="progress-circle" width="100%" height="100%" viewBox="0 0 100 100">
            <circle class="progress-background" cx="50" cy="50" r="45" fill="none" stroke-width="5"></circle>
            <circle class="progress-bar-circle" cx="50" cy="50" r="45" fill="none" stroke-width="5" stroke-dasharray="283" stroke-dashoffset="283"></circle>
        </svg>
        <span class="btt-icon">🚀</span>
    `;
    document.body.appendChild(btt);

    const progressCircle = btt.querySelector('.progress-bar-circle');

    window.addEventListener('scroll', () => {
        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        const offset = 283 - (scrollPercent * 2.83);
        progressCircle.style.strokeDashoffset = offset;

        if (window.scrollY > 300) {
            btt.classList.add('show');
        } else {
            btt.classList.remove('show');
        }
    });

    btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 7. 阅读进度条逻辑
    const progressContainer = document.createElement('div');
    progressContainer.className = 'progress-container';
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    progressContainer.appendChild(progressBar);
    document.body.appendChild(progressContainer);

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + "%";
    });

    // 8. 搜索功能
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    const articles = [
        { title: '那年夏天的萤火虫', desc: '有些旋律，一旦响起，就会想起那个充满蝉鸣的午后', url: 'posts/post2.html', cat: '日常' },
        { title: '第404号禁区：那个深夜修Bug的男人', desc: '凌晨三点，CTO在咆哮，专家在绝望', url: 'posts/post1.html', cat: '短篇小说' },
        { title: '跨越次元的告白：为什么我们还相信纯爱？', desc: '那些笨拙的、羞涩的告白，总能击中内心', url: 'posts/post3.html', cat: '番剧' },
        { title: '我，顶级架构师，开局满级权限！', desc: '如果你拥有一个可以修改现实世界代码的编辑器', url: 'posts/post4.html', cat: '短篇小说' },
        { title: '重生之：这次我选择用 Python 统治世界', desc: '回到十年前，不仅拥有技术视野', url: 'posts/post5.html', cat: '短篇小说' },
    ];

    function doSearch() {
        const keyword = searchInput.value.trim().toLowerCase();
        if (!keyword) return;

        const isInPosts = window.location.pathname.replace(/\\/g, '/').includes('/posts/');
        const results = articles.filter(a =>
            a.title.toLowerCase().includes(keyword) ||
            a.desc.toLowerCase().includes(keyword) ||
            a.cat.toLowerCase().includes(keyword)
        );

        if (results.length === 1) {
            window.location.href = isInPosts ? '../' + results[0].url : results[0].url;
        } else if (results.length > 1) {
            alert('找到 ' + results.length + ' 篇相关文章：\n\n' + results.map(r => '• ' + r.title).join('\n'));
        } else {
            alert('未找到相关文章，换个关键词试试吧~');
        }
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', doSearch);
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') doSearch();
        });
    }

    // 9. 深色模式切换
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const body = document.body;

    // 检查本地存储
    if (localStorage.getItem('dark-mode') === 'enabled') {
        body.classList.add('dark-mode');
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            if (body.classList.contains('dark-mode')) {
                localStorage.setItem('dark-mode', 'enabled');
            } else {
                localStorage.setItem('dark-mode', 'disabled');
            }
        });
    }

    // 10. 照片墙 - 分类筛选
    const filterBtns = document.querySelectorAll('.filter-btn');
    const photoItems = document.querySelectorAll('.photo-item');

    if (filterBtns.length && photoItems.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');
                photoItems.forEach(item => {
                    if (filter === 'all' || item.getAttribute('data-category') === filter) {
                        item.classList.remove('hidden');
                    } else {
                        item.classList.add('hidden');
                    }
                });
            });
        });
    }

    // 11. 照片墙 - 灯箱效果
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    if (lightbox && lightboxImg) {
        let currentIndex = 0;
        let visiblePhotos = [];

        function getVisiblePhotos() {
            return Array.from(document.querySelectorAll('.photo-item:not(.hidden)'));
        }

        function openLightbox(index) {
            visiblePhotos = getVisiblePhotos();
            currentIndex = index;
            const item = visiblePhotos[currentIndex];
            const img = item.querySelector('img');
            const overlay = item.querySelector('.photo-overlay');
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = overlay ? overlay.querySelector('h4').textContent : '';
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            lightbox.classList.remove('open');
            document.body.style.overflow = '';
        }

        document.querySelectorAll('.photo-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                const allVisible = Array.from(document.querySelectorAll('.photo-item:not(.hidden)'));
                const realIndex = allVisible.indexOf(item);
                openLightbox(realIndex);
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            visiblePhotos = getVisiblePhotos();
            currentIndex = (currentIndex - 1 + visiblePhotos.length) % visiblePhotos.length;
            const item = visiblePhotos[currentIndex];
            const img = item.querySelector('img');
            const overlay = item.querySelector('.photo-overlay');
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = overlay ? overlay.querySelector('h4').textContent : '';
        });

        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            visiblePhotos = getVisiblePhotos();
            currentIndex = (currentIndex + 1) % visiblePhotos.length;
            const item = visiblePhotos[currentIndex];
            const img = item.querySelector('img');
            const overlay = item.querySelector('.photo-overlay');
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = overlay ? overlay.querySelector('h4').textContent : '';
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') lightboxPrev.click();
            if (e.key === 'ArrowRight') lightboxNext.click();
        });
    }
});