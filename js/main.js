document.addEventListener('DOMContentLoaded', () => {
    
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

    // 5. 点击文章卡片跳转
    document.querySelectorAll('.post-card').forEach(card => {
        card.addEventListener('click', () => {
            const url = card.getAttribute('data-url');
            if (url) {
                window.location.href = url;
            }
        });
    });

    // 6. 回到顶部功能
    const btt = document.createElement('div');
    btt.id = 'back-to-top';
    btt.innerHTML = '↑';
    document.body.appendChild(btt);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            btt.classList.add('show');
        } else {
            btt.classList.remove('show');
        }
    });

    btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 7. 给当前页面导航加高亮
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (currentPath.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // 8. 阅读进度条逻辑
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
});