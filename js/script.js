// ============================================================
// الحصول على عميل Supabase
// ============================================================
const supabaseClient = window.supabaseClient;

// ============================================================
// المتغيرات العامة
// ============================================================
let currentFilter = 'تصميم جرافيك';
let visibleProjects = 6;
let reviews = [];
let selectedService = '';
let paymentMethod = 'فودافون كاش';
let registerType = 'طالب';
let regCvFile = null;
let regCvFileData = null;

function initCustomCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'pro-cursor';
    cursor.innerHTML = '<span class="pro-cursor-dot"></span><span class="pro-cursor-ring"></span>';
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const renderCursor = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursor.querySelector('.pro-cursor-ring').style.transform =
            `translate3d(${ringX - mouseX}px, ${ringY - mouseY}px, 0)`;
        requestAnimationFrame(renderCursor);
    };

    document.addEventListener('pointermove', event => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursor.classList.add('visible');

        const interactive = event.target.closest(
            'a, button, input, textarea, select, [role="button"], .chatbot-toggle'
        );
        cursor.classList.toggle('interactive', Boolean(interactive));
    });

    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

    renderCursor();
}

function initProInteractions() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cardSelector = '.service-card, .portfolio-card, .testimonial-card, .account-card, .collab-item, .platform-card, .contact-card';
    document.addEventListener('pointermove', event => {
        const card = event.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
}

// ============================================================
// قسم المهارات - النسخة المحسّنة
// ============================================================

const SKILLS_DATA = [
    { name: "HTML5 & CSS3", icon: "fab fa-html5", level: 100, color: "#e34f26", category: "frontend" },
    { name: "JavaScript (ES6+)", icon: "fab fa-js", level: 92, color: "#f7df1e", category: "frontend" },
    { name: "React.js", icon: "fab fa-react", level: 78, color: "#61dafb", category: "frontend" },
    { name: "Bootstrap", icon: "fab fa-bootstrap", level: 95, color: "#3178c6", category: "frontend" },
    { name: "Python", icon: "fab fa-python", level: 10, color: "#3776ab", category: "frontend" },
    { name: "UI/UX Design", icon: "fas fa-pencil-ruler", level: 95, color: "#a259ff", category: "design" },
    { name: "Graphic Design", icon: "fas fa-paint-brush", level: 98, color: "#45a728", category: "design" },
    { name: "Video Editing", icon: "fas fa-video", level: 95, color: "#ff6b6b", category: "design" },
    { name: "Content Creation", icon: "fas fa-pen-nib", level: 85, color: "#c98012", category: "design" },
    { name: "مطور ويب واجهه اماميه", icon: "fas fa-laptop-code", level: 90, color: "#9dd90f", category: "design" },
    { name: "AI & Machine Learning", icon: "fas fa-brain", level: 99, color: "#7c3aed", category: "ai" },
    { name: "ChatGPT & LLMs", icon: "fas fa-robot", level: 99, color: "#10b981", category: "ai" },
    { name: "Git & GitHub", icon: "fab fa-github", level: 88, color: "#970197", category: "tools" },
    { name: "VS Code", icon: "fas fa-code", level: 95, color: "#007acc", category: "tools" },
    { name: "مدير حملات اعلانيه", icon: "fas fa-bullhorn", level: 85, color: "#f24e1e", category: "tools" },
    { name: "منشئ محتوي", icon: "fas fa-pen", level: 100, color: "#4f009e", category: "tools" },
];

const CATEGORY_NAMES = {
    frontend: 'واجهات أمامية',
    design: 'تصميم وإبداع',
    ai: 'ذكاء اصطناعي',
    tools: 'أدوات'
};

function getLevelText(level) {
    if (level >= 95) return 'خبير';
    if (level >= 85) return 'متقدم';
    if (level >= 70) return 'جيد جداً';
    if (level >= 50) return 'جيد';
    return 'مبتدئ';
}

// عرض المهارات
function renderSkills() {
    const orbit = document.getElementById('skillsOrbit');
    if (!orbit) return;
    const skillCount = document.getElementById('skillsOrbitCount');
    if (skillCount) skillCount.textContent = `${SKILLS_DATA.length} مهارة وتقنية`;

    orbit.innerHTML = SKILLS_DATA.map((skill, index) => {
        const categoryName = CATEGORY_NAMES[skill.category] || 'عام';
        const colorRgb = skill.color.slice(1).match(/.{2}/g)
            ?.map(value => parseInt(value, 16))
            .join(', ') || '66, 214, 197';
        const orbitIndex = index < 8 ? 0 : 1;
        const orbitSlot = index % 8;

        return `
            <div class="skill-satellite"
                 role="listitem"
                 data-orbit="${orbitIndex}"
                 data-slot="${orbitSlot}"
                 style="--skill-color:${skill.color};--skill-color-rgb:${colorRgb}"
                 title="${skill.name} — ${categoryName} · ${skill.level}% · ${getLevelText(skill.level)}">
                <span class="skill-satellite-icon" aria-hidden="true"><i class="${skill.icon}"></i></span>
                 <span class="skill-satellite-name" dir="auto">${skill.name}</span>
            </div>
        `;
    }).join('');

    initSkillsOrbit();
}

function initSkillsOrbit() {
    const field = document.getElementById('skillsOrbitField');
    const satellites = Array.from(document.querySelectorAll('.skill-satellite'));
    if (!field || !satellites.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let orbitTime = 0;
    let previousFrame = 0;
    let animationFrame = 0;
    let isVisible = false;
    let orbitRadiusX = [0, 0];
    let orbitRadiusY = [0, 0];

    const updateOrbitGeometry = () => {
        const width = field.clientWidth;
        const height = field.clientHeight;
        const sidePadding = width < 600 ? width * 0.12 : 92;
        const outerRadiusX = Math.max(68, width / 2 - sidePadding);
        const outerRadiusY = Math.max(130, height / 2 - 60);
        const innerRadiusXScale = Math.max(
            0.62,
            Math.min(0.95, 0.95 - ((width - 300) / 500) * 0.33)
        );
        orbitRadiusX = [outerRadiusX, outerRadiusX * innerRadiusXScale];
        orbitRadiusY = [outerRadiusY, outerRadiusY * 0.62];

        field.style.setProperty('--outer-orbit-width', `${outerRadiusX * 2}px`);
        field.style.setProperty('--outer-orbit-height', `${outerRadiusY * 2}px`);
        field.style.setProperty('--inner-orbit-width', `${orbitRadiusX[1] * 2}px`);
        field.style.setProperty('--inner-orbit-height', `${orbitRadiusY[1] * 2}px`);
    };

    const updatePositions = () => {
        satellites.forEach(satellite => {
            const orbit = Number(satellite.dataset.orbit);
            const slot = Number(satellite.dataset.slot);
            const direction = orbit === 0 ? 1 : -0.72;
            const phase = orbit === 0 ? 0 : Math.PI / 8;
            const angle = slot * (Math.PI / 4) + phase + orbitTime * direction;
            const depth = Math.sin(angle);
            const x = Math.cos(angle) * orbitRadiusX[orbit];
            const y = Math.sin(angle) * orbitRadiusY[orbit];
            const z = depth * 42;
            const scale = 0.88 + ((depth + 1) * 0.06);

            satellite.style.transform =
                `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
            satellite.style.opacity = String(0.58 + ((depth + 1) * 0.21));
            satellite.style.zIndex = String(depth > 0
                ? 18 + Math.round(depth * 4)
                : 5 + Math.round((depth + 1) * 2));
        });
    };

    const animate = timestamp => {
        if (!isVisible || reducedMotion) return;
        if (previousFrame) {
            orbitTime += Math.min((timestamp - previousFrame) / 1000, 0.05) * 0.16;
        }
        previousFrame = timestamp;
        updatePositions();
        animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
        if (reducedMotion || animationFrame) return;
        isVisible = true;
        previousFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
        isVisible = false;
        previousFrame = 0;
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    };

    updateOrbitGeometry();
    updatePositions();
    window.addEventListener('resize', () => {
        updateOrbitGeometry();
        updatePositions();
    }, { passive: true });

    if (reducedMotion) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) startAnimation();
            else stopAnimation();
        }, { threshold: 0.05 });
        observer.observe(field);
    } else {
        startAnimation();
    }
}

// ============================================================
// دوال مساعدة
// ============================================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// عرض المدونة
// ============================================================
async function fetchBlogPosts() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    grid.innerHTML = `<div class="skeleton-card"><div class="shimmer"></div><div class="skeleton-img"></div><div class="skeleton-line w80"></div><div class="skeleton-line w60"></div><div class="skeleton-line w40"></div></div>`.repeat(2);
    try {
        const apiKey = 'AIzaSyA8eWnuvi3FHuOBsMBlCfL77f7veKfVecw';
        const blogId = '4158891149885681385';
        const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=3&fetchImages=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Blogger API error');
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
            grid.innerHTML = `<div style="text-align:center;padding:2rem">لا توجد مقالات حالياً، ترقبوا الجديد!</div>`;
            return;
        }
        grid.innerHTML = data.items.map(post => {
            const thumbnail = post.images && post.images.length > 0 ? post.images[0].url : null;
            const excerpt = post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'لا يوجد ملخص';
            const date = new Date(post.published).toLocaleDateString('ar-EG');
            const comments = post.replies ? post.replies.totalItems : 0;
            return `
                <div class="blog-card" data-aos="fade-up">
                    <div class="blog-img">${thumbnail ? `<img src="${thumbnail}" alt="${post.title}" loading="lazy" />` : '<i class="fas fa-image" style="font-size:3rem"></i>'}</div>
                    <div class="blog-content">
                        <div class="blog-date"><i class="fas fa-calendar"></i> ${date} ${comments > 0 ? `<span><i class="fas fa-comments"></i> ${comments}</span>` : ''}</div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${excerpt}</p>
                        <a href="${post.url}" target="_blank" rel="noopener noreferrer" class="read-more">اقرأ المقال كاملاً <i class="fas fa-arrow-left"></i></a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem">⚠️ تعذر تحميل المقالات. الانترنت معطل .</div>`;
    }
}

// ============================================================
// المهارات الدوارة - عرض 4 مهارات فقط
// ============================================================
function initRotatingSkills() {
    const container = document.getElementById('rotatingSkills');
    if (!container) return;

    const skillsToShow = SKILLS_DATA.slice(0, 6);

    const centerX = 280, centerY = 280;
    const orbitProfiles = [
        { radiusX: 218, radiusY: 156, speed: 1.00, phase: 0, wave: 8 },
        { radiusX: 244, radiusY: 184, speed: -0.72, phase: 24, wave: 12 },
        { radiusX: 202, radiusY: 222, speed: 0.58, phase: 48, wave: 9 },
        { radiusX: 252, radiusY: 142, speed: -0.46, phase: 72, wave: 14 }
    ];

    let angle = 0;
    const skillElements = skillsToShow.map((skill, idx) => {
        const div = document.createElement('div');
        div.className = 'rotating-skill';
        div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
        div.innerHTML = `
            <div class="skill-cell" style="background:linear-gradient(135deg,${skill.color}33,${skill.color}11);border:2px solid ${skill.color};color:${skill.color}"><i class="${skill.icon}"></i></div>
            <span>${skill.name}</span>
        `;
        div.dataset.index = idx;
        container.appendChild(div);
        return div;
    });

    function updatePositions() {
        angle += 0.12;
        skillElements.forEach((el, idx) => {
            const orbit = orbitProfiles[idx % orbitProfiles.length];
            const a = (idx / skillsToShow.length) * 360 + (angle * orbit.speed) + orbit.phase;
            const rad = a * Math.PI / 180;
            const wavePhase = (angle * orbit.speed * 1.7 + orbit.phase) * Math.PI / 180;
            const waveOffset = Math.sin(wavePhase) * orbit.wave;
            const driftOffset = Math.cos(wavePhase * 0.65) * (orbit.wave * 0.45);
            const x = centerX + (orbit.radiusX + waveOffset) * Math.cos(rad) + driftOffset * Math.sin(rad);
            const y = centerY + (orbit.radiusY + waveOffset) * Math.sin(rad) + driftOffset * Math.cos(rad);
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            const depth = Math.max(0, Math.min(1, (y - (centerY - orbit.radiusY)) / (orbit.radiusY * 2)));
            const scale = 0.88 + (depth * 0.16);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.style.opacity = 0.76 + (depth * 0.24);
            el.style.zIndex = Math.round(2 + depth * 4);
        });
        requestAnimationFrame(updatePositions);
    }
    updatePositions();
}

// ============================================================
// الكتابة التلقائية
// ============================================================
function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;
    
    const phrases = [
        "مطور ويب Front-End",
        "مصمم جرافيك",
        "خبير مونتاج فيديو",
        "متخصص ذكاء اصطناعي",
        "مدير حملات اعلانية",
        "مدير سوشيال ميديا",
        "مقدم حلول ابتكاريه لمشروعك",
        "استشاري",
    ];
    
    let idx = 0, charIdx = 0, isDeleting = false;
    let timeoutId = null;
    
    function type() {
        const current = phrases[idx];
        
        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 40);
            } else {
                isDeleting = false;
                idx = (idx + 1) % phrases.length;
                timeoutId = setTimeout(type, 300);
            }
        } else {
            if (charIdx < current.length) {
                charIdx++;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 70);
            } else {
                isDeleting = true;
                timeoutId = setTimeout(type, 2200);
            }
        }
    }
    
    type();
    
    // إيقاف عند مغادرة الصفحة (تحسين الأداء)
    window.addEventListener('beforeunload', () => {
        if (timeoutId) clearTimeout(timeoutId);
    });
}

// ============================================================
// عداد الزيارات
// ============================================================
function initVisitCounter() {
    let count = parseInt(localStorage.getItem('afm_visits') || '0') + 1;
    localStorage.setItem('afm_visits', String(count));
    const el = document.getElementById('visitCount');
    if (el) el.textContent = count;
}

// ============================================================
// شات بوت - إرسال إلى البريد الإلكتروني فقط
// ============================================================
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle');
    const windowEl = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const container = document.getElementById('chatbot');
    const hint = document.getElementById('chatbotHint');
    const suggestionButtons = document.querySelectorAll('.chatbot-suggestion');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messages = document.getElementById('chatMessages');

    if (!toggle || !windowEl) return;

    let chatState = 'idle';
    let userData = { name: '', phone: '', message: '' };

    function startConversation() {
        if (chatState === 'idle') {
            setTimeout(() => {
                addMessage('👋 مرحباً بك في شات Abdel Fdil Mohamed!', 'bot');
                setTimeout(() => {
                    addMessage('📝 أرجو منك إدخال البيانات التالية:', 'bot');
                    setTimeout(() => {
                        addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                        chatState = 'asking_name';
                    }, 600);
                }, 600);
            }, 500);
        }
    }

    toggle.addEventListener('click', () => {
        const isHidden = windowEl.style.display === 'none' || windowEl.style.display === '';
        windowEl.style.display = isHidden ? 'flex' : 'none';
        container?.classList.toggle('chat-open', isHidden);
        document.getElementById('backToTop')?.classList.toggle('chat-open', isHidden);
        toggle.setAttribute('aria-label', isHidden ? 'إغلاق الدردشة' : 'فتح الدردشة');
        if (isHidden && (chatState === 'idle' || chatState === 'done')) {
            resetChat();
            setTimeout(startConversation, 300);
        }
    });

    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.chatOpen === 'true') {
                if (windowEl.style.display === 'none' || windowEl.style.display === '') {
                    toggle.click();
                }
                return;
            }

            const target = button.dataset.chatTarget;
            if (target) {
                container?.classList.add('hint-dismissed');
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let hintDismissed = false;
    window.addEventListener('scroll', () => {
        if (!hintDismissed && window.scrollY > 40) {
            hintDismissed = true;
            container?.classList.add('hint-dismissed');
        }
    }, { passive: true });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            windowEl.style.display = 'none';
            container?.classList.remove('chat-open');
            document.getElementById('backToTop')?.classList.remove('chat-open');
            toggle.setAttribute('aria-label', 'فتح الدردشة');
        });
    }

    function resetChat() {
        chatState = 'idle';
        userData = { name: '', phone: '', message: '' };
        if (messages) {
            messages.innerHTML = `
                <div class="chat-message bot">
                    <div class="chat-bubble">👋 مرحباً! أنا مساعدك الذكي.</div>
                </div>
            `;
        }
    }

    function addMessage(text, sender) {
        if (!messages) return;
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        div.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        hideTyping();
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot typing-indicator-container';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="chat-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function sendToEmail(name, phone, message) {
    // إعداد البيانات المرسلة إلى EmailJS
    const templateParams = {
        from_name: name,
        from_phone: phone,
        message: message,
        to_email: 'abdelfdilmohamed@gmail.com',
        date: new Date().toLocaleString('ar-EG'),
        time: new Date().toLocaleTimeString('ar-EG')
    };

    // الإرسال التلقائي عبر EmailJS
    emailjs.send('service_px38t6e', 'template_26ll7mc', templateParams)
        .then(function(response) {
            console.log('✅ تم إرسال البريد الإلكتروني بنجاح!', response.status, response.text);
        })
        .catch(function(error) {
            console.error('❌ فشل إرسال البريد الإلكتروني:', error);
        });
}

    function handleUserMessage(text) {
        const trimmed = text.trim();

        switch (chatState) {
            case 'asking_name':
                if (trimmed.length < 2) {
                    addMessage('❌ يرجى إدخال اسم صحيح (على الأقل حرفين)', 'bot');
                    return;
                }
                userData.name = trimmed;
                chatState = 'asking_phone';
                addMessage(`✅ تم حفظ الاسم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('📱 **يرجى إدخال رقم التواصل واتساب(11 رقم):**', 'bot');
                }, 500);
                break;

            case 'asking_phone':
                const phoneRegex = /^01[0-9]{9}$/;
                if (!phoneRegex.test(trimmed)) {
                    addMessage('❌ يرجى إدخال رقم هاتف صحيح مكون من 11 رقم (مثال: 01006153136)', 'bot');
                    return;
                }
                userData.phone = trimmed;
                chatState = 'asking_message';
                addMessage(`✅ تم حفظ الرقم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('✍️ **الرجاء كتابة استفسارك أو طلبك:**', 'bot');
                }, 500);
                break;

            case 'asking_message':
                if (trimmed.length < 3) {
                    addMessage('❌ يرجى كتابة استفسارك بشكل أوضح (على الأقل 3 أحرف)', 'bot');
                    return;
                }
                userData.message = trimmed;
                chatState = 'done';
                addMessage(`✅ تم حفظ استفسارك: **${trimmed}**`, 'bot');

                setTimeout(() => {
                    addMessage('📧 جاري إرسال بياناتك إلى البريد الإلكتروني...', 'bot');
                    showTyping();

                    setTimeout(() => {
                        hideTyping();
                        sendToEmail(userData.name, userData.phone, userData.message);
                        addMessage('✅ **تم إرسال بياناتك إلى البريد الإلكتروني!**', 'bot');
                        addMessage('📨 سيتم التواصل معك قريباً.', 'bot');
                        addMessage('💡 يمكنك كتابة "بداية" لبدء محادثة جديدة.', 'bot');

                        setTimeout(() => {
                            chatState = 'idle';
                            userData = { name: '', phone: '', message: '' };
                        }, 3000);
                    }, 1500);
                }, 600);
                break;

            case 'done':
            case 'idle':
            default:
                const lower = trimmed.toLowerCase();
                if (lower.includes('بداية') || lower.includes('start') || lower.includes('new')) {
                    resetChat();
                    setTimeout(() => {
                        addMessage('🔄 تم بدء محادثة جديدة!', 'bot');
                        setTimeout(() => {
                            addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                            chatState = 'asking_name';
                        }, 500);
                    }, 400);
                } else if (lower.includes('مساعدة') || lower.includes('help')) {
                    addMessage('📌 **الأوامر المتاحة:**\n- اكتب "بداية" لبدء محادثة جديدة\n- اكتب "مساعدة" لعرض هذه الرسالة', 'bot');
                } else {
                    addMessage('📝 يرجى كتابة "بداية" لبدء محادثة جديدة أو "مساعدة" لعرض الأوامر.', 'bot');
                }
                break;
        }
    }

    async function sendChat() {
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        handleUserMessage(text);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') sendChat();
        });
    }
}

// ============================================================
// دوال المشاريع - مع فلتر افتراضي لتصميم جرافيك وعرض 3 مشاريع فقط
// ============================================================
let currentCategory = 'تصميم جرافيك';
const PROJECTS_PER_PAGE = 12;
let isShowingAll = false;

function filterPortfolio(category) {
    currentCategory = category;
    const cards = document.querySelectorAll('.portfolio-card');
    let totalInCategory = 0;

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            totalInCategory++;
        }
    });

    const maxToShow = isShowingAll ? totalInCategory : Math.min(PROJECTS_PER_PAGE, totalInCategory);
    let shownCount = 0;

    const noProjectsMsg = document.getElementById('noProjectsMessage');
    if (noProjectsMsg) noProjectsMsg.remove();

    if (totalInCategory === 0) {
        cards.forEach(card => {
            card.style.display = 'none';
        });

        const portfolioGrid = document.getElementById('portfolioGrid');
        if (portfolioGrid) {
            const msgDiv = document.createElement('div');
            msgDiv.id = 'noProjectsMessage';
            msgDiv.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                width: 100%;
                grid-column: 1 / -1;
            `;
            msgDiv.innerHTML = `
                <div style="
                    background: var(--bg-card);
                    border-radius: 32px;
                    padding: 3rem 2rem;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.1);
                    max-width: 500px;
                    margin: 0 auto;
                ">
                    <i class="fas fa-folder-open" style="font-size: 4rem; color: var(--accent); margin-bottom: 1rem; opacity: 0.6;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">لا توجد مشاريع</h3>
                    <p style="color: var(--text-secondary);">لا يوجد مشاريع في فئة "<strong>${category}</strong>" حالياً</p>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">يمكنك تصفح الفئات الأخرى</p>
                </div>
            `;
            portfolioGrid.appendChild(msgDiv);
        }

        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none';
        }

        console.log(`📂 لا توجد مشاريع في فئة: ${category}`);
        return;
    }

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            if (shownCount < maxToShow) {
                card.style.display = 'block';
                shownCount++;
            } else {
                card.style.display = 'none';
            }
        } else {
            card.style.display = 'none';
        }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreContainer && loadMoreBtn) {
        if (totalInCategory > PROJECTS_PER_PAGE) {
            loadMoreContainer.style.display = 'block';

            if (isShowingAll) {
                loadMoreBtn.innerHTML = `<i class="fas fa-minus"></i> عرض أقل`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = false;
                    filterPortfolio(category);
                };
            } else {
                const remaining = totalInCategory - shownCount;
                loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> عرض ${remaining} مشاريع أخرى`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = true;
                    filterPortfolio(category);
                };
            }
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    console.log(`📂 عرض ${shownCount} من ${totalInCategory} مشروع في فئة: ${category}`);
}

// تهيئة أزرار التصفية
function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const category = this.dataset.category;
            isShowingAll = false;
            filterPortfolio(category);
        });
    });

    const defaultBtn = document.querySelector('.filter-btn[data-category="تصميم جرافيك"]');
    if (defaultBtn) {
        setTimeout(() => {
            defaultBtn.click();
        }, 100);
    } else {
        setTimeout(() => {
            filterPortfolio('تصميم جرافيك');
        }, 100);
    }
}

// تهيئة زر عرض المزيد
function initLoadMoreButton() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        console.log('✅ زر عرض المزيد جاهز');
    }
}

// ============================================================
// دالة initProjectCards
// ============================================================
function initProjectCards() {
    document.querySelectorAll('.portfolio-card').forEach(card => {
        if (!card.querySelector('.portfolio-share-btn')) {
            const shareBtn = document.createElement('button');
            shareBtn.className = 'portfolio-share-btn';
            shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareBtn.setAttribute('aria-label', 'مشاركة المشروع');
            shareBtn.title = 'مشاركة المشروع';
            const imgDiv = card.querySelector('.portfolio-img');
            if (imgDiv) {
                imgDiv.appendChild(shareBtn);
            }

            shareBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const projectData = {
                    id: card.dataset.id || card.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                    title: card.dataset.title || card.querySelector('h3')?.textContent || 'مشروع',
                    desc: card.dataset.desc || card.querySelector('p')?.textContent || 'لا يوجد وصف',
                    category: card.dataset.category || card.querySelector('.portfolio-tags span')?.textContent || 'عام',
                    link: card.dataset.link || '#',
                    img: card.dataset.img || card.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
                };
                openShareModalWithVisit(projectData);
            });
        }

        card.addEventListener('click', function(e) {
            if (e.target.closest('.portfolio-share-btn')) return;
            if (e.target.closest('a')) return;
            const projectData = {
                id: this.dataset.id || this.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                title: this.dataset.title || this.querySelector('h3')?.textContent || 'مشروع',
                desc: this.dataset.desc || this.querySelector('p')?.textContent || 'لا يوجد وصف',
                category: this.dataset.category || this.querySelector('.portfolio-tags span')?.textContent || 'عام',
                link: this.dataset.link || '#',
                img: this.dataset.img || this.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
            };
            openProjectModal(projectData);
        });
    });
}

// ============================================================
// معالج زر المشاركة
// ============================================================
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.portfolio-share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const shareLink = this.dataset.shareLink || window.location.href;
            const shareTitle = this.dataset.shareTitle || 'مشروع';
            openShareModalWithLink(shareLink, shareTitle);
        });
    });
}

// دالة فتح مودال المشاركة مع رابط مخصص
function openShareModalWithLink(shareLink, shareTitle) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = shareTitle || 'مشروع';

    const shareUrl = shareLink || window.location.href;
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle || 'مشروع');

    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const projectId = shareTitle.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

document.addEventListener('DOMContentLoaded', function() {
    initShareButtons();
});

// ============================================================
// مودال المشاركة وعداد الزيارات
// ============================================================
function openShareModal(projectData) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = projectData.title || 'مشروع';

    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const shareUrl = window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(projectId);
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(projectData.title || 'مشروع');
    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

function incrementProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    data[projectId] = (data[projectId] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
    return data[projectId];
}

function openShareModalWithVisit(projectData) {
    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    incrementProjectVisits(projectId);
    openShareModal(projectData);
}

// ============================================================
// دالة openProjectModal
// ============================================================
function openProjectModal(projectData) {
    const modal = document.getElementById('projectModal');
    const img = document.getElementById('projectModalImage');
    const category = document.getElementById('projectModalCategory');
    const title = document.getElementById('projectModalTitle');
    const desc = document.getElementById('projectModalDesc');
    const link = document.getElementById('projectModalLink');

    if (!modal) return;
    if (img) { img.src = projectData.img || 'img/default-project.jpg'; img.alt = projectData.title || 'مشروع'; }
    if (category) category.textContent = projectData.category || 'عام';
    if (title) title.textContent = projectData.title || 'مشروع';
    if (desc) desc.textContent = projectData.desc || 'لا يوجد وصف';
    if (link) {
        link.href = projectData.link || '#';
        link.style.display = (projectData.link && projectData.link !== '#') ? 'inline-flex' : 'none';
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// ====== دوال آراء العملاء مع Supabase ======
// ============================================================

// جلب الآراء من Supabase
async function loadReviewsFromSupabase() {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            loadReviewsFromLocalStorage();
            return;
        }

        console.log('🔄 جلب الآراء من Supabase...');

        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('❌ خطأ في Supabase:', error);
            loadReviewsFromLocalStorage();
            return;
        }

        if (data && data.length > 0) {
            console.log(`✅ تم جلب ${data.length} رأي من Supabase`);
            reviews = data.map(r => ({
                id: r.id,
                name: r.name,
                role: r.role || 'عميل',
                text: r.text,
                stars: r.stars || 5,
                avatar: r.avatar || r.name.charAt(0),
                created_at: r.created_at
            }));
            renderReviews();
        } else {
            console.log('📦 لا توجد آراء في Supabase، نتحقق من localStorage');
            loadReviewsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ خطأ في جلب الآراء:', error);
        loadReviewsFromLocalStorage();
    }
}

// تحميل من localStorage
function loadReviewsFromLocalStorage() {
    const saved = localStorage.getItem('afm_reviews');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.length) {
                reviews = parsed;
                renderReviews();
                console.log(`📦 تم تحميل ${reviews.length} رأي من localStorage`);
            }
        } catch (e) {
            console.error('❌ خطأ في localStorage:', e);
        }
    }
}

// إضافة رأي جديد إلى Supabase
async function addReviewToSupabase(name, role, text, stars) {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            saveReviewLocally(name, role, text, stars);
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name,
            role: role || 'عميل',
            text: text,
            stars: stars || 5,
            avatar: name.charAt(0)
        };

        console.log('📤 إضافة رأي إلى Supabase...', newReview);

        const { data, error } = await supabaseClient
            .from('reviews')
            .insert([{
                id: newReview.id,
                name: newReview.name,
                role: newReview.role,
                text: newReview.text,
                stars: newReview.stars,
                avatar: newReview.avatar
            }])
            .select();

        if (error) {
           
            saveReviewLocally(name, role, text, stars);
            return;
        }

        

        reviews.unshift(newReview);
        renderReviews();
        localStorage.setItem('afm_reviews', JSON.stringify(reviews));
        showToast('✅ تم إضافة رأيك بنجاح!');

    } catch (error) {
        
        saveReviewLocally(name, role, text, stars);
    }
}

// ==========================================
//   عرض آراء العملاء
// ==========================================
function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem;width:100%;color:var(--text-secondary)">لا توجد آراء حالياً، كن أول من يضيف رأيه!</div>`;
        initTestimonialsSlider();
        return;
    }

    reviews.forEach(r => grid.appendChild(createReviewCard(r, true)));
    initTestimonialsSlider();

    if (window.AOS) AOS.refresh();
    console.log(`✅ عرض جميع الآراء: ${reviews.length}`);
}

function initTestimonialsSlider() {
    const track = document.getElementById('testimonialsGrid');
    if (!track) return;

    const slider = track.closest('.testimonials-slider');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsContainer = slider?.querySelector('.testimonials-dots');
    const nextBtn = slider?.querySelector('.testimonials-next');
    const prevBtn = slider?.querySelector('.testimonials-prev');
    if (!slider || !dotsContainer) return;

    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `الانتقال إلى الرأي ${index + 1}`);
        dot.addEventListener('click', () => scrollToReview(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
    let currentIndex = 0;

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToReview(index) {
        if (index < 0 || index >= cards.length) return;
        const cardRect = cards[index].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(index);
    }

    if (nextBtn) {
        nextBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex + 1) % cards.length)
            : null;
    }
    if (prevBtn) {
        prevBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex - 1 + cards.length) % cards.length)
            : null;
    }

    let scrollTimeout;
    track.onscroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    };

    slider.querySelector('.testimonials-controls').style.display =
        cards.length > 1 ? '' : 'none';
    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.testimonialsAutoplayTimer) {
            clearInterval(window.testimonialsAutoplayTimer);
        }

        let paused = false;
        slider.addEventListener('mouseenter', () => { paused = true; });
        slider.addEventListener('mouseleave', () => { paused = false; });
        slider.addEventListener('focusin', () => { paused = true; });
        slider.addEventListener('focusout', () => { paused = false; });
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.testimonialsAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToReview((currentIndex + 1) % cards.length);
            }
        }, 4200);
    }
}

// ==========================================
//   إنشاء بطاقة رأي
// ==========================================
function createReviewCard(r, useAOS) {
    const card = document.createElement('div');
    card.className = 'testimonial-card saved-review';
    if (useAOS) card.setAttribute('data-aos', 'zoom-in');

    const stars = Array(5).fill().map((_, i) =>
        `<i class="fas fa-star" style="color:${i < r.stars ? '#fbbf24' : 'var(--border-light)'}"></i>`
    ).join('');

    card.innerHTML = `
        <div class="stars">${stars}</div>
        <p class="testimonial-text">${escapeHtml(r.text)}</p>
        <div class="client-info">
            <div class="client-avatar">${r.avatar || escapeHtml(r.name.charAt(0))}</div>
            <div>
                <div class="client-name"><i class="fas fa-user"></i> ${escapeHtml(r.name)}</div>
                <div class="client-title">${escapeHtml(r.role || "عميل")}</div>
            </div>
        </div>
    `;
    return card;
}

// حماية من XSS
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================
// ====== التهيئة العامة ======
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 بدء تهيئة الموقع...');
    initCustomCursor();
    initProInteractions();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('تعذر تسجيل Service Worker:', error);
        });
    }

    AOS.init({ duration: 800, once: true, easing: 'ease-out' });

    renderSkills();
    fetchBlogPosts();
    initRotatingSkills();
    initTyping();
    initVisitCounter();
    initChatbot();
    initProjectCards();
    initFilterButtons();

    loadReviewsFromSupabase();

    // القائمة المتنقلة
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileMenuClose');
    const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('open');
        document.body.classList.remove('mobile-menu-open');
    };
    const openMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.add('open');
        document.body.classList.add('mobile-menu-open');
    };
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', openMobileMenu);
    }
    const mobileMenuTrigger = document.getElementById('mobileMenuTrigger');
    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener('click', openMobileMenu);
    }
    if (mobileClose && mobileMenu) {
        mobileClose.addEventListener('click', closeMobileMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    if (mobileMenuBackdrop) {
        mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    // تبديل الثيم
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('light');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('light')) {
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
        });
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            const icon = themeBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }

    // شريط التقدم
    const progressBar = document.getElementById('progressBar');
    const scrollFill = document.getElementById('scrollFill');
    const backToTop = document.getElementById('backToTop');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function () {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
        if (progressBar) progressBar.style.width = progress + '%';
        if (scrollFill) scrollFill.style.height = progress + '%';
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
    window.dispatchEvent(new Event('scroll'));

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
    const navSections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visibleEntry) return;

            navLinks.forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });

            document.querySelectorAll('.mobile-app-link[href^="#"]').forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0.05, 0.25, 0.5]
        });

        navSections.forEach(section => navObserver.observe(section));
    }

    // بقعة الضوء
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        document.addEventListener('mousemove', function (e) {
            const x = (e.clientX / window.innerWidth) * 100;
            const y = (e.clientY / window.innerHeight) * 100;
            spotlight.style.setProperty('--x', x + '%');
            spotlight.style.setProperty('--y', y + '%');
        });
    }

    // أزرار السيرة الذاتية
    const cvHeaderBtn = document.getElementById('cvHeaderBtn');
    const cvMobileBtn = document.getElementById('cvMobileBtn');
    const cvModal = document.getElementById('cvModal');
    if (cvHeaderBtn && cvModal) {
        cvHeaderBtn.addEventListener('click', () => { cvModal.style.display = 'flex'; });
    }
    if (cvMobileBtn && cvModal) {
        cvMobileBtn.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.remove('open');
            document.body.classList.remove('mobile-menu-open');
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // مودال طلب الخدمة
    const serviceModal = document.getElementById('serviceModal');
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        document.querySelectorAll('.request-btn').forEach(btn => {
            const serviceName = btn.dataset.service;
            if (serviceName) {
                const opt = document.createElement('option');
                opt.value = serviceName;
                opt.textContent = serviceName;
                serviceSelect.appendChild(opt);
            }
        });
    }

    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }
    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }

    const serviceNextBtn = document.getElementById('serviceNextBtn');
    if (serviceNextBtn && serviceModal) {
        serviceNextBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            if (!name || !phone || phone.length !== 11) {
                showToast('❌ الاسم ورقم الواتساب (11 رقم) مطلوبان');
                return;
            }
            selectedService = serviceSelect ? serviceSelect.value : '';
            serviceModal.style.display = 'none';
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'flex';
        });
    }

    // مودال الدفع
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function () {
            paymentMethod = this.value;
        });
    });

    const paymentConfirmBtn = document.getElementById('paymentConfirmBtn');
    if (paymentConfirmBtn) {
        paymentConfirmBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            const paymentText = paymentMethod === 'فودافون كاش' ? 'رقم فودافون كاش: 01006153136' :
                paymentMethod === 'إنستا باي' ? 'رقم إنستا باي: 01006153136' : 'الدفع نقداً عند التسليم';
            const msg = `طلب خدمة جديد:\nالاسم: ${name}\nرقم الواتساب: ${phone}\nالخدمة: ${selectedService}\nطريقة الدفع: ${paymentMethod}\n${paymentText}`;
            window.open(`https://wa.me/201006153136?text=${encodeURIComponent(msg)}`, '_blank');
            showToast('✅ تم إرسال طلبك بنجاح!');
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'none';
        });
    }

    // نموذج التواصل مع EmailJS
    (function loadEmailJS() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
        };
        document.head.appendChild(script);
    })();

    function initForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const newForm = contactForm.cloneNode(true);
        contactForm.parentNode.replaceChild(newForm, contactForm);

        newForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName')?.value?.trim() || '';
            const email = document.getElementById('contactEmail')?.value?.trim() || '';
            const phone = document.getElementById('contactPhone')?.value?.trim() || '';
            const message = document.getElementById('contactMessage')?.value?.trim() || '';

            if (!name || !email || !phone || !message) {
                showToast('⚠️ يرجى ملء جميع الحقول');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
                return;
            }

            if (!/^\d{11}$/.test(phone)) {
                showToast('⚠️ رقم الهاتف يجب أن يكون 11 رقمًا');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
            submitBtn.disabled = true;

            const templateParams = {
                from_name: name,
                from_email: email,
                phone: phone,
                message: message,
                to_email: 'abdelfdilmohamed@gmail.com'
            };

            emailjs.send('service_xo1lm8o', 'template_n4qin0k', templateParams)
                .then(function(response) {
                    showToast('✅ تم إرسال رسالتك بنجاح!');
                    newForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                })
                .catch(function(error) {
                    showToast('❌ حدث خطأ: ' + (error.text || 'حاول مرة أخرى'));
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // إضافة رأي
    const addReviewBtn = document.getElementById('addReviewBtn');
    const reviewForm = document.getElementById('reviewForm');
    const reviewModal = document.getElementById('reviewModal');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    const submitReviewBtn = document.getElementById('submitReviewBtn');
    const closeReviewModal = () => {
        if (!reviewModal) return;
        reviewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addReviewBtn?.focus();
    };

    if (addReviewBtn && reviewForm && reviewModal) {
        addReviewBtn.addEventListener('click', function () {
            reviewModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('reviewName')?.focus();
        });
    }
    if (cancelReviewBtn && reviewModal) {
        cancelReviewBtn.addEventListener('click', function () {
            closeReviewModal();
        });
    }
    if (reviewModal) {
        reviewModal.addEventListener('keydown', function (event) {
            if (event.key !== 'Tab') return;
            const focusableElements = reviewModal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (!firstElement || !lastElement) return;

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });
    }

    document.querySelectorAll('#starRating .fa-star').forEach(star => {
        star.addEventListener('click', function () {
            const val = parseInt(this.dataset.star);
            document.querySelectorAll('#starRating .fa-star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.star) <= val);
            });
        });
    });

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', function () {
            const name = document.getElementById('reviewName')?.value?.trim() || '';
            const role = document.getElementById('reviewRole')?.value?.trim() || 'عميل';
            const text = document.getElementById('reviewText')?.value?.trim() || '';

            if (!name || !text) {
                showToast('❌ الرجاء إدخال الاسم ونص الرأي');
                return;
            }

            const stars = document.querySelectorAll('#starRating .fa-star.active').length || 5;
            addReviewToSupabase(name, role, text, stars);

            const nameInput = document.getElementById('reviewName');
            const roleInput = document.getElementById('reviewRole');
            const textInput = document.getElementById('reviewText');
            if (nameInput) nameInput.value = '';
            if (roleInput) roleInput.value = 'عميل';
            if (textInput) textInput.value = '';
            closeReviewModal();
        });
    }

    // إغلاق المودالات
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                if (this === reviewModal) {
                    closeReviewModal();
                } else {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                if (modal.style.display === 'flex') {
                    if (modal === reviewModal) {
                        closeReviewModal();
                    } else {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                }
            });
        }
    });

    console.log('✅ تم تهيئة الموقع بنجاح!');
});

// ============================================================
// إصلاح زر طلب خدمة في الخدمات
// ============================================================
function initServiceRequestButtons() {
    document.querySelectorAll('.request-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const serviceName = this.dataset.service;
            const serviceModal = document.getElementById('serviceModal');
            const serviceSelect = document.getElementById('serviceSelect');

            if (serviceModal && serviceSelect) {
                if (serviceName) {
                    for (let option of serviceSelect.options) {
                        if (option.value === serviceName) {
                            serviceSelect.value = serviceName;
                            break;
                        }
                    }
                }
                serviceModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    });
}

// إصلاح زر تسجيل مجاني
function initRegisterButton() {
    const registerBtn = document.getElementById('registerBtn');
    const registerModal = document.getElementById('registerModal');

    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function () {
            registerModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

// إصلاح زر طلب خدمة الرئيسي
function initMainServiceRequestButtons() {
    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    const serviceModal = document.getElementById('serviceModal');

    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

initServiceRequestButtons();
initMainServiceRequestButtons();
initRegisterButton();

// سلايدر قسم الخدمات
document.addEventListener('DOMContentLoaded', function () {
    const track = document.getElementById('servicesGrid');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!cards.length || !dotsContainer) return;

    let currentIndex = 0;
    dotsContainer.innerHTML = '';

    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `الانتقال للخدمة ${index + 1}`);
        dot.setAttribute('role', 'tab');
        dot.addEventListener('click', () => scrollToCard(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToCard(index) {
        if (!cards.length) return;
        const wrappedIndex = (index + cards.length) % cards.length;
        const cardRect = cards[wrappedIndex].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = wrappedIndex;
        updateDots(wrappedIndex);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            scrollToCard(currentIndex + 1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            scrollToCard(currentIndex - 1);
        });
    }

    let scrollTimeout;
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    });

    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.servicesAutoplayTimer) {
            clearInterval(window.servicesAutoplayTimer);
        }

        const slider = track.closest('.services-slider');
        let paused = false;
        if (slider) {
            slider.addEventListener('mouseenter', () => { paused = true; });
            slider.addEventListener('mouseleave', () => { paused = false; });
            slider.addEventListener('focusin', () => { paused = true; });
            slider.addEventListener('focusout', () => { paused = false; });
        }
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.servicesAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToCard((currentIndex + 1) % cards.length);
            }
        }, 3800);
    }
});

// ============================================================
// دالة إرسال بيانات التسجيل
// ============================================================
function sendRegistrationData(data) {
    const typeText = data.type === 'طالب' ? 'طالب جديد' : 'معلم جديد';
    const subject = encodeURIComponent(`تسجيل ${typeText} - Abdel Fdil Mohamed`);

    let body = `📝 طلب تسجيل جديد في Abdel Fdil Mohamed\n\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    body += `📋 نوع التسجيل: ${data.type}\n`;
    body += `👤 الاسم الكامل: ${data.name}\n`;
    body += `🌍 الدولة: ${data.country}\n`;
    body += `📱 رقم الهاتف: ${data.phone}\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (data.type === 'طالب') {
        body += `📚 المجال المطلوب: ${data.field}\n`;
    } else {
        body += `📋 بيانات المعلم:\n`;
        body += `💼 المهنة: ${data.profession || 'غير محدد'}\n`;
        body += `⭐ الخبرة: ${data.experience || 'غير محدد'}\n`;
        body += `🏢 العمل السابق: ${data.previousWork || 'غير محدد'}\n`;
        if (data.cvLink) {
            body += `🔗 رابط السيرة الذاتية: ${data.cvLink}\n`;
        }
    }

    body += `\n📅 تاريخ التسجيل: ${new Date().toLocaleString('ar-EG')}`;

    window.location.href = `mailto:abdelfdilmohamed@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    showToast('✅ تم إرسال طلب التسجيل بنجاح!');

    document.getElementById('registerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// تهيئة قائمة الدول
// ============================================================
function initCountryLists() {
    const countries = [
        { code: '+20', name: '🇪🇬 مصر' },
        { code: '+966', name: '🇸🇦 السعودية' },
        { code: '+971', name: '🇦🇪 الإمارات' },
        { code: '+974', name: '🇶🇦 قطر' },
        { code: '+965', name: '🇰🇼 الكويت' },
        { code: '+968', name: '🇴🇲 عُمان' },
        { code: '+973', name: '🇧🇭 البحرين' },
        { code: '+962', name: '🇯🇴 الأردن' },
        { code: '+961', name: '🇱🇧 لبنان' },
        { code: '+963', name: '🇸🇾 سوريا' },
        { code: '+970', name: '🇵🇸 فلسطين' },
        { code: '+218', name: '🇱🇾 ليبيا' },
        { code: '+216', name: '🇹🇳 تونس' },
        { code: '+213', name: '🇩🇿 الجزائر' },
        { code: '+212', name: '🇲🇦 المغرب' },
        { code: '+222', name: '🇲🇷 موريتانيا' },
        { code: '+249', name: '🇸🇩 السودان' },
        { code: '+252', name: '🇸🇴 الصومال' },
        { code: '+967', name: '🇾🇪 اليمن' },
        { code: '+964', name: '🇮🇶 العراق' },
    ];

    const countrySelect = document.getElementById('regCountry');
    if (countrySelect) {
        countrySelect.innerHTML = '<option value="">-- اختر الدولة --</option>';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
    }

    const phoneCountrySelect = document.getElementById('regPhoneCountry');
    if (phoneCountrySelect) {
        phoneCountrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = c.code;
            phoneCountrySelect.appendChild(opt);
        });
        phoneCountrySelect.value = '+20';
    }
}

// ============================================================
// حل مشكلة التنقل بين الطالب والمعلم في التسجيل
// ============================================================
function initRegisterTypeToggle() {
    const typeBtns = document.querySelectorAll('.type-btn');
    const regNameField = document.getElementById('regNameField');
    const regCountryField = document.getElementById('regCountryField');
    const regPhoneField = document.getElementById('regPhoneField');
    const regFieldContainer = document.getElementById('regFieldContainer');
    const regProfessionField = document.getElementById('regProfessionField');
    const regExperienceField = document.getElementById('regExperienceField');
    const regCvField = document.getElementById('regCvField');
    const regPreviousWorkField = document.getElementById('regPreviousWorkField');

    const teacherFields = [regProfessionField, regExperienceField, regCvField, regPreviousWorkField];
    const studentFields = [regFieldContainer];
    const commonFields = [regNameField, regCountryField, regPhoneField];

    function updateFields(type) {
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        studentFields.forEach(field => {
            if (field) {
                field.style.display = type === 'طالب' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        teacherFields.forEach(field => {
            if (field) {
                field.style.display = type === 'معلم' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        commonFields.forEach(field => {
            if (field) {
                field.style.display = 'flex';
                field.style.flexDirection = 'column';
            }
        });

        window.registerType = type;

        document.querySelectorAll('.field-error').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.register-field').forEach(el => {
            el.classList.remove('error');
        });
    }

    typeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            updateFields(this.dataset.type);
        });
    });

    updateFields('طالب');
}

// ============================================================
// تهيئة تقديم النموذج
// ============================================================
function initRegisterSubmit() {
    const submitBtn = document.getElementById('regSubmitBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const type = window.registerType || 'طالب';
            const name = document.getElementById('regName')?.value?.trim() || '';
            const country = document.getElementById('regCountry')?.value || '';
            const phoneCountry = document.getElementById('regPhoneCountry')?.value || '';
            const phoneLocal = document.getElementById('regPhoneLocal')?.value?.trim() || '';

            let isValid = true;

            if (!name) {
                showFieldError('regNameError', 'الاسم مطلوب');
                document.getElementById('regNameField')?.classList.add('error');
                isValid = false;
            }

            if (!country) {
                showFieldError('regCountryError', 'الدولة مطلوبة');
                document.getElementById('regCountryField')?.classList.add('error');
                isValid = false;
            }

            if (!phoneLocal || phoneLocal.length < 8) {
                showFieldError('regPhoneError', 'رقم الهاتف مطلوب');
                document.getElementById('regPhoneField')?.classList.add('error');
                isValid = false;
            }

            if (type === 'طالب') {
                const field = document.getElementById('regField')?.value || '';
                if (!field) {
                    showFieldError('regFieldError', 'المجال مطلوب');
                    document.getElementById('regFieldContainer')?.classList.add('error');
                    isValid = false;
                }
            } else if (type === 'معلم') {
                const profession = document.getElementById('regProfession')?.value?.trim() || '';
                const experience = document.getElementById('regExperience')?.value?.trim() || '';
                const cvLink = document.getElementById('regCvLink')?.value?.trim() || '';

                if (!profession) {
                    showFieldError('regProfessionError', 'المهنة مطلوبة');
                    document.getElementById('regProfessionField')?.classList.add('error');
                    isValid = false;
                }

                if (!experience) {
                    showFieldError('regExperienceError', 'الخبرة مطلوبة');
                    document.getElementById('regExperienceField')?.classList.add('error');
                    isValid = false;
                }

                if (!cvLink) {
                    showFieldError('regCvError', 'إدخال رابط السيرة الذاتية');
                    document.getElementById('regCvField')?.classList.add('error');
                    isValid = false;
                }
            }

            if (!isValid) {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            const formData = {
                type: type,
                name: name,
                country: country,
                phone: phoneCountry + phoneLocal,
                field: type === 'طالب' ? document.getElementById('regField')?.value : '',
                profession: type === 'معلم' ? document.getElementById('regProfession')?.value?.trim() : '',
                experience: type === 'معلم' ? document.getElementById('regExperience')?.value?.trim() : '',
                cvLink: type === 'معلم' ? document.getElementById('regCvLink')?.value?.trim() : '',
                previousWork: type === 'معلم' ? document.getElementById('regPreviousWork')?.value?.trim() : '',
            };

            sendRegistrationData(formData);
        });
    }
}

function showFieldError(errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// تهيئة التسجيل
initCountryLists();
initRegisterTypeToggle();
initRegisterSubmit();

// ============================================================
// دوال مودال استكشاف الكورسات
// ============================================================
function openCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function initCoursesButton() {
    const btn = document.querySelector('.platform-card .btn');
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openCoursesModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCoursesModal();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCoursesModal();
        }
    });
});

initCoursesButton();

// ============================================================
// تهيئة قسم About - العدّاد المتحرك
// ============================================================
function initAboutCounters() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const statNumbers = aboutSection.querySelectorAll('.about-stat-number');

    const animateNumber = (el, target, duration = 1800) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            el.textContent = current + '+';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + '+';
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statNumbers.forEach(el => {
                    const target = parseInt(el.dataset.target) || 0;
                    animateNumber(el, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

document.addEventListener('DOMContentLoaded', function () {
    initAboutCounters();
});





// اكواد الحمايه 

(function() {
    'use strict';

    // ============ 1. منع القائمة اليمنى (Right Click) ============
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 2. منع اختصارات لوحة المفاتيح الخطيرة ============
    document.addEventListener('keydown', function(e) {
        // F12 - أدوات المطور
        if (e.key === 'F12' || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I / J / C - أدوات المطور
        if (e.ctrlKey && e.shiftKey && ['I','J','C','i','j','c'].includes(e.key)) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U - عرض المصدر
        if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S - حفظ الصفحة
        if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A - تحديد الكل
        if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P - طباعة
        if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+C - نسخ
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+K - console في Firefox
        if (e.ctrlKey && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            return false;
        }
    });

    // ============ 3. منع النسخ ============
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 4. منع القص ============
    document.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 5. منع تحديد النص ============
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 6. منع سحب الصور ============
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
            return false;
        }
    });

    // ============ 7. منع الطباعة ============
    window.addEventListener('beforeprint', function(e) {
        e.preventDefault();
        document.body.innerHTML = '';
        return false;
    });

    // ============ 8. كشف أدوات المطور ============
    let devtoolsOpen = false;
    
    function detectDevTools() {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        
        if (widthDiff > threshold || heightDiff > threshold) {
            if (!devtoolsOpen) {
                devtoolsOpen = true;
                // خيارات: حذف المحتوى، تحويل الصفحة، أو إظهار تحذير
                document.body.innerHTML = 
                    '<div style="display:flex;justify-content:center;align-items:center;' +
                    'height:100vh;font-family:sans-serif;background:#000;color:#fff;' +
                    'text-align:center;font-size:24px;">' +
                    '⚠️ تم اكتشاف أدوات المطور<br>أغلقها لإكمال التصفح</div>';
            }
        } else {
            if (devtoolsOpen) {
                devtoolsOpen = false;
                location.reload();
            }
        }
    }

    setInterval(detectDevTools, 1000);

    // ============ 9. منع تحميل الموقع في iframe ============
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    // ============ 10. منع مشاهدة المصدر عبر عرض الصفحة ============
    if (window.location.protocol === 'view-source:') {
        document.documentElement.innerHTML = '';
    }

    // ============ 11. حماية ملفات JS من التحليل ============
    // إخفاء الدوال عن console
    Object.defineProperty(window, 'console', {
        get: function() {
            return {
                log: function() {},
                warn: function() {},
                error: function() {},
                info: function() {},
                debug: function() {},
                clear: function() {},
                table: function() {},
                dir: function() {}
            };
        }
    });

    // ============ 12. منع التعديل على الصفحة ============
    // يمكن تفعيلها لكنها مزعجة للمستخدم
    document.addEventListener('DOMContentLoaded', function() {
        document.body.setAttribute('oncontextmenu', 'return false');
    });

    // ============ 13. حقوق في الـ Console ============
    const style = 'color:#ff0000;font-size:24px;font-weight:bold;';
    console.log('%cتوقف!', style);
    console.log('%cهذا الموقع محمي. أي محاولة للنسخ أو السرقة تعرضك للمساءلة القانونية.', 
                'color:#ff0000;font-size:14px;');

})();

// معرض المشاريع المتحرك على نمط Dimension
document.addEventListener('DOMContentLoaded', function () {
    const gallery = document.getElementById('dimensionGallery');
    if (!gallery) return;

    const track = document.getElementById('dimensionTrack');
    const list = document.getElementById('dimensionList');
    const projectNav = document.getElementById('dimensionProjectNav');
    const stage = document.getElementById('dimensionStage');
    const sourceCards = Array.from(document.querySelectorAll('.portfolio-card'));
    let activeCategory = 'تصميم جرافيك';
    let activeIndex = 0;
    let visibleProjects = [];
    let wheelLocked = false;

    const getProject = (card) => ({
        title: card.dataset.title || card.querySelector('h3')?.textContent?.trim() || 'مشروع',
        desc: card.dataset.desc || card.querySelector('p')?.textContent?.trim() || '',
        category: card.dataset.category || 'عام',
        link: card.dataset.link || '#',
        img: card.dataset.img || '',
        date: card.dataset.date || ''
    });

    const getCategoryProjects = () =>
        sourceCards
            .filter(card => activeCategory === 'الكل' || card.dataset.category === activeCategory)
            .map(getProject);

    function setCategory(category) {
        activeCategory = category;
        activeIndex = 0;
        visibleProjects = getCategoryProjects();
        if (track.animate) {
            track.animate([
                { opacity: 0, transform: 'translateX(18px)' },
                { opacity: 1, transform: 'translateX(0)' }
            ], { duration: 480, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        document.querySelectorAll('.dimension-category-btn').forEach(button => {
            const isActive = button.dataset.category === category;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        render();
    }

    function render() {
        if (!visibleProjects.length) visibleProjects = getCategoryProjects();
        if (activeIndex >= visibleProjects.length) activeIndex = 0;

        const active = visibleProjects[activeIndex];
        track.innerHTML = '';
        list.innerHTML = '';
        if (projectNav) projectNav.innerHTML = '';

        visibleProjects.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'dimension-card';

            const delta = index - activeIndex;
            if (delta === 0) card.classList.add('is-active');
            else if (delta === 1) card.classList.add('is-next');
            else if (delta === 2) card.classList.add('is-next-2');
            else if (delta === -1) card.classList.add('is-prev');
            else if (delta === -2) card.classList.add('is-prev-2');
            else card.style.visibility = 'hidden';

            card.innerHTML = `<img src="${project.img}" alt="${project.title}" loading="lazy">`;
            card.addEventListener('click', () => {
                if (index === activeIndex) {
                    if (typeof openProjectModal === 'function') openProjectModal(project);
                } else {
                    activeIndex = index;
                    render();
                }
            });
            track.appendChild(card);

            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = project.title.length > 28
                ? project.title.slice(0, 28) + '...'
                : project.title;
            item.classList.toggle('is-active', index === activeIndex);
            item.addEventListener('click', () => {
                activeIndex = index;
                render();
            });
            list.appendChild(item);

            if (projectNav) {
                const navItem = document.createElement('button');
                navItem.type = 'button';
                navItem.className = index === activeIndex ? 'is-active' : '';
                navItem.setAttribute('aria-label', `عرض المشروع ${index + 1}: ${project.title}`);
                navItem.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
                navItem.innerHTML = `<img src="${project.img}" alt="" loading="lazy">`;
                navItem.addEventListener('click', () => {
                    if (index === activeIndex) return;
                    const direction = index > activeIndex ? 1 : -1;
                    const activeCard = track.querySelector('.dimension-card.is-active');
                    if (activeCard) {
                        activeCard.classList.remove('is-active');
                        activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
                    }
                    activeIndex = index;
                    window.setTimeout(() => render(), 220);
                });
                projectNav.appendChild(navItem);
            }
        });

        const indexText = String(activeIndex + 1).padStart(2, '0');
        document.getElementById('dimensionIndex').textContent = indexText;
        const nameElement = document.getElementById('dimensionName');
        const descriptionElement = document.getElementById('dimensionDescription');
        nameElement.textContent = active.title;
        descriptionElement.textContent = active.desc;
        nameElement.setAttribute('aria-live', 'polite');
        descriptionElement.setAttribute('aria-live', 'polite');
        document.getElementById('dimensionCategory').textContent = active.category;
        document.getElementById('dimensionYear').textContent = active.date
            ? active.date.slice(0, 4)
            : '2026';
        document.getElementById('dimensionInfoTitle').textContent = active.title;
        document.getElementById('dimensionInfoCategory').textContent = active.category;

        document.getElementById('dimensionMore').onclick = () => {
            if (typeof openProjectModal === 'function') openProjectModal(active);
        };
        document.getElementById('dimensionVisit').onclick = () => {
            if (active.link && active.link !== '#') window.open(active.link, '_blank', 'noopener');
        };
        document.getElementById('dimensionShare').onclick = () => {
            if (typeof openShareModalWithLink === 'function') {
                openShareModalWithLink(active.link, active.title);
            }
        };
    }

    function move(direction) {
        if (!visibleProjects.length) return;
        const activeCard = track.querySelector('.dimension-card.is-active');
        if (activeCard) {
            activeCard.classList.remove('is-active');
            activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
        }

        track.style.pointerEvents = 'none';
        stage.animate([
            { filter: 'brightness(.78)', transform: `translate3d(${direction * 6}px, 0, 0)` },
            { filter: 'brightness(1)', transform: 'translate3d(0, 0, 0)' }
        ], { duration: 360, easing: 'cubic-bezier(.18,.76,.28,1)' });

        window.setTimeout(() => {
            activeIndex = (activeIndex + direction + visibleProjects.length) % visibleProjects.length;
            track.style.pointerEvents = '';
            render();
        }, 280);
    }

    document.getElementById('dimensionPrev').addEventListener('click', () => move(-1));
    document.getElementById('dimensionNext').addEventListener('click', () => move(1));

    gallery.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
        event.preventDefault();
        wheelLocked = true;
        move(event.deltaY > 0 ? 1 : -1);
        setTimeout(() => { wheelLocked = false; }, 700);
    }, { passive: false });

    gallery.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    gallery.tabIndex = 0;

    let pointerStartX = 0;
    gallery.addEventListener('touchstart', event => {
        pointerStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    }, { passive: true });

    gallery.addEventListener('mousemove', event => {
        const rect = gallery.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
    });
    gallery.addEventListener('mouseleave', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    document.querySelectorAll('.dimension-category-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    window.addEventListener('resize', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    });

    setCategory(activeCategory);

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(item => {
                item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
            });
        });
    });

});

// ============================================================
// الحصول على عميل Supabase
// ============================================================
const supabaseClient = window.supabaseClient;

// ============================================================
// المتغيرات العامة
// ============================================================
let currentFilter = 'تصميم جرافيك';
let visibleProjects = 6;
let reviews = [];
let selectedService = '';
let paymentMethod = 'فودافون كاش';
let registerType = 'طالب';
let regCvFile = null;
let regCvFileData = null;

function initCustomCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'pro-cursor';
    cursor.innerHTML = '<span class="pro-cursor-dot"></span><span class="pro-cursor-ring"></span>';
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const renderCursor = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursor.querySelector('.pro-cursor-ring').style.transform =
            `translate3d(${ringX - mouseX}px, ${ringY - mouseY}px, 0)`;
        requestAnimationFrame(renderCursor);
    };

    document.addEventListener('pointermove', event => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursor.classList.add('visible');

        const interactive = event.target.closest(
            'a, button, input, textarea, select, [role="button"], .chatbot-toggle'
        );
        cursor.classList.toggle('interactive', Boolean(interactive));
    });

    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

    renderCursor();
}

function initProInteractions() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cardSelector = '.service-card, .portfolio-card, .testimonial-card, .account-card, .collab-item, .platform-card, .contact-card';
    document.addEventListener('pointermove', event => {
        const card = event.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
}

// ============================================================
// قسم المهارات - النسخة المحسّنة
// ============================================================

const SKILLS_DATA = [
    { name: "HTML5 & CSS3", icon: "fab fa-html5", level: 100, color: "#e34f26", category: "frontend" },
    { name: "JavaScript (ES6+)", icon: "fab fa-js", level: 92, color: "#f7df1e", category: "frontend" },
    { name: "React.js", icon: "fab fa-react", level: 78, color: "#61dafb", category: "frontend" },
    { name: "Bootstrap", icon: "fab fa-bootstrap", level: 95, color: "#3178c6", category: "frontend" },
    { name: "Python", icon: "fab fa-python", level: 10, color: "#3776ab", category: "frontend" },
    { name: "UI/UX Design", icon: "fas fa-pencil-ruler", level: 95, color: "#a259ff", category: "design" },
    { name: "Graphic Design", icon: "fas fa-paint-brush", level: 98, color: "#45a728", category: "design" },
    { name: "Video Editing", icon: "fas fa-video", level: 95, color: "#ff6b6b", category: "design" },
    { name: "Content Creation", icon: "fas fa-pen-nib", level: 85, color: "#c98012", category: "design" },
    { name: "مطور ويب واجهه اماميه", icon: "fas fa-laptop-code", level: 90, color: "#9dd90f", category: "design" },
    { name: "AI & Machine Learning", icon: "fas fa-brain", level: 99, color: "#7c3aed", category: "ai" },
    { name: "ChatGPT & LLMs", icon: "fas fa-robot", level: 99, color: "#10b981", category: "ai" },
    { name: "Git & GitHub", icon: "fab fa-github", level: 88, color: "#970197", category: "tools" },
    { name: "VS Code", icon: "fas fa-code", level: 95, color: "#007acc", category: "tools" },
    { name: "مدير حملات اعلانيه", icon: "fas fa-bullhorn", level: 85, color: "#f24e1e", category: "tools" },
    { name: "منشئ محتوي", icon: "fas fa-pen", level: 100, color: "#4f009e", category: "tools" },
];

const CATEGORY_NAMES = {
    frontend: 'واجهات أمامية',
    design: 'تصميم وإبداع',
    ai: 'ذكاء اصطناعي',
    tools: 'أدوات'
};

function getLevelText(level) {
    if (level >= 95) return 'خبير';
    if (level >= 85) return 'متقدم';
    if (level >= 70) return 'جيد جداً';
    if (level >= 50) return 'جيد';
    return 'مبتدئ';
}

// عرض المهارات
function renderSkills() {
    const orbit = document.getElementById('skillsOrbit');
    if (!orbit) return;
    const skillCount = document.getElementById('skillsOrbitCount');
    if (skillCount) skillCount.textContent = `${SKILLS_DATA.length} مهارة وتقنية`;

    orbit.innerHTML = SKILLS_DATA.map((skill, index) => {
        const categoryName = CATEGORY_NAMES[skill.category] || 'عام';
        const colorRgb = skill.color.slice(1).match(/.{2}/g)
            ?.map(value => parseInt(value, 16))
            .join(', ') || '66, 214, 197';
        const orbitIndex = index < 8 ? 0 : 1;
        const orbitSlot = index % 8;

        return `
            <div class="skill-satellite"
                 role="listitem"
                 data-orbit="${orbitIndex}"
                 data-slot="${orbitSlot}"
                 style="--skill-color:${skill.color};--skill-color-rgb:${colorRgb}"
                 title="${skill.name} — ${categoryName} · ${skill.level}% · ${getLevelText(skill.level)}">
                <span class="skill-satellite-icon" aria-hidden="true"><i class="${skill.icon}"></i></span>
                 <span class="skill-satellite-name" dir="auto">${skill.name}</span>
            </div>
        `;
    }).join('');

    initSkillsOrbit();
}

function initSkillsOrbit() {
    const field = document.getElementById('skillsOrbitField');
    const satellites = Array.from(document.querySelectorAll('.skill-satellite'));
    if (!field || !satellites.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let orbitTime = 0;
    let previousFrame = 0;
    let animationFrame = 0;
    let isVisible = false;
    let orbitRadiusX = [0, 0];
    let orbitRadiusY = [0, 0];

    const updateOrbitGeometry = () => {
        const width = field.clientWidth;
        const height = field.clientHeight;
        const sidePadding = width < 600 ? width * 0.12 : 92;
        const outerRadiusX = Math.max(68, width / 2 - sidePadding);
        const outerRadiusY = Math.max(130, height / 2 - 60);
        const innerRadiusXScale = Math.max(
            0.62,
            Math.min(0.95, 0.95 - ((width - 300) / 500) * 0.33)
        );
        orbitRadiusX = [outerRadiusX, outerRadiusX * innerRadiusXScale];
        orbitRadiusY = [outerRadiusY, outerRadiusY * 0.62];

        field.style.setProperty('--outer-orbit-width', `${outerRadiusX * 2}px`);
        field.style.setProperty('--outer-orbit-height', `${outerRadiusY * 2}px`);
        field.style.setProperty('--inner-orbit-width', `${orbitRadiusX[1] * 2}px`);
        field.style.setProperty('--inner-orbit-height', `${orbitRadiusY[1] * 2}px`);
    };

    const updatePositions = () => {
        satellites.forEach(satellite => {
            const orbit = Number(satellite.dataset.orbit);
            const slot = Number(satellite.dataset.slot);
            const direction = orbit === 0 ? 1 : -0.72;
            const phase = orbit === 0 ? 0 : Math.PI / 8;
            const angle = slot * (Math.PI / 4) + phase + orbitTime * direction;
            const depth = Math.sin(angle);
            const x = Math.cos(angle) * orbitRadiusX[orbit];
            const y = Math.sin(angle) * orbitRadiusY[orbit];
            const z = depth * 42;
            const scale = 0.88 + ((depth + 1) * 0.06);

            satellite.style.transform =
                `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
            satellite.style.opacity = String(0.58 + ((depth + 1) * 0.21));
            satellite.style.zIndex = String(depth > 0
                ? 18 + Math.round(depth * 4)
                : 5 + Math.round((depth + 1) * 2));
        });
    };

    const animate = timestamp => {
        if (!isVisible || reducedMotion) return;
        if (previousFrame) {
            orbitTime += Math.min((timestamp - previousFrame) / 1000, 0.05) * 0.16;
        }
        previousFrame = timestamp;
        updatePositions();
        animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
        if (reducedMotion || animationFrame) return;
        isVisible = true;
        previousFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
        isVisible = false;
        previousFrame = 0;
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    };

    updateOrbitGeometry();
    updatePositions();
    window.addEventListener('resize', () => {
        updateOrbitGeometry();
        updatePositions();
    }, { passive: true });

    if (reducedMotion) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) startAnimation();
            else stopAnimation();
        }, { threshold: 0.05 });
        observer.observe(field);
    } else {
        startAnimation();
    }
}

// ============================================================
// دوال مساعدة
// ============================================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// عرض المدونة
// ============================================================
async function fetchBlogPosts() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    grid.innerHTML = `<div class="skeleton-card"><div class="shimmer"></div><div class="skeleton-img"></div><div class="skeleton-line w80"></div><div class="skeleton-line w60"></div><div class="skeleton-line w40"></div></div>`.repeat(2);
    try {
        const apiKey = 'AIzaSyA8eWnuvi3FHuOBsMBlCfL77f7veKfVecw';
        const blogId = '4158891149885681385';
        const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=3&fetchImages=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Blogger API error');
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
            grid.innerHTML = `<div style="text-align:center;padding:2rem">لا توجد مقالات حالياً، ترقبوا الجديد!</div>`;
            return;
        }
        grid.innerHTML = data.items.map(post => {
            const thumbnail = post.images && post.images.length > 0 ? post.images[0].url : null;
            const excerpt = post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'لا يوجد ملخص';
            const date = new Date(post.published).toLocaleDateString('ar-EG');
            const comments = post.replies ? post.replies.totalItems : 0;
            return `
                <div class="blog-card" data-aos="fade-up">
                    <div class="blog-img">${thumbnail ? `<img src="${thumbnail}" alt="${post.title}" loading="lazy" />` : '<i class="fas fa-image" style="font-size:3rem"></i>'}</div>
                    <div class="blog-content">
                        <div class="blog-date"><i class="fas fa-calendar"></i> ${date} ${comments > 0 ? `<span><i class="fas fa-comments"></i> ${comments}</span>` : ''}</div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${excerpt}</p>
                        <a href="${post.url}" target="_blank" rel="noopener noreferrer" class="read-more">اقرأ المقال كاملاً <i class="fas fa-arrow-left"></i></a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem">⚠️ تعذر تحميل المقالات. الانترنت معطل .</div>`;
    }
}

// ============================================================
// المهارات الدوارة - عرض 4 مهارات فقط
// ============================================================
function initRotatingSkills() {
    const container = document.getElementById('rotatingSkills');
    if (!container) return;

    const skillsToShow = SKILLS_DATA.slice(0, 6);

    const centerX = 280, centerY = 280;
    const orbitProfiles = [
        { radiusX: 218, radiusY: 156, speed: 1.00, phase: 0, wave: 8 },
        { radiusX: 244, radiusY: 184, speed: -0.72, phase: 24, wave: 12 },
        { radiusX: 202, radiusY: 222, speed: 0.58, phase: 48, wave: 9 },
        { radiusX: 252, radiusY: 142, speed: -0.46, phase: 72, wave: 14 }
    ];

    let angle = 0;
    const skillElements = skillsToShow.map((skill, idx) => {
        const div = document.createElement('div');
        div.className = 'rotating-skill';
        div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
        div.innerHTML = `
            <div class="skill-cell" style="background:linear-gradient(135deg,${skill.color}33,${skill.color}11);border:2px solid ${skill.color};color:${skill.color}"><i class="${skill.icon}"></i></div>
            <span>${skill.name}</span>
        `;
        div.dataset.index = idx;
        container.appendChild(div);
        return div;
    });

    function updatePositions() {
        angle += 0.12;
        skillElements.forEach((el, idx) => {
            const orbit = orbitProfiles[idx % orbitProfiles.length];
            const a = (idx / skillsToShow.length) * 360 + (angle * orbit.speed) + orbit.phase;
            const rad = a * Math.PI / 180;
            const wavePhase = (angle * orbit.speed * 1.7 + orbit.phase) * Math.PI / 180;
            const waveOffset = Math.sin(wavePhase) * orbit.wave;
            const driftOffset = Math.cos(wavePhase * 0.65) * (orbit.wave * 0.45);
            const x = centerX + (orbit.radiusX + waveOffset) * Math.cos(rad) + driftOffset * Math.sin(rad);
            const y = centerY + (orbit.radiusY + waveOffset) * Math.sin(rad) + driftOffset * Math.cos(rad);
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            const depth = Math.max(0, Math.min(1, (y - (centerY - orbit.radiusY)) / (orbit.radiusY * 2)));
            const scale = 0.88 + (depth * 0.16);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.style.opacity = 0.76 + (depth * 0.24);
            el.style.zIndex = Math.round(2 + depth * 4);
        });
        requestAnimationFrame(updatePositions);
    }
    updatePositions();
}

// ============================================================
// الكتابة التلقائية
// ============================================================
function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;
    
    const phrases = [
        "مطور ويب Front-End",
        "مصمم جرافيك",
        "خبير مونتاج فيديو",
        "متخصص ذكاء اصطناعي",
        "مدير حملات اعلانية",
        "مدير سوشيال ميديا",
        "مقدم حلول ابتكاريه لمشروعك",
        "استشاري",
    ];
    
    let idx = 0, charIdx = 0, isDeleting = false;
    let timeoutId = null;
    
    function type() {
        const current = phrases[idx];
        
        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 40);
            } else {
                isDeleting = false;
                idx = (idx + 1) % phrases.length;
                timeoutId = setTimeout(type, 300);
            }
        } else {
            if (charIdx < current.length) {
                charIdx++;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 70);
            } else {
                isDeleting = true;
                timeoutId = setTimeout(type, 2200);
            }
        }
    }
    
    type();
    
    // إيقاف عند مغادرة الصفحة (تحسين الأداء)
    window.addEventListener('beforeunload', () => {
        if (timeoutId) clearTimeout(timeoutId);
    });
}

// ============================================================
// عداد الزيارات
// ============================================================
function initVisitCounter() {
    let count = parseInt(localStorage.getItem('afm_visits') || '0') + 1;
    localStorage.setItem('afm_visits', String(count));
    const el = document.getElementById('visitCount');
    if (el) el.textContent = count;
}

// ============================================================
// شات بوت - إرسال إلى البريد الإلكتروني فقط
// ============================================================
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle');
    const windowEl = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const container = document.getElementById('chatbot');
    const hint = document.getElementById('chatbotHint');
    const suggestionButtons = document.querySelectorAll('.chatbot-suggestion');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messages = document.getElementById('chatMessages');

    if (!toggle || !windowEl) return;

    let chatState = 'idle';
    let userData = { name: '', phone: '', message: '' };

    function startConversation() {
        if (chatState === 'idle') {
            setTimeout(() => {
                addMessage('👋 مرحباً بك في شات Abdel Fdil Mohamed!', 'bot');
                setTimeout(() => {
                    addMessage('📝 أرجو منك إدخال البيانات التالية:', 'bot');
                    setTimeout(() => {
                        addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                        chatState = 'asking_name';
                    }, 600);
                }, 600);
            }, 500);
        }
    }

    toggle.addEventListener('click', () => {
        const isHidden = windowEl.style.display === 'none' || windowEl.style.display === '';
        windowEl.style.display = isHidden ? 'flex' : 'none';
        container?.classList.toggle('chat-open', isHidden);
        document.getElementById('backToTop')?.classList.toggle('chat-open', isHidden);
        toggle.setAttribute('aria-label', isHidden ? 'إغلاق الدردشة' : 'فتح الدردشة');
        if (isHidden && (chatState === 'idle' || chatState === 'done')) {
            resetChat();
            setTimeout(startConversation, 300);
        }
    });

    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.chatOpen === 'true') {
                if (windowEl.style.display === 'none' || windowEl.style.display === '') {
                    toggle.click();
                }
                return;
            }

            const target = button.dataset.chatTarget;
            if (target) {
                container?.classList.add('hint-dismissed');
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let hintDismissed = false;
    window.addEventListener('scroll', () => {
        if (!hintDismissed && window.scrollY > 40) {
            hintDismissed = true;
            container?.classList.add('hint-dismissed');
        }
    }, { passive: true });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            windowEl.style.display = 'none';
            container?.classList.remove('chat-open');
            document.getElementById('backToTop')?.classList.remove('chat-open');
            toggle.setAttribute('aria-label', 'فتح الدردشة');
        });
    }

    function resetChat() {
        chatState = 'idle';
        userData = { name: '', phone: '', message: '' };
        if (messages) {
            messages.innerHTML = `
                <div class="chat-message bot">
                    <div class="chat-bubble">👋 مرحباً! أنا مساعدك الذكي.</div>
                </div>
            `;
        }
    }

    function addMessage(text, sender) {
        if (!messages) return;
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        div.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        hideTyping();
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot typing-indicator-container';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="chat-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function sendToEmail(name, phone, message) {
    // إعداد البيانات المرسلة إلى EmailJS
    const templateParams = {
        from_name: name,
        from_phone: phone,
        message: message,
        to_email: 'abdelfdilmohamed@gmail.com',
        date: new Date().toLocaleString('ar-EG'),
        time: new Date().toLocaleTimeString('ar-EG')
    };

    // الإرسال التلقائي عبر EmailJS
    emailjs.send('service_px38t6e', 'template_26ll7mc', templateParams)
        .then(function(response) {
            console.log('✅ تم إرسال البريد الإلكتروني بنجاح!', response.status, response.text);
        })
        .catch(function(error) {
            console.error('❌ فشل إرسال البريد الإلكتروني:', error);
        });
}

    function handleUserMessage(text) {
        const trimmed = text.trim();

        switch (chatState) {
            case 'asking_name':
                if (trimmed.length < 2) {
                    addMessage('❌ يرجى إدخال اسم صحيح (على الأقل حرفين)', 'bot');
                    return;
                }
                userData.name = trimmed;
                chatState = 'asking_phone';
                addMessage(`✅ تم حفظ الاسم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('📱 **يرجى إدخال رقم التواصل واتساب(11 رقم):**', 'bot');
                }, 500);
                break;

            case 'asking_phone':
                const phoneRegex = /^01[0-9]{9}$/;
                if (!phoneRegex.test(trimmed)) {
                    addMessage('❌ يرجى إدخال رقم هاتف صحيح مكون من 11 رقم (مثال: 01006153136)', 'bot');
                    return;
                }
                userData.phone = trimmed;
                chatState = 'asking_message';
                addMessage(`✅ تم حفظ الرقم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('✍️ **الرجاء كتابة استفسارك أو طلبك:**', 'bot');
                }, 500);
                break;

            case 'asking_message':
                if (trimmed.length < 3) {
                    addMessage('❌ يرجى كتابة استفسارك بشكل أوضح (على الأقل 3 أحرف)', 'bot');
                    return;
                }
                userData.message = trimmed;
                chatState = 'done';
                addMessage(`✅ تم حفظ استفسارك: **${trimmed}**`, 'bot');

                setTimeout(() => {
                    addMessage('📧 جاري إرسال بياناتك إلى البريد الإلكتروني...', 'bot');
                    showTyping();

                    setTimeout(() => {
                        hideTyping();
                        sendToEmail(userData.name, userData.phone, userData.message);
                        addMessage('✅ **تم إرسال بياناتك إلى البريد الإلكتروني!**', 'bot');
                        addMessage('📨 سيتم التواصل معك قريباً.', 'bot');
                        addMessage('💡 يمكنك كتابة "بداية" لبدء محادثة جديدة.', 'bot');

                        setTimeout(() => {
                            chatState = 'idle';
                            userData = { name: '', phone: '', message: '' };
                        }, 3000);
                    }, 1500);
                }, 600);
                break;

            case 'done':
            case 'idle':
            default:
                const lower = trimmed.toLowerCase();
                if (lower.includes('بداية') || lower.includes('start') || lower.includes('new')) {
                    resetChat();
                    setTimeout(() => {
                        addMessage('🔄 تم بدء محادثة جديدة!', 'bot');
                        setTimeout(() => {
                            addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                            chatState = 'asking_name';
                        }, 500);
                    }, 400);
                } else if (lower.includes('مساعدة') || lower.includes('help')) {
                    addMessage('📌 **الأوامر المتاحة:**\n- اكتب "بداية" لبدء محادثة جديدة\n- اكتب "مساعدة" لعرض هذه الرسالة', 'bot');
                } else {
                    addMessage('📝 يرجى كتابة "بداية" لبدء محادثة جديدة أو "مساعدة" لعرض الأوامر.', 'bot');
                }
                break;
        }
    }

    async function sendChat() {
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        handleUserMessage(text);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') sendChat();
        });
    }
}

// ============================================================
// دوال المشاريع - مع فلتر افتراضي لتصميم جرافيك وعرض 3 مشاريع فقط
// ============================================================
let currentCategory = 'تصميم جرافيك';
const PROJECTS_PER_PAGE = 12;
let isShowingAll = false;

function filterPortfolio(category) {
    currentCategory = category;
    const cards = document.querySelectorAll('.portfolio-card');
    let totalInCategory = 0;

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            totalInCategory++;
        }
    });

    const maxToShow = isShowingAll ? totalInCategory : Math.min(PROJECTS_PER_PAGE, totalInCategory);
    let shownCount = 0;

    const noProjectsMsg = document.getElementById('noProjectsMessage');
    if (noProjectsMsg) noProjectsMsg.remove();

    if (totalInCategory === 0) {
        cards.forEach(card => {
            card.style.display = 'none';
        });

        const portfolioGrid = document.getElementById('portfolioGrid');
        if (portfolioGrid) {
            const msgDiv = document.createElement('div');
            msgDiv.id = 'noProjectsMessage';
            msgDiv.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                width: 100%;
                grid-column: 1 / -1;
            `;
            msgDiv.innerHTML = `
                <div style="
                    background: var(--bg-card);
                    border-radius: 32px;
                    padding: 3rem 2rem;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.1);
                    max-width: 500px;
                    margin: 0 auto;
                ">
                    <i class="fas fa-folder-open" style="font-size: 4rem; color: var(--accent); margin-bottom: 1rem; opacity: 0.6;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">لا توجد مشاريع</h3>
                    <p style="color: var(--text-secondary);">لا يوجد مشاريع في فئة "<strong>${category}</strong>" حالياً</p>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">يمكنك تصفح الفئات الأخرى</p>
                </div>
            `;
            portfolioGrid.appendChild(msgDiv);
        }

        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none';
        }

        console.log(`📂 لا توجد مشاريع في فئة: ${category}`);
        return;
    }

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            if (shownCount < maxToShow) {
                card.style.display = 'block';
                shownCount++;
            } else {
                card.style.display = 'none';
            }
        } else {
            card.style.display = 'none';
        }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreContainer && loadMoreBtn) {
        if (totalInCategory > PROJECTS_PER_PAGE) {
            loadMoreContainer.style.display = 'block';

            if (isShowingAll) {
                loadMoreBtn.innerHTML = `<i class="fas fa-minus"></i> عرض أقل`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = false;
                    filterPortfolio(category);
                };
            } else {
                const remaining = totalInCategory - shownCount;
                loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> عرض ${remaining} مشاريع أخرى`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = true;
                    filterPortfolio(category);
                };
            }
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    console.log(`📂 عرض ${shownCount} من ${totalInCategory} مشروع في فئة: ${category}`);
}

// تهيئة أزرار التصفية
function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const category = this.dataset.category;
            isShowingAll = false;
            filterPortfolio(category);
        });
    });

    const defaultBtn = document.querySelector('.filter-btn[data-category="تصميم جرافيك"]');
    if (defaultBtn) {
        setTimeout(() => {
            defaultBtn.click();
        }, 100);
    } else {
        setTimeout(() => {
            filterPortfolio('تصميم جرافيك');
        }, 100);
    }
}

// تهيئة زر عرض المزيد
function initLoadMoreButton() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        console.log('✅ زر عرض المزيد جاهز');
    }
}

// ============================================================
// دالة initProjectCards
// ============================================================
function initProjectCards() {
    document.querySelectorAll('.portfolio-card').forEach(card => {
        if (!card.querySelector('.portfolio-share-btn')) {
            const shareBtn = document.createElement('button');
            shareBtn.className = 'portfolio-share-btn';
            shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareBtn.setAttribute('aria-label', 'مشاركة المشروع');
            shareBtn.title = 'مشاركة المشروع';
            const imgDiv = card.querySelector('.portfolio-img');
            if (imgDiv) {
                imgDiv.appendChild(shareBtn);
            }

            shareBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const projectData = {
                    id: card.dataset.id || card.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                    title: card.dataset.title || card.querySelector('h3')?.textContent || 'مشروع',
                    desc: card.dataset.desc || card.querySelector('p')?.textContent || 'لا يوجد وصف',
                    category: card.dataset.category || card.querySelector('.portfolio-tags span')?.textContent || 'عام',
                    link: card.dataset.link || '#',
                    img: card.dataset.img || card.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
                };
                openShareModalWithVisit(projectData);
            });
        }

        card.addEventListener('click', function(e) {
            if (e.target.closest('.portfolio-share-btn')) return;
            if (e.target.closest('a')) return;
            const projectData = {
                id: this.dataset.id || this.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                title: this.dataset.title || this.querySelector('h3')?.textContent || 'مشروع',
                desc: this.dataset.desc || this.querySelector('p')?.textContent || 'لا يوجد وصف',
                category: this.dataset.category || this.querySelector('.portfolio-tags span')?.textContent || 'عام',
                link: this.dataset.link || '#',
                img: this.dataset.img || this.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
            };
            openProjectModal(projectData);
        });
    });
}

// ============================================================
// معالج زر المشاركة
// ============================================================
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.portfolio-share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const shareLink = this.dataset.shareLink || window.location.href;
            const shareTitle = this.dataset.shareTitle || 'مشروع';
            openShareModalWithLink(shareLink, shareTitle);
        });
    });
}

// دالة فتح مودال المشاركة مع رابط مخصص
function openShareModalWithLink(shareLink, shareTitle) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = shareTitle || 'مشروع';

    const shareUrl = shareLink || window.location.href;
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle || 'مشروع');

    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const projectId = shareTitle.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

document.addEventListener('DOMContentLoaded', function() {
    initShareButtons();
});

// ============================================================
// مودال المشاركة وعداد الزيارات
// ============================================================
function openShareModal(projectData) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = projectData.title || 'مشروع';

    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const shareUrl = window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(projectId);
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(projectData.title || 'مشروع');
    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

function incrementProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    data[projectId] = (data[projectId] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
    return data[projectId];
}

function openShareModalWithVisit(projectData) {
    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    incrementProjectVisits(projectId);
    openShareModal(projectData);
}

// ============================================================
// دالة openProjectModal
// ============================================================
function openProjectModal(projectData) {
    const modal = document.getElementById('projectModal');
    const img = document.getElementById('projectModalImage');
    const category = document.getElementById('projectModalCategory');
    const title = document.getElementById('projectModalTitle');
    const desc = document.getElementById('projectModalDesc');
    const link = document.getElementById('projectModalLink');

    if (!modal) return;
    if (img) { img.src = projectData.img || 'img/default-project.jpg'; img.alt = projectData.title || 'مشروع'; }
    if (category) category.textContent = projectData.category || 'عام';
    if (title) title.textContent = projectData.title || 'مشروع';
    if (desc) desc.textContent = projectData.desc || 'لا يوجد وصف';
    if (link) {
        link.href = projectData.link || '#';
        link.style.display = (projectData.link && projectData.link !== '#') ? 'inline-flex' : 'none';
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// ====== دوال آراء العملاء مع Supabase ======
// ============================================================

// جلب الآراء من Supabase
async function loadReviewsFromSupabase() {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            loadReviewsFromLocalStorage();
            return;
        }

        console.log('🔄 جلب الآراء من Supabase...');

        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('❌ خطأ في Supabase:', error);
            loadReviewsFromLocalStorage();
            return;
        }

        if (data && data.length > 0) {
            console.log(`✅ تم جلب ${data.length} رأي من Supabase`);
            reviews = data.map(r => ({
                id: r.id,
                name: r.name,
                role: r.role || 'عميل',
                text: r.text,
                stars: r.stars || 5,
                avatar: r.avatar || r.name.charAt(0),
                created_at: r.created_at
            }));
            renderReviews();
        } else {
            console.log('📦 لا توجد آراء في Supabase، نتحقق من localStorage');
            loadReviewsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ خطأ في جلب الآراء:', error);
        loadReviewsFromLocalStorage();
    }
}

// تحميل من localStorage
function loadReviewsFromLocalStorage() {
    const saved = localStorage.getItem('afm_reviews');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.length) {
                reviews = parsed;
                renderReviews();
                console.log(`📦 تم تحميل ${reviews.length} رأي من localStorage`);
            }
        } catch (e) {
            console.error('❌ خطأ في localStorage:', e);
        }
    }
}

// إضافة رأي جديد إلى Supabase
async function addReviewToSupabase(name, role, text, stars) {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            saveReviewLocally(name, role, text, stars);
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name,
            role: role || 'عميل',
            text: text,
            stars: stars || 5,
            avatar: name.charAt(0)
        };

        console.log('📤 إضافة رأي إلى Supabase...', newReview);

        const { data, error } = await supabaseClient
            .from('reviews')
            .insert([{
                id: newReview.id,
                name: newReview.name,
                role: newReview.role,
                text: newReview.text,
                stars: newReview.stars,
                avatar: newReview.avatar
            }])
            .select();

        if (error) {
           
            saveReviewLocally(name, role, text, stars);
            return;
        }

        

        reviews.unshift(newReview);
        renderReviews();
        localStorage.setItem('afm_reviews', JSON.stringify(reviews));
        showToast('✅ تم إضافة رأيك بنجاح!');

    } catch (error) {
        
        saveReviewLocally(name, role, text, stars);
    }
}

// ==========================================
//   عرض آراء العملاء
// ==========================================
function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem;width:100%;color:var(--text-secondary)">لا توجد آراء حالياً، كن أول من يضيف رأيه!</div>`;
        initTestimonialsSlider();
        return;
    }

    reviews.forEach(r => grid.appendChild(createReviewCard(r, true)));
    initTestimonialsSlider();

    if (window.AOS) AOS.refresh();
    console.log(`✅ عرض جميع الآراء: ${reviews.length}`);
}

function initTestimonialsSlider() {
    const track = document.getElementById('testimonialsGrid');
    if (!track) return;

    const slider = track.closest('.testimonials-slider');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsContainer = slider?.querySelector('.testimonials-dots');
    const nextBtn = slider?.querySelector('.testimonials-next');
    const prevBtn = slider?.querySelector('.testimonials-prev');
    if (!slider || !dotsContainer) return;

    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `الانتقال إلى الرأي ${index + 1}`);
        dot.addEventListener('click', () => scrollToReview(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
    let currentIndex = 0;

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToReview(index) {
        if (index < 0 || index >= cards.length) return;
        const cardRect = cards[index].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(index);
    }

    if (nextBtn) {
        nextBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex + 1) % cards.length)
            : null;
    }
    if (prevBtn) {
        prevBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex - 1 + cards.length) % cards.length)
            : null;
    }

    let scrollTimeout;
    track.onscroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    };

    slider.querySelector('.testimonials-controls').style.display =
        cards.length > 1 ? '' : 'none';
    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.testimonialsAutoplayTimer) {
            clearInterval(window.testimonialsAutoplayTimer);
        }

        let paused = false;
        slider.addEventListener('mouseenter', () => { paused = true; });
        slider.addEventListener('mouseleave', () => { paused = false; });
        slider.addEventListener('focusin', () => { paused = true; });
        slider.addEventListener('focusout', () => { paused = false; });
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.testimonialsAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToReview((currentIndex + 1) % cards.length);
            }
        }, 4200);
    }
}

// ==========================================
//   إنشاء بطاقة رأي
// ==========================================
function createReviewCard(r, useAOS) {
    const card = document.createElement('div');
    card.className = 'testimonial-card saved-review';
    if (useAOS) card.setAttribute('data-aos', 'zoom-in');

    const stars = Array(5).fill().map((_, i) =>
        `<i class="fas fa-star" style="color:${i < r.stars ? '#fbbf24' : 'var(--border-light)'}"></i>`
    ).join('');

    card.innerHTML = `
        <div class="stars">${stars}</div>
        <p class="testimonial-text">${escapeHtml(r.text)}</p>
        <div class="client-info">
            <div class="client-avatar">${r.avatar || escapeHtml(r.name.charAt(0))}</div>
            <div>
                <div class="client-name"><i class="fas fa-user"></i> ${escapeHtml(r.name)}</div>
                <div class="client-title">${escapeHtml(r.role || "عميل")}</div>
            </div>
        </div>
    `;
    return card;
}

// حماية من XSS
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================
// ====== التهيئة العامة ======
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 بدء تهيئة الموقع...');
    initCustomCursor();
    initProInteractions();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('تعذر تسجيل Service Worker:', error);
        });
    }

    AOS.init({ duration: 800, once: true, easing: 'ease-out' });

    renderSkills();
    fetchBlogPosts();
    initRotatingSkills();
    initTyping();
    initVisitCounter();
    initChatbot();
    initProjectCards();
    initFilterButtons();

    loadReviewsFromSupabase();

    // القائمة المتنقلة
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileMenuClose');
    const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('open');
        document.body.classList.remove('mobile-menu-open');
    };
    const openMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.add('open');
        document.body.classList.add('mobile-menu-open');
    };
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', openMobileMenu);
    }
    const mobileMenuTrigger = document.getElementById('mobileMenuTrigger');
    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener('click', openMobileMenu);
    }
    if (mobileClose && mobileMenu) {
        mobileClose.addEventListener('click', closeMobileMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    if (mobileMenuBackdrop) {
        mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    // تبديل الثيم
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('light');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('light')) {
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
        });
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            const icon = themeBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }

    // شريط التقدم
    const progressBar = document.getElementById('progressBar');
    const scrollFill = document.getElementById('scrollFill');
    const backToTop = document.getElementById('backToTop');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function () {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
        if (progressBar) progressBar.style.width = progress + '%';
        if (scrollFill) scrollFill.style.height = progress + '%';
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
    window.dispatchEvent(new Event('scroll'));

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
    const navSections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visibleEntry) return;

            navLinks.forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });

            document.querySelectorAll('.mobile-app-link[href^="#"]').forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0.05, 0.25, 0.5]
        });

        navSections.forEach(section => navObserver.observe(section));
    }

    // بقعة الضوء
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        document.addEventListener('mousemove', function (e) {
            const x = (e.clientX / window.innerWidth) * 100;
            const y = (e.clientY / window.innerHeight) * 100;
            spotlight.style.setProperty('--x', x + '%');
            spotlight.style.setProperty('--y', y + '%');
        });
    }

    // أزرار السيرة الذاتية
    const cvHeaderBtn = document.getElementById('cvHeaderBtn');
    const cvMobileBtn = document.getElementById('cvMobileBtn');
    const cvModal = document.getElementById('cvModal');
    if (cvHeaderBtn && cvModal) {
        cvHeaderBtn.addEventListener('click', () => { cvModal.style.display = 'flex'; });
    }
    if (cvMobileBtn && cvModal) {
        cvMobileBtn.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.remove('open');
            document.body.classList.remove('mobile-menu-open');
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // مودال طلب الخدمة
    const serviceModal = document.getElementById('serviceModal');
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        document.querySelectorAll('.request-btn').forEach(btn => {
            const serviceName = btn.dataset.service;
            if (serviceName) {
                const opt = document.createElement('option');
                opt.value = serviceName;
                opt.textContent = serviceName;
                serviceSelect.appendChild(opt);
            }
        });
    }

    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }
    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }

    const serviceNextBtn = document.getElementById('serviceNextBtn');
    if (serviceNextBtn && serviceModal) {
        serviceNextBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            if (!name || !phone || phone.length !== 11) {
                showToast('❌ الاسم ورقم الواتساب (11 رقم) مطلوبان');
                return;
            }
            selectedService = serviceSelect ? serviceSelect.value : '';
            serviceModal.style.display = 'none';
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'flex';
        });
    }

    // مودال الدفع
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function () {
            paymentMethod = this.value;
        });
    });

    const paymentConfirmBtn = document.getElementById('paymentConfirmBtn');
    if (paymentConfirmBtn) {
        paymentConfirmBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            const paymentText = paymentMethod === 'فودافون كاش' ? 'رقم فودافون كاش: 01006153136' :
                paymentMethod === 'إنستا باي' ? 'رقم إنستا باي: 01006153136' : 'الدفع نقداً عند التسليم';
            const msg = `طلب خدمة جديد:\nالاسم: ${name}\nرقم الواتساب: ${phone}\nالخدمة: ${selectedService}\nطريقة الدفع: ${paymentMethod}\n${paymentText}`;
            window.open(`https://wa.me/201006153136?text=${encodeURIComponent(msg)}`, '_blank');
            showToast('✅ تم إرسال طلبك بنجاح!');
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'none';
        });
    }

    // نموذج التواصل مع EmailJS
    (function loadEmailJS() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
        };
        document.head.appendChild(script);
    })();

    function initForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const newForm = contactForm.cloneNode(true);
        contactForm.parentNode.replaceChild(newForm, contactForm);

        newForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName')?.value?.trim() || '';
            const email = document.getElementById('contactEmail')?.value?.trim() || '';
            const phone = document.getElementById('contactPhone')?.value?.trim() || '';
            const message = document.getElementById('contactMessage')?.value?.trim() || '';

            if (!name || !email || !phone || !message) {
                showToast('⚠️ يرجى ملء جميع الحقول');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
                return;
            }

            if (!/^\d{11}$/.test(phone)) {
                showToast('⚠️ رقم الهاتف يجب أن يكون 11 رقمًا');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
            submitBtn.disabled = true;

            const templateParams = {
                from_name: name,
                from_email: email,
                phone: phone,
                message: message,
                to_email: 'abdelfdilmohamed@gmail.com'
            };

            emailjs.send('service_xo1lm8o', 'template_n4qin0k', templateParams)
                .then(function(response) {
                    showToast('✅ تم إرسال رسالتك بنجاح!');
                    newForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                })
                .catch(function(error) {
                    showToast('❌ حدث خطأ: ' + (error.text || 'حاول مرة أخرى'));
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // إضافة رأي
    const addReviewBtn = document.getElementById('addReviewBtn');
    const reviewForm = document.getElementById('reviewForm');
    const reviewModal = document.getElementById('reviewModal');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    const submitReviewBtn = document.getElementById('submitReviewBtn');
    const closeReviewModal = () => {
        if (!reviewModal) return;
        reviewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addReviewBtn?.focus();
    };

    if (addReviewBtn && reviewForm && reviewModal) {
        addReviewBtn.addEventListener('click', function () {
            reviewModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('reviewName')?.focus();
        });
    }
    if (cancelReviewBtn && reviewModal) {
        cancelReviewBtn.addEventListener('click', function () {
            closeReviewModal();
        });
    }
    if (reviewModal) {
        reviewModal.addEventListener('keydown', function (event) {
            if (event.key !== 'Tab') return;
            const focusableElements = reviewModal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (!firstElement || !lastElement) return;

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });
    }

    document.querySelectorAll('#starRating .fa-star').forEach(star => {
        star.addEventListener('click', function () {
            const val = parseInt(this.dataset.star);
            document.querySelectorAll('#starRating .fa-star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.star) <= val);
            });
        });
    });

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', function () {
            const name = document.getElementById('reviewName')?.value?.trim() || '';
            const role = document.getElementById('reviewRole')?.value?.trim() || 'عميل';
            const text = document.getElementById('reviewText')?.value?.trim() || '';

            if (!name || !text) {
                showToast('❌ الرجاء إدخال الاسم ونص الرأي');
                return;
            }

            const stars = document.querySelectorAll('#starRating .fa-star.active').length || 5;
            addReviewToSupabase(name, role, text, stars);

            const nameInput = document.getElementById('reviewName');
            const roleInput = document.getElementById('reviewRole');
            const textInput = document.getElementById('reviewText');
            if (nameInput) nameInput.value = '';
            if (roleInput) roleInput.value = 'عميل';
            if (textInput) textInput.value = '';
            closeReviewModal();
        });
    }

    // إغلاق المودالات
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                if (this === reviewModal) {
                    closeReviewModal();
                } else {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                if (modal.style.display === 'flex') {
                    if (modal === reviewModal) {
                        closeReviewModal();
                    } else {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                }
            });
        }
    });

    console.log('✅ تم تهيئة الموقع بنجاح!');
});

// ============================================================
// إصلاح زر طلب خدمة في الخدمات
// ============================================================
function initServiceRequestButtons() {
    document.querySelectorAll('.request-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const serviceName = this.dataset.service;
            const serviceModal = document.getElementById('serviceModal');
            const serviceSelect = document.getElementById('serviceSelect');

            if (serviceModal && serviceSelect) {
                if (serviceName) {
                    for (let option of serviceSelect.options) {
                        if (option.value === serviceName) {
                            serviceSelect.value = serviceName;
                            break;
                        }
                    }
                }
                serviceModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    });
}

// إصلاح زر تسجيل مجاني
function initRegisterButton() {
    const registerBtn = document.getElementById('registerBtn');
    const registerModal = document.getElementById('registerModal');

    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function () {
            registerModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

// إصلاح زر طلب خدمة الرئيسي
function initMainServiceRequestButtons() {
    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    const serviceModal = document.getElementById('serviceModal');

    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

initServiceRequestButtons();
initMainServiceRequestButtons();
initRegisterButton();

// سلايدر قسم الخدمات
document.addEventListener('DOMContentLoaded', function () {
    const track = document.getElementById('servicesGrid');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!cards.length || !dotsContainer) return;

    let currentIndex = 0;
    dotsContainer.innerHTML = '';

    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `الانتقال للخدمة ${index + 1}`);
        dot.setAttribute('role', 'tab');
        dot.addEventListener('click', () => scrollToCard(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToCard(index) {
        if (!cards.length) return;
        const wrappedIndex = (index + cards.length) % cards.length;
        const cardRect = cards[wrappedIndex].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = wrappedIndex;
        updateDots(wrappedIndex);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            scrollToCard(currentIndex + 1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            scrollToCard(currentIndex - 1);
        });
    }

    let scrollTimeout;
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    });

    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.servicesAutoplayTimer) {
            clearInterval(window.servicesAutoplayTimer);
        }

        const slider = track.closest('.services-slider');
        let paused = false;
        if (slider) {
            slider.addEventListener('mouseenter', () => { paused = true; });
            slider.addEventListener('mouseleave', () => { paused = false; });
            slider.addEventListener('focusin', () => { paused = true; });
            slider.addEventListener('focusout', () => { paused = false; });
        }
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.servicesAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToCard((currentIndex + 1) % cards.length);
            }
        }, 3800);
    }
});

// ============================================================
// دالة إرسال بيانات التسجيل
// ============================================================
function sendRegistrationData(data) {
    const typeText = data.type === 'طالب' ? 'طالب جديد' : 'معلم جديد';
    const subject = encodeURIComponent(`تسجيل ${typeText} - Abdel Fdil Mohamed`);

    let body = `📝 طلب تسجيل جديد في Abdel Fdil Mohamed\n\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    body += `📋 نوع التسجيل: ${data.type}\n`;
    body += `👤 الاسم الكامل: ${data.name}\n`;
    body += `🌍 الدولة: ${data.country}\n`;
    body += `📱 رقم الهاتف: ${data.phone}\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (data.type === 'طالب') {
        body += `📚 المجال المطلوب: ${data.field}\n`;
    } else {
        body += `📋 بيانات المعلم:\n`;
        body += `💼 المهنة: ${data.profession || 'غير محدد'}\n`;
        body += `⭐ الخبرة: ${data.experience || 'غير محدد'}\n`;
        body += `🏢 العمل السابق: ${data.previousWork || 'غير محدد'}\n`;
        if (data.cvLink) {
            body += `🔗 رابط السيرة الذاتية: ${data.cvLink}\n`;
        }
    }

    body += `\n📅 تاريخ التسجيل: ${new Date().toLocaleString('ar-EG')}`;

    window.location.href = `mailto:abdelfdilmohamed@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    showToast('✅ تم إرسال طلب التسجيل بنجاح!');

    document.getElementById('registerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// تهيئة قائمة الدول
// ============================================================
function initCountryLists() {
    const countries = [
        { code: '+20', name: '🇪🇬 مصر' },
        { code: '+966', name: '🇸🇦 السعودية' },
        { code: '+971', name: '🇦🇪 الإمارات' },
        { code: '+974', name: '🇶🇦 قطر' },
        { code: '+965', name: '🇰🇼 الكويت' },
        { code: '+968', name: '🇴🇲 عُمان' },
        { code: '+973', name: '🇧🇭 البحرين' },
        { code: '+962', name: '🇯🇴 الأردن' },
        { code: '+961', name: '🇱🇧 لبنان' },
        { code: '+963', name: '🇸🇾 سوريا' },
        { code: '+970', name: '🇵🇸 فلسطين' },
        { code: '+218', name: '🇱🇾 ليبيا' },
        { code: '+216', name: '🇹🇳 تونس' },
        { code: '+213', name: '🇩🇿 الجزائر' },
        { code: '+212', name: '🇲🇦 المغرب' },
        { code: '+222', name: '🇲🇷 موريتانيا' },
        { code: '+249', name: '🇸🇩 السودان' },
        { code: '+252', name: '🇸🇴 الصومال' },
        { code: '+967', name: '🇾🇪 اليمن' },
        { code: '+964', name: '🇮🇶 العراق' },
    ];

    const countrySelect = document.getElementById('regCountry');
    if (countrySelect) {
        countrySelect.innerHTML = '<option value="">-- اختر الدولة --</option>';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
    }

    const phoneCountrySelect = document.getElementById('regPhoneCountry');
    if (phoneCountrySelect) {
        phoneCountrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = c.code;
            phoneCountrySelect.appendChild(opt);
        });
        phoneCountrySelect.value = '+20';
    }
}

// ============================================================
// حل مشكلة التنقل بين الطالب والمعلم في التسجيل
// ============================================================
function initRegisterTypeToggle() {
    const typeBtns = document.querySelectorAll('.type-btn');
    const regNameField = document.getElementById('regNameField');
    const regCountryField = document.getElementById('regCountryField');
    const regPhoneField = document.getElementById('regPhoneField');
    const regFieldContainer = document.getElementById('regFieldContainer');
    const regProfessionField = document.getElementById('regProfessionField');
    const regExperienceField = document.getElementById('regExperienceField');
    const regCvField = document.getElementById('regCvField');
    const regPreviousWorkField = document.getElementById('regPreviousWorkField');

    const teacherFields = [regProfessionField, regExperienceField, regCvField, regPreviousWorkField];
    const studentFields = [regFieldContainer];
    const commonFields = [regNameField, regCountryField, regPhoneField];

    function updateFields(type) {
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        studentFields.forEach(field => {
            if (field) {
                field.style.display = type === 'طالب' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        teacherFields.forEach(field => {
            if (field) {
                field.style.display = type === 'معلم' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        commonFields.forEach(field => {
            if (field) {
                field.style.display = 'flex';
                field.style.flexDirection = 'column';
            }
        });

        window.registerType = type;

        document.querySelectorAll('.field-error').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.register-field').forEach(el => {
            el.classList.remove('error');
        });
    }

    typeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            updateFields(this.dataset.type);
        });
    });

    updateFields('طالب');
}

// ============================================================
// تهيئة تقديم النموذج
// ============================================================
function initRegisterSubmit() {
    const submitBtn = document.getElementById('regSubmitBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const type = window.registerType || 'طالب';
            const name = document.getElementById('regName')?.value?.trim() || '';
            const country = document.getElementById('regCountry')?.value || '';
            const phoneCountry = document.getElementById('regPhoneCountry')?.value || '';
            const phoneLocal = document.getElementById('regPhoneLocal')?.value?.trim() || '';

            let isValid = true;

            if (!name) {
                showFieldError('regNameError', 'الاسم مطلوب');
                document.getElementById('regNameField')?.classList.add('error');
                isValid = false;
            }

            if (!country) {
                showFieldError('regCountryError', 'الدولة مطلوبة');
                document.getElementById('regCountryField')?.classList.add('error');
                isValid = false;
            }

            if (!phoneLocal || phoneLocal.length < 8) {
                showFieldError('regPhoneError', 'رقم الهاتف مطلوب');
                document.getElementById('regPhoneField')?.classList.add('error');
                isValid = false;
            }

            if (type === 'طالب') {
                const field = document.getElementById('regField')?.value || '';
                if (!field) {
                    showFieldError('regFieldError', 'المجال مطلوب');
                    document.getElementById('regFieldContainer')?.classList.add('error');
                    isValid = false;
                }
            } else if (type === 'معلم') {
                const profession = document.getElementById('regProfession')?.value?.trim() || '';
                const experience = document.getElementById('regExperience')?.value?.trim() || '';
                const cvLink = document.getElementById('regCvLink')?.value?.trim() || '';

                if (!profession) {
                    showFieldError('regProfessionError', 'المهنة مطلوبة');
                    document.getElementById('regProfessionField')?.classList.add('error');
                    isValid = false;
                }

                if (!experience) {
                    showFieldError('regExperienceError', 'الخبرة مطلوبة');
                    document.getElementById('regExperienceField')?.classList.add('error');
                    isValid = false;
                }

                if (!cvLink) {
                    showFieldError('regCvError', 'إدخال رابط السيرة الذاتية');
                    document.getElementById('regCvField')?.classList.add('error');
                    isValid = false;
                }
            }

            if (!isValid) {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            const formData = {
                type: type,
                name: name,
                country: country,
                phone: phoneCountry + phoneLocal,
                field: type === 'طالب' ? document.getElementById('regField')?.value : '',
                profession: type === 'معلم' ? document.getElementById('regProfession')?.value?.trim() : '',
                experience: type === 'معلم' ? document.getElementById('regExperience')?.value?.trim() : '',
                cvLink: type === 'معلم' ? document.getElementById('regCvLink')?.value?.trim() : '',
                previousWork: type === 'معلم' ? document.getElementById('regPreviousWork')?.value?.trim() : '',
            };

            sendRegistrationData(formData);
        });
    }
}

function showFieldError(errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// تهيئة التسجيل
initCountryLists();
initRegisterTypeToggle();
initRegisterSubmit();

// ============================================================
// دوال مودال استكشاف الكورسات
// ============================================================
function openCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function initCoursesButton() {
    const btn = document.querySelector('.platform-card .btn');
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openCoursesModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCoursesModal();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCoursesModal();
        }
    });
});

initCoursesButton();

// ============================================================
// تهيئة قسم About - العدّاد المتحرك
// ============================================================
function initAboutCounters() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const statNumbers = aboutSection.querySelectorAll('.about-stat-number');

    const animateNumber = (el, target, duration = 1800) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            el.textContent = current + '+';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + '+';
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statNumbers.forEach(el => {
                    const target = parseInt(el.dataset.target) || 0;
                    animateNumber(el, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

document.addEventListener('DOMContentLoaded', function () {
    initAboutCounters();
});





// اكواد الحمايه 

(function() {
    'use strict';

    // ============ 1. منع القائمة اليمنى (Right Click) ============
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 2. منع اختصارات لوحة المفاتيح الخطيرة ============
    document.addEventListener('keydown', function(e) {
        // F12 - أدوات المطور
        if (e.key === 'F12' || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I / J / C - أدوات المطور
        if (e.ctrlKey && e.shiftKey && ['I','J','C','i','j','c'].includes(e.key)) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U - عرض المصدر
        if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S - حفظ الصفحة
        if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A - تحديد الكل
        if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P - طباعة
        if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+C - نسخ
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+K - console في Firefox
        if (e.ctrlKey && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            return false;
        }
    });

    // ============ 3. منع النسخ ============
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 4. منع القص ============
    document.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 5. منع تحديد النص ============
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 6. منع سحب الصور ============
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
            return false;
        }
    });

    // ============ 7. منع الطباعة ============
    window.addEventListener('beforeprint', function(e) {
        e.preventDefault();
        document.body.innerHTML = '';
        return false;
    });

    // ============ 8. كشف أدوات المطور ============
    let devtoolsOpen = false;
    
    function detectDevTools() {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        
        if (widthDiff > threshold || heightDiff > threshold) {
            if (!devtoolsOpen) {
                devtoolsOpen = true;
                // خيارات: حذف المحتوى، تحويل الصفحة، أو إظهار تحذير
                document.body.innerHTML = 
                    '<div style="display:flex;justify-content:center;align-items:center;' +
                    'height:100vh;font-family:sans-serif;background:#000;color:#fff;' +
                    'text-align:center;font-size:24px;">' +
                    '⚠️ تم اكتشاف أدوات المطور<br>أغلقها لإكمال التصفح</div>';
            }
        } else {
            if (devtoolsOpen) {
                devtoolsOpen = false;
                location.reload();
            }
        }
    }

    setInterval(detectDevTools, 1000);

    // ============ 9. منع تحميل الموقع في iframe ============
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    // ============ 10. منع مشاهدة المصدر عبر عرض الصفحة ============
    if (window.location.protocol === 'view-source:') {
        document.documentElement.innerHTML = '';
    }

    // ============ 11. حماية ملفات JS من التحليل ============
    // إخفاء الدوال عن console
    Object.defineProperty(window, 'console', {
        get: function() {
            return {
                log: function() {},
                warn: function() {},
                error: function() {},
                info: function() {},
                debug: function() {},
                clear: function() {},
                table: function() {},
                dir: function() {}
            };
        }
    });

    // ============ 12. منع التعديل على الصفحة ============
    // يمكن تفعيلها لكنها مزعجة للمستخدم
    document.addEventListener('DOMContentLoaded', function() {
        document.body.setAttribute('oncontextmenu', 'return false');
    });

    // ============ 13. حقوق في الـ Console ============
    const style = 'color:#ff0000;font-size:24px;font-weight:bold;';
    console.log('%cتوقف!', style);
    console.log('%cهذا الموقع محمي. أي محاولة للنسخ أو السرقة تعرضك للمساءلة القانونية.', 
                'color:#ff0000;font-size:14px;');

})();

// معرض المشاريع المتحرك على نمط Dimension
document.addEventListener('DOMContentLoaded', function () {
    const gallery = document.getElementById('dimensionGallery');
    if (!gallery) return;

    const track = document.getElementById('dimensionTrack');
    const list = document.getElementById('dimensionList');
    const projectNav = document.getElementById('dimensionProjectNav');
    const stage = document.getElementById('dimensionStage');
    const sourceCards = Array.from(document.querySelectorAll('.portfolio-card'));
    let activeCategory = 'تصميم جرافيك';
    let activeIndex = 0;
    let visibleProjects = [];
    let wheelLocked = false;

    const getProject = (card) => ({
        title: card.dataset.title || card.querySelector('h3')?.textContent?.trim() || 'مشروع',
        desc: card.dataset.desc || card.querySelector('p')?.textContent?.trim() || '',
        category: card.dataset.category || 'عام',
        link: card.dataset.link || '#',
        img: card.dataset.img || '',
        date: card.dataset.date || ''
    });

    const getCategoryProjects = () =>
        sourceCards
            .filter(card => activeCategory === 'الكل' || card.dataset.category === activeCategory)
            .map(getProject);

    function setCategory(category) {
        activeCategory = category;
        activeIndex = 0;
        visibleProjects = getCategoryProjects();
        if (track.animate) {
            track.animate([
                { opacity: 0, transform: 'translateX(18px)' },
                { opacity: 1, transform: 'translateX(0)' }
            ], { duration: 480, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        document.querySelectorAll('.dimension-category-btn').forEach(button => {
            const isActive = button.dataset.category === category;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        render();
    }

    function render() {
        if (!visibleProjects.length) visibleProjects = getCategoryProjects();
        if (activeIndex >= visibleProjects.length) activeIndex = 0;

        const active = visibleProjects[activeIndex];
        track.innerHTML = '';
        list.innerHTML = '';
        if (projectNav) projectNav.innerHTML = '';

        visibleProjects.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'dimension-card';

            const delta = index - activeIndex;
            if (delta === 0) card.classList.add('is-active');
            else if (delta === 1) card.classList.add('is-next');
            else if (delta === 2) card.classList.add('is-next-2');
            else if (delta === -1) card.classList.add('is-prev');
            else if (delta === -2) card.classList.add('is-prev-2');
            else card.style.visibility = 'hidden';

            card.innerHTML = `<img src="${project.img}" alt="${project.title}" loading="lazy">`;
            card.addEventListener('click', () => {
                if (index === activeIndex) {
                    if (typeof openProjectModal === 'function') openProjectModal(project);
                } else {
                    activeIndex = index;
                    render();
                }
            });
            track.appendChild(card);

            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = project.title.length > 28
                ? project.title.slice(0, 28) + '...'
                : project.title;
            item.classList.toggle('is-active', index === activeIndex);
            item.addEventListener('click', () => {
                activeIndex = index;
                render();
            });
            list.appendChild(item);

            if (projectNav) {
                const navItem = document.createElement('button');
                navItem.type = 'button';
                navItem.className = index === activeIndex ? 'is-active' : '';
                navItem.setAttribute('aria-label', `عرض المشروع ${index + 1}: ${project.title}`);
                navItem.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
                navItem.innerHTML = `<img src="${project.img}" alt="" loading="lazy">`;
                navItem.addEventListener('click', () => {
                    if (index === activeIndex) return;
                    const direction = index > activeIndex ? 1 : -1;
                    const activeCard = track.querySelector('.dimension-card.is-active');
                    if (activeCard) {
                        activeCard.classList.remove('is-active');
                        activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
                    }
                    activeIndex = index;
                    window.setTimeout(() => render(), 220);
                });
                projectNav.appendChild(navItem);
            }
        });

        const indexText = String(activeIndex + 1).padStart(2, '0');
        document.getElementById('dimensionIndex').textContent = indexText;
        const nameElement = document.getElementById('dimensionName');
        const descriptionElement = document.getElementById('dimensionDescription');
        nameElement.textContent = active.title;
        descriptionElement.textContent = active.desc;
        nameElement.setAttribute('aria-live', 'polite');
        descriptionElement.setAttribute('aria-live', 'polite');
        document.getElementById('dimensionCategory').textContent = active.category;
        document.getElementById('dimensionYear').textContent = active.date
            ? active.date.slice(0, 4)
            : '2026';
        document.getElementById('dimensionInfoTitle').textContent = active.title;
        document.getElementById('dimensionInfoCategory').textContent = active.category;

        document.getElementById('dimensionMore').onclick = () => {
            if (typeof openProjectModal === 'function') openProjectModal(active);
        };
        document.getElementById('dimensionVisit').onclick = () => {
            if (active.link && active.link !== '#') window.open(active.link, '_blank', 'noopener');
        };
        document.getElementById('dimensionShare').onclick = () => {
            if (typeof openShareModalWithLink === 'function') {
                openShareModalWithLink(active.link, active.title);
            }
        };
    }

    function move(direction) {
        if (!visibleProjects.length) return;
        const activeCard = track.querySelector('.dimension-card.is-active');
        if (activeCard) {
            activeCard.classList.remove('is-active');
            activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
        }

        track.style.pointerEvents = 'none';
        stage.animate([
            { filter: 'brightness(.78)', transform: `translate3d(${direction * 6}px, 0, 0)` },
            { filter: 'brightness(1)', transform: 'translate3d(0, 0, 0)' }
        ], { duration: 360, easing: 'cubic-bezier(.18,.76,.28,1)' });

        window.setTimeout(() => {
            activeIndex = (activeIndex + direction + visibleProjects.length) % visibleProjects.length;
            track.style.pointerEvents = '';
            render();
        }, 280);
    }

    document.getElementById('dimensionPrev').addEventListener('click', () => move(-1));
    document.getElementById('dimensionNext').addEventListener('click', () => move(1));

    gallery.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
        event.preventDefault();
        wheelLocked = true;
        move(event.deltaY > 0 ? 1 : -1);
        setTimeout(() => { wheelLocked = false; }, 700);
    }, { passive: false });

    gallery.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    gallery.tabIndex = 0;

    let pointerStartX = 0;
    gallery.addEventListener('touchstart', event => {
        pointerStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    }, { passive: true });

    gallery.addEventListener('mousemove', event => {
        const rect = gallery.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
    });
    gallery.addEventListener('mouseleave', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    document.querySelectorAll('.dimension-category-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    window.addEventListener('resize', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    });

    setCategory(activeCategory);

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(item => {
                item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
            });
        });
    });

});

// ============================================================
// الحصول على عميل Supabase
// ============================================================
const supabaseClient = window.supabaseClient;

// ============================================================
// المتغيرات العامة
// ============================================================
let currentFilter = 'تصميم جرافيك';
let visibleProjects = 6;
let reviews = [];
let selectedService = '';
let paymentMethod = 'فودافون كاش';
let registerType = 'طالب';
let regCvFile = null;
let regCvFileData = null;

function initCustomCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'pro-cursor';
    cursor.innerHTML = '<span class="pro-cursor-dot"></span><span class="pro-cursor-ring"></span>';
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const renderCursor = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursor.querySelector('.pro-cursor-ring').style.transform =
            `translate3d(${ringX - mouseX}px, ${ringY - mouseY}px, 0)`;
        requestAnimationFrame(renderCursor);
    };

    document.addEventListener('pointermove', event => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursor.classList.add('visible');

        const interactive = event.target.closest(
            'a, button, input, textarea, select, [role="button"], .chatbot-toggle'
        );
        cursor.classList.toggle('interactive', Boolean(interactive));
    });

    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

    renderCursor();
}

function initProInteractions() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cardSelector = '.service-card, .portfolio-card, .testimonial-card, .account-card, .collab-item, .platform-card, .contact-card';
    document.addEventListener('pointermove', event => {
        const card = event.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
}

// ============================================================
// قسم المهارات - النسخة المحسّنة
// ============================================================

const SKILLS_DATA = [
    { name: "HTML5 & CSS3", icon: "fab fa-html5", level: 100, color: "#e34f26", category: "frontend" },
    { name: "JavaScript (ES6+)", icon: "fab fa-js", level: 92, color: "#f7df1e", category: "frontend" },
    { name: "React.js", icon: "fab fa-react", level: 78, color: "#61dafb", category: "frontend" },
    { name: "Bootstrap", icon: "fab fa-bootstrap", level: 95, color: "#3178c6", category: "frontend" },
    { name: "Python", icon: "fab fa-python", level: 10, color: "#3776ab", category: "frontend" },
    { name: "UI/UX Design", icon: "fas fa-pencil-ruler", level: 95, color: "#a259ff", category: "design" },
    { name: "Graphic Design", icon: "fas fa-paint-brush", level: 98, color: "#45a728", category: "design" },
    { name: "Video Editing", icon: "fas fa-video", level: 95, color: "#ff6b6b", category: "design" },
    { name: "Content Creation", icon: "fas fa-pen-nib", level: 85, color: "#c98012", category: "design" },
    { name: "مطور ويب واجهه اماميه", icon: "fas fa-laptop-code", level: 90, color: "#9dd90f", category: "design" },
    { name: "AI & Machine Learning", icon: "fas fa-brain", level: 99, color: "#7c3aed", category: "ai" },
    { name: "ChatGPT & LLMs", icon: "fas fa-robot", level: 99, color: "#10b981", category: "ai" },
    { name: "Git & GitHub", icon: "fab fa-github", level: 88, color: "#970197", category: "tools" },
    { name: "VS Code", icon: "fas fa-code", level: 95, color: "#007acc", category: "tools" },
    { name: "مدير حملات اعلانيه", icon: "fas fa-bullhorn", level: 85, color: "#f24e1e", category: "tools" },
    { name: "منشئ محتوي", icon: "fas fa-pen", level: 100, color: "#4f009e", category: "tools" },
];

const CATEGORY_NAMES = {
    frontend: 'واجهات أمامية',
    design: 'تصميم وإبداع',
    ai: 'ذكاء اصطناعي',
    tools: 'أدوات'
};

function getLevelText(level) {
    if (level >= 95) return 'خبير';
    if (level >= 85) return 'متقدم';
    if (level >= 70) return 'جيد جداً';
    if (level >= 50) return 'جيد';
    return 'مبتدئ';
}

// عرض المهارات
function renderSkills() {
    const orbit = document.getElementById('skillsOrbit');
    if (!orbit) return;
    const skillCount = document.getElementById('skillsOrbitCount');
    if (skillCount) skillCount.textContent = `${SKILLS_DATA.length} مهارة وتقنية`;

    orbit.innerHTML = SKILLS_DATA.map((skill, index) => {
        const categoryName = CATEGORY_NAMES[skill.category] || 'عام';
        const colorRgb = skill.color.slice(1).match(/.{2}/g)
            ?.map(value => parseInt(value, 16))
            .join(', ') || '66, 214, 197';
        const orbitIndex = index < 8 ? 0 : 1;
        const orbitSlot = index % 8;

        return `
            <div class="skill-satellite"
                 role="listitem"
                 data-orbit="${orbitIndex}"
                 data-slot="${orbitSlot}"
                 style="--skill-color:${skill.color};--skill-color-rgb:${colorRgb}"
                 title="${skill.name} — ${categoryName} · ${skill.level}% · ${getLevelText(skill.level)}">
                <span class="skill-satellite-icon" aria-hidden="true"><i class="${skill.icon}"></i></span>
                 <span class="skill-satellite-name" dir="auto">${skill.name}</span>
            </div>
        `;
    }).join('');

    initSkillsOrbit();
}

function initSkillsOrbit() {
    const field = document.getElementById('skillsOrbitField');
    const satellites = Array.from(document.querySelectorAll('.skill-satellite'));
    if (!field || !satellites.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let orbitTime = 0;
    let previousFrame = 0;
    let animationFrame = 0;
    let isVisible = false;
    let orbitRadiusX = [0, 0];
    let orbitRadiusY = [0, 0];

    const updateOrbitGeometry = () => {
        const width = field.clientWidth;
        const height = field.clientHeight;
        const sidePadding = width < 600 ? width * 0.12 : 92;
        const outerRadiusX = Math.max(68, width / 2 - sidePadding);
        const outerRadiusY = Math.max(130, height / 2 - 60);
        const innerRadiusXScale = Math.max(
            0.62,
            Math.min(0.95, 0.95 - ((width - 300) / 500) * 0.33)
        );
        orbitRadiusX = [outerRadiusX, outerRadiusX * innerRadiusXScale];
        orbitRadiusY = [outerRadiusY, outerRadiusY * 0.62];

        field.style.setProperty('--outer-orbit-width', `${outerRadiusX * 2}px`);
        field.style.setProperty('--outer-orbit-height', `${outerRadiusY * 2}px`);
        field.style.setProperty('--inner-orbit-width', `${orbitRadiusX[1] * 2}px`);
        field.style.setProperty('--inner-orbit-height', `${orbitRadiusY[1] * 2}px`);
    };

    const updatePositions = () => {
        satellites.forEach(satellite => {
            const orbit = Number(satellite.dataset.orbit);
            const slot = Number(satellite.dataset.slot);
            const direction = orbit === 0 ? 1 : -0.72;
            const phase = orbit === 0 ? 0 : Math.PI / 8;
            const angle = slot * (Math.PI / 4) + phase + orbitTime * direction;
            const depth = Math.sin(angle);
            const x = Math.cos(angle) * orbitRadiusX[orbit];
            const y = Math.sin(angle) * orbitRadiusY[orbit];
            const z = depth * 42;
            const scale = 0.88 + ((depth + 1) * 0.06);

            satellite.style.transform =
                `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
            satellite.style.opacity = String(0.58 + ((depth + 1) * 0.21));
            satellite.style.zIndex = String(depth > 0
                ? 18 + Math.round(depth * 4)
                : 5 + Math.round((depth + 1) * 2));
        });
    };

    const animate = timestamp => {
        if (!isVisible || reducedMotion) return;
        if (previousFrame) {
            orbitTime += Math.min((timestamp - previousFrame) / 1000, 0.05) * 0.16;
        }
        previousFrame = timestamp;
        updatePositions();
        animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
        if (reducedMotion || animationFrame) return;
        isVisible = true;
        previousFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
        isVisible = false;
        previousFrame = 0;
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    };

    updateOrbitGeometry();
    updatePositions();
    window.addEventListener('resize', () => {
        updateOrbitGeometry();
        updatePositions();
    }, { passive: true });

    if (reducedMotion) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) startAnimation();
            else stopAnimation();
        }, { threshold: 0.05 });
        observer.observe(field);
    } else {
        startAnimation();
    }
}

// ============================================================
// دوال مساعدة
// ============================================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// عرض المدونة
// ============================================================
async function fetchBlogPosts() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    grid.innerHTML = `<div class="skeleton-card"><div class="shimmer"></div><div class="skeleton-img"></div><div class="skeleton-line w80"></div><div class="skeleton-line w60"></div><div class="skeleton-line w40"></div></div>`.repeat(2);
    try {
        const apiKey = 'AIzaSyA8eWnuvi3FHuOBsMBlCfL77f7veKfVecw';
        const blogId = '4158891149885681385';
        const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=3&fetchImages=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Blogger API error');
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
            grid.innerHTML = `<div style="text-align:center;padding:2rem">لا توجد مقالات حالياً، ترقبوا الجديد!</div>`;
            return;
        }
        grid.innerHTML = data.items.map(post => {
            const thumbnail = post.images && post.images.length > 0 ? post.images[0].url : null;
            const excerpt = post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'لا يوجد ملخص';
            const date = new Date(post.published).toLocaleDateString('ar-EG');
            const comments = post.replies ? post.replies.totalItems : 0;
            return `
                <div class="blog-card" data-aos="fade-up">
                    <div class="blog-img">${thumbnail ? `<img src="${thumbnail}" alt="${post.title}" loading="lazy" />` : '<i class="fas fa-image" style="font-size:3rem"></i>'}</div>
                    <div class="blog-content">
                        <div class="blog-date"><i class="fas fa-calendar"></i> ${date} ${comments > 0 ? `<span><i class="fas fa-comments"></i> ${comments}</span>` : ''}</div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${excerpt}</p>
                        <a href="${post.url}" target="_blank" rel="noopener noreferrer" class="read-more">اقرأ المقال كاملاً <i class="fas fa-arrow-left"></i></a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem">⚠️ تعذر تحميل المقالات. الانترنت معطل .</div>`;
    }
}

// ============================================================
// المهارات الدوارة - عرض 4 مهارات فقط
// ============================================================
function initRotatingSkills() {
    const container = document.getElementById('rotatingSkills');
    if (!container) return;

    const skillsToShow = SKILLS_DATA.slice(0, 6);

    const centerX = 280, centerY = 280;
    const orbitProfiles = [
        { radiusX: 218, radiusY: 156, speed: 1.00, phase: 0, wave: 8 },
        { radiusX: 244, radiusY: 184, speed: -0.72, phase: 24, wave: 12 },
        { radiusX: 202, radiusY: 222, speed: 0.58, phase: 48, wave: 9 },
        { radiusX: 252, radiusY: 142, speed: -0.46, phase: 72, wave: 14 }
    ];

    let angle = 0;
    const skillElements = skillsToShow.map((skill, idx) => {
        const div = document.createElement('div');
        div.className = 'rotating-skill';
        div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
        div.innerHTML = `
            <div class="skill-cell" style="background:linear-gradient(135deg,${skill.color}33,${skill.color}11);border:2px solid ${skill.color};color:${skill.color}"><i class="${skill.icon}"></i></div>
            <span>${skill.name}</span>
        `;
        div.dataset.index = idx;
        container.appendChild(div);
        return div;
    });

    function updatePositions() {
        angle += 0.12;
        skillElements.forEach((el, idx) => {
            const orbit = orbitProfiles[idx % orbitProfiles.length];
            const a = (idx / skillsToShow.length) * 360 + (angle * orbit.speed) + orbit.phase;
            const rad = a * Math.PI / 180;
            const wavePhase = (angle * orbit.speed * 1.7 + orbit.phase) * Math.PI / 180;
            const waveOffset = Math.sin(wavePhase) * orbit.wave;
            const driftOffset = Math.cos(wavePhase * 0.65) * (orbit.wave * 0.45);
            const x = centerX + (orbit.radiusX + waveOffset) * Math.cos(rad) + driftOffset * Math.sin(rad);
            const y = centerY + (orbit.radiusY + waveOffset) * Math.sin(rad) + driftOffset * Math.cos(rad);
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            const depth = Math.max(0, Math.min(1, (y - (centerY - orbit.radiusY)) / (orbit.radiusY * 2)));
            const scale = 0.88 + (depth * 0.16);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.style.opacity = 0.76 + (depth * 0.24);
            el.style.zIndex = Math.round(2 + depth * 4);
        });
        requestAnimationFrame(updatePositions);
    }
    updatePositions();
}

// ============================================================
// الكتابة التلقائية
// ============================================================
function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;
    
    const phrases = [
        "مطور ويب Front-End",
        "مصمم جرافيك",
        "خبير مونتاج فيديو",
        "متخصص ذكاء اصطناعي",
        "مدير حملات اعلانية",
        "مدير سوشيال ميديا",
        "مقدم حلول ابتكاريه لمشروعك",
        "استشاري",
    ];
    
    let idx = 0, charIdx = 0, isDeleting = false;
    let timeoutId = null;
    
    function type() {
        const current = phrases[idx];
        
        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 40);
            } else {
                isDeleting = false;
                idx = (idx + 1) % phrases.length;
                timeoutId = setTimeout(type, 300);
            }
        } else {
            if (charIdx < current.length) {
                charIdx++;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 70);
            } else {
                isDeleting = true;
                timeoutId = setTimeout(type, 2200);
            }
        }
    }
    
    type();
    
    // إيقاف عند مغادرة الصفحة (تحسين الأداء)
    window.addEventListener('beforeunload', () => {
        if (timeoutId) clearTimeout(timeoutId);
    });
}

// ============================================================
// عداد الزيارات
// ============================================================
function initVisitCounter() {
    let count = parseInt(localStorage.getItem('afm_visits') || '0') + 1;
    localStorage.setItem('afm_visits', String(count));
    const el = document.getElementById('visitCount');
    if (el) el.textContent = count;
}

// ============================================================
// شات بوت - إرسال إلى البريد الإلكتروني فقط
// ============================================================
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle');
    const windowEl = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const container = document.getElementById('chatbot');
    const hint = document.getElementById('chatbotHint');
    const suggestionButtons = document.querySelectorAll('.chatbot-suggestion');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messages = document.getElementById('chatMessages');

    if (!toggle || !windowEl) return;

    let chatState = 'idle';
    let userData = { name: '', phone: '', message: '' };

    function startConversation() {
        if (chatState === 'idle') {
            setTimeout(() => {
                addMessage('👋 مرحباً بك في شات Abdel Fdil Mohamed!', 'bot');
                setTimeout(() => {
                    addMessage('📝 أرجو منك إدخال البيانات التالية:', 'bot');
                    setTimeout(() => {
                        addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                        chatState = 'asking_name';
                    }, 600);
                }, 600);
            }, 500);
        }
    }

    toggle.addEventListener('click', () => {
        const isHidden = windowEl.style.display === 'none' || windowEl.style.display === '';
        windowEl.style.display = isHidden ? 'flex' : 'none';
        container?.classList.toggle('chat-open', isHidden);
        document.getElementById('backToTop')?.classList.toggle('chat-open', isHidden);
        toggle.setAttribute('aria-label', isHidden ? 'إغلاق الدردشة' : 'فتح الدردشة');
        if (isHidden && (chatState === 'idle' || chatState === 'done')) {
            resetChat();
            setTimeout(startConversation, 300);
        }
    });

    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.chatOpen === 'true') {
                if (windowEl.style.display === 'none' || windowEl.style.display === '') {
                    toggle.click();
                }
                return;
            }

            const target = button.dataset.chatTarget;
            if (target) {
                container?.classList.add('hint-dismissed');
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let hintDismissed = false;
    window.addEventListener('scroll', () => {
        if (!hintDismissed && window.scrollY > 40) {
            hintDismissed = true;
            container?.classList.add('hint-dismissed');
        }
    }, { passive: true });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            windowEl.style.display = 'none';
            container?.classList.remove('chat-open');
            document.getElementById('backToTop')?.classList.remove('chat-open');
            toggle.setAttribute('aria-label', 'فتح الدردشة');
        });
    }

    function resetChat() {
        chatState = 'idle';
        userData = { name: '', phone: '', message: '' };
        if (messages) {
            messages.innerHTML = `
                <div class="chat-message bot">
                    <div class="chat-bubble">👋 مرحباً! أنا مساعدك الذكي.</div>
                </div>
            `;
        }
    }

    function addMessage(text, sender) {
        if (!messages) return;
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        div.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        hideTyping();
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot typing-indicator-container';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="chat-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function sendToEmail(name, phone, message) {
    // إعداد البيانات المرسلة إلى EmailJS
    const templateParams = {
        from_name: name,
        from_phone: phone,
        message: message,
        to_email: 'abdelfdilmohamed@gmail.com',
        date: new Date().toLocaleString('ar-EG'),
        time: new Date().toLocaleTimeString('ar-EG')
    };

    // الإرسال التلقائي عبر EmailJS
    emailjs.send('service_px38t6e', 'template_26ll7mc', templateParams)
        .then(function(response) {
            console.log('✅ تم إرسال البريد الإلكتروني بنجاح!', response.status, response.text);
        })
        .catch(function(error) {
            console.error('❌ فشل إرسال البريد الإلكتروني:', error);
        });
}

    function handleUserMessage(text) {
        const trimmed = text.trim();

        switch (chatState) {
            case 'asking_name':
                if (trimmed.length < 2) {
                    addMessage('❌ يرجى إدخال اسم صحيح (على الأقل حرفين)', 'bot');
                    return;
                }
                userData.name = trimmed;
                chatState = 'asking_phone';
                addMessage(`✅ تم حفظ الاسم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('📱 **يرجى إدخال رقم التواصل واتساب(11 رقم):**', 'bot');
                }, 500);
                break;

            case 'asking_phone':
                const phoneRegex = /^01[0-9]{9}$/;
                if (!phoneRegex.test(trimmed)) {
                    addMessage('❌ يرجى إدخال رقم هاتف صحيح مكون من 11 رقم (مثال: 01006153136)', 'bot');
                    return;
                }
                userData.phone = trimmed;
                chatState = 'asking_message';
                addMessage(`✅ تم حفظ الرقم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('✍️ **الرجاء كتابة استفسارك أو طلبك:**', 'bot');
                }, 500);
                break;

            case 'asking_message':
                if (trimmed.length < 3) {
                    addMessage('❌ يرجى كتابة استفسارك بشكل أوضح (على الأقل 3 أحرف)', 'bot');
                    return;
                }
                userData.message = trimmed;
                chatState = 'done';
                addMessage(`✅ تم حفظ استفسارك: **${trimmed}**`, 'bot');

                setTimeout(() => {
                    addMessage('📧 جاري إرسال بياناتك إلى البريد الإلكتروني...', 'bot');
                    showTyping();

                    setTimeout(() => {
                        hideTyping();
                        sendToEmail(userData.name, userData.phone, userData.message);
                        addMessage('✅ **تم إرسال بياناتك إلى البريد الإلكتروني!**', 'bot');
                        addMessage('📨 سيتم التواصل معك قريباً.', 'bot');
                        addMessage('💡 يمكنك كتابة "بداية" لبدء محادثة جديدة.', 'bot');

                        setTimeout(() => {
                            chatState = 'idle';
                            userData = { name: '', phone: '', message: '' };
                        }, 3000);
                    }, 1500);
                }, 600);
                break;

            case 'done':
            case 'idle':
            default:
                const lower = trimmed.toLowerCase();
                if (lower.includes('بداية') || lower.includes('start') || lower.includes('new')) {
                    resetChat();
                    setTimeout(() => {
                        addMessage('🔄 تم بدء محادثة جديدة!', 'bot');
                        setTimeout(() => {
                            addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                            chatState = 'asking_name';
                        }, 500);
                    }, 400);
                } else if (lower.includes('مساعدة') || lower.includes('help')) {
                    addMessage('📌 **الأوامر المتاحة:**\n- اكتب "بداية" لبدء محادثة جديدة\n- اكتب "مساعدة" لعرض هذه الرسالة', 'bot');
                } else {
                    addMessage('📝 يرجى كتابة "بداية" لبدء محادثة جديدة أو "مساعدة" لعرض الأوامر.', 'bot');
                }
                break;
        }
    }

    async function sendChat() {
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        handleUserMessage(text);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') sendChat();
        });
    }
}

// ============================================================
// دوال المشاريع - مع فلتر افتراضي لتصميم جرافيك وعرض 3 مشاريع فقط
// ============================================================
let currentCategory = 'تصميم جرافيك';
const PROJECTS_PER_PAGE = 12;
let isShowingAll = false;

function filterPortfolio(category) {
    currentCategory = category;
    const cards = document.querySelectorAll('.portfolio-card');
    let totalInCategory = 0;

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            totalInCategory++;
        }
    });

    const maxToShow = isShowingAll ? totalInCategory : Math.min(PROJECTS_PER_PAGE, totalInCategory);
    let shownCount = 0;

    const noProjectsMsg = document.getElementById('noProjectsMessage');
    if (noProjectsMsg) noProjectsMsg.remove();

    if (totalInCategory === 0) {
        cards.forEach(card => {
            card.style.display = 'none';
        });

        const portfolioGrid = document.getElementById('portfolioGrid');
        if (portfolioGrid) {
            const msgDiv = document.createElement('div');
            msgDiv.id = 'noProjectsMessage';
            msgDiv.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                width: 100%;
                grid-column: 1 / -1;
            `;
            msgDiv.innerHTML = `
                <div style="
                    background: var(--bg-card);
                    border-radius: 32px;
                    padding: 3rem 2rem;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.1);
                    max-width: 500px;
                    margin: 0 auto;
                ">
                    <i class="fas fa-folder-open" style="font-size: 4rem; color: var(--accent); margin-bottom: 1rem; opacity: 0.6;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">لا توجد مشاريع</h3>
                    <p style="color: var(--text-secondary);">لا يوجد مشاريع في فئة "<strong>${category}</strong>" حالياً</p>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">يمكنك تصفح الفئات الأخرى</p>
                </div>
            `;
            portfolioGrid.appendChild(msgDiv);
        }

        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none';
        }

        console.log(`📂 لا توجد مشاريع في فئة: ${category}`);
        return;
    }

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            if (shownCount < maxToShow) {
                card.style.display = 'block';
                shownCount++;
            } else {
                card.style.display = 'none';
            }
        } else {
            card.style.display = 'none';
        }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreContainer && loadMoreBtn) {
        if (totalInCategory > PROJECTS_PER_PAGE) {
            loadMoreContainer.style.display = 'block';

            if (isShowingAll) {
                loadMoreBtn.innerHTML = `<i class="fas fa-minus"></i> عرض أقل`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = false;
                    filterPortfolio(category);
                };
            } else {
                const remaining = totalInCategory - shownCount;
                loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> عرض ${remaining} مشاريع أخرى`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = true;
                    filterPortfolio(category);
                };
            }
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    console.log(`📂 عرض ${shownCount} من ${totalInCategory} مشروع في فئة: ${category}`);
}

// تهيئة أزرار التصفية
function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const category = this.dataset.category;
            isShowingAll = false;
            filterPortfolio(category);
        });
    });

    const defaultBtn = document.querySelector('.filter-btn[data-category="تصميم جرافيك"]');
    if (defaultBtn) {
        setTimeout(() => {
            defaultBtn.click();
        }, 100);
    } else {
        setTimeout(() => {
            filterPortfolio('تصميم جرافيك');
        }, 100);
    }
}

// تهيئة زر عرض المزيد
function initLoadMoreButton() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        console.log('✅ زر عرض المزيد جاهز');
    }
}

// ============================================================
// دالة initProjectCards
// ============================================================
function initProjectCards() {
    document.querySelectorAll('.portfolio-card').forEach(card => {
        if (!card.querySelector('.portfolio-share-btn')) {
            const shareBtn = document.createElement('button');
            shareBtn.className = 'portfolio-share-btn';
            shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareBtn.setAttribute('aria-label', 'مشاركة المشروع');
            shareBtn.title = 'مشاركة المشروع';
            const imgDiv = card.querySelector('.portfolio-img');
            if (imgDiv) {
                imgDiv.appendChild(shareBtn);
            }

            shareBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const projectData = {
                    id: card.dataset.id || card.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                    title: card.dataset.title || card.querySelector('h3')?.textContent || 'مشروع',
                    desc: card.dataset.desc || card.querySelector('p')?.textContent || 'لا يوجد وصف',
                    category: card.dataset.category || card.querySelector('.portfolio-tags span')?.textContent || 'عام',
                    link: card.dataset.link || '#',
                    img: card.dataset.img || card.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
                };
                openShareModalWithVisit(projectData);
            });
        }

        card.addEventListener('click', function(e) {
            if (e.target.closest('.portfolio-share-btn')) return;
            if (e.target.closest('a')) return;
            const projectData = {
                id: this.dataset.id || this.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                title: this.dataset.title || this.querySelector('h3')?.textContent || 'مشروع',
                desc: this.dataset.desc || this.querySelector('p')?.textContent || 'لا يوجد وصف',
                category: this.dataset.category || this.querySelector('.portfolio-tags span')?.textContent || 'عام',
                link: this.dataset.link || '#',
                img: this.dataset.img || this.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
            };
            openProjectModal(projectData);
        });
    });
}

// ============================================================
// معالج زر المشاركة
// ============================================================
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.portfolio-share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const shareLink = this.dataset.shareLink || window.location.href;
            const shareTitle = this.dataset.shareTitle || 'مشروع';
            openShareModalWithLink(shareLink, shareTitle);
        });
    });
}

// دالة فتح مودال المشاركة مع رابط مخصص
function openShareModalWithLink(shareLink, shareTitle) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = shareTitle || 'مشروع';

    const shareUrl = shareLink || window.location.href;
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle || 'مشروع');

    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const projectId = shareTitle.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

document.addEventListener('DOMContentLoaded', function() {
    initShareButtons();
});

// ============================================================
// مودال المشاركة وعداد الزيارات
// ============================================================
function openShareModal(projectData) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = projectData.title || 'مشروع';

    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const shareUrl = window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(projectId);
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(projectData.title || 'مشروع');
    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

function incrementProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    data[projectId] = (data[projectId] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
    return data[projectId];
}

function openShareModalWithVisit(projectData) {
    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    incrementProjectVisits(projectId);
    openShareModal(projectData);
}

// ============================================================
// دالة openProjectModal
// ============================================================
function openProjectModal(projectData) {
    const modal = document.getElementById('projectModal');
    const img = document.getElementById('projectModalImage');
    const category = document.getElementById('projectModalCategory');
    const title = document.getElementById('projectModalTitle');
    const desc = document.getElementById('projectModalDesc');
    const link = document.getElementById('projectModalLink');

    if (!modal) return;
    if (img) { img.src = projectData.img || 'img/default-project.jpg'; img.alt = projectData.title || 'مشروع'; }
    if (category) category.textContent = projectData.category || 'عام';
    if (title) title.textContent = projectData.title || 'مشروع';
    if (desc) desc.textContent = projectData.desc || 'لا يوجد وصف';
    if (link) {
        link.href = projectData.link || '#';
        link.style.display = (projectData.link && projectData.link !== '#') ? 'inline-flex' : 'none';
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// ====== دوال آراء العملاء مع Supabase ======
// ============================================================

// جلب الآراء من Supabase
async function loadReviewsFromSupabase() {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            loadReviewsFromLocalStorage();
            return;
        }

        console.log('🔄 جلب الآراء من Supabase...');

        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('❌ خطأ في Supabase:', error);
            loadReviewsFromLocalStorage();
            return;
        }

        if (data && data.length > 0) {
            console.log(`✅ تم جلب ${data.length} رأي من Supabase`);
            reviews = data.map(r => ({
                id: r.id,
                name: r.name,
                role: r.role || 'عميل',
                text: r.text,
                stars: r.stars || 5,
                avatar: r.avatar || r.name.charAt(0),
                created_at: r.created_at
            }));
            renderReviews();
        } else {
            console.log('📦 لا توجد آراء في Supabase، نتحقق من localStorage');
            loadReviewsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ خطأ في جلب الآراء:', error);
        loadReviewsFromLocalStorage();
    }
}

// تحميل من localStorage
function loadReviewsFromLocalStorage() {
    const saved = localStorage.getItem('afm_reviews');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.length) {
                reviews = parsed;
                renderReviews();
                console.log(`📦 تم تحميل ${reviews.length} رأي من localStorage`);
            }
        } catch (e) {
            console.error('❌ خطأ في localStorage:', e);
        }
    }
}

// إضافة رأي جديد إلى Supabase
async function addReviewToSupabase(name, role, text, stars) {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            saveReviewLocally(name, role, text, stars);
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name,
            role: role || 'عميل',
            text: text,
            stars: stars || 5,
            avatar: name.charAt(0)
        };

        console.log('📤 إضافة رأي إلى Supabase...', newReview);

        const { data, error } = await supabaseClient
            .from('reviews')
            .insert([{
                id: newReview.id,
                name: newReview.name,
                role: newReview.role,
                text: newReview.text,
                stars: newReview.stars,
                avatar: newReview.avatar
            }])
            .select();

        if (error) {
           
            saveReviewLocally(name, role, text, stars);
            return;
        }

        

        reviews.unshift(newReview);
        renderReviews();
        localStorage.setItem('afm_reviews', JSON.stringify(reviews));
        showToast('✅ تم إضافة رأيك بنجاح!');

    } catch (error) {
        
        saveReviewLocally(name, role, text, stars);
    }
}

// ==========================================
//   عرض آراء العملاء
// ==========================================
function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem;width:100%;color:var(--text-secondary)">لا توجد آراء حالياً، كن أول من يضيف رأيه!</div>`;
        initTestimonialsSlider();
        return;
    }

    reviews.forEach(r => grid.appendChild(createReviewCard(r, true)));
    initTestimonialsSlider();

    if (window.AOS) AOS.refresh();
    console.log(`✅ عرض جميع الآراء: ${reviews.length}`);
}

function initTestimonialsSlider() {
    const track = document.getElementById('testimonialsGrid');
    if (!track) return;

    const slider = track.closest('.testimonials-slider');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsContainer = slider?.querySelector('.testimonials-dots');
    const nextBtn = slider?.querySelector('.testimonials-next');
    const prevBtn = slider?.querySelector('.testimonials-prev');
    if (!slider || !dotsContainer) return;

    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `الانتقال إلى الرأي ${index + 1}`);
        dot.addEventListener('click', () => scrollToReview(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
    let currentIndex = 0;

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToReview(index) {
        if (index < 0 || index >= cards.length) return;
        const cardRect = cards[index].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(index);
    }

    if (nextBtn) {
        nextBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex + 1) % cards.length)
            : null;
    }
    if (prevBtn) {
        prevBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex - 1 + cards.length) % cards.length)
            : null;
    }

    let scrollTimeout;
    track.onscroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    };

    slider.querySelector('.testimonials-controls').style.display =
        cards.length > 1 ? '' : 'none';
    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.testimonialsAutoplayTimer) {
            clearInterval(window.testimonialsAutoplayTimer);
        }

        let paused = false;
        slider.addEventListener('mouseenter', () => { paused = true; });
        slider.addEventListener('mouseleave', () => { paused = false; });
        slider.addEventListener('focusin', () => { paused = true; });
        slider.addEventListener('focusout', () => { paused = false; });
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.testimonialsAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToReview((currentIndex + 1) % cards.length);
            }
        }, 4200);
    }
}

// ==========================================
//   إنشاء بطاقة رأي
// ==========================================
function createReviewCard(r, useAOS) {
    const card = document.createElement('div');
    card.className = 'testimonial-card saved-review';
    if (useAOS) card.setAttribute('data-aos', 'zoom-in');

    const stars = Array(5).fill().map((_, i) =>
        `<i class="fas fa-star" style="color:${i < r.stars ? '#fbbf24' : 'var(--border-light)'}"></i>`
    ).join('');

    card.innerHTML = `
        <div class="stars">${stars}</div>
        <p class="testimonial-text">${escapeHtml(r.text)}</p>
        <div class="client-info">
            <div class="client-avatar">${r.avatar || escapeHtml(r.name.charAt(0))}</div>
            <div>
                <div class="client-name"><i class="fas fa-user"></i> ${escapeHtml(r.name)}</div>
                <div class="client-title">${escapeHtml(r.role || "عميل")}</div>
            </div>
        </div>
    `;
    return card;
}

// حماية من XSS
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================
// ====== التهيئة العامة ======
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 بدء تهيئة الموقع...');
    initCustomCursor();
    initProInteractions();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('تعذر تسجيل Service Worker:', error);
        });
    }

    AOS.init({ duration: 800, once: true, easing: 'ease-out' });

    renderSkills();
    fetchBlogPosts();
    initRotatingSkills();
    initTyping();
    initVisitCounter();
    initChatbot();
    initProjectCards();
    initFilterButtons();

    loadReviewsFromSupabase();

    // القائمة المتنقلة
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileMenuClose');
    const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('open');
        document.body.classList.remove('mobile-menu-open');
    };
    const openMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.add('open');
        document.body.classList.add('mobile-menu-open');
    };
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', openMobileMenu);
    }
    const mobileMenuTrigger = document.getElementById('mobileMenuTrigger');
    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener('click', openMobileMenu);
    }
    if (mobileClose && mobileMenu) {
        mobileClose.addEventListener('click', closeMobileMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    if (mobileMenuBackdrop) {
        mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    // تبديل الثيم
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('light');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('light')) {
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
        });
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            const icon = themeBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }

    // شريط التقدم
    const progressBar = document.getElementById('progressBar');
    const scrollFill = document.getElementById('scrollFill');
    const backToTop = document.getElementById('backToTop');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function () {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
        if (progressBar) progressBar.style.width = progress + '%';
        if (scrollFill) scrollFill.style.height = progress + '%';
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
    window.dispatchEvent(new Event('scroll'));

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
    const navSections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visibleEntry) return;

            navLinks.forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });

            document.querySelectorAll('.mobile-app-link[href^="#"]').forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0.05, 0.25, 0.5]
        });

        navSections.forEach(section => navObserver.observe(section));
    }

    // بقعة الضوء
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        document.addEventListener('mousemove', function (e) {
            const x = (e.clientX / window.innerWidth) * 100;
            const y = (e.clientY / window.innerHeight) * 100;
            spotlight.style.setProperty('--x', x + '%');
            spotlight.style.setProperty('--y', y + '%');
        });
    }

    // أزرار السيرة الذاتية
    const cvHeaderBtn = document.getElementById('cvHeaderBtn');
    const cvMobileBtn = document.getElementById('cvMobileBtn');
    const cvModal = document.getElementById('cvModal');
    if (cvHeaderBtn && cvModal) {
        cvHeaderBtn.addEventListener('click', () => { cvModal.style.display = 'flex'; });
    }
    if (cvMobileBtn && cvModal) {
        cvMobileBtn.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.remove('open');
            document.body.classList.remove('mobile-menu-open');
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // مودال طلب الخدمة
    const serviceModal = document.getElementById('serviceModal');
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        document.querySelectorAll('.request-btn').forEach(btn => {
            const serviceName = btn.dataset.service;
            if (serviceName) {
                const opt = document.createElement('option');
                opt.value = serviceName;
                opt.textContent = serviceName;
                serviceSelect.appendChild(opt);
            }
        });
    }

    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }
    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }

    const serviceNextBtn = document.getElementById('serviceNextBtn');
    if (serviceNextBtn && serviceModal) {
        serviceNextBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            if (!name || !phone || phone.length !== 11) {
                showToast('❌ الاسم ورقم الواتساب (11 رقم) مطلوبان');
                return;
            }
            selectedService = serviceSelect ? serviceSelect.value : '';
            serviceModal.style.display = 'none';
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'flex';
        });
    }

    // مودال الدفع
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function () {
            paymentMethod = this.value;
        });
    });

    const paymentConfirmBtn = document.getElementById('paymentConfirmBtn');
    if (paymentConfirmBtn) {
        paymentConfirmBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            const paymentText = paymentMethod === 'فودافون كاش' ? 'رقم فودافون كاش: 01006153136' :
                paymentMethod === 'إنستا باي' ? 'رقم إنستا باي: 01006153136' : 'الدفع نقداً عند التسليم';
            const msg = `طلب خدمة جديد:\nالاسم: ${name}\nرقم الواتساب: ${phone}\nالخدمة: ${selectedService}\nطريقة الدفع: ${paymentMethod}\n${paymentText}`;
            window.open(`https://wa.me/201006153136?text=${encodeURIComponent(msg)}`, '_blank');
            showToast('✅ تم إرسال طلبك بنجاح!');
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'none';
        });
    }

    // نموذج التواصل مع EmailJS
    (function loadEmailJS() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
        };
        document.head.appendChild(script);
    })();

    function initForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const newForm = contactForm.cloneNode(true);
        contactForm.parentNode.replaceChild(newForm, contactForm);

        newForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName')?.value?.trim() || '';
            const email = document.getElementById('contactEmail')?.value?.trim() || '';
            const phone = document.getElementById('contactPhone')?.value?.trim() || '';
            const message = document.getElementById('contactMessage')?.value?.trim() || '';

            if (!name || !email || !phone || !message) {
                showToast('⚠️ يرجى ملء جميع الحقول');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
                return;
            }

            if (!/^\d{11}$/.test(phone)) {
                showToast('⚠️ رقم الهاتف يجب أن يكون 11 رقمًا');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
            submitBtn.disabled = true;

            const templateParams = {
                from_name: name,
                from_email: email,
                phone: phone,
                message: message,
                to_email: 'abdelfdilmohamed@gmail.com'
            };

            emailjs.send('service_xo1lm8o', 'template_n4qin0k', templateParams)
                .then(function(response) {
                    showToast('✅ تم إرسال رسالتك بنجاح!');
                    newForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                })
                .catch(function(error) {
                    showToast('❌ حدث خطأ: ' + (error.text || 'حاول مرة أخرى'));
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // إضافة رأي
    const addReviewBtn = document.getElementById('addReviewBtn');
    const reviewForm = document.getElementById('reviewForm');
    const reviewModal = document.getElementById('reviewModal');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    const submitReviewBtn = document.getElementById('submitReviewBtn');
    const closeReviewModal = () => {
        if (!reviewModal) return;
        reviewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addReviewBtn?.focus();
    };

    if (addReviewBtn && reviewForm && reviewModal) {
        addReviewBtn.addEventListener('click', function () {
            reviewModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('reviewName')?.focus();
        });
    }
    if (cancelReviewBtn && reviewModal) {
        cancelReviewBtn.addEventListener('click', function () {
            closeReviewModal();
        });
    }
    if (reviewModal) {
        reviewModal.addEventListener('keydown', function (event) {
            if (event.key !== 'Tab') return;
            const focusableElements = reviewModal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (!firstElement || !lastElement) return;

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });
    }

    document.querySelectorAll('#starRating .fa-star').forEach(star => {
        star.addEventListener('click', function () {
            const val = parseInt(this.dataset.star);
            document.querySelectorAll('#starRating .fa-star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.star) <= val);
            });
        });
    });

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', function () {
            const name = document.getElementById('reviewName')?.value?.trim() || '';
            const role = document.getElementById('reviewRole')?.value?.trim() || 'عميل';
            const text = document.getElementById('reviewText')?.value?.trim() || '';

            if (!name || !text) {
                showToast('❌ الرجاء إدخال الاسم ونص الرأي');
                return;
            }

            const stars = document.querySelectorAll('#starRating .fa-star.active').length || 5;
            addReviewToSupabase(name, role, text, stars);

            const nameInput = document.getElementById('reviewName');
            const roleInput = document.getElementById('reviewRole');
            const textInput = document.getElementById('reviewText');
            if (nameInput) nameInput.value = '';
            if (roleInput) roleInput.value = 'عميل';
            if (textInput) textInput.value = '';
            closeReviewModal();
        });
    }

    // إغلاق المودالات
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                if (this === reviewModal) {
                    closeReviewModal();
                } else {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                if (modal.style.display === 'flex') {
                    if (modal === reviewModal) {
                        closeReviewModal();
                    } else {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                }
            });
        }
    });

    console.log('✅ تم تهيئة الموقع بنجاح!');
});

// ============================================================
// إصلاح زر طلب خدمة في الخدمات
// ============================================================
function initServiceRequestButtons() {
    document.querySelectorAll('.request-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const serviceName = this.dataset.service;
            const serviceModal = document.getElementById('serviceModal');
            const serviceSelect = document.getElementById('serviceSelect');

            if (serviceModal && serviceSelect) {
                if (serviceName) {
                    for (let option of serviceSelect.options) {
                        if (option.value === serviceName) {
                            serviceSelect.value = serviceName;
                            break;
                        }
                    }
                }
                serviceModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    });
}

// إصلاح زر تسجيل مجاني
function initRegisterButton() {
    const registerBtn = document.getElementById('registerBtn');
    const registerModal = document.getElementById('registerModal');

    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function () {
            registerModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

// إصلاح زر طلب خدمة الرئيسي
function initMainServiceRequestButtons() {
    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    const serviceModal = document.getElementById('serviceModal');

    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

initServiceRequestButtons();
initMainServiceRequestButtons();
initRegisterButton();

// سلايدر قسم الخدمات
document.addEventListener('DOMContentLoaded', function () {
    const track = document.getElementById('servicesGrid');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!cards.length || !dotsContainer) return;

    let currentIndex = 0;
    dotsContainer.innerHTML = '';

    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `الانتقال للخدمة ${index + 1}`);
        dot.setAttribute('role', 'tab');
        dot.addEventListener('click', () => scrollToCard(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToCard(index) {
        if (!cards.length) return;
        const wrappedIndex = (index + cards.length) % cards.length;
        const cardRect = cards[wrappedIndex].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = wrappedIndex;
        updateDots(wrappedIndex);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            scrollToCard(currentIndex + 1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            scrollToCard(currentIndex - 1);
        });
    }

    let scrollTimeout;
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    });

    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.servicesAutoplayTimer) {
            clearInterval(window.servicesAutoplayTimer);
        }

        const slider = track.closest('.services-slider');
        let paused = false;
        if (slider) {
            slider.addEventListener('mouseenter', () => { paused = true; });
            slider.addEventListener('mouseleave', () => { paused = false; });
            slider.addEventListener('focusin', () => { paused = true; });
            slider.addEventListener('focusout', () => { paused = false; });
        }
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.servicesAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToCard((currentIndex + 1) % cards.length);
            }
        }, 3800);
    }
});

// ============================================================
// دالة إرسال بيانات التسجيل
// ============================================================
function sendRegistrationData(data) {
    const typeText = data.type === 'طالب' ? 'طالب جديد' : 'معلم جديد';
    const subject = encodeURIComponent(`تسجيل ${typeText} - Abdel Fdil Mohamed`);

    let body = `📝 طلب تسجيل جديد في Abdel Fdil Mohamed\n\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    body += `📋 نوع التسجيل: ${data.type}\n`;
    body += `👤 الاسم الكامل: ${data.name}\n`;
    body += `🌍 الدولة: ${data.country}\n`;
    body += `📱 رقم الهاتف: ${data.phone}\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (data.type === 'طالب') {
        body += `📚 المجال المطلوب: ${data.field}\n`;
    } else {
        body += `📋 بيانات المعلم:\n`;
        body += `💼 المهنة: ${data.profession || 'غير محدد'}\n`;
        body += `⭐ الخبرة: ${data.experience || 'غير محدد'}\n`;
        body += `🏢 العمل السابق: ${data.previousWork || 'غير محدد'}\n`;
        if (data.cvLink) {
            body += `🔗 رابط السيرة الذاتية: ${data.cvLink}\n`;
        }
    }

    body += `\n📅 تاريخ التسجيل: ${new Date().toLocaleString('ar-EG')}`;

    window.location.href = `mailto:abdelfdilmohamed@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    showToast('✅ تم إرسال طلب التسجيل بنجاح!');

    document.getElementById('registerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// تهيئة قائمة الدول
// ============================================================
function initCountryLists() {
    const countries = [
        { code: '+20', name: '🇪🇬 مصر' },
        { code: '+966', name: '🇸🇦 السعودية' },
        { code: '+971', name: '🇦🇪 الإمارات' },
        { code: '+974', name: '🇶🇦 قطر' },
        { code: '+965', name: '🇰🇼 الكويت' },
        { code: '+968', name: '🇴🇲 عُمان' },
        { code: '+973', name: '🇧🇭 البحرين' },
        { code: '+962', name: '🇯🇴 الأردن' },
        { code: '+961', name: '🇱🇧 لبنان' },
        { code: '+963', name: '🇸🇾 سوريا' },
        { code: '+970', name: '🇵🇸 فلسطين' },
        { code: '+218', name: '🇱🇾 ليبيا' },
        { code: '+216', name: '🇹🇳 تونس' },
        { code: '+213', name: '🇩🇿 الجزائر' },
        { code: '+212', name: '🇲🇦 المغرب' },
        { code: '+222', name: '🇲🇷 موريتانيا' },
        { code: '+249', name: '🇸🇩 السودان' },
        { code: '+252', name: '🇸🇴 الصومال' },
        { code: '+967', name: '🇾🇪 اليمن' },
        { code: '+964', name: '🇮🇶 العراق' },
    ];

    const countrySelect = document.getElementById('regCountry');
    if (countrySelect) {
        countrySelect.innerHTML = '<option value="">-- اختر الدولة --</option>';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
    }

    const phoneCountrySelect = document.getElementById('regPhoneCountry');
    if (phoneCountrySelect) {
        phoneCountrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = c.code;
            phoneCountrySelect.appendChild(opt);
        });
        phoneCountrySelect.value = '+20';
    }
}

// ============================================================
// حل مشكلة التنقل بين الطالب والمعلم في التسجيل
// ============================================================
function initRegisterTypeToggle() {
    const typeBtns = document.querySelectorAll('.type-btn');
    const regNameField = document.getElementById('regNameField');
    const regCountryField = document.getElementById('regCountryField');
    const regPhoneField = document.getElementById('regPhoneField');
    const regFieldContainer = document.getElementById('regFieldContainer');
    const regProfessionField = document.getElementById('regProfessionField');
    const regExperienceField = document.getElementById('regExperienceField');
    const regCvField = document.getElementById('regCvField');
    const regPreviousWorkField = document.getElementById('regPreviousWorkField');

    const teacherFields = [regProfessionField, regExperienceField, regCvField, regPreviousWorkField];
    const studentFields = [regFieldContainer];
    const commonFields = [regNameField, regCountryField, regPhoneField];

    function updateFields(type) {
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        studentFields.forEach(field => {
            if (field) {
                field.style.display = type === 'طالب' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        teacherFields.forEach(field => {
            if (field) {
                field.style.display = type === 'معلم' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        commonFields.forEach(field => {
            if (field) {
                field.style.display = 'flex';
                field.style.flexDirection = 'column';
            }
        });

        window.registerType = type;

        document.querySelectorAll('.field-error').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.register-field').forEach(el => {
            el.classList.remove('error');
        });
    }

    typeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            updateFields(this.dataset.type);
        });
    });

    updateFields('طالب');
}

// ============================================================
// تهيئة تقديم النموذج
// ============================================================
function initRegisterSubmit() {
    const submitBtn = document.getElementById('regSubmitBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const type = window.registerType || 'طالب';
            const name = document.getElementById('regName')?.value?.trim() || '';
            const country = document.getElementById('regCountry')?.value || '';
            const phoneCountry = document.getElementById('regPhoneCountry')?.value || '';
            const phoneLocal = document.getElementById('regPhoneLocal')?.value?.trim() || '';

            let isValid = true;

            if (!name) {
                showFieldError('regNameError', 'الاسم مطلوب');
                document.getElementById('regNameField')?.classList.add('error');
                isValid = false;
            }

            if (!country) {
                showFieldError('regCountryError', 'الدولة مطلوبة');
                document.getElementById('regCountryField')?.classList.add('error');
                isValid = false;
            }

            if (!phoneLocal || phoneLocal.length < 8) {
                showFieldError('regPhoneError', 'رقم الهاتف مطلوب');
                document.getElementById('regPhoneField')?.classList.add('error');
                isValid = false;
            }

            if (type === 'طالب') {
                const field = document.getElementById('regField')?.value || '';
                if (!field) {
                    showFieldError('regFieldError', 'المجال مطلوب');
                    document.getElementById('regFieldContainer')?.classList.add('error');
                    isValid = false;
                }
            } else if (type === 'معلم') {
                const profession = document.getElementById('regProfession')?.value?.trim() || '';
                const experience = document.getElementById('regExperience')?.value?.trim() || '';
                const cvLink = document.getElementById('regCvLink')?.value?.trim() || '';

                if (!profession) {
                    showFieldError('regProfessionError', 'المهنة مطلوبة');
                    document.getElementById('regProfessionField')?.classList.add('error');
                    isValid = false;
                }

                if (!experience) {
                    showFieldError('regExperienceError', 'الخبرة مطلوبة');
                    document.getElementById('regExperienceField')?.classList.add('error');
                    isValid = false;
                }

                if (!cvLink) {
                    showFieldError('regCvError', 'إدخال رابط السيرة الذاتية');
                    document.getElementById('regCvField')?.classList.add('error');
                    isValid = false;
                }
            }

            if (!isValid) {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            const formData = {
                type: type,
                name: name,
                country: country,
                phone: phoneCountry + phoneLocal,
                field: type === 'طالب' ? document.getElementById('regField')?.value : '',
                profession: type === 'معلم' ? document.getElementById('regProfession')?.value?.trim() : '',
                experience: type === 'معلم' ? document.getElementById('regExperience')?.value?.trim() : '',
                cvLink: type === 'معلم' ? document.getElementById('regCvLink')?.value?.trim() : '',
                previousWork: type === 'معلم' ? document.getElementById('regPreviousWork')?.value?.trim() : '',
            };

            sendRegistrationData(formData);
        });
    }
}

function showFieldError(errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// تهيئة التسجيل
initCountryLists();
initRegisterTypeToggle();
initRegisterSubmit();

// ============================================================
// دوال مودال استكشاف الكورسات
// ============================================================
function openCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function initCoursesButton() {
    const btn = document.querySelector('.platform-card .btn');
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openCoursesModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCoursesModal();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCoursesModal();
        }
    });
});

initCoursesButton();

// ============================================================
// تهيئة قسم About - العدّاد المتحرك
// ============================================================
function initAboutCounters() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const statNumbers = aboutSection.querySelectorAll('.about-stat-number');

    const animateNumber = (el, target, duration = 1800) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            el.textContent = current + '+';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + '+';
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statNumbers.forEach(el => {
                    const target = parseInt(el.dataset.target) || 0;
                    animateNumber(el, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

document.addEventListener('DOMContentLoaded', function () {
    initAboutCounters();
});





// اكواد الحمايه 

(function() {
    'use strict';

    // ============ 1. منع القائمة اليمنى (Right Click) ============
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 2. منع اختصارات لوحة المفاتيح الخطيرة ============
    document.addEventListener('keydown', function(e) {
        // F12 - أدوات المطور
        if (e.key === 'F12' || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I / J / C - أدوات المطور
        if (e.ctrlKey && e.shiftKey && ['I','J','C','i','j','c'].includes(e.key)) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U - عرض المصدر
        if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S - حفظ الصفحة
        if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A - تحديد الكل
        if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P - طباعة
        if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+C - نسخ
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+K - console في Firefox
        if (e.ctrlKey && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            return false;
        }
    });

    // ============ 3. منع النسخ ============
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 4. منع القص ============
    document.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 5. منع تحديد النص ============
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 6. منع سحب الصور ============
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
            return false;
        }
    });

    // ============ 7. منع الطباعة ============
    window.addEventListener('beforeprint', function(e) {
        e.preventDefault();
        document.body.innerHTML = '';
        return false;
    });

    // ============ 8. كشف أدوات المطور ============
    let devtoolsOpen = false;
    
    function detectDevTools() {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        
        if (widthDiff > threshold || heightDiff > threshold) {
            if (!devtoolsOpen) {
                devtoolsOpen = true;
                // خيارات: حذف المحتوى، تحويل الصفحة، أو إظهار تحذير
                document.body.innerHTML = 
                    '<div style="display:flex;justify-content:center;align-items:center;' +
                    'height:100vh;font-family:sans-serif;background:#000;color:#fff;' +
                    'text-align:center;font-size:24px;">' +
                    '⚠️ تم اكتشاف أدوات المطور<br>أغلقها لإكمال التصفح</div>';
            }
        } else {
            if (devtoolsOpen) {
                devtoolsOpen = false;
                location.reload();
            }
        }
    }

    setInterval(detectDevTools, 1000);

    // ============ 9. منع تحميل الموقع في iframe ============
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    // ============ 10. منع مشاهدة المصدر عبر عرض الصفحة ============
    if (window.location.protocol === 'view-source:') {
        document.documentElement.innerHTML = '';
    }

    // ============ 11. حماية ملفات JS من التحليل ============
    // إخفاء الدوال عن console
    Object.defineProperty(window, 'console', {
        get: function() {
            return {
                log: function() {},
                warn: function() {},
                error: function() {},
                info: function() {},
                debug: function() {},
                clear: function() {},
                table: function() {},
                dir: function() {}
            };
        }
    });

    // ============ 12. منع التعديل على الصفحة ============
    // يمكن تفعيلها لكنها مزعجة للمستخدم
    document.addEventListener('DOMContentLoaded', function() {
        document.body.setAttribute('oncontextmenu', 'return false');
    });

    // ============ 13. حقوق في الـ Console ============
    const style = 'color:#ff0000;font-size:24px;font-weight:bold;';
    console.log('%cتوقف!', style);
    console.log('%cهذا الموقع محمي. أي محاولة للنسخ أو السرقة تعرضك للمساءلة القانونية.', 
                'color:#ff0000;font-size:14px;');

})();

// معرض المشاريع المتحرك على نمط Dimension
document.addEventListener('DOMContentLoaded', function () {
    const gallery = document.getElementById('dimensionGallery');
    if (!gallery) return;

    const track = document.getElementById('dimensionTrack');
    const list = document.getElementById('dimensionList');
    const projectNav = document.getElementById('dimensionProjectNav');
    const stage = document.getElementById('dimensionStage');
    const sourceCards = Array.from(document.querySelectorAll('.portfolio-card'));
    let activeCategory = 'تصميم جرافيك';
    let activeIndex = 0;
    let visibleProjects = [];
    let wheelLocked = false;

    const getProject = (card) => ({
        title: card.dataset.title || card.querySelector('h3')?.textContent?.trim() || 'مشروع',
        desc: card.dataset.desc || card.querySelector('p')?.textContent?.trim() || '',
        category: card.dataset.category || 'عام',
        link: card.dataset.link || '#',
        img: card.dataset.img || '',
        date: card.dataset.date || ''
    });

    const getCategoryProjects = () =>
        sourceCards
            .filter(card => activeCategory === 'الكل' || card.dataset.category === activeCategory)
            .map(getProject);

    function setCategory(category) {
        activeCategory = category;
        activeIndex = 0;
        visibleProjects = getCategoryProjects();
        if (track.animate) {
            track.animate([
                { opacity: 0, transform: 'translateX(18px)' },
                { opacity: 1, transform: 'translateX(0)' }
            ], { duration: 480, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        document.querySelectorAll('.dimension-category-btn').forEach(button => {
            const isActive = button.dataset.category === category;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        render();
    }

    function render() {
        if (!visibleProjects.length) visibleProjects = getCategoryProjects();
        if (activeIndex >= visibleProjects.length) activeIndex = 0;

        const active = visibleProjects[activeIndex];
        track.innerHTML = '';
        list.innerHTML = '';
        if (projectNav) projectNav.innerHTML = '';

        visibleProjects.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'dimension-card';

            const delta = index - activeIndex;
            if (delta === 0) card.classList.add('is-active');
            else if (delta === 1) card.classList.add('is-next');
            else if (delta === 2) card.classList.add('is-next-2');
            else if (delta === -1) card.classList.add('is-prev');
            else if (delta === -2) card.classList.add('is-prev-2');
            else card.style.visibility = 'hidden';

            card.innerHTML = `<img src="${project.img}" alt="${project.title}" loading="lazy">`;
            card.addEventListener('click', () => {
                if (index === activeIndex) {
                    if (typeof openProjectModal === 'function') openProjectModal(project);
                } else {
                    activeIndex = index;
                    render();
                }
            });
            track.appendChild(card);

            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = project.title.length > 28
                ? project.title.slice(0, 28) + '...'
                : project.title;
            item.classList.toggle('is-active', index === activeIndex);
            item.addEventListener('click', () => {
                activeIndex = index;
                render();
            });
            list.appendChild(item);

            if (projectNav) {
                const navItem = document.createElement('button');
                navItem.type = 'button';
                navItem.className = index === activeIndex ? 'is-active' : '';
                navItem.setAttribute('aria-label', `عرض المشروع ${index + 1}: ${project.title}`);
                navItem.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
                navItem.innerHTML = `<img src="${project.img}" alt="" loading="lazy">`;
                navItem.addEventListener('click', () => {
                    if (index === activeIndex) return;
                    const direction = index > activeIndex ? 1 : -1;
                    const activeCard = track.querySelector('.dimension-card.is-active');
                    if (activeCard) {
                        activeCard.classList.remove('is-active');
                        activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
                    }
                    activeIndex = index;
                    window.setTimeout(() => render(), 220);
                });
                projectNav.appendChild(navItem);
            }
        });

        const indexText = String(activeIndex + 1).padStart(2, '0');
        document.getElementById('dimensionIndex').textContent = indexText;
        const nameElement = document.getElementById('dimensionName');
        const descriptionElement = document.getElementById('dimensionDescription');
        nameElement.textContent = active.title;
        descriptionElement.textContent = active.desc;
        nameElement.setAttribute('aria-live', 'polite');
        descriptionElement.setAttribute('aria-live', 'polite');
        document.getElementById('dimensionCategory').textContent = active.category;
        document.getElementById('dimensionYear').textContent = active.date
            ? active.date.slice(0, 4)
            : '2026';
        document.getElementById('dimensionInfoTitle').textContent = active.title;
        document.getElementById('dimensionInfoCategory').textContent = active.category;

        document.getElementById('dimensionMore').onclick = () => {
            if (typeof openProjectModal === 'function') openProjectModal(active);
        };
        document.getElementById('dimensionVisit').onclick = () => {
            if (active.link && active.link !== '#') window.open(active.link, '_blank', 'noopener');
        };
        document.getElementById('dimensionShare').onclick = () => {
            if (typeof openShareModalWithLink === 'function') {
                openShareModalWithLink(active.link, active.title);
            }
        };
    }

    function move(direction) {
        if (!visibleProjects.length) return;
        const activeCard = track.querySelector('.dimension-card.is-active');
        if (activeCard) {
            activeCard.classList.remove('is-active');
            activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
        }

        track.style.pointerEvents = 'none';
        stage.animate([
            { filter: 'brightness(.78)', transform: `translate3d(${direction * 6}px, 0, 0)` },
            { filter: 'brightness(1)', transform: 'translate3d(0, 0, 0)' }
        ], { duration: 360, easing: 'cubic-bezier(.18,.76,.28,1)' });

        window.setTimeout(() => {
            activeIndex = (activeIndex + direction + visibleProjects.length) % visibleProjects.length;
            track.style.pointerEvents = '';
            render();
        }, 280);
    }

    document.getElementById('dimensionPrev').addEventListener('click', () => move(-1));
    document.getElementById('dimensionNext').addEventListener('click', () => move(1));

    gallery.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
        event.preventDefault();
        wheelLocked = true;
        move(event.deltaY > 0 ? 1 : -1);
        setTimeout(() => { wheelLocked = false; }, 700);
    }, { passive: false });

    gallery.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    gallery.tabIndex = 0;

    let pointerStartX = 0;
    gallery.addEventListener('touchstart', event => {
        pointerStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    }, { passive: true });

    gallery.addEventListener('mousemove', event => {
        const rect = gallery.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
    });
    gallery.addEventListener('mouseleave', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    document.querySelectorAll('.dimension-category-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    window.addEventListener('resize', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    });

    setCategory(activeCategory);

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(item => {
                item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
            });
        });
    });

});

// ============================================================
// الحصول على عميل Supabase
// ============================================================
const supabaseClient = window.supabaseClient;

// ============================================================
// المتغيرات العامة
// ============================================================
let currentFilter = 'تصميم جرافيك';
let visibleProjects = 6;
let reviews = [];
let selectedService = '';
let paymentMethod = 'فودافون كاش';
let registerType = 'طالب';
let regCvFile = null;
let regCvFileData = null;

function initCustomCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'pro-cursor';
    cursor.innerHTML = '<span class="pro-cursor-dot"></span><span class="pro-cursor-ring"></span>';
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const renderCursor = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursor.querySelector('.pro-cursor-ring').style.transform =
            `translate3d(${ringX - mouseX}px, ${ringY - mouseY}px, 0)`;
        requestAnimationFrame(renderCursor);
    };

    document.addEventListener('pointermove', event => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursor.classList.add('visible');

        const interactive = event.target.closest(
            'a, button, input, textarea, select, [role="button"], .chatbot-toggle'
        );
        cursor.classList.toggle('interactive', Boolean(interactive));
    });

    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

    renderCursor();
}

function initProInteractions() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cardSelector = '.service-card, .portfolio-card, .testimonial-card, .account-card, .collab-item, .platform-card, .contact-card';
    document.addEventListener('pointermove', event => {
        const card = event.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
}

// ============================================================
// قسم المهارات - النسخة المحسّنة
// ============================================================

const SKILLS_DATA = [
    { name: "HTML5 & CSS3", icon: "fab fa-html5", level: 100, color: "#e34f26", category: "frontend" },
    { name: "JavaScript (ES6+)", icon: "fab fa-js", level: 92, color: "#f7df1e", category: "frontend" },
    { name: "React.js", icon: "fab fa-react", level: 78, color: "#61dafb", category: "frontend" },
    { name: "Bootstrap", icon: "fab fa-bootstrap", level: 95, color: "#3178c6", category: "frontend" },
    { name: "Python", icon: "fab fa-python", level: 10, color: "#3776ab", category: "frontend" },
    { name: "UI/UX Design", icon: "fas fa-pencil-ruler", level: 95, color: "#a259ff", category: "design" },
    { name: "Graphic Design", icon: "fas fa-paint-brush", level: 98, color: "#45a728", category: "design" },
    { name: "Video Editing", icon: "fas fa-video", level: 95, color: "#ff6b6b", category: "design" },
    { name: "Content Creation", icon: "fas fa-pen-nib", level: 85, color: "#c98012", category: "design" },
    { name: "مطور ويب واجهه اماميه", icon: "fas fa-laptop-code", level: 90, color: "#9dd90f", category: "design" },
    { name: "AI & Machine Learning", icon: "fas fa-brain", level: 99, color: "#7c3aed", category: "ai" },
    { name: "ChatGPT & LLMs", icon: "fas fa-robot", level: 99, color: "#10b981", category: "ai" },
    { name: "Git & GitHub", icon: "fab fa-github", level: 88, color: "#970197", category: "tools" },
    { name: "VS Code", icon: "fas fa-code", level: 95, color: "#007acc", category: "tools" },
    { name: "مدير حملات اعلانيه", icon: "fas fa-bullhorn", level: 85, color: "#f24e1e", category: "tools" },
    { name: "منشئ محتوي", icon: "fas fa-pen", level: 100, color: "#4f009e", category: "tools" },
];

const CATEGORY_NAMES = {
    frontend: 'واجهات أمامية',
    design: 'تصميم وإبداع',
    ai: 'ذكاء اصطناعي',
    tools: 'أدوات'
};

function getLevelText(level) {
    if (level >= 95) return 'خبير';
    if (level >= 85) return 'متقدم';
    if (level >= 70) return 'جيد جداً';
    if (level >= 50) return 'جيد';
    return 'مبتدئ';
}

// عرض المهارات
function renderSkills() {
    const orbit = document.getElementById('skillsOrbit');
    if (!orbit) return;
    const skillCount = document.getElementById('skillsOrbitCount');
    if (skillCount) skillCount.textContent = `${SKILLS_DATA.length} مهارة وتقنية`;

    orbit.innerHTML = SKILLS_DATA.map((skill, index) => {
        const categoryName = CATEGORY_NAMES[skill.category] || 'عام';
        const colorRgb = skill.color.slice(1).match(/.{2}/g)
            ?.map(value => parseInt(value, 16))
            .join(', ') || '66, 214, 197';
        const orbitIndex = index < 8 ? 0 : 1;
        const orbitSlot = index % 8;

        return `
            <div class="skill-satellite"
                 role="listitem"
                 data-orbit="${orbitIndex}"
                 data-slot="${orbitSlot}"
                 style="--skill-color:${skill.color};--skill-color-rgb:${colorRgb}"
                 title="${skill.name} — ${categoryName} · ${skill.level}% · ${getLevelText(skill.level)}">
                <span class="skill-satellite-icon" aria-hidden="true"><i class="${skill.icon}"></i></span>
                 <span class="skill-satellite-name" dir="auto">${skill.name}</span>
            </div>
        `;
    }).join('');

    initSkillsOrbit();
}

function initSkillsOrbit() {
    const field = document.getElementById('skillsOrbitField');
    const satellites = Array.from(document.querySelectorAll('.skill-satellite'));
    if (!field || !satellites.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let orbitTime = 0;
    let previousFrame = 0;
    let animationFrame = 0;
    let isVisible = false;
    let orbitRadiusX = [0, 0];
    let orbitRadiusY = [0, 0];

    const updateOrbitGeometry = () => {
        const width = field.clientWidth;
        const height = field.clientHeight;
        const sidePadding = width < 600 ? width * 0.12 : 92;
        const outerRadiusX = Math.max(68, width / 2 - sidePadding);
        const outerRadiusY = Math.max(130, height / 2 - 60);
        const innerRadiusXScale = Math.max(
            0.62,
            Math.min(0.95, 0.95 - ((width - 300) / 500) * 0.33)
        );
        orbitRadiusX = [outerRadiusX, outerRadiusX * innerRadiusXScale];
        orbitRadiusY = [outerRadiusY, outerRadiusY * 0.62];

        field.style.setProperty('--outer-orbit-width', `${outerRadiusX * 2}px`);
        field.style.setProperty('--outer-orbit-height', `${outerRadiusY * 2}px`);
        field.style.setProperty('--inner-orbit-width', `${orbitRadiusX[1] * 2}px`);
        field.style.setProperty('--inner-orbit-height', `${orbitRadiusY[1] * 2}px`);
    };

    const updatePositions = () => {
        satellites.forEach(satellite => {
            const orbit = Number(satellite.dataset.orbit);
            const slot = Number(satellite.dataset.slot);
            const direction = orbit === 0 ? 1 : -0.72;
            const phase = orbit === 0 ? 0 : Math.PI / 8;
            const angle = slot * (Math.PI / 4) + phase + orbitTime * direction;
            const depth = Math.sin(angle);
            const x = Math.cos(angle) * orbitRadiusX[orbit];
            const y = Math.sin(angle) * orbitRadiusY[orbit];
            const z = depth * 42;
            const scale = 0.88 + ((depth + 1) * 0.06);

            satellite.style.transform =
                `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
            satellite.style.opacity = String(0.58 + ((depth + 1) * 0.21));
            satellite.style.zIndex = String(depth > 0
                ? 18 + Math.round(depth * 4)
                : 5 + Math.round((depth + 1) * 2));
        });
    };

    const animate = timestamp => {
        if (!isVisible || reducedMotion) return;
        if (previousFrame) {
            orbitTime += Math.min((timestamp - previousFrame) / 1000, 0.05) * 0.16;
        }
        previousFrame = timestamp;
        updatePositions();
        animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
        if (reducedMotion || animationFrame) return;
        isVisible = true;
        previousFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
        isVisible = false;
        previousFrame = 0;
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    };

    updateOrbitGeometry();
    updatePositions();
    window.addEventListener('resize', () => {
        updateOrbitGeometry();
        updatePositions();
    }, { passive: true });

    if (reducedMotion) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) startAnimation();
            else stopAnimation();
        }, { threshold: 0.05 });
        observer.observe(field);
    } else {
        startAnimation();
    }
}

// ============================================================
// دوال مساعدة
// ============================================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// عرض المدونة
// ============================================================
async function fetchBlogPosts() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    grid.innerHTML = `<div class="skeleton-card"><div class="shimmer"></div><div class="skeleton-img"></div><div class="skeleton-line w80"></div><div class="skeleton-line w60"></div><div class="skeleton-line w40"></div></div>`.repeat(2);
    try {
        const apiKey = 'AIzaSyA8eWnuvi3FHuOBsMBlCfL77f7veKfVecw';
        const blogId = '4158891149885681385';
        const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=3&fetchImages=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Blogger API error');
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
            grid.innerHTML = `<div style="text-align:center;padding:2rem">لا توجد مقالات حالياً، ترقبوا الجديد!</div>`;
            return;
        }
        grid.innerHTML = data.items.map(post => {
            const thumbnail = post.images && post.images.length > 0 ? post.images[0].url : null;
            const excerpt = post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'لا يوجد ملخص';
            const date = new Date(post.published).toLocaleDateString('ar-EG');
            const comments = post.replies ? post.replies.totalItems : 0;
            return `
                <div class="blog-card" data-aos="fade-up">
                    <div class="blog-img">${thumbnail ? `<img src="${thumbnail}" alt="${post.title}" loading="lazy" />` : '<i class="fas fa-image" style="font-size:3rem"></i>'}</div>
                    <div class="blog-content">
                        <div class="blog-date"><i class="fas fa-calendar"></i> ${date} ${comments > 0 ? `<span><i class="fas fa-comments"></i> ${comments}</span>` : ''}</div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${excerpt}</p>
                        <a href="${post.url}" target="_blank" rel="noopener noreferrer" class="read-more">اقرأ المقال كاملاً <i class="fas fa-arrow-left"></i></a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem">⚠️ تعذر تحميل المقالات. الانترنت معطل .</div>`;
    }
}

// ============================================================
// المهارات الدوارة - عرض 4 مهارات فقط
// ============================================================
function initRotatingSkills() {
    const container = document.getElementById('rotatingSkills');
    if (!container) return;

    const skillsToShow = SKILLS_DATA.slice(0, 6);

    const centerX = 280, centerY = 280;
    const orbitProfiles = [
        { radiusX: 218, radiusY: 156, speed: 1.00, phase: 0, wave: 8 },
        { radiusX: 244, radiusY: 184, speed: -0.72, phase: 24, wave: 12 },
        { radiusX: 202, radiusY: 222, speed: 0.58, phase: 48, wave: 9 },
        { radiusX: 252, radiusY: 142, speed: -0.46, phase: 72, wave: 14 }
    ];

    let angle = 0;
    const skillElements = skillsToShow.map((skill, idx) => {
        const div = document.createElement('div');
        div.className = 'rotating-skill';
        div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
        div.innerHTML = `
            <div class="skill-cell" style="background:linear-gradient(135deg,${skill.color}33,${skill.color}11);border:2px solid ${skill.color};color:${skill.color}"><i class="${skill.icon}"></i></div>
            <span>${skill.name}</span>
        `;
        div.dataset.index = idx;
        container.appendChild(div);
        return div;
    });

    function updatePositions() {
        angle += 0.12;
        skillElements.forEach((el, idx) => {
            const orbit = orbitProfiles[idx % orbitProfiles.length];
            const a = (idx / skillsToShow.length) * 360 + (angle * orbit.speed) + orbit.phase;
            const rad = a * Math.PI / 180;
            const wavePhase = (angle * orbit.speed * 1.7 + orbit.phase) * Math.PI / 180;
            const waveOffset = Math.sin(wavePhase) * orbit.wave;
            const driftOffset = Math.cos(wavePhase * 0.65) * (orbit.wave * 0.45);
            const x = centerX + (orbit.radiusX + waveOffset) * Math.cos(rad) + driftOffset * Math.sin(rad);
            const y = centerY + (orbit.radiusY + waveOffset) * Math.sin(rad) + driftOffset * Math.cos(rad);
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            const depth = Math.max(0, Math.min(1, (y - (centerY - orbit.radiusY)) / (orbit.radiusY * 2)));
            const scale = 0.88 + (depth * 0.16);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.style.opacity = 0.76 + (depth * 0.24);
            el.style.zIndex = Math.round(2 + depth * 4);
        });
        requestAnimationFrame(updatePositions);
    }
    updatePositions();
}

// ============================================================
// الكتابة التلقائية
// ============================================================
function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;
    
    const phrases = [
        "مطور ويب Front-End",
        "مصمم جرافيك",
        "خبير مونتاج فيديو",
        "متخصص ذكاء اصطناعي",
        "مدير حملات اعلانية",
        "مدير سوشيال ميديا",
        "مقدم حلول ابتكاريه لمشروعك",
        "استشاري",
    ];
    
    let idx = 0, charIdx = 0, isDeleting = false;
    let timeoutId = null;
    
    function type() {
        const current = phrases[idx];
        
        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 40);
            } else {
                isDeleting = false;
                idx = (idx + 1) % phrases.length;
                timeoutId = setTimeout(type, 300);
            }
        } else {
            if (charIdx < current.length) {
                charIdx++;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 70);
            } else {
                isDeleting = true;
                timeoutId = setTimeout(type, 2200);
            }
        }
    }
    
    type();
    
    // إيقاف عند مغادرة الصفحة (تحسين الأداء)
    window.addEventListener('beforeunload', () => {
        if (timeoutId) clearTimeout(timeoutId);
    });
}

// ============================================================
// عداد الزيارات
// ============================================================
function initVisitCounter() {
    let count = parseInt(localStorage.getItem('afm_visits') || '0') + 1;
    localStorage.setItem('afm_visits', String(count));
    const el = document.getElementById('visitCount');
    if (el) el.textContent = count;
}

// ============================================================
// شات بوت - إرسال إلى البريد الإلكتروني فقط
// ============================================================
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle');
    const windowEl = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const container = document.getElementById('chatbot');
    const hint = document.getElementById('chatbotHint');
    const suggestionButtons = document.querySelectorAll('.chatbot-suggestion');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messages = document.getElementById('chatMessages');

    if (!toggle || !windowEl) return;

    let chatState = 'idle';
    let userData = { name: '', phone: '', message: '' };

    function startConversation() {
        if (chatState === 'idle') {
            setTimeout(() => {
                addMessage('👋 مرحباً بك في شات Abdel Fdil Mohamed!', 'bot');
                setTimeout(() => {
                    addMessage('📝 أرجو منك إدخال البيانات التالية:', 'bot');
                    setTimeout(() => {
                        addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                        chatState = 'asking_name';
                    }, 600);
                }, 600);
            }, 500);
        }
    }

    toggle.addEventListener('click', () => {
        const isHidden = windowEl.style.display === 'none' || windowEl.style.display === '';
        windowEl.style.display = isHidden ? 'flex' : 'none';
        container?.classList.toggle('chat-open', isHidden);
        document.getElementById('backToTop')?.classList.toggle('chat-open', isHidden);
        toggle.setAttribute('aria-label', isHidden ? 'إغلاق الدردشة' : 'فتح الدردشة');
        if (isHidden && (chatState === 'idle' || chatState === 'done')) {
            resetChat();
            setTimeout(startConversation, 300);
        }
    });

    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.chatOpen === 'true') {
                if (windowEl.style.display === 'none' || windowEl.style.display === '') {
                    toggle.click();
                }
                return;
            }

            const target = button.dataset.chatTarget;
            if (target) {
                container?.classList.add('hint-dismissed');
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let hintDismissed = false;
    window.addEventListener('scroll', () => {
        if (!hintDismissed && window.scrollY > 40) {
            hintDismissed = true;
            container?.classList.add('hint-dismissed');
        }
    }, { passive: true });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            windowEl.style.display = 'none';
            container?.classList.remove('chat-open');
            document.getElementById('backToTop')?.classList.remove('chat-open');
            toggle.setAttribute('aria-label', 'فتح الدردشة');
        });
    }

    function resetChat() {
        chatState = 'idle';
        userData = { name: '', phone: '', message: '' };
        if (messages) {
            messages.innerHTML = `
                <div class="chat-message bot">
                    <div class="chat-bubble">👋 مرحباً! أنا مساعدك الذكي.</div>
                </div>
            `;
        }
    }

    function addMessage(text, sender) {
        if (!messages) return;
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        div.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        hideTyping();
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot typing-indicator-container';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="chat-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function sendToEmail(name, phone, message) {
    // إعداد البيانات المرسلة إلى EmailJS
    const templateParams = {
        from_name: name,
        from_phone: phone,
        message: message,
        to_email: 'abdelfdilmohamed@gmail.com',
        date: new Date().toLocaleString('ar-EG'),
        time: new Date().toLocaleTimeString('ar-EG')
    };

    // الإرسال التلقائي عبر EmailJS
    emailjs.send('service_px38t6e', 'template_26ll7mc', templateParams)
        .then(function(response) {
            console.log('✅ تم إرسال البريد الإلكتروني بنجاح!', response.status, response.text);
        })
        .catch(function(error) {
            console.error('❌ فشل إرسال البريد الإلكتروني:', error);
        });
}

    function handleUserMessage(text) {
        const trimmed = text.trim();

        switch (chatState) {
            case 'asking_name':
                if (trimmed.length < 2) {
                    addMessage('❌ يرجى إدخال اسم صحيح (على الأقل حرفين)', 'bot');
                    return;
                }
                userData.name = trimmed;
                chatState = 'asking_phone';
                addMessage(`✅ تم حفظ الاسم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('📱 **يرجى إدخال رقم التواصل واتساب(11 رقم):**', 'bot');
                }, 500);
                break;

            case 'asking_phone':
                const phoneRegex = /^01[0-9]{9}$/;
                if (!phoneRegex.test(trimmed)) {
                    addMessage('❌ يرجى إدخال رقم هاتف صحيح مكون من 11 رقم (مثال: 01006153136)', 'bot');
                    return;
                }
                userData.phone = trimmed;
                chatState = 'asking_message';
                addMessage(`✅ تم حفظ الرقم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('✍️ **الرجاء كتابة استفسارك أو طلبك:**', 'bot');
                }, 500);
                break;

            case 'asking_message':
                if (trimmed.length < 3) {
                    addMessage('❌ يرجى كتابة استفسارك بشكل أوضح (على الأقل 3 أحرف)', 'bot');
                    return;
                }
                userData.message = trimmed;
                chatState = 'done';
                addMessage(`✅ تم حفظ استفسارك: **${trimmed}**`, 'bot');

                setTimeout(() => {
                    addMessage('📧 جاري إرسال بياناتك إلى البريد الإلكتروني...', 'bot');
                    showTyping();

                    setTimeout(() => {
                        hideTyping();
                        sendToEmail(userData.name, userData.phone, userData.message);
                        addMessage('✅ **تم إرسال بياناتك إلى البريد الإلكتروني!**', 'bot');
                        addMessage('📨 سيتم التواصل معك قريباً.', 'bot');
                        addMessage('💡 يمكنك كتابة "بداية" لبدء محادثة جديدة.', 'bot');

                        setTimeout(() => {
                            chatState = 'idle';
                            userData = { name: '', phone: '', message: '' };
                        }, 3000);
                    }, 1500);
                }, 600);
                break;

            case 'done':
            case 'idle':
            default:
                const lower = trimmed.toLowerCase();
                if (lower.includes('بداية') || lower.includes('start') || lower.includes('new')) {
                    resetChat();
                    setTimeout(() => {
                        addMessage('🔄 تم بدء محادثة جديدة!', 'bot');
                        setTimeout(() => {
                            addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                            chatState = 'asking_name';
                        }, 500);
                    }, 400);
                } else if (lower.includes('مساعدة') || lower.includes('help')) {
                    addMessage('📌 **الأوامر المتاحة:**\n- اكتب "بداية" لبدء محادثة جديدة\n- اكتب "مساعدة" لعرض هذه الرسالة', 'bot');
                } else {
                    addMessage('📝 يرجى كتابة "بداية" لبدء محادثة جديدة أو "مساعدة" لعرض الأوامر.', 'bot');
                }
                break;
        }
    }

    async function sendChat() {
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        handleUserMessage(text);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') sendChat();
        });
    }
}

// ============================================================
// دوال المشاريع - مع فلتر افتراضي لتصميم جرافيك وعرض 3 مشاريع فقط
// ============================================================
let currentCategory = 'تصميم جرافيك';
const PROJECTS_PER_PAGE = 12;
let isShowingAll = false;

function filterPortfolio(category) {
    currentCategory = category;
    const cards = document.querySelectorAll('.portfolio-card');
    let totalInCategory = 0;

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            totalInCategory++;
        }
    });

    const maxToShow = isShowingAll ? totalInCategory : Math.min(PROJECTS_PER_PAGE, totalInCategory);
    let shownCount = 0;

    const noProjectsMsg = document.getElementById('noProjectsMessage');
    if (noProjectsMsg) noProjectsMsg.remove();

    if (totalInCategory === 0) {
        cards.forEach(card => {
            card.style.display = 'none';
        });

        const portfolioGrid = document.getElementById('portfolioGrid');
        if (portfolioGrid) {
            const msgDiv = document.createElement('div');
            msgDiv.id = 'noProjectsMessage';
            msgDiv.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                width: 100%;
                grid-column: 1 / -1;
            `;
            msgDiv.innerHTML = `
                <div style="
                    background: var(--bg-card);
                    border-radius: 32px;
                    padding: 3rem 2rem;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.1);
                    max-width: 500px;
                    margin: 0 auto;
                ">
                    <i class="fas fa-folder-open" style="font-size: 4rem; color: var(--accent); margin-bottom: 1rem; opacity: 0.6;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">لا توجد مشاريع</h3>
                    <p style="color: var(--text-secondary);">لا يوجد مشاريع في فئة "<strong>${category}</strong>" حالياً</p>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">يمكنك تصفح الفئات الأخرى</p>
                </div>
            `;
            portfolioGrid.appendChild(msgDiv);
        }

        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none';
        }

        console.log(`📂 لا توجد مشاريع في فئة: ${category}`);
        return;
    }

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            if (shownCount < maxToShow) {
                card.style.display = 'block';
                shownCount++;
            } else {
                card.style.display = 'none';
            }
        } else {
            card.style.display = 'none';
        }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreContainer && loadMoreBtn) {
        if (totalInCategory > PROJECTS_PER_PAGE) {
            loadMoreContainer.style.display = 'block';

            if (isShowingAll) {
                loadMoreBtn.innerHTML = `<i class="fas fa-minus"></i> عرض أقل`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = false;
                    filterPortfolio(category);
                };
            } else {
                const remaining = totalInCategory - shownCount;
                loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> عرض ${remaining} مشاريع أخرى`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = true;
                    filterPortfolio(category);
                };
            }
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    console.log(`📂 عرض ${shownCount} من ${totalInCategory} مشروع في فئة: ${category}`);
}

// تهيئة أزرار التصفية
function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const category = this.dataset.category;
            isShowingAll = false;
            filterPortfolio(category);
        });
    });

    const defaultBtn = document.querySelector('.filter-btn[data-category="تصميم جرافيك"]');
    if (defaultBtn) {
        setTimeout(() => {
            defaultBtn.click();
        }, 100);
    } else {
        setTimeout(() => {
            filterPortfolio('تصميم جرافيك');
        }, 100);
    }
}

// تهيئة زر عرض المزيد
function initLoadMoreButton() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        console.log('✅ زر عرض المزيد جاهز');
    }
}

// ============================================================
// دالة initProjectCards
// ============================================================
function initProjectCards() {
    document.querySelectorAll('.portfolio-card').forEach(card => {
        if (!card.querySelector('.portfolio-share-btn')) {
            const shareBtn = document.createElement('button');
            shareBtn.className = 'portfolio-share-btn';
            shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareBtn.setAttribute('aria-label', 'مشاركة المشروع');
            shareBtn.title = 'مشاركة المشروع';
            const imgDiv = card.querySelector('.portfolio-img');
            if (imgDiv) {
                imgDiv.appendChild(shareBtn);
            }

            shareBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const projectData = {
                    id: card.dataset.id || card.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                    title: card.dataset.title || card.querySelector('h3')?.textContent || 'مشروع',
                    desc: card.dataset.desc || card.querySelector('p')?.textContent || 'لا يوجد وصف',
                    category: card.dataset.category || card.querySelector('.portfolio-tags span')?.textContent || 'عام',
                    link: card.dataset.link || '#',
                    img: card.dataset.img || card.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
                };
                openShareModalWithVisit(projectData);
            });
        }

        card.addEventListener('click', function(e) {
            if (e.target.closest('.portfolio-share-btn')) return;
            if (e.target.closest('a')) return;
            const projectData = {
                id: this.dataset.id || this.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                title: this.dataset.title || this.querySelector('h3')?.textContent || 'مشروع',
                desc: this.dataset.desc || this.querySelector('p')?.textContent || 'لا يوجد وصف',
                category: this.dataset.category || this.querySelector('.portfolio-tags span')?.textContent || 'عام',
                link: this.dataset.link || '#',
                img: this.dataset.img || this.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
            };
            openProjectModal(projectData);
        });
    });
}

// ============================================================
// معالج زر المشاركة
// ============================================================
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.portfolio-share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const shareLink = this.dataset.shareLink || window.location.href;
            const shareTitle = this.dataset.shareTitle || 'مشروع';
            openShareModalWithLink(shareLink, shareTitle);
        });
    });
}

// دالة فتح مودال المشاركة مع رابط مخصص
function openShareModalWithLink(shareLink, shareTitle) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = shareTitle || 'مشروع';

    const shareUrl = shareLink || window.location.href;
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle || 'مشروع');

    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const projectId = shareTitle.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

document.addEventListener('DOMContentLoaded', function() {
    initShareButtons();
});

// ============================================================
// مودال المشاركة وعداد الزيارات
// ============================================================
function openShareModal(projectData) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = projectData.title || 'مشروع';

    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const shareUrl = window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(projectId);
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(projectData.title || 'مشروع');
    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

function incrementProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    data[projectId] = (data[projectId] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
    return data[projectId];
}

function openShareModalWithVisit(projectData) {
    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    incrementProjectVisits(projectId);
    openShareModal(projectData);
}

// ============================================================
// دالة openProjectModal
// ============================================================
function openProjectModal(projectData) {
    const modal = document.getElementById('projectModal');
    const img = document.getElementById('projectModalImage');
    const category = document.getElementById('projectModalCategory');
    const title = document.getElementById('projectModalTitle');
    const desc = document.getElementById('projectModalDesc');
    const link = document.getElementById('projectModalLink');

    if (!modal) return;
    if (img) { img.src = projectData.img || 'img/default-project.jpg'; img.alt = projectData.title || 'مشروع'; }
    if (category) category.textContent = projectData.category || 'عام';
    if (title) title.textContent = projectData.title || 'مشروع';
    if (desc) desc.textContent = projectData.desc || 'لا يوجد وصف';
    if (link) {
        link.href = projectData.link || '#';
        link.style.display = (projectData.link && projectData.link !== '#') ? 'inline-flex' : 'none';
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// ====== دوال آراء العملاء مع Supabase ======
// ============================================================

// جلب الآراء من Supabase
async function loadReviewsFromSupabase() {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            loadReviewsFromLocalStorage();
            return;
        }

        console.log('🔄 جلب الآراء من Supabase...');

        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('❌ خطأ في Supabase:', error);
            loadReviewsFromLocalStorage();
            return;
        }

        if (data && data.length > 0) {
            console.log(`✅ تم جلب ${data.length} رأي من Supabase`);
            reviews = data.map(r => ({
                id: r.id,
                name: r.name,
                role: r.role || 'عميل',
                text: r.text,
                stars: r.stars || 5,
                avatar: r.avatar || r.name.charAt(0),
                created_at: r.created_at
            }));
            renderReviews();
        } else {
            console.log('📦 لا توجد آراء في Supabase، نتحقق من localStorage');
            loadReviewsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ خطأ في جلب الآراء:', error);
        loadReviewsFromLocalStorage();
    }
}

// تحميل من localStorage
function loadReviewsFromLocalStorage() {
    const saved = localStorage.getItem('afm_reviews');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.length) {
                reviews = parsed;
                renderReviews();
                console.log(`📦 تم تحميل ${reviews.length} رأي من localStorage`);
            }
        } catch (e) {
            console.error('❌ خطأ في localStorage:', e);
        }
    }
}

// إضافة رأي جديد إلى Supabase
async function addReviewToSupabase(name, role, text, stars) {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            saveReviewLocally(name, role, text, stars);
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name,
            role: role || 'عميل',
            text: text,
            stars: stars || 5,
            avatar: name.charAt(0)
        };

        console.log('📤 إضافة رأي إلى Supabase...', newReview);

        const { data, error } = await supabaseClient
            .from('reviews')
            .insert([{
                id: newReview.id,
                name: newReview.name,
                role: newReview.role,
                text: newReview.text,
                stars: newReview.stars,
                avatar: newReview.avatar
            }])
            .select();

        if (error) {
           
            saveReviewLocally(name, role, text, stars);
            return;
        }

        

        reviews.unshift(newReview);
        renderReviews();
        localStorage.setItem('afm_reviews', JSON.stringify(reviews));
        showToast('✅ تم إضافة رأيك بنجاح!');

    } catch (error) {
        
        saveReviewLocally(name, role, text, stars);
    }
}

// ==========================================
//   عرض آراء العملاء
// ==========================================
function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem;width:100%;color:var(--text-secondary)">لا توجد آراء حالياً، كن أول من يضيف رأيه!</div>`;
        initTestimonialsSlider();
        return;
    }

    reviews.forEach(r => grid.appendChild(createReviewCard(r, true)));
    initTestimonialsSlider();

    if (window.AOS) AOS.refresh();
    console.log(`✅ عرض جميع الآراء: ${reviews.length}`);
}

function initTestimonialsSlider() {
    const track = document.getElementById('testimonialsGrid');
    if (!track) return;

    const slider = track.closest('.testimonials-slider');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsContainer = slider?.querySelector('.testimonials-dots');
    const nextBtn = slider?.querySelector('.testimonials-next');
    const prevBtn = slider?.querySelector('.testimonials-prev');
    if (!slider || !dotsContainer) return;

    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `الانتقال إلى الرأي ${index + 1}`);
        dot.addEventListener('click', () => scrollToReview(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
    let currentIndex = 0;

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToReview(index) {
        if (index < 0 || index >= cards.length) return;
        const cardRect = cards[index].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(index);
    }

    if (nextBtn) {
        nextBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex + 1) % cards.length)
            : null;
    }
    if (prevBtn) {
        prevBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex - 1 + cards.length) % cards.length)
            : null;
    }

    let scrollTimeout;
    track.onscroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    };

    slider.querySelector('.testimonials-controls').style.display =
        cards.length > 1 ? '' : 'none';
    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.testimonialsAutoplayTimer) {
            clearInterval(window.testimonialsAutoplayTimer);
        }

        let paused = false;
        slider.addEventListener('mouseenter', () => { paused = true; });
        slider.addEventListener('mouseleave', () => { paused = false; });
        slider.addEventListener('focusin', () => { paused = true; });
        slider.addEventListener('focusout', () => { paused = false; });
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.testimonialsAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToReview((currentIndex + 1) % cards.length);
            }
        }, 4200);
    }
}

// ==========================================
//   إنشاء بطاقة رأي
// ==========================================
function createReviewCard(r, useAOS) {
    const card = document.createElement('div');
    card.className = 'testimonial-card saved-review';
    if (useAOS) card.setAttribute('data-aos', 'zoom-in');

    const stars = Array(5).fill().map((_, i) =>
        `<i class="fas fa-star" style="color:${i < r.stars ? '#fbbf24' : 'var(--border-light)'}"></i>`
    ).join('');

    card.innerHTML = `
        <div class="stars">${stars}</div>
        <p class="testimonial-text">${escapeHtml(r.text)}</p>
        <div class="client-info">
            <div class="client-avatar">${r.avatar || escapeHtml(r.name.charAt(0))}</div>
            <div>
                <div class="client-name"><i class="fas fa-user"></i> ${escapeHtml(r.name)}</div>
                <div class="client-title">${escapeHtml(r.role || "عميل")}</div>
            </div>
        </div>
    `;
    return card;
}

// حماية من XSS
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================
// ====== التهيئة العامة ======
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 بدء تهيئة الموقع...');
    initCustomCursor();
    initProInteractions();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('تعذر تسجيل Service Worker:', error);
        });
    }

    AOS.init({ duration: 800, once: true, easing: 'ease-out' });

    renderSkills();
    fetchBlogPosts();
    initRotatingSkills();
    initTyping();
    initVisitCounter();
    initChatbot();
    initProjectCards();
    initFilterButtons();

    loadReviewsFromSupabase();

    // القائمة المتنقلة
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileMenuClose');
    const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('open');
        document.body.classList.remove('mobile-menu-open');
    };
    const openMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.add('open');
        document.body.classList.add('mobile-menu-open');
    };
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', openMobileMenu);
    }
    const mobileMenuTrigger = document.getElementById('mobileMenuTrigger');
    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener('click', openMobileMenu);
    }
    if (mobileClose && mobileMenu) {
        mobileClose.addEventListener('click', closeMobileMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    if (mobileMenuBackdrop) {
        mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    // تبديل الثيم
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('light');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('light')) {
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
        });
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            const icon = themeBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }

    // شريط التقدم
    const progressBar = document.getElementById('progressBar');
    const scrollFill = document.getElementById('scrollFill');
    const backToTop = document.getElementById('backToTop');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function () {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
        if (progressBar) progressBar.style.width = progress + '%';
        if (scrollFill) scrollFill.style.height = progress + '%';
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
    window.dispatchEvent(new Event('scroll'));

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
    const navSections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visibleEntry) return;

            navLinks.forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });

            document.querySelectorAll('.mobile-app-link[href^="#"]').forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0.05, 0.25, 0.5]
        });

        navSections.forEach(section => navObserver.observe(section));
    }

    // بقعة الضوء
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        document.addEventListener('mousemove', function (e) {
            const x = (e.clientX / window.innerWidth) * 100;
            const y = (e.clientY / window.innerHeight) * 100;
            spotlight.style.setProperty('--x', x + '%');
            spotlight.style.setProperty('--y', y + '%');
        });
    }

    // أزرار السيرة الذاتية
    const cvHeaderBtn = document.getElementById('cvHeaderBtn');
    const cvMobileBtn = document.getElementById('cvMobileBtn');
    const cvModal = document.getElementById('cvModal');
    if (cvHeaderBtn && cvModal) {
        cvHeaderBtn.addEventListener('click', () => { cvModal.style.display = 'flex'; });
    }
    if (cvMobileBtn && cvModal) {
        cvMobileBtn.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.remove('open');
            document.body.classList.remove('mobile-menu-open');
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // مودال طلب الخدمة
    const serviceModal = document.getElementById('serviceModal');
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        document.querySelectorAll('.request-btn').forEach(btn => {
            const serviceName = btn.dataset.service;
            if (serviceName) {
                const opt = document.createElement('option');
                opt.value = serviceName;
                opt.textContent = serviceName;
                serviceSelect.appendChild(opt);
            }
        });
    }

    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }
    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }

    const serviceNextBtn = document.getElementById('serviceNextBtn');
    if (serviceNextBtn && serviceModal) {
        serviceNextBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            if (!name || !phone || phone.length !== 11) {
                showToast('❌ الاسم ورقم الواتساب (11 رقم) مطلوبان');
                return;
            }
            selectedService = serviceSelect ? serviceSelect.value : '';
            serviceModal.style.display = 'none';
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'flex';
        });
    }

    // مودال الدفع
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function () {
            paymentMethod = this.value;
        });
    });

    const paymentConfirmBtn = document.getElementById('paymentConfirmBtn');
    if (paymentConfirmBtn) {
        paymentConfirmBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            const paymentText = paymentMethod === 'فودافون كاش' ? 'رقم فودافون كاش: 01006153136' :
                paymentMethod === 'إنستا باي' ? 'رقم إنستا باي: 01006153136' : 'الدفع نقداً عند التسليم';
            const msg = `طلب خدمة جديد:\nالاسم: ${name}\nرقم الواتساب: ${phone}\nالخدمة: ${selectedService}\nطريقة الدفع: ${paymentMethod}\n${paymentText}`;
            window.open(`https://wa.me/201006153136?text=${encodeURIComponent(msg)}`, '_blank');
            showToast('✅ تم إرسال طلبك بنجاح!');
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'none';
        });
    }

    // نموذج التواصل مع EmailJS
    (function loadEmailJS() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
        };
        document.head.appendChild(script);
    })();

    function initForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const newForm = contactForm.cloneNode(true);
        contactForm.parentNode.replaceChild(newForm, contactForm);

        newForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName')?.value?.trim() || '';
            const email = document.getElementById('contactEmail')?.value?.trim() || '';
            const phone = document.getElementById('contactPhone')?.value?.trim() || '';
            const message = document.getElementById('contactMessage')?.value?.trim() || '';

            if (!name || !email || !phone || !message) {
                showToast('⚠️ يرجى ملء جميع الحقول');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
                return;
            }

            if (!/^\d{11}$/.test(phone)) {
                showToast('⚠️ رقم الهاتف يجب أن يكون 11 رقمًا');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
            submitBtn.disabled = true;

            const templateParams = {
                from_name: name,
                from_email: email,
                phone: phone,
                message: message,
                to_email: 'abdelfdilmohamed@gmail.com'
            };

            emailjs.send('service_xo1lm8o', 'template_n4qin0k', templateParams)
                .then(function(response) {
                    showToast('✅ تم إرسال رسالتك بنجاح!');
                    newForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                })
                .catch(function(error) {
                    showToast('❌ حدث خطأ: ' + (error.text || 'حاول مرة أخرى'));
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // إضافة رأي
    const addReviewBtn = document.getElementById('addReviewBtn');
    const reviewForm = document.getElementById('reviewForm');
    const reviewModal = document.getElementById('reviewModal');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    const submitReviewBtn = document.getElementById('submitReviewBtn');
    const closeReviewModal = () => {
        if (!reviewModal) return;
        reviewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addReviewBtn?.focus();
    };

    if (addReviewBtn && reviewForm && reviewModal) {
        addReviewBtn.addEventListener('click', function () {
            reviewModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('reviewName')?.focus();
        });
    }
    if (cancelReviewBtn && reviewModal) {
        cancelReviewBtn.addEventListener('click', function () {
            closeReviewModal();
        });
    }
    if (reviewModal) {
        reviewModal.addEventListener('keydown', function (event) {
            if (event.key !== 'Tab') return;
            const focusableElements = reviewModal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (!firstElement || !lastElement) return;

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });
    }

    document.querySelectorAll('#starRating .fa-star').forEach(star => {
        star.addEventListener('click', function () {
            const val = parseInt(this.dataset.star);
            document.querySelectorAll('#starRating .fa-star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.star) <= val);
            });
        });
    });

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', function () {
            const name = document.getElementById('reviewName')?.value?.trim() || '';
            const role = document.getElementById('reviewRole')?.value?.trim() || 'عميل';
            const text = document.getElementById('reviewText')?.value?.trim() || '';

            if (!name || !text) {
                showToast('❌ الرجاء إدخال الاسم ونص الرأي');
                return;
            }

            const stars = document.querySelectorAll('#starRating .fa-star.active').length || 5;
            addReviewToSupabase(name, role, text, stars);

            const nameInput = document.getElementById('reviewName');
            const roleInput = document.getElementById('reviewRole');
            const textInput = document.getElementById('reviewText');
            if (nameInput) nameInput.value = '';
            if (roleInput) roleInput.value = 'عميل';
            if (textInput) textInput.value = '';
            closeReviewModal();
        });
    }

    // إغلاق المودالات
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                if (this === reviewModal) {
                    closeReviewModal();
                } else {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                if (modal.style.display === 'flex') {
                    if (modal === reviewModal) {
                        closeReviewModal();
                    } else {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                }
            });
        }
    });

    console.log('✅ تم تهيئة الموقع بنجاح!');
});

// ============================================================
// إصلاح زر طلب خدمة في الخدمات
// ============================================================
function initServiceRequestButtons() {
    document.querySelectorAll('.request-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const serviceName = this.dataset.service;
            const serviceModal = document.getElementById('serviceModal');
            const serviceSelect = document.getElementById('serviceSelect');

            if (serviceModal && serviceSelect) {
                if (serviceName) {
                    for (let option of serviceSelect.options) {
                        if (option.value === serviceName) {
                            serviceSelect.value = serviceName;
                            break;
                        }
                    }
                }
                serviceModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    });
}

// إصلاح زر تسجيل مجاني
function initRegisterButton() {
    const registerBtn = document.getElementById('registerBtn');
    const registerModal = document.getElementById('registerModal');

    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function () {
            registerModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

// إصلاح زر طلب خدمة الرئيسي
function initMainServiceRequestButtons() {
    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    const serviceModal = document.getElementById('serviceModal');

    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

initServiceRequestButtons();
initMainServiceRequestButtons();
initRegisterButton();

// سلايدر قسم الخدمات
document.addEventListener('DOMContentLoaded', function () {
    const track = document.getElementById('servicesGrid');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!cards.length || !dotsContainer) return;

    let currentIndex = 0;
    dotsContainer.innerHTML = '';

    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `الانتقال للخدمة ${index + 1}`);
        dot.setAttribute('role', 'tab');
        dot.addEventListener('click', () => scrollToCard(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToCard(index) {
        if (!cards.length) return;
        const wrappedIndex = (index + cards.length) % cards.length;
        const cardRect = cards[wrappedIndex].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = wrappedIndex;
        updateDots(wrappedIndex);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            scrollToCard(currentIndex + 1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            scrollToCard(currentIndex - 1);
        });
    }

    let scrollTimeout;
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    });

    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.servicesAutoplayTimer) {
            clearInterval(window.servicesAutoplayTimer);
        }

        const slider = track.closest('.services-slider');
        let paused = false;
        if (slider) {
            slider.addEventListener('mouseenter', () => { paused = true; });
            slider.addEventListener('mouseleave', () => { paused = false; });
            slider.addEventListener('focusin', () => { paused = true; });
            slider.addEventListener('focusout', () => { paused = false; });
        }
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.servicesAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToCard((currentIndex + 1) % cards.length);
            }
        }, 3800);
    }
});

// ============================================================
// دالة إرسال بيانات التسجيل
// ============================================================
function sendRegistrationData(data) {
    const typeText = data.type === 'طالب' ? 'طالب جديد' : 'معلم جديد';
    const subject = encodeURIComponent(`تسجيل ${typeText} - Abdel Fdil Mohamed`);

    let body = `📝 طلب تسجيل جديد في Abdel Fdil Mohamed\n\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    body += `📋 نوع التسجيل: ${data.type}\n`;
    body += `👤 الاسم الكامل: ${data.name}\n`;
    body += `🌍 الدولة: ${data.country}\n`;
    body += `📱 رقم الهاتف: ${data.phone}\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (data.type === 'طالب') {
        body += `📚 المجال المطلوب: ${data.field}\n`;
    } else {
        body += `📋 بيانات المعلم:\n`;
        body += `💼 المهنة: ${data.profession || 'غير محدد'}\n`;
        body += `⭐ الخبرة: ${data.experience || 'غير محدد'}\n`;
        body += `🏢 العمل السابق: ${data.previousWork || 'غير محدد'}\n`;
        if (data.cvLink) {
            body += `🔗 رابط السيرة الذاتية: ${data.cvLink}\n`;
        }
    }

    body += `\n📅 تاريخ التسجيل: ${new Date().toLocaleString('ar-EG')}`;

    window.location.href = `mailto:abdelfdilmohamed@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    showToast('✅ تم إرسال طلب التسجيل بنجاح!');

    document.getElementById('registerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// تهيئة قائمة الدول
// ============================================================
function initCountryLists() {
    const countries = [
        { code: '+20', name: '🇪🇬 مصر' },
        { code: '+966', name: '🇸🇦 السعودية' },
        { code: '+971', name: '🇦🇪 الإمارات' },
        { code: '+974', name: '🇶🇦 قطر' },
        { code: '+965', name: '🇰🇼 الكويت' },
        { code: '+968', name: '🇴🇲 عُمان' },
        { code: '+973', name: '🇧🇭 البحرين' },
        { code: '+962', name: '🇯🇴 الأردن' },
        { code: '+961', name: '🇱🇧 لبنان' },
        { code: '+963', name: '🇸🇾 سوريا' },
        { code: '+970', name: '🇵🇸 فلسطين' },
        { code: '+218', name: '🇱🇾 ليبيا' },
        { code: '+216', name: '🇹🇳 تونس' },
        { code: '+213', name: '🇩🇿 الجزائر' },
        { code: '+212', name: '🇲🇦 المغرب' },
        { code: '+222', name: '🇲🇷 موريتانيا' },
        { code: '+249', name: '🇸🇩 السودان' },
        { code: '+252', name: '🇸🇴 الصومال' },
        { code: '+967', name: '🇾🇪 اليمن' },
        { code: '+964', name: '🇮🇶 العراق' },
    ];

    const countrySelect = document.getElementById('regCountry');
    if (countrySelect) {
        countrySelect.innerHTML = '<option value="">-- اختر الدولة --</option>';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
    }

    const phoneCountrySelect = document.getElementById('regPhoneCountry');
    if (phoneCountrySelect) {
        phoneCountrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = c.code;
            phoneCountrySelect.appendChild(opt);
        });
        phoneCountrySelect.value = '+20';
    }
}

// ============================================================
// حل مشكلة التنقل بين الطالب والمعلم في التسجيل
// ============================================================
function initRegisterTypeToggle() {
    const typeBtns = document.querySelectorAll('.type-btn');
    const regNameField = document.getElementById('regNameField');
    const regCountryField = document.getElementById('regCountryField');
    const regPhoneField = document.getElementById('regPhoneField');
    const regFieldContainer = document.getElementById('regFieldContainer');
    const regProfessionField = document.getElementById('regProfessionField');
    const regExperienceField = document.getElementById('regExperienceField');
    const regCvField = document.getElementById('regCvField');
    const regPreviousWorkField = document.getElementById('regPreviousWorkField');

    const teacherFields = [regProfessionField, regExperienceField, regCvField, regPreviousWorkField];
    const studentFields = [regFieldContainer];
    const commonFields = [regNameField, regCountryField, regPhoneField];

    function updateFields(type) {
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        studentFields.forEach(field => {
            if (field) {
                field.style.display = type === 'طالب' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        teacherFields.forEach(field => {
            if (field) {
                field.style.display = type === 'معلم' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        commonFields.forEach(field => {
            if (field) {
                field.style.display = 'flex';
                field.style.flexDirection = 'column';
            }
        });

        window.registerType = type;

        document.querySelectorAll('.field-error').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.register-field').forEach(el => {
            el.classList.remove('error');
        });
    }

    typeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            updateFields(this.dataset.type);
        });
    });

    updateFields('طالب');
}

// ============================================================
// تهيئة تقديم النموذج
// ============================================================
function initRegisterSubmit() {
    const submitBtn = document.getElementById('regSubmitBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const type = window.registerType || 'طالب';
            const name = document.getElementById('regName')?.value?.trim() || '';
            const country = document.getElementById('regCountry')?.value || '';
            const phoneCountry = document.getElementById('regPhoneCountry')?.value || '';
            const phoneLocal = document.getElementById('regPhoneLocal')?.value?.trim() || '';

            let isValid = true;

            if (!name) {
                showFieldError('regNameError', 'الاسم مطلوب');
                document.getElementById('regNameField')?.classList.add('error');
                isValid = false;
            }

            if (!country) {
                showFieldError('regCountryError', 'الدولة مطلوبة');
                document.getElementById('regCountryField')?.classList.add('error');
                isValid = false;
            }

            if (!phoneLocal || phoneLocal.length < 8) {
                showFieldError('regPhoneError', 'رقم الهاتف مطلوب');
                document.getElementById('regPhoneField')?.classList.add('error');
                isValid = false;
            }

            if (type === 'طالب') {
                const field = document.getElementById('regField')?.value || '';
                if (!field) {
                    showFieldError('regFieldError', 'المجال مطلوب');
                    document.getElementById('regFieldContainer')?.classList.add('error');
                    isValid = false;
                }
            } else if (type === 'معلم') {
                const profession = document.getElementById('regProfession')?.value?.trim() || '';
                const experience = document.getElementById('regExperience')?.value?.trim() || '';
                const cvLink = document.getElementById('regCvLink')?.value?.trim() || '';

                if (!profession) {
                    showFieldError('regProfessionError', 'المهنة مطلوبة');
                    document.getElementById('regProfessionField')?.classList.add('error');
                    isValid = false;
                }

                if (!experience) {
                    showFieldError('regExperienceError', 'الخبرة مطلوبة');
                    document.getElementById('regExperienceField')?.classList.add('error');
                    isValid = false;
                }

                if (!cvLink) {
                    showFieldError('regCvError', 'إدخال رابط السيرة الذاتية');
                    document.getElementById('regCvField')?.classList.add('error');
                    isValid = false;
                }
            }

            if (!isValid) {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            const formData = {
                type: type,
                name: name,
                country: country,
                phone: phoneCountry + phoneLocal,
                field: type === 'طالب' ? document.getElementById('regField')?.value : '',
                profession: type === 'معلم' ? document.getElementById('regProfession')?.value?.trim() : '',
                experience: type === 'معلم' ? document.getElementById('regExperience')?.value?.trim() : '',
                cvLink: type === 'معلم' ? document.getElementById('regCvLink')?.value?.trim() : '',
                previousWork: type === 'معلم' ? document.getElementById('regPreviousWork')?.value?.trim() : '',
            };

            sendRegistrationData(formData);
        });
    }
}

function showFieldError(errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// تهيئة التسجيل
initCountryLists();
initRegisterTypeToggle();
initRegisterSubmit();

// ============================================================
// دوال مودال استكشاف الكورسات
// ============================================================
function openCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function initCoursesButton() {
    const btn = document.querySelector('.platform-card .btn');
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openCoursesModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCoursesModal();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCoursesModal();
        }
    });
});

initCoursesButton();

// ============================================================
// تهيئة قسم About - العدّاد المتحرك
// ============================================================
function initAboutCounters() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const statNumbers = aboutSection.querySelectorAll('.about-stat-number');

    const animateNumber = (el, target, duration = 1800) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            el.textContent = current + '+';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + '+';
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statNumbers.forEach(el => {
                    const target = parseInt(el.dataset.target) || 0;
                    animateNumber(el, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

document.addEventListener('DOMContentLoaded', function () {
    initAboutCounters();
});





// اكواد الحمايه 

(function() {
    'use strict';

    // ============ 1. منع القائمة اليمنى (Right Click) ============
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 2. منع اختصارات لوحة المفاتيح الخطيرة ============
    document.addEventListener('keydown', function(e) {
        // F12 - أدوات المطور
        if (e.key === 'F12' || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I / J / C - أدوات المطور
        if (e.ctrlKey && e.shiftKey && ['I','J','C','i','j','c'].includes(e.key)) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U - عرض المصدر
        if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S - حفظ الصفحة
        if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A - تحديد الكل
        if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P - طباعة
        if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+C - نسخ
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+K - console في Firefox
        if (e.ctrlKey && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            return false;
        }
    });

    // ============ 3. منع النسخ ============
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 4. منع القص ============
    document.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 5. منع تحديد النص ============
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 6. منع سحب الصور ============
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
            return false;
        }
    });

    // ============ 7. منع الطباعة ============
    window.addEventListener('beforeprint', function(e) {
        e.preventDefault();
        document.body.innerHTML = '';
        return false;
    });

    // ============ 8. كشف أدوات المطور ============
    let devtoolsOpen = false;
    
    function detectDevTools() {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        
        if (widthDiff > threshold || heightDiff > threshold) {
            if (!devtoolsOpen) {
                devtoolsOpen = true;
                // خيارات: حذف المحتوى، تحويل الصفحة، أو إظهار تحذير
                document.body.innerHTML = 
                    '<div style="display:flex;justify-content:center;align-items:center;' +
                    'height:100vh;font-family:sans-serif;background:#000;color:#fff;' +
                    'text-align:center;font-size:24px;">' +
                    '⚠️ تم اكتشاف أدوات المطور<br>أغلقها لإكمال التصفح</div>';
            }
        } else {
            if (devtoolsOpen) {
                devtoolsOpen = false;
                location.reload();
            }
        }
    }

    setInterval(detectDevTools, 1000);

    // ============ 9. منع تحميل الموقع في iframe ============
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    // ============ 10. منع مشاهدة المصدر عبر عرض الصفحة ============
    if (window.location.protocol === 'view-source:') {
        document.documentElement.innerHTML = '';
    }

    // ============ 11. حماية ملفات JS من التحليل ============
    // إخفاء الدوال عن console
    Object.defineProperty(window, 'console', {
        get: function() {
            return {
                log: function() {},
                warn: function() {},
                error: function() {},
                info: function() {},
                debug: function() {},
                clear: function() {},
                table: function() {},
                dir: function() {}
            };
        }
    });

    // ============ 12. منع التعديل على الصفحة ============
    // يمكن تفعيلها لكنها مزعجة للمستخدم
    document.addEventListener('DOMContentLoaded', function() {
        document.body.setAttribute('oncontextmenu', 'return false');
    });

    // ============ 13. حقوق في الـ Console ============
    const style = 'color:#ff0000;font-size:24px;font-weight:bold;';
    console.log('%cتوقف!', style);
    console.log('%cهذا الموقع محمي. أي محاولة للنسخ أو السرقة تعرضك للمساءلة القانونية.', 
                'color:#ff0000;font-size:14px;');

})();

// معرض المشاريع المتحرك على نمط Dimension
document.addEventListener('DOMContentLoaded', function () {
    const gallery = document.getElementById('dimensionGallery');
    if (!gallery) return;

    const track = document.getElementById('dimensionTrack');
    const list = document.getElementById('dimensionList');
    const projectNav = document.getElementById('dimensionProjectNav');
    const stage = document.getElementById('dimensionStage');
    const sourceCards = Array.from(document.querySelectorAll('.portfolio-card'));
    let activeCategory = 'تصميم جرافيك';
    let activeIndex = 0;
    let visibleProjects = [];
    let wheelLocked = false;

    const getProject = (card) => ({
        title: card.dataset.title || card.querySelector('h3')?.textContent?.trim() || 'مشروع',
        desc: card.dataset.desc || card.querySelector('p')?.textContent?.trim() || '',
        category: card.dataset.category || 'عام',
        link: card.dataset.link || '#',
        img: card.dataset.img || '',
        date: card.dataset.date || ''
    });

    const getCategoryProjects = () =>
        sourceCards
            .filter(card => activeCategory === 'الكل' || card.dataset.category === activeCategory)
            .map(getProject);

    function setCategory(category) {
        activeCategory = category;
        activeIndex = 0;
        visibleProjects = getCategoryProjects();
        if (track.animate) {
            track.animate([
                { opacity: 0, transform: 'translateX(18px)' },
                { opacity: 1, transform: 'translateX(0)' }
            ], { duration: 480, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        document.querySelectorAll('.dimension-category-btn').forEach(button => {
            const isActive = button.dataset.category === category;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        render();
    }

    function render() {
        if (!visibleProjects.length) visibleProjects = getCategoryProjects();
        if (activeIndex >= visibleProjects.length) activeIndex = 0;

        const active = visibleProjects[activeIndex];
        track.innerHTML = '';
        list.innerHTML = '';
        if (projectNav) projectNav.innerHTML = '';

        visibleProjects.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'dimension-card';

            const delta = index - activeIndex;
            if (delta === 0) card.classList.add('is-active');
            else if (delta === 1) card.classList.add('is-next');
            else if (delta === 2) card.classList.add('is-next-2');
            else if (delta === -1) card.classList.add('is-prev');
            else if (delta === -2) card.classList.add('is-prev-2');
            else card.style.visibility = 'hidden';

            card.innerHTML = `<img src="${project.img}" alt="${project.title}" loading="lazy">`;
            card.addEventListener('click', () => {
                if (index === activeIndex) {
                    if (typeof openProjectModal === 'function') openProjectModal(project);
                } else {
                    activeIndex = index;
                    render();
                }
            });
            track.appendChild(card);

            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = project.title.length > 28
                ? project.title.slice(0, 28) + '...'
                : project.title;
            item.classList.toggle('is-active', index === activeIndex);
            item.addEventListener('click', () => {
                activeIndex = index;
                render();
            });
            list.appendChild(item);

            if (projectNav) {
                const navItem = document.createElement('button');
                navItem.type = 'button';
                navItem.className = index === activeIndex ? 'is-active' : '';
                navItem.setAttribute('aria-label', `عرض المشروع ${index + 1}: ${project.title}`);
                navItem.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
                navItem.innerHTML = `<img src="${project.img}" alt="" loading="lazy">`;
                navItem.addEventListener('click', () => {
                    if (index === activeIndex) return;
                    const direction = index > activeIndex ? 1 : -1;
                    const activeCard = track.querySelector('.dimension-card.is-active');
                    if (activeCard) {
                        activeCard.classList.remove('is-active');
                        activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
                    }
                    activeIndex = index;
                    window.setTimeout(() => render(), 220);
                });
                projectNav.appendChild(navItem);
            }
        });

        const indexText = String(activeIndex + 1).padStart(2, '0');
        document.getElementById('dimensionIndex').textContent = indexText;
        const nameElement = document.getElementById('dimensionName');
        const descriptionElement = document.getElementById('dimensionDescription');
        nameElement.textContent = active.title;
        descriptionElement.textContent = active.desc;
        nameElement.setAttribute('aria-live', 'polite');
        descriptionElement.setAttribute('aria-live', 'polite');
        document.getElementById('dimensionCategory').textContent = active.category;
        document.getElementById('dimensionYear').textContent = active.date
            ? active.date.slice(0, 4)
            : '2026';
        document.getElementById('dimensionInfoTitle').textContent = active.title;
        document.getElementById('dimensionInfoCategory').textContent = active.category;

        document.getElementById('dimensionMore').onclick = () => {
            if (typeof openProjectModal === 'function') openProjectModal(active);
        };
        document.getElementById('dimensionVisit').onclick = () => {
            if (active.link && active.link !== '#') window.open(active.link, '_blank', 'noopener');
        };
        document.getElementById('dimensionShare').onclick = () => {
            if (typeof openShareModalWithLink === 'function') {
                openShareModalWithLink(active.link, active.title);
            }
        };
    }

    function move(direction) {
        if (!visibleProjects.length) return;
        const activeCard = track.querySelector('.dimension-card.is-active');
        if (activeCard) {
            activeCard.classList.remove('is-active');
            activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
        }

        track.style.pointerEvents = 'none';
        stage.animate([
            { filter: 'brightness(.78)', transform: `translate3d(${direction * 6}px, 0, 0)` },
            { filter: 'brightness(1)', transform: 'translate3d(0, 0, 0)' }
        ], { duration: 360, easing: 'cubic-bezier(.18,.76,.28,1)' });

        window.setTimeout(() => {
            activeIndex = (activeIndex + direction + visibleProjects.length) % visibleProjects.length;
            track.style.pointerEvents = '';
            render();
        }, 280);
    }

    document.getElementById('dimensionPrev').addEventListener('click', () => move(-1));
    document.getElementById('dimensionNext').addEventListener('click', () => move(1));

    gallery.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
        event.preventDefault();
        wheelLocked = true;
        move(event.deltaY > 0 ? 1 : -1);
        setTimeout(() => { wheelLocked = false; }, 700);
    }, { passive: false });

    gallery.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    gallery.tabIndex = 0;

    let pointerStartX = 0;
    gallery.addEventListener('touchstart', event => {
        pointerStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    }, { passive: true });

    gallery.addEventListener('mousemove', event => {
        const rect = gallery.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
    });
    gallery.addEventListener('mouseleave', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    document.querySelectorAll('.dimension-category-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    window.addEventListener('resize', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    });

    setCategory(activeCategory);

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(item => {
                item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
            });
        });
    });

});

// ============================================================
// الحصول على عميل Supabase
// ============================================================
const supabaseClient = window.supabaseClient;

// ============================================================
// المتغيرات العامة
// ============================================================
let currentFilter = 'تصميم جرافيك';
let visibleProjects = 6;
let reviews = [];
let selectedService = '';
let paymentMethod = 'فودافون كاش';
let registerType = 'طالب';
let regCvFile = null;
let regCvFileData = null;

function initCustomCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'pro-cursor';
    cursor.innerHTML = '<span class="pro-cursor-dot"></span><span class="pro-cursor-ring"></span>';
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const renderCursor = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursor.querySelector('.pro-cursor-ring').style.transform =
            `translate3d(${ringX - mouseX}px, ${ringY - mouseY}px, 0)`;
        requestAnimationFrame(renderCursor);
    };

    document.addEventListener('pointermove', event => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursor.classList.add('visible');

        const interactive = event.target.closest(
            'a, button, input, textarea, select, [role="button"], .chatbot-toggle'
        );
        cursor.classList.toggle('interactive', Boolean(interactive));
    });

    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));

    renderCursor();
}

function initProInteractions() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const cardSelector = '.service-card, .portfolio-card, .testimonial-card, .account-card, .collab-item, .platform-card, .contact-card';
    document.addEventListener('pointermove', event => {
        const card = event.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    });
}

// ============================================================
// قسم المهارات - النسخة المحسّنة
// ============================================================

const SKILLS_DATA = [
    { name: "HTML5 & CSS3", icon: "fab fa-html5", level: 100, color: "#e34f26", category: "frontend" },
    { name: "JavaScript (ES6+)", icon: "fab fa-js", level: 92, color: "#f7df1e", category: "frontend" },
    { name: "React.js", icon: "fab fa-react", level: 78, color: "#61dafb", category: "frontend" },
    { name: "Bootstrap", icon: "fab fa-bootstrap", level: 95, color: "#3178c6", category: "frontend" },
    { name: "Python", icon: "fab fa-python", level: 10, color: "#3776ab", category: "frontend" },
    { name: "UI/UX Design", icon: "fas fa-pencil-ruler", level: 95, color: "#a259ff", category: "design" },
    { name: "Graphic Design", icon: "fas fa-paint-brush", level: 98, color: "#45a728", category: "design" },
    { name: "Video Editing", icon: "fas fa-video", level: 95, color: "#ff6b6b", category: "design" },
    { name: "Content Creation", icon: "fas fa-pen-nib", level: 85, color: "#c98012", category: "design" },
    { name: "مطور ويب واجهه اماميه", icon: "fas fa-laptop-code", level: 90, color: "#9dd90f", category: "design" },
    { name: "AI & Machine Learning", icon: "fas fa-brain", level: 99, color: "#7c3aed", category: "ai" },
    { name: "ChatGPT & LLMs", icon: "fas fa-robot", level: 99, color: "#10b981", category: "ai" },
    { name: "Git & GitHub", icon: "fab fa-github", level: 88, color: "#970197", category: "tools" },
    { name: "VS Code", icon: "fas fa-code", level: 95, color: "#007acc", category: "tools" },
    { name: "مدير حملات اعلانيه", icon: "fas fa-bullhorn", level: 85, color: "#f24e1e", category: "tools" },
    { name: "منشئ محتوي", icon: "fas fa-pen", level: 100, color: "#4f009e", category: "tools" },
];

const CATEGORY_NAMES = {
    frontend: 'واجهات أمامية',
    design: 'تصميم وإبداع',
    ai: 'ذكاء اصطناعي',
    tools: 'أدوات'
};

function getLevelText(level) {
    if (level >= 95) return 'خبير';
    if (level >= 85) return 'متقدم';
    if (level >= 70) return 'جيد جداً';
    if (level >= 50) return 'جيد';
    return 'مبتدئ';
}

// عرض المهارات
function renderSkills() {
    const orbit = document.getElementById('skillsOrbit');
    if (!orbit) return;
    const skillCount = document.getElementById('skillsOrbitCount');
    if (skillCount) skillCount.textContent = `${SKILLS_DATA.length} مهارة وتقنية`;

    orbit.innerHTML = SKILLS_DATA.map((skill, index) => {
        const categoryName = CATEGORY_NAMES[skill.category] || 'عام';
        const colorRgb = skill.color.slice(1).match(/.{2}/g)
            ?.map(value => parseInt(value, 16))
            .join(', ') || '66, 214, 197';
        const orbitIndex = index < 8 ? 0 : 1;
        const orbitSlot = index % 8;

        return `
            <div class="skill-satellite"
                 role="listitem"
                 data-orbit="${orbitIndex}"
                 data-slot="${orbitSlot}"
                 style="--skill-color:${skill.color};--skill-color-rgb:${colorRgb}"
                 title="${skill.name} — ${categoryName} · ${skill.level}% · ${getLevelText(skill.level)}">
                <span class="skill-satellite-icon" aria-hidden="true"><i class="${skill.icon}"></i></span>
                 <span class="skill-satellite-name" dir="auto">${skill.name}</span>
            </div>
        `;
    }).join('');

    initSkillsOrbit();
}

function initSkillsOrbit() {
    const field = document.getElementById('skillsOrbitField');
    const satellites = Array.from(document.querySelectorAll('.skill-satellite'));
    if (!field || !satellites.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let orbitTime = 0;
    let previousFrame = 0;
    let animationFrame = 0;
    let isVisible = false;
    let orbitRadiusX = [0, 0];
    let orbitRadiusY = [0, 0];

    const updateOrbitGeometry = () => {
        const width = field.clientWidth;
        const height = field.clientHeight;
        const sidePadding = width < 600 ? width * 0.12 : 92;
        const outerRadiusX = Math.max(68, width / 2 - sidePadding);
        const outerRadiusY = Math.max(130, height / 2 - 60);
        const innerRadiusXScale = Math.max(
            0.62,
            Math.min(0.95, 0.95 - ((width - 300) / 500) * 0.33)
        );
        orbitRadiusX = [outerRadiusX, outerRadiusX * innerRadiusXScale];
        orbitRadiusY = [outerRadiusY, outerRadiusY * 0.62];

        field.style.setProperty('--outer-orbit-width', `${outerRadiusX * 2}px`);
        field.style.setProperty('--outer-orbit-height', `${outerRadiusY * 2}px`);
        field.style.setProperty('--inner-orbit-width', `${orbitRadiusX[1] * 2}px`);
        field.style.setProperty('--inner-orbit-height', `${orbitRadiusY[1] * 2}px`);
    };

    const updatePositions = () => {
        satellites.forEach(satellite => {
            const orbit = Number(satellite.dataset.orbit);
            const slot = Number(satellite.dataset.slot);
            const direction = orbit === 0 ? 1 : -0.72;
            const phase = orbit === 0 ? 0 : Math.PI / 8;
            const angle = slot * (Math.PI / 4) + phase + orbitTime * direction;
            const depth = Math.sin(angle);
            const x = Math.cos(angle) * orbitRadiusX[orbit];
            const y = Math.sin(angle) * orbitRadiusY[orbit];
            const z = depth * 42;
            const scale = 0.88 + ((depth + 1) * 0.06);

            satellite.style.transform =
                `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
            satellite.style.opacity = String(0.58 + ((depth + 1) * 0.21));
            satellite.style.zIndex = String(depth > 0
                ? 18 + Math.round(depth * 4)
                : 5 + Math.round((depth + 1) * 2));
        });
    };

    const animate = timestamp => {
        if (!isVisible || reducedMotion) return;
        if (previousFrame) {
            orbitTime += Math.min((timestamp - previousFrame) / 1000, 0.05) * 0.16;
        }
        previousFrame = timestamp;
        updatePositions();
        animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
        if (reducedMotion || animationFrame) return;
        isVisible = true;
        previousFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
        isVisible = false;
        previousFrame = 0;
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    };

    updateOrbitGeometry();
    updatePositions();
    window.addEventListener('resize', () => {
        updateOrbitGeometry();
        updatePositions();
    }, { passive: true });

    if (reducedMotion) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) startAnimation();
            else stopAnimation();
        }, { threshold: 0.05 });
        observer.observe(field);
    } else {
        startAnimation();
    }
}

// ============================================================
// دوال مساعدة
// ============================================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// عرض المدونة
// ============================================================
async function fetchBlogPosts() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    grid.innerHTML = `<div class="skeleton-card"><div class="shimmer"></div><div class="skeleton-img"></div><div class="skeleton-line w80"></div><div class="skeleton-line w60"></div><div class="skeleton-line w40"></div></div>`.repeat(2);
    try {
        const apiKey = 'AIzaSyA8eWnuvi3FHuOBsMBlCfL77f7veKfVecw';
        const blogId = '4158891149885681385';
        const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&maxResults=3&fetchImages=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Blogger API error');
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
            grid.innerHTML = `<div style="text-align:center;padding:2rem">لا توجد مقالات حالياً، ترقبوا الجديد!</div>`;
            return;
        }
        grid.innerHTML = data.items.map(post => {
            const thumbnail = post.images && post.images.length > 0 ? post.images[0].url : null;
            const excerpt = post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : 'لا يوجد ملخص';
            const date = new Date(post.published).toLocaleDateString('ar-EG');
            const comments = post.replies ? post.replies.totalItems : 0;
            return `
                <div class="blog-card" data-aos="fade-up">
                    <div class="blog-img">${thumbnail ? `<img src="${thumbnail}" alt="${post.title}" loading="lazy" />` : '<i class="fas fa-image" style="font-size:3rem"></i>'}</div>
                    <div class="blog-content">
                        <div class="blog-date"><i class="fas fa-calendar"></i> ${date} ${comments > 0 ? `<span><i class="fas fa-comments"></i> ${comments}</span>` : ''}</div>
                        <h3 class="blog-title">${post.title}</h3>
                        <p class="blog-excerpt">${excerpt}</p>
                        <a href="${post.url}" target="_blank" rel="noopener noreferrer" class="read-more">اقرأ المقال كاملاً <i class="fas fa-arrow-left"></i></a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem">⚠️ تعذر تحميل المقالات. الانترنت معطل .</div>`;
    }
}

// ============================================================
// المهارات الدوارة - عرض 4 مهارات فقط
// ============================================================
function initRotatingSkills() {
    const container = document.getElementById('rotatingSkills');
    if (!container) return;

    const skillsToShow = SKILLS_DATA.slice(0, 6);

    const centerX = 280, centerY = 280;
    const orbitProfiles = [
        { radiusX: 218, radiusY: 156, speed: 1.00, phase: 0, wave: 8 },
        { radiusX: 244, radiusY: 184, speed: -0.72, phase: 24, wave: 12 },
        { radiusX: 202, radiusY: 222, speed: 0.58, phase: 48, wave: 9 },
        { radiusX: 252, radiusY: 142, speed: -0.46, phase: 72, wave: 14 }
    ];

    let angle = 0;
    const skillElements = skillsToShow.map((skill, idx) => {
        const div = document.createElement('div');
        div.className = 'rotating-skill';
        div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
        div.innerHTML = `
            <div class="skill-cell" style="background:linear-gradient(135deg,${skill.color}33,${skill.color}11);border:2px solid ${skill.color};color:${skill.color}"><i class="${skill.icon}"></i></div>
            <span>${skill.name}</span>
        `;
        div.dataset.index = idx;
        container.appendChild(div);
        return div;
    });

    function updatePositions() {
        angle += 0.12;
        skillElements.forEach((el, idx) => {
            const orbit = orbitProfiles[idx % orbitProfiles.length];
            const a = (idx / skillsToShow.length) * 360 + (angle * orbit.speed) + orbit.phase;
            const rad = a * Math.PI / 180;
            const wavePhase = (angle * orbit.speed * 1.7 + orbit.phase) * Math.PI / 180;
            const waveOffset = Math.sin(wavePhase) * orbit.wave;
            const driftOffset = Math.cos(wavePhase * 0.65) * (orbit.wave * 0.45);
            const x = centerX + (orbit.radiusX + waveOffset) * Math.cos(rad) + driftOffset * Math.sin(rad);
            const y = centerY + (orbit.radiusY + waveOffset) * Math.sin(rad) + driftOffset * Math.cos(rad);
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            const depth = Math.max(0, Math.min(1, (y - (centerY - orbit.radiusY)) / (orbit.radiusY * 2)));
            const scale = 0.88 + (depth * 0.16);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.style.opacity = 0.76 + (depth * 0.24);
            el.style.zIndex = Math.round(2 + depth * 4);
        });
        requestAnimationFrame(updatePositions);
    }
    updatePositions();
}

// ============================================================
// الكتابة التلقائية
// ============================================================
function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;
    
    const phrases = [
        "مطور ويب Front-End",
        "مصمم جرافيك",
        "خبير مونتاج فيديو",
        "متخصص ذكاء اصطناعي",
        "مدير حملات اعلانية",
        "مدير سوشيال ميديا",
        "مقدم حلول ابتكاريه لمشروعك",
        "استشاري",
    ];
    
    let idx = 0, charIdx = 0, isDeleting = false;
    let timeoutId = null;
    
    function type() {
        const current = phrases[idx];
        
        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 40);
            } else {
                isDeleting = false;
                idx = (idx + 1) % phrases.length;
                timeoutId = setTimeout(type, 300);
            }
        } else {
            if (charIdx < current.length) {
                charIdx++;
                el.innerHTML = current.substring(0, charIdx) + '<span class="cursor">|</span>';
                timeoutId = setTimeout(type, 70);
            } else {
                isDeleting = true;
                timeoutId = setTimeout(type, 2200);
            }
        }
    }
    
    type();
    
    // إيقاف عند مغادرة الصفحة (تحسين الأداء)
    window.addEventListener('beforeunload', () => {
        if (timeoutId) clearTimeout(timeoutId);
    });
}

// ============================================================
// عداد الزيارات
// ============================================================
function initVisitCounter() {
    let count = parseInt(localStorage.getItem('afm_visits') || '0') + 1;
    localStorage.setItem('afm_visits', String(count));
    const el = document.getElementById('visitCount');
    if (el) el.textContent = count;
}

// ============================================================
// شات بوت - إرسال إلى البريد الإلكتروني فقط
// ============================================================
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle');
    const windowEl = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const container = document.getElementById('chatbot');
    const hint = document.getElementById('chatbotHint');
    const suggestionButtons = document.querySelectorAll('.chatbot-suggestion');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const messages = document.getElementById('chatMessages');

    if (!toggle || !windowEl) return;

    let chatState = 'idle';
    let userData = { name: '', phone: '', message: '' };

    function startConversation() {
        if (chatState === 'idle') {
            setTimeout(() => {
                addMessage('👋 مرحباً بك في شات Abdel Fdil Mohamed!', 'bot');
                setTimeout(() => {
                    addMessage('📝 أرجو منك إدخال البيانات التالية:', 'bot');
                    setTimeout(() => {
                        addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                        chatState = 'asking_name';
                    }, 600);
                }, 600);
            }, 500);
        }
    }

    toggle.addEventListener('click', () => {
        const isHidden = windowEl.style.display === 'none' || windowEl.style.display === '';
        windowEl.style.display = isHidden ? 'flex' : 'none';
        container?.classList.toggle('chat-open', isHidden);
        document.getElementById('backToTop')?.classList.toggle('chat-open', isHidden);
        toggle.setAttribute('aria-label', isHidden ? 'إغلاق الدردشة' : 'فتح الدردشة');
        if (isHidden && (chatState === 'idle' || chatState === 'done')) {
            resetChat();
            setTimeout(startConversation, 300);
        }
    });

    suggestionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.chatOpen === 'true') {
                if (windowEl.style.display === 'none' || windowEl.style.display === '') {
                    toggle.click();
                }
                return;
            }

            const target = button.dataset.chatTarget;
            if (target) {
                container?.classList.add('hint-dismissed');
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    let hintDismissed = false;
    window.addEventListener('scroll', () => {
        if (!hintDismissed && window.scrollY > 40) {
            hintDismissed = true;
            container?.classList.add('hint-dismissed');
        }
    }, { passive: true });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            windowEl.style.display = 'none';
            container?.classList.remove('chat-open');
            document.getElementById('backToTop')?.classList.remove('chat-open');
            toggle.setAttribute('aria-label', 'فتح الدردشة');
        });
    }

    function resetChat() {
        chatState = 'idle';
        userData = { name: '', phone: '', message: '' };
        if (messages) {
            messages.innerHTML = `
                <div class="chat-message bot">
                    <div class="chat-bubble">👋 مرحباً! أنا مساعدك الذكي.</div>
                </div>
            `;
        }
    }

    function addMessage(text, sender) {
        if (!messages) return;
        const div = document.createElement('div');
        div.className = `chat-message ${sender}`;
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        div.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        hideTyping();
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot typing-indicator-container';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="chat-bubble typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function sendToEmail(name, phone, message) {
    // إعداد البيانات المرسلة إلى EmailJS
    const templateParams = {
        from_name: name,
        from_phone: phone,
        message: message,
        to_email: 'abdelfdilmohamed@gmail.com',
        date: new Date().toLocaleString('ar-EG'),
        time: new Date().toLocaleTimeString('ar-EG')
    };

    // الإرسال التلقائي عبر EmailJS
    emailjs.send('service_px38t6e', 'template_26ll7mc', templateParams)
        .then(function(response) {
            console.log('✅ تم إرسال البريد الإلكتروني بنجاح!', response.status, response.text);
        })
        .catch(function(error) {
            console.error('❌ فشل إرسال البريد الإلكتروني:', error);
        });
}

    function handleUserMessage(text) {
        const trimmed = text.trim();

        switch (chatState) {
            case 'asking_name':
                if (trimmed.length < 2) {
                    addMessage('❌ يرجى إدخال اسم صحيح (على الأقل حرفين)', 'bot');
                    return;
                }
                userData.name = trimmed;
                chatState = 'asking_phone';
                addMessage(`✅ تم حفظ الاسم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('📱 **يرجى إدخال رقم التواصل واتساب(11 رقم):**', 'bot');
                }, 500);
                break;

            case 'asking_phone':
                const phoneRegex = /^01[0-9]{9}$/;
                if (!phoneRegex.test(trimmed)) {
                    addMessage('❌ يرجى إدخال رقم هاتف صحيح مكون من 11 رقم (مثال: 01006153136)', 'bot');
                    return;
                }
                userData.phone = trimmed;
                chatState = 'asking_message';
                addMessage(`✅ تم حفظ الرقم: **${trimmed}**`, 'bot');
                setTimeout(() => {
                    addMessage('✍️ **الرجاء كتابة استفسارك أو طلبك:**', 'bot');
                }, 500);
                break;

            case 'asking_message':
                if (trimmed.length < 3) {
                    addMessage('❌ يرجى كتابة استفسارك بشكل أوضح (على الأقل 3 أحرف)', 'bot');
                    return;
                }
                userData.message = trimmed;
                chatState = 'done';
                addMessage(`✅ تم حفظ استفسارك: **${trimmed}**`, 'bot');

                setTimeout(() => {
                    addMessage('📧 جاري إرسال بياناتك إلى البريد الإلكتروني...', 'bot');
                    showTyping();

                    setTimeout(() => {
                        hideTyping();
                        sendToEmail(userData.name, userData.phone, userData.message);
                        addMessage('✅ **تم إرسال بياناتك إلى البريد الإلكتروني!**', 'bot');
                        addMessage('📨 سيتم التواصل معك قريباً.', 'bot');
                        addMessage('💡 يمكنك كتابة "بداية" لبدء محادثة جديدة.', 'bot');

                        setTimeout(() => {
                            chatState = 'idle';
                            userData = { name: '', phone: '', message: '' };
                        }, 3000);
                    }, 1500);
                }, 600);
                break;

            case 'done':
            case 'idle':
            default:
                const lower = trimmed.toLowerCase();
                if (lower.includes('بداية') || lower.includes('start') || lower.includes('new')) {
                    resetChat();
                    setTimeout(() => {
                        addMessage('🔄 تم بدء محادثة جديدة!', 'bot');
                        setTimeout(() => {
                            addMessage('✏️ **يرجى كتابة اسمك الكامل:**', 'bot');
                            chatState = 'asking_name';
                        }, 500);
                    }, 400);
                } else if (lower.includes('مساعدة') || lower.includes('help')) {
                    addMessage('📌 **الأوامر المتاحة:**\n- اكتب "بداية" لبدء محادثة جديدة\n- اكتب "مساعدة" لعرض هذه الرسالة', 'bot');
                } else {
                    addMessage('📝 يرجى كتابة "بداية" لبدء محادثة جديدة أو "مساعدة" لعرض الأوامر.', 'bot');
                }
                break;
        }
    }

    async function sendChat() {
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        handleUserMessage(text);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') sendChat();
        });
    }
}

// ============================================================
// دوال المشاريع - مع فلتر افتراضي لتصميم جرافيك وعرض 3 مشاريع فقط
// ============================================================
let currentCategory = 'تصميم جرافيك';
const PROJECTS_PER_PAGE = 12;
let isShowingAll = false;

function filterPortfolio(category) {
    currentCategory = category;
    const cards = document.querySelectorAll('.portfolio-card');
    let totalInCategory = 0;

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            totalInCategory++;
        }
    });

    const maxToShow = isShowingAll ? totalInCategory : Math.min(PROJECTS_PER_PAGE, totalInCategory);
    let shownCount = 0;

    const noProjectsMsg = document.getElementById('noProjectsMessage');
    if (noProjectsMsg) noProjectsMsg.remove();

    if (totalInCategory === 0) {
        cards.forEach(card => {
            card.style.display = 'none';
        });

        const portfolioGrid = document.getElementById('portfolioGrid');
        if (portfolioGrid) {
            const msgDiv = document.createElement('div');
            msgDiv.id = 'noProjectsMessage';
            msgDiv.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                width: 100%;
                grid-column: 1 / -1;
            `;
            msgDiv.innerHTML = `
                <div style="
                    background: var(--bg-card);
                    border-radius: 32px;
                    padding: 3rem 2rem;
                    box-shadow: 0 8px 30px rgba(0,0,0,0.1);
                    max-width: 500px;
                    margin: 0 auto;
                ">
                    <i class="fas fa-folder-open" style="font-size: 4rem; color: var(--accent); margin-bottom: 1rem; opacity: 0.6;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">لا توجد مشاريع</h3>
                    <p style="color: var(--text-secondary);">لا يوجد مشاريع في فئة "<strong>${category}</strong>" حالياً</p>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">يمكنك تصفح الفئات الأخرى</p>
                </div>
            `;
            portfolioGrid.appendChild(msgDiv);
        }

        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none';
        }

        console.log(`📂 لا توجد مشاريع في فئة: ${category}`);
        return;
    }

    cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'الكل' || cardCategory === category) {
            if (shownCount < maxToShow) {
                card.style.display = 'block';
                shownCount++;
            } else {
                card.style.display = 'none';
            }
        } else {
            card.style.display = 'none';
        }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreContainer && loadMoreBtn) {
        if (totalInCategory > PROJECTS_PER_PAGE) {
            loadMoreContainer.style.display = 'block';

            if (isShowingAll) {
                loadMoreBtn.innerHTML = `<i class="fas fa-minus"></i> عرض أقل`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = false;
                    filterPortfolio(category);
                };
            } else {
                const remaining = totalInCategory - shownCount;
                loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> عرض ${remaining} مشاريع أخرى`;
                loadMoreBtn.onclick = function () {
                    isShowingAll = true;
                    filterPortfolio(category);
                };
            }
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }

    console.log(`📂 عرض ${shownCount} من ${totalInCategory} مشروع في فئة: ${category}`);
}

// تهيئة أزرار التصفية
function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const category = this.dataset.category;
            isShowingAll = false;
            filterPortfolio(category);
        });
    });

    const defaultBtn = document.querySelector('.filter-btn[data-category="تصميم جرافيك"]');
    if (defaultBtn) {
        setTimeout(() => {
            defaultBtn.click();
        }, 100);
    } else {
        setTimeout(() => {
            filterPortfolio('تصميم جرافيك');
        }, 100);
    }
}

// تهيئة زر عرض المزيد
function initLoadMoreButton() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        console.log('✅ زر عرض المزيد جاهز');
    }
}

// ============================================================
// دالة initProjectCards
// ============================================================
function initProjectCards() {
    document.querySelectorAll('.portfolio-card').forEach(card => {
        if (!card.querySelector('.portfolio-share-btn')) {
            const shareBtn = document.createElement('button');
            shareBtn.className = 'portfolio-share-btn';
            shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareBtn.setAttribute('aria-label', 'مشاركة المشروع');
            shareBtn.title = 'مشاركة المشروع';
            const imgDiv = card.querySelector('.portfolio-img');
            if (imgDiv) {
                imgDiv.appendChild(shareBtn);
            }

            shareBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const projectData = {
                    id: card.dataset.id || card.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                    title: card.dataset.title || card.querySelector('h3')?.textContent || 'مشروع',
                    desc: card.dataset.desc || card.querySelector('p')?.textContent || 'لا يوجد وصف',
                    category: card.dataset.category || card.querySelector('.portfolio-tags span')?.textContent || 'عام',
                    link: card.dataset.link || '#',
                    img: card.dataset.img || card.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
                };
                openShareModalWithVisit(projectData);
            });
        }

        card.addEventListener('click', function(e) {
            if (e.target.closest('.portfolio-share-btn')) return;
            if (e.target.closest('a')) return;
            const projectData = {
                id: this.dataset.id || this.dataset.title?.replace(/\s+/g, '-').toLowerCase() || Date.now(),
                title: this.dataset.title || this.querySelector('h3')?.textContent || 'مشروع',
                desc: this.dataset.desc || this.querySelector('p')?.textContent || 'لا يوجد وصف',
                category: this.dataset.category || this.querySelector('.portfolio-tags span')?.textContent || 'عام',
                link: this.dataset.link || '#',
                img: this.dataset.img || this.querySelector('.portfolio-img')?.style?.backgroundImage?.replace(/url\(['"]?([^'"]+)['"]?\)/, '$1') || 'img/default-project.jpg'
            };
            openProjectModal(projectData);
        });
    });
}

// ============================================================
// معالج زر المشاركة
// ============================================================
function initShareButtons() {
    const shareButtons = document.querySelectorAll('.portfolio-share-btn');

    shareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const shareLink = this.dataset.shareLink || window.location.href;
            const shareTitle = this.dataset.shareTitle || 'مشروع';
            openShareModalWithLink(shareLink, shareTitle);
        });
    });
}

// دالة فتح مودال المشاركة مع رابط مخصص
function openShareModalWithLink(shareLink, shareTitle) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = shareTitle || 'مشروع';

    const shareUrl = shareLink || window.location.href;
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle || 'مشروع');

    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const projectId = shareTitle.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

document.addEventListener('DOMContentLoaded', function() {
    initShareButtons();
});

// ============================================================
// مودال المشاركة وعداد الزيارات
// ============================================================
function openShareModal(projectData) {
    let overlay = document.getElementById('shareModalOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'shareModalOverlay';
        overlay.className = 'share-modal-overlay';
        overlay.innerHTML = `
            <div class="share-modal" onclick="event.stopPropagation()">
                <button class="modal-close-btn" id="shareModalCloseBtn"><i class="fas fa-times"></i></button>
                <h3><i class="fas fa-share-alt"></i> مشاركة المشروع</h3>
                <div class="project-title-share" id="shareProjectTitle"></div>
                <div class="share-url-box">
                    <input type="text" id="shareUrlInput" readonly>
                    <button class="copy-btn" id="shareCopyBtn"><i class="fas fa-copy"></i> نسخ</button>
                </div>
                <div class="share-social-icons">
                    <a href="#" class="whatsapp" target="_blank" id="shareWhatsapp"><i class="fab fa-whatsapp"></i></a>
                    <a href="#" class="facebook" target="_blank" id="shareFacebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="twitter" target="_blank" id="shareTwitter"><i class="fab fa-x-twitter"></i></a>
                    <a href="#" class="linkedin" target="_blank" id="shareLinkedin"><i class="fab fa-linkedin-in"></i></a>
                </div>
                <div class="share-visit-counter">
                    <i class="fas fa-eye"></i>
                    <span>عدد الزيارات: <strong id="shareVisitCount">0</strong></span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeShareModal();
            }
        });

        document.getElementById('shareModalCloseBtn').addEventListener('click', closeShareModal);

        document.getElementById('shareCopyBtn').addEventListener('click', function() {
            const input = document.getElementById('shareUrlInput');
            input.select();
            input.setSelectionRange(0, 99999);
            navigator.clipboard.writeText(input.value).then(() => {
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                this.classList.add('copied');
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                    this.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                document.execCommand('copy');
                this.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-copy"></i> نسخ';
                }, 2000);
            });
        });
    }

    const titleEl = document.getElementById('shareProjectTitle');
    const urlInput = document.getElementById('shareUrlInput');
    const visitCountEl = document.getElementById('shareVisitCount');

    titleEl.textContent = projectData.title || 'مشروع';

    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    const shareUrl = window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(projectId);
    urlInput.value = shareUrl;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(projectData.title || 'مشروع');
    document.getElementById('shareWhatsapp').href = `https://wa.me/?text=${encodedTitle}%20-%20${encodedUrl}`;
    document.getElementById('shareFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById('shareTwitter').href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    document.getElementById('shareLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

    const visits = getProjectVisits(projectId);
    visitCountEl.textContent = visits;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    const overlay = document.getElementById('shareModalOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function getProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    return data[projectId] || 0;
}

function incrementProjectVisits(projectId) {
    const key = 'afm_project_visits';
    let data = JSON.parse(localStorage.getItem(key) || '{}');
    data[projectId] = (data[projectId] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
    return data[projectId];
}

function openShareModalWithVisit(projectData) {
    const projectId = projectData.id || projectData.title?.replace(/\s+/g, '-').toLowerCase() || Date.now();
    incrementProjectVisits(projectId);
    openShareModal(projectData);
}

// ============================================================
// دالة openProjectModal
// ============================================================
function openProjectModal(projectData) {
    const modal = document.getElementById('projectModal');
    const img = document.getElementById('projectModalImage');
    const category = document.getElementById('projectModalCategory');
    const title = document.getElementById('projectModalTitle');
    const desc = document.getElementById('projectModalDesc');
    const link = document.getElementById('projectModalLink');

    if (!modal) return;
    if (img) { img.src = projectData.img || 'img/default-project.jpg'; img.alt = projectData.title || 'مشروع'; }
    if (category) category.textContent = projectData.category || 'عام';
    if (title) title.textContent = projectData.title || 'مشروع';
    if (desc) desc.textContent = projectData.desc || 'لا يوجد وصف';
    if (link) {
        link.href = projectData.link || '#';
        link.style.display = (projectData.link && projectData.link !== '#') ? 'inline-flex' : 'none';
    }
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// ====== دوال آراء العملاء مع Supabase ======
// ============================================================

// جلب الآراء من Supabase
async function loadReviewsFromSupabase() {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            loadReviewsFromLocalStorage();
            return;
        }

        console.log('🔄 جلب الآراء من Supabase...');

        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('❌ خطأ في Supabase:', error);
            loadReviewsFromLocalStorage();
            return;
        }

        if (data && data.length > 0) {
            console.log(`✅ تم جلب ${data.length} رأي من Supabase`);
            reviews = data.map(r => ({
                id: r.id,
                name: r.name,
                role: r.role || 'عميل',
                text: r.text,
                stars: r.stars || 5,
                avatar: r.avatar || r.name.charAt(0),
                created_at: r.created_at
            }));
            renderReviews();
        } else {
            console.log('📦 لا توجد آراء في Supabase، نتحقق من localStorage');
            loadReviewsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ خطأ في جلب الآراء:', error);
        loadReviewsFromLocalStorage();
    }
}

// تحميل من localStorage
function loadReviewsFromLocalStorage() {
    const saved = localStorage.getItem('afm_reviews');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.length) {
                reviews = parsed;
                renderReviews();
                console.log(`📦 تم تحميل ${reviews.length} رأي من localStorage`);
            }
        } catch (e) {
            console.error('❌ خطأ في localStorage:', e);
        }
    }
}

// إضافة رأي جديد إلى Supabase
async function addReviewToSupabase(name, role, text, stars) {
    try {
        if (!supabaseClient) {
            console.warn('⚠️ Supabase client not initialized');
            saveReviewLocally(name, role, text, stars);
            return;
        }

        const newReview = {
            id: Date.now(),
            name: name,
            role: role || 'عميل',
            text: text,
            stars: stars || 5,
            avatar: name.charAt(0)
        };

        console.log('📤 إضافة رأي إلى Supabase...', newReview);

        const { data, error } = await supabaseClient
            .from('reviews')
            .insert([{
                id: newReview.id,
                name: newReview.name,
                role: newReview.role,
                text: newReview.text,
                stars: newReview.stars,
                avatar: newReview.avatar
            }])
            .select();

        if (error) {
           
            saveReviewLocally(name, role, text, stars);
            return;
        }

        

        reviews.unshift(newReview);
        renderReviews();
        localStorage.setItem('afm_reviews', JSON.stringify(reviews));
        showToast('✅ تم إضافة رأيك بنجاح!');

    } catch (error) {
        
        saveReviewLocally(name, role, text, stars);
    }
}

// ==========================================
//   عرض آراء العملاء
// ==========================================
function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    if (!reviews || reviews.length === 0) {
        grid.innerHTML = `<div style="text-align:center;padding:2rem;width:100%;color:var(--text-secondary)">لا توجد آراء حالياً، كن أول من يضيف رأيه!</div>`;
        initTestimonialsSlider();
        return;
    }

    reviews.forEach(r => grid.appendChild(createReviewCard(r, true)));
    initTestimonialsSlider();

    if (window.AOS) AOS.refresh();
    console.log(`✅ عرض جميع الآراء: ${reviews.length}`);
}

function initTestimonialsSlider() {
    const track = document.getElementById('testimonialsGrid');
    if (!track) return;

    const slider = track.closest('.testimonials-slider');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsContainer = slider?.querySelector('.testimonials-dots');
    const nextBtn = slider?.querySelector('.testimonials-next');
    const prevBtn = slider?.querySelector('.testimonials-prev');
    if (!slider || !dotsContainer) return;

    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `الانتقال إلى الرأي ${index + 1}`);
        dot.addEventListener('click', () => scrollToReview(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));
    let currentIndex = 0;

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToReview(index) {
        if (index < 0 || index >= cards.length) return;
        const cardRect = cards[index].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(index);
    }

    if (nextBtn) {
        nextBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex + 1) % cards.length)
            : null;
    }
    if (prevBtn) {
        prevBtn.onclick = cards.length
            ? () => scrollToReview((currentIndex - 1 + cards.length) % cards.length)
            : null;
    }

    let scrollTimeout;
    track.onscroll = () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    };

    slider.querySelector('.testimonials-controls').style.display =
        cards.length > 1 ? '' : 'none';
    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.testimonialsAutoplayTimer) {
            clearInterval(window.testimonialsAutoplayTimer);
        }

        let paused = false;
        slider.addEventListener('mouseenter', () => { paused = true; });
        slider.addEventListener('mouseleave', () => { paused = false; });
        slider.addEventListener('focusin', () => { paused = true; });
        slider.addEventListener('focusout', () => { paused = false; });
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.testimonialsAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToReview((currentIndex + 1) % cards.length);
            }
        }, 4200);
    }
}

// ==========================================
//   إنشاء بطاقة رأي
// ==========================================
function createReviewCard(r, useAOS) {
    const card = document.createElement('div');
    card.className = 'testimonial-card saved-review';
    if (useAOS) card.setAttribute('data-aos', 'zoom-in');

    const stars = Array(5).fill().map((_, i) =>
        `<i class="fas fa-star" style="color:${i < r.stars ? '#fbbf24' : 'var(--border-light)'}"></i>`
    ).join('');

    card.innerHTML = `
        <div class="stars">${stars}</div>
        <p class="testimonial-text">${escapeHtml(r.text)}</p>
        <div class="client-info">
            <div class="client-avatar">${r.avatar || escapeHtml(r.name.charAt(0))}</div>
            <div>
                <div class="client-name"><i class="fas fa-user"></i> ${escapeHtml(r.name)}</div>
                <div class="client-title">${escapeHtml(r.role || "عميل")}</div>
            </div>
        </div>
    `;
    return card;
}

// حماية من XSS
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================
// ====== التهيئة العامة ======
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('🚀 بدء تهيئة الموقع...');
    initCustomCursor();
    initProInteractions();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('تعذر تسجيل Service Worker:', error);
        });
    }

    AOS.init({ duration: 800, once: true, easing: 'ease-out' });

    renderSkills();
    fetchBlogPosts();
    initRotatingSkills();
    initTyping();
    initVisitCounter();
    initChatbot();
    initProjectCards();
    initFilterButtons();

    loadReviewsFromSupabase();

    // القائمة المتنقلة
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileMenuClose');
    const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');
    const closeMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.remove('open');
        document.body.classList.remove('mobile-menu-open');
    };
    const openMobileMenu = () => {
        if (mobileMenu) mobileMenu.classList.add('open');
        document.body.classList.add('mobile-menu-open');
    };
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', openMobileMenu);
    }
    const mobileMenuTrigger = document.getElementById('mobileMenuTrigger');
    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener('click', openMobileMenu);
    }
    if (mobileClose && mobileMenu) {
        mobileClose.addEventListener('click', closeMobileMenu);
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    if (mobileMenuBackdrop) {
        mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
    }
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    // تبديل الثيم
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('light');
            const icon = this.querySelector('i');
            if (document.body.classList.contains('light')) {
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
        });
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            const icon = themeBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-sun';
        }
    }

    // شريط التقدم
    const progressBar = document.getElementById('progressBar');
    const scrollFill = document.getElementById('scrollFill');
    const backToTop = document.getElementById('backToTop');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function () {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
        if (progressBar) progressBar.style.width = progress + '%';
        if (scrollFill) scrollFill.style.height = progress + '%';
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
    window.dispatchEvent(new Event('scroll'));

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu a[href^="#"]'));
    const navSections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            const visibleEntry = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visibleEntry) return;

            navLinks.forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });

            document.querySelectorAll('.mobile-app-link[href^="#"]').forEach(link => {
                const isActive = link.getAttribute('href') === `#${visibleEntry.target.id}`;
                link.classList.toggle('active', isActive);
            });
        }, {
            rootMargin: '-20% 0px -55% 0px',
            threshold: [0.05, 0.25, 0.5]
        });

        navSections.forEach(section => navObserver.observe(section));
    }

    // بقعة الضوء
    const spotlight = document.getElementById('spotlight');
    if (spotlight) {
        document.addEventListener('mousemove', function (e) {
            const x = (e.clientX / window.innerWidth) * 100;
            const y = (e.clientY / window.innerHeight) * 100;
            spotlight.style.setProperty('--x', x + '%');
            spotlight.style.setProperty('--y', y + '%');
        });
    }

    // أزرار السيرة الذاتية
    const cvHeaderBtn = document.getElementById('cvHeaderBtn');
    const cvMobileBtn = document.getElementById('cvMobileBtn');
    const cvModal = document.getElementById('cvModal');
    if (cvHeaderBtn && cvModal) {
        cvHeaderBtn.addEventListener('click', () => { cvModal.style.display = 'flex'; });
    }
    if (cvMobileBtn && cvModal) {
        cvMobileBtn.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.remove('open');
            document.body.classList.remove('mobile-menu-open');
            cvModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // مودال طلب الخدمة
    const serviceModal = document.getElementById('serviceModal');
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        document.querySelectorAll('.request-btn').forEach(btn => {
            const serviceName = btn.dataset.service;
            if (serviceName) {
                const opt = document.createElement('option');
                opt.value = serviceName;
                opt.textContent = serviceName;
                serviceSelect.appendChild(opt);
            }
        });
    }

    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }
    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', () => { serviceModal.style.display = 'flex'; });
    }

    const serviceNextBtn = document.getElementById('serviceNextBtn');
    if (serviceNextBtn && serviceModal) {
        serviceNextBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            if (!name || !phone || phone.length !== 11) {
                showToast('❌ الاسم ورقم الواتساب (11 رقم) مطلوبان');
                return;
            }
            selectedService = serviceSelect ? serviceSelect.value : '';
            serviceModal.style.display = 'none';
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'flex';
        });
    }

    // مودال الدفع
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function () {
            paymentMethod = this.value;
        });
    });

    const paymentConfirmBtn = document.getElementById('paymentConfirmBtn');
    if (paymentConfirmBtn) {
        paymentConfirmBtn.addEventListener('click', function () {
            const name = document.getElementById('serviceName')?.value?.trim() || '';
            const phone = document.getElementById('servicePhone')?.value?.trim() || '';
            const paymentText = paymentMethod === 'فودافون كاش' ? 'رقم فودافون كاش: 01006153136' :
                paymentMethod === 'إنستا باي' ? 'رقم إنستا باي: 01006153136' : 'الدفع نقداً عند التسليم';
            const msg = `طلب خدمة جديد:\nالاسم: ${name}\nرقم الواتساب: ${phone}\nالخدمة: ${selectedService}\nطريقة الدفع: ${paymentMethod}\n${paymentText}`;
            window.open(`https://wa.me/201006153136?text=${encodeURIComponent(msg)}`, '_blank');
            showToast('✅ تم إرسال طلبك بنجاح!');
            const paymentModal = document.getElementById('paymentModal');
            if (paymentModal) paymentModal.style.display = 'none';
        });
    }

    // نموذج التواصل مع EmailJS
    (function loadEmailJS() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            emailjs.init('2DbC_yKxzyd8SOTG4');
            initForm();
        };
        document.head.appendChild(script);
    })();

    function initForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const newForm = contactForm.cloneNode(true);
        contactForm.parentNode.replaceChild(newForm, contactForm);

        newForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName')?.value?.trim() || '';
            const email = document.getElementById('contactEmail')?.value?.trim() || '';
            const phone = document.getElementById('contactPhone')?.value?.trim() || '';
            const message = document.getElementById('contactMessage')?.value?.trim() || '';

            if (!name || !email || !phone || !message) {
                showToast('⚠️ يرجى ملء جميع الحقول');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showToast('⚠️ يرجى إدخال بريد إلكتروني صحيح');
                return;
            }

            if (!/^\d{11}$/.test(phone)) {
                showToast('⚠️ رقم الهاتف يجب أن يكون 11 رقمًا');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
            submitBtn.disabled = true;

            const templateParams = {
                from_name: name,
                from_email: email,
                phone: phone,
                message: message,
                to_email: 'abdelfdilmohamed@gmail.com'
            };

            emailjs.send('service_xo1lm8o', 'template_n4qin0k', templateParams)
                .then(function(response) {
                    showToast('✅ تم إرسال رسالتك بنجاح!');
                    newForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                })
                .catch(function(error) {
                    showToast('❌ حدث خطأ: ' + (error.text || 'حاول مرة أخرى'));
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }

    // إضافة رأي
    const addReviewBtn = document.getElementById('addReviewBtn');
    const reviewForm = document.getElementById('reviewForm');
    const reviewModal = document.getElementById('reviewModal');
    const cancelReviewBtn = document.getElementById('cancelReviewBtn');
    const submitReviewBtn = document.getElementById('submitReviewBtn');
    const closeReviewModal = () => {
        if (!reviewModal) return;
        reviewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addReviewBtn?.focus();
    };

    if (addReviewBtn && reviewForm && reviewModal) {
        addReviewBtn.addEventListener('click', function () {
            reviewModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('reviewName')?.focus();
        });
    }
    if (cancelReviewBtn && reviewModal) {
        cancelReviewBtn.addEventListener('click', function () {
            closeReviewModal();
        });
    }
    if (reviewModal) {
        reviewModal.addEventListener('keydown', function (event) {
            if (event.key !== 'Tab') return;
            const focusableElements = reviewModal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (!firstElement || !lastElement) return;

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        });
    }

    document.querySelectorAll('#starRating .fa-star').forEach(star => {
        star.addEventListener('click', function () {
            const val = parseInt(this.dataset.star);
            document.querySelectorAll('#starRating .fa-star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.star) <= val);
            });
        });
    });

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', function () {
            const name = document.getElementById('reviewName')?.value?.trim() || '';
            const role = document.getElementById('reviewRole')?.value?.trim() || 'عميل';
            const text = document.getElementById('reviewText')?.value?.trim() || '';

            if (!name || !text) {
                showToast('❌ الرجاء إدخال الاسم ونص الرأي');
                return;
            }

            const stars = document.querySelectorAll('#starRating .fa-star.active').length || 5;
            addReviewToSupabase(name, role, text, stars);

            const nameInput = document.getElementById('reviewName');
            const roleInput = document.getElementById('reviewRole');
            const textInput = document.getElementById('reviewText');
            if (nameInput) nameInput.value = '';
            if (roleInput) roleInput.value = 'عميل';
            if (textInput) textInput.value = '';
            closeReviewModal();
        });
    }

    // إغلاق المودالات
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                if (this === reviewModal) {
                    closeReviewModal();
                } else {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                if (modal.style.display === 'flex') {
                    if (modal === reviewModal) {
                        closeReviewModal();
                    } else {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                }
            });
        }
    });

    console.log('✅ تم تهيئة الموقع بنجاح!');
});

// ============================================================
// إصلاح زر طلب خدمة في الخدمات
// ============================================================
function initServiceRequestButtons() {
    document.querySelectorAll('.request-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const serviceName = this.dataset.service;
            const serviceModal = document.getElementById('serviceModal');
            const serviceSelect = document.getElementById('serviceSelect');

            if (serviceModal && serviceSelect) {
                if (serviceName) {
                    for (let option of serviceSelect.options) {
                        if (option.value === serviceName) {
                            serviceSelect.value = serviceName;
                            break;
                        }
                    }
                }
                serviceModal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    });
}

// إصلاح زر تسجيل مجاني
function initRegisterButton() {
    const registerBtn = document.getElementById('registerBtn');
    const registerModal = document.getElementById('registerModal');

    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function () {
            registerModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

// إصلاح زر طلب خدمة الرئيسي
function initMainServiceRequestButtons() {
    const requestBtn1 = document.getElementById('requestServiceBtn');
    const requestBtn2 = document.getElementById('requestServiceBtn2');
    const serviceModal = document.getElementById('serviceModal');

    if (requestBtn1 && serviceModal) {
        requestBtn1.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    if (requestBtn2 && serviceModal) {
        requestBtn2.addEventListener('click', function () {
            serviceModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }
}

initServiceRequestButtons();
initMainServiceRequestButtons();
initRegisterButton();

// سلايدر قسم الخدمات
document.addEventListener('DOMContentLoaded', function () {
    const track = document.getElementById('servicesGrid');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.service-card'));
    const nextBtn = document.querySelector('.slider-btn.next');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const dotsContainer = document.querySelector('.slider-dots');
    if (!cards.length || !dotsContainer) return;

    let currentIndex = 0;
    dotsContainer.innerHTML = '';

    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', `الانتقال للخدمة ${index + 1}`);
        dot.setAttribute('role', 'tab');
        dot.addEventListener('click', () => scrollToCard(index));
        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

    function updateDots(index) {
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
            dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
        });
    }

    function scrollToCard(index) {
        if (!cards.length) return;
        const wrappedIndex = (index + cards.length) % cards.length;
        const cardRect = cards[wrappedIndex].getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        track.scrollBy({
            left: cardRect.left - trackRect.left,
            behavior: 'smooth'
        });
        currentIndex = wrappedIndex;
        updateDots(wrappedIndex);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            scrollToCard(currentIndex + 1);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            scrollToCard(currentIndex - 1);
        });
    }

    let scrollTimeout;
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackRect = track.getBoundingClientRect();
            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - trackRect.left);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex !== currentIndex) {
                currentIndex = closestIndex;
                updateDots(currentIndex);
            }
        }, 100);
    });

    updateDots(0);

    if (cards.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (window.servicesAutoplayTimer) {
            clearInterval(window.servicesAutoplayTimer);
        }

        const slider = track.closest('.services-slider');
        let paused = false;
        if (slider) {
            slider.addEventListener('mouseenter', () => { paused = true; });
            slider.addEventListener('mouseleave', () => { paused = false; });
            slider.addEventListener('focusin', () => { paused = true; });
            slider.addEventListener('focusout', () => { paused = false; });
        }
        track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
        track.addEventListener('touchend', () => { paused = false; }, { passive: true });

        window.servicesAutoplayTimer = setInterval(() => {
            if (!paused && !document.hidden) {
                scrollToCard((currentIndex + 1) % cards.length);
            }
        }, 3800);
    }
});

// ============================================================
// دالة إرسال بيانات التسجيل
// ============================================================
function sendRegistrationData(data) {
    const typeText = data.type === 'طالب' ? 'طالب جديد' : 'معلم جديد';
    const subject = encodeURIComponent(`تسجيل ${typeText} - Abdel Fdil Mohamed`);

    let body = `📝 طلب تسجيل جديد في Abdel Fdil Mohamed\n\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    body += `📋 نوع التسجيل: ${data.type}\n`;
    body += `👤 الاسم الكامل: ${data.name}\n`;
    body += `🌍 الدولة: ${data.country}\n`;
    body += `📱 رقم الهاتف: ${data.phone}\n`;
    body += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (data.type === 'طالب') {
        body += `📚 المجال المطلوب: ${data.field}\n`;
    } else {
        body += `📋 بيانات المعلم:\n`;
        body += `💼 المهنة: ${data.profession || 'غير محدد'}\n`;
        body += `⭐ الخبرة: ${data.experience || 'غير محدد'}\n`;
        body += `🏢 العمل السابق: ${data.previousWork || 'غير محدد'}\n`;
        if (data.cvLink) {
            body += `🔗 رابط السيرة الذاتية: ${data.cvLink}\n`;
        }
    }

    body += `\n📅 تاريخ التسجيل: ${new Date().toLocaleString('ar-EG')}`;

    window.location.href = `mailto:abdelfdilmohamed@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    showToast('✅ تم إرسال طلب التسجيل بنجاح!');

    document.getElementById('registerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================
// تهيئة قائمة الدول
// ============================================================
function initCountryLists() {
    const countries = [
        { code: '+20', name: '🇪🇬 مصر' },
        { code: '+966', name: '🇸🇦 السعودية' },
        { code: '+971', name: '🇦🇪 الإمارات' },
        { code: '+974', name: '🇶🇦 قطر' },
        { code: '+965', name: '🇰🇼 الكويت' },
        { code: '+968', name: '🇴🇲 عُمان' },
        { code: '+973', name: '🇧🇭 البحرين' },
        { code: '+962', name: '🇯🇴 الأردن' },
        { code: '+961', name: '🇱🇧 لبنان' },
        { code: '+963', name: '🇸🇾 سوريا' },
        { code: '+970', name: '🇵🇸 فلسطين' },
        { code: '+218', name: '🇱🇾 ليبيا' },
        { code: '+216', name: '🇹🇳 تونس' },
        { code: '+213', name: '🇩🇿 الجزائر' },
        { code: '+212', name: '🇲🇦 المغرب' },
        { code: '+222', name: '🇲🇷 موريتانيا' },
        { code: '+249', name: '🇸🇩 السودان' },
        { code: '+252', name: '🇸🇴 الصومال' },
        { code: '+967', name: '🇾🇪 اليمن' },
        { code: '+964', name: '🇮🇶 العراق' },
    ];

    const countrySelect = document.getElementById('regCountry');
    if (countrySelect) {
        countrySelect.innerHTML = '<option value="">-- اختر الدولة --</option>';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
    }

    const phoneCountrySelect = document.getElementById('regPhoneCountry');
    if (phoneCountrySelect) {
        phoneCountrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = c.code;
            phoneCountrySelect.appendChild(opt);
        });
        phoneCountrySelect.value = '+20';
    }
}

// ============================================================
// حل مشكلة التنقل بين الطالب والمعلم في التسجيل
// ============================================================
function initRegisterTypeToggle() {
    const typeBtns = document.querySelectorAll('.type-btn');
    const regNameField = document.getElementById('regNameField');
    const regCountryField = document.getElementById('regCountryField');
    const regPhoneField = document.getElementById('regPhoneField');
    const regFieldContainer = document.getElementById('regFieldContainer');
    const regProfessionField = document.getElementById('regProfessionField');
    const regExperienceField = document.getElementById('regExperienceField');
    const regCvField = document.getElementById('regCvField');
    const regPreviousWorkField = document.getElementById('regPreviousWorkField');

    const teacherFields = [regProfessionField, regExperienceField, regCvField, regPreviousWorkField];
    const studentFields = [regFieldContainer];
    const commonFields = [regNameField, regCountryField, regPhoneField];

    function updateFields(type) {
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        studentFields.forEach(field => {
            if (field) {
                field.style.display = type === 'طالب' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        teacherFields.forEach(field => {
            if (field) {
                field.style.display = type === 'معلم' ? 'flex' : 'none';
                field.style.flexDirection = 'column';
            }
        });

        commonFields.forEach(field => {
            if (field) {
                field.style.display = 'flex';
                field.style.flexDirection = 'column';
            }
        });

        window.registerType = type;

        document.querySelectorAll('.field-error').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.register-field').forEach(el => {
            el.classList.remove('error');
        });
    }

    typeBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            updateFields(this.dataset.type);
        });
    });

    updateFields('طالب');
}

// ============================================================
// تهيئة تقديم النموذج
// ============================================================
function initRegisterSubmit() {
    const submitBtn = document.getElementById('regSubmitBtn');

    if (submitBtn) {
        submitBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const type = window.registerType || 'طالب';
            const name = document.getElementById('regName')?.value?.trim() || '';
            const country = document.getElementById('regCountry')?.value || '';
            const phoneCountry = document.getElementById('regPhoneCountry')?.value || '';
            const phoneLocal = document.getElementById('regPhoneLocal')?.value?.trim() || '';

            let isValid = true;

            if (!name) {
                showFieldError('regNameError', 'الاسم مطلوب');
                document.getElementById('regNameField')?.classList.add('error');
                isValid = false;
            }

            if (!country) {
                showFieldError('regCountryError', 'الدولة مطلوبة');
                document.getElementById('regCountryField')?.classList.add('error');
                isValid = false;
            }

            if (!phoneLocal || phoneLocal.length < 8) {
                showFieldError('regPhoneError', 'رقم الهاتف مطلوب');
                document.getElementById('regPhoneField')?.classList.add('error');
                isValid = false;
            }

            if (type === 'طالب') {
                const field = document.getElementById('regField')?.value || '';
                if (!field) {
                    showFieldError('regFieldError', 'المجال مطلوب');
                    document.getElementById('regFieldContainer')?.classList.add('error');
                    isValid = false;
                }
            } else if (type === 'معلم') {
                const profession = document.getElementById('regProfession')?.value?.trim() || '';
                const experience = document.getElementById('regExperience')?.value?.trim() || '';
                const cvLink = document.getElementById('regCvLink')?.value?.trim() || '';

                if (!profession) {
                    showFieldError('regProfessionError', 'المهنة مطلوبة');
                    document.getElementById('regProfessionField')?.classList.add('error');
                    isValid = false;
                }

                if (!experience) {
                    showFieldError('regExperienceError', 'الخبرة مطلوبة');
                    document.getElementById('regExperienceField')?.classList.add('error');
                    isValid = false;
                }

                if (!cvLink) {
                    showFieldError('regCvError', 'إدخال رابط السيرة الذاتية');
                    document.getElementById('regCvField')?.classList.add('error');
                    isValid = false;
                }
            }

            if (!isValid) {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            const formData = {
                type: type,
                name: name,
                country: country,
                phone: phoneCountry + phoneLocal,
                field: type === 'طالب' ? document.getElementById('regField')?.value : '',
                profession: type === 'معلم' ? document.getElementById('regProfession')?.value?.trim() : '',
                experience: type === 'معلم' ? document.getElementById('regExperience')?.value?.trim() : '',
                cvLink: type === 'معلم' ? document.getElementById('regCvLink')?.value?.trim() : '',
                previousWork: type === 'معلم' ? document.getElementById('regPreviousWork')?.value?.trim() : '',
            };

            sendRegistrationData(formData);
        });
    }
}

function showFieldError(errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// تهيئة التسجيل
initCountryLists();
initRegisterTypeToggle();
initRegisterSubmit();

// ============================================================
// دوال مودال استكشاف الكورسات
// ============================================================
function openCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoursesModal() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function initCoursesButton() {
    const btn = document.querySelector('.platform-card .btn');
    if (btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openCoursesModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('coursesModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCoursesModal();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCoursesModal();
        }
    });
});

initCoursesButton();

// ============================================================
// تهيئة قسم About - العدّاد المتحرك
// ============================================================
function initAboutCounters() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const statNumbers = aboutSection.querySelectorAll('.about-stat-number');

    const animateNumber = (el, target, duration = 1800) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);

            el.textContent = current + '+';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target + '+';
            }
        };

        requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statNumbers.forEach(el => {
                    const target = parseInt(el.dataset.target) || 0;
                    animateNumber(el, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

document.addEventListener('DOMContentLoaded', function () {
    initAboutCounters();
});





// اكواد الحمايه 

(function() {
    'use strict';

    // ============ 1. منع القائمة اليمنى (Right Click) ============
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 2. منع اختصارات لوحة المفاتيح الخطيرة ============
    document.addEventListener('keydown', function(e) {
        // F12 - أدوات المطور
        if (e.key === 'F12' || e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I / J / C - أدوات المطور
        if (e.ctrlKey && e.shiftKey && ['I','J','C','i','j','c'].includes(e.key)) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U - عرض المصدر
        if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S - حفظ الصفحة
        if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A - تحديد الكل
        if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P - طباعة
        if (e.ctrlKey && (e.key === 'p' || e.key === 'P')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+C - نسخ
        if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+K - console في Firefox
        if (e.ctrlKey && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            return false;
        }
    });

    // ============ 3. منع النسخ ============
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 4. منع القص ============
    document.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 5. منع تحديد النص ============
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // ============ 6. منع سحب الصور ============
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
            return false;
        }
    });

    // ============ 7. منع الطباعة ============
    window.addEventListener('beforeprint', function(e) {
        e.preventDefault();
        document.body.innerHTML = '';
        return false;
    });

    // ============ 8. كشف أدوات المطور ============
    let devtoolsOpen = false;
    
    function detectDevTools() {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        
        if (widthDiff > threshold || heightDiff > threshold) {
            if (!devtoolsOpen) {
                devtoolsOpen = true;
                // خيارات: حذف المحتوى، تحويل الصفحة، أو إظهار تحذير
                document.body.innerHTML = 
                    '<div style="display:flex;justify-content:center;align-items:center;' +
                    'height:100vh;font-family:sans-serif;background:#000;color:#fff;' +
                    'text-align:center;font-size:24px;">' +
                    '⚠️ تم اكتشاف أدوات المطور<br>أغلقها لإكمال التصفح</div>';
            }
        } else {
            if (devtoolsOpen) {
                devtoolsOpen = false;
                location.reload();
            }
        }
    }

    setInterval(detectDevTools, 1000);

    // ============ 9. منع تحميل الموقع في iframe ============
    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    // ============ 10. منع مشاهدة المصدر عبر عرض الصفحة ============
    if (window.location.protocol === 'view-source:') {
        document.documentElement.innerHTML = '';
    }

    // ============ 11. حماية ملفات JS من التحليل ============
    // إخفاء الدوال عن console
    Object.defineProperty(window, 'console', {
        get: function() {
            return {
                log: function() {},
                warn: function() {},
                error: function() {},
                info: function() {},
                debug: function() {},
                clear: function() {},
                table: function() {},
                dir: function() {}
            };
        }
    });

    // ============ 12. منع التعديل على الصفحة ============
    // يمكن تفعيلها لكنها مزعجة للمستخدم
    document.addEventListener('DOMContentLoaded', function() {
        document.body.setAttribute('oncontextmenu', 'return false');
    });

    // ============ 13. حقوق في الـ Console ============
    const style = 'color:#ff0000;font-size:24px;font-weight:bold;';
    console.log('%cتوقف!', style);
    console.log('%cهذا الموقع محمي. أي محاولة للنسخ أو السرقة تعرضك للمساءلة القانونية.', 
                'color:#ff0000;font-size:14px;');

})();

// معرض المشاريع المتحرك على نمط Dimension
document.addEventListener('DOMContentLoaded', function () {
    const gallery = document.getElementById('dimensionGallery');
    if (!gallery) return;

    const track = document.getElementById('dimensionTrack');
    const list = document.getElementById('dimensionList');
    const projectNav = document.getElementById('dimensionProjectNav');
    const stage = document.getElementById('dimensionStage');
    const sourceCards = Array.from(document.querySelectorAll('.portfolio-card'));
    let activeCategory = 'تصميم جرافيك';
    let activeIndex = 0;
    let visibleProjects = [];
    let wheelLocked = false;

    const getProject = (card) => ({
        title: card.dataset.title || card.querySelector('h3')?.textContent?.trim() || 'مشروع',
        desc: card.dataset.desc || card.querySelector('p')?.textContent?.trim() || '',
        category: card.dataset.category || 'عام',
        link: card.dataset.link || '#',
        img: card.dataset.img || '',
        date: card.dataset.date || ''
    });

    const getCategoryProjects = () =>
        sourceCards
            .filter(card => activeCategory === 'الكل' || card.dataset.category === activeCategory)
            .map(getProject);

    function setCategory(category) {
        activeCategory = category;
        activeIndex = 0;
        visibleProjects = getCategoryProjects();
        if (track.animate) {
            track.animate([
                { opacity: 0, transform: 'translateX(18px)' },
                { opacity: 1, transform: 'translateX(0)' }
            ], { duration: 480, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        document.querySelectorAll('.dimension-category-btn').forEach(button => {
            const isActive = button.dataset.category === category;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        render();
    }

    function render() {
        if (!visibleProjects.length) visibleProjects = getCategoryProjects();
        if (activeIndex >= visibleProjects.length) activeIndex = 0;

        const active = visibleProjects[activeIndex];
        track.innerHTML = '';
        list.innerHTML = '';
        if (projectNav) projectNav.innerHTML = '';

        visibleProjects.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'dimension-card';

            const delta = index - activeIndex;
            if (delta === 0) card.classList.add('is-active');
            else if (delta === 1) card.classList.add('is-next');
            else if (delta === 2) card.classList.add('is-next-2');
            else if (delta === -1) card.classList.add('is-prev');
            else if (delta === -2) card.classList.add('is-prev-2');
            else card.style.visibility = 'hidden';

            card.innerHTML = `<img src="${project.img}" alt="${project.title}" loading="lazy">`;
            card.addEventListener('click', () => {
                if (index === activeIndex) {
                    if (typeof openProjectModal === 'function') openProjectModal(project);
                } else {
                    activeIndex = index;
                    render();
                }
            });
            track.appendChild(card);

            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = project.title.length > 28
                ? project.title.slice(0, 28) + '...'
                : project.title;
            item.classList.toggle('is-active', index === activeIndex);
            item.addEventListener('click', () => {
                activeIndex = index;
                render();
            });
            list.appendChild(item);

            if (projectNav) {
                const navItem = document.createElement('button');
                navItem.type = 'button';
                navItem.className = index === activeIndex ? 'is-active' : '';
                navItem.setAttribute('aria-label', `عرض المشروع ${index + 1}: ${project.title}`);
                navItem.setAttribute('aria-current', index === activeIndex ? 'true' : 'false');
                navItem.innerHTML = `<img src="${project.img}" alt="" loading="lazy">`;
                navItem.addEventListener('click', () => {
                    if (index === activeIndex) return;
                    const direction = index > activeIndex ? 1 : -1;
                    const activeCard = track.querySelector('.dimension-card.is-active');
                    if (activeCard) {
                        activeCard.classList.remove('is-active');
                        activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
                    }
                    activeIndex = index;
                    window.setTimeout(() => render(), 220);
                });
                projectNav.appendChild(navItem);
            }
        });

        const indexText = String(activeIndex + 1).padStart(2, '0');
        document.getElementById('dimensionIndex').textContent = indexText;
        const nameElement = document.getElementById('dimensionName');
        const descriptionElement = document.getElementById('dimensionDescription');
        nameElement.textContent = active.title;
        descriptionElement.textContent = active.desc;
        nameElement.setAttribute('aria-live', 'polite');
        descriptionElement.setAttribute('aria-live', 'polite');
        document.getElementById('dimensionCategory').textContent = active.category;
        document.getElementById('dimensionYear').textContent = active.date
            ? active.date.slice(0, 4)
            : '2026';
        document.getElementById('dimensionInfoTitle').textContent = active.title;
        document.getElementById('dimensionInfoCategory').textContent = active.category;

        document.getElementById('dimensionMore').onclick = () => {
            if (typeof openProjectModal === 'function') openProjectModal(active);
        };
        document.getElementById('dimensionVisit').onclick = () => {
            if (active.link && active.link !== '#') window.open(active.link, '_blank', 'noopener');
        };
        document.getElementById('dimensionShare').onclick = () => {
            if (typeof openShareModalWithLink === 'function') {
                openShareModalWithLink(active.link, active.title);
            }
        };
    }

    function move(direction) {
        if (!visibleProjects.length) return;
        const activeCard = track.querySelector('.dimension-card.is-active');
        if (activeCard) {
            activeCard.classList.remove('is-active');
            activeCard.classList.add(direction > 0 ? 'is-leaving-next' : 'is-leaving-prev');
        }

        track.style.pointerEvents = 'none';
        stage.animate([
            { filter: 'brightness(.78)', transform: `translate3d(${direction * 6}px, 0, 0)` },
            { filter: 'brightness(1)', transform: 'translate3d(0, 0, 0)' }
        ], { duration: 360, easing: 'cubic-bezier(.18,.76,.28,1)' });

        window.setTimeout(() => {
            activeIndex = (activeIndex + direction + visibleProjects.length) % visibleProjects.length;
            track.style.pointerEvents = '';
            render();
        }, 280);
    }

    document.getElementById('dimensionPrev').addEventListener('click', () => move(-1));
    document.getElementById('dimensionNext').addEventListener('click', () => move(1));

    gallery.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
        event.preventDefault();
        wheelLocked = true;
        move(event.deltaY > 0 ? 1 : -1);
        setTimeout(() => { wheelLocked = false; }, 700);
    }, { passive: false });

    gallery.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    gallery.tabIndex = 0;

    let pointerStartX = 0;
    gallery.addEventListener('touchstart', event => {
        pointerStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    }, { passive: true });

    gallery.addEventListener('mousemove', event => {
        const rect = gallery.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
    });
    gallery.addEventListener('mouseleave', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    document.querySelectorAll('.dimension-category-btn').forEach(button => {
        button.addEventListener('click', () => setCategory(button.dataset.category));
    });

    window.addEventListener('resize', () => {
        stage.style.setProperty('--mx', '0px');
        stage.style.setProperty('--my', '0px');
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    });

    setCategory(activeCategory);

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(item => {
                item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
            });
        });
    });

});

