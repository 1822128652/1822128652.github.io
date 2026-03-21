document.addEventListener('DOMContentLoaded', () => {
    // 1. 打字机效果
    const text = document.querySelector('.typewriter');
    const content = text.innerHTML;
    text.innerHTML = '';
    let i = 0;

    function typing() {
        if (i < content.length) {
            text.innerHTML += content.charAt(i);
            i++;
            setTimeout(typing, 150);
        }
    }
    typing();

    // 2. 点击页面产生樱花/爱心效果
    document.addEventListener('click', (e) => {
        const heart = document.createElement('span');
        heart.innerHTML = '🌸'; // 也可以换成 '❤'
        heart.style.position = 'absolute';
        heart.style.left = e.pageX + 'px';
        heart.style.top = e.pageY + 'px';
        heart.style.fontSize = Math.random() * 20 + 10 + 'px';
        heart.style.pointerEvents = 'none';
        heart.style.transition = 'all 1s ease';
        heart.style.opacity = '1';
        
        document.body.appendChild(heart);

        setTimeout(() => {
            heart.style.transform = `translateY(-50px) scale(1.5)`;
            heart.style.opacity = '0';
        }, 10);

        setTimeout(() => {
            heart.remove();
        }, 1000);
    });

    // 3. 滚动进入动画
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.post-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease-out';
        observer.observe(card);
    });
});