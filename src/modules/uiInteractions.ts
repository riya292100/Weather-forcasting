/**
 * UI Interactions, Tabs, Accordions, Carousel & Forms Module
 */

export function initDiffTabs(): void {
    const tabBtns = document.querySelectorAll('.diff-tab-btn');
    const tabContents = document.querySelectorAll('.diff-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            if (targetId) {
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) {
                    targetPanel.classList.add('active');
                }
            }
        });
    });
}

export function initAccordions(): void {
    const triggers = document.querySelectorAll('.accordion-trigger');

    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
            const panelId = trigger.getAttribute('aria-controls');
            const panel = panelId ? document.getElementById(panelId) : null;
            const icon = trigger.querySelector('.acc-icon') as HTMLElement | null;

            if (panel) {
                if (isExpanded) {
                    trigger.setAttribute('aria-expanded', 'false');
                    panel.classList.remove('open');
                    if (icon) icon.style.transform = 'rotate(0deg)';
                } else {
                    trigger.setAttribute('aria-expanded', 'true');
                    panel.classList.add('open');
                    if (icon) icon.style.transform = 'rotate(180deg)';
                }
            }
        });
    });
}

export function initCaseFilters(): void {
    const filterPills = document.querySelectorAll('.filter-pill');
    const caseCards = document.querySelectorAll('.case-card');

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const filterValue = pill.getAttribute('data-filter');

            caseCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (filterValue === 'all' || cardCategory === filterValue) {
                    (card as HTMLElement).style.display = 'flex';
                } else {
                    (card as HTMLElement).style.display = 'none';
                }
            });
        });
    });
}

let testimonialInterval: ReturnType<typeof setInterval> | null = null;
let currentTestimonialIndex = 0;

export function initTestimonialCarousel(): void {
    const cards = document.querySelectorAll('.testimonial-card');
    if (cards.length === 0) return;

    testimonialInterval = setInterval(() => {
        currentTestimonialIndex = (currentTestimonialIndex + 1) % cards.length;
        setTestimonialSlide(currentTestimonialIndex);
    }, 6000);

    const carousel = document.querySelector('.testimonial-carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', () => {
            if (testimonialInterval) clearInterval(testimonialInterval);
        });
        carousel.addEventListener('mouseleave', () => {
            testimonialInterval = setInterval(() => {
                currentTestimonialIndex = (currentTestimonialIndex + 1) % cards.length;
                setTestimonialSlide(currentTestimonialIndex);
            }, 6000);
        });
    }
}

export function setTestimonialSlide(index: number): void {
    const cards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.dot');

    cards.forEach((c, i) => {
        c.classList.toggle('active', i === index);
    });

    dots.forEach((d, i) => {
        d.classList.toggle('active', i === index);
    });

    currentTestimonialIndex = index;
}

export function setupSearchModal(): void {
    const trigger = document.getElementById('searchTriggerBtn');
    const modal = document.getElementById('searchModal') as HTMLDialogElement | null;
    const input = document.getElementById('globalSearchInput') as HTMLInputElement | null;

    if (trigger && modal) {
        trigger.addEventListener('click', () => {
            modal.showModal();
            if (input) input.focus();
        });
    }
}

export function closeSearchModal(): void {
    const modal = document.getElementById('searchModal') as HTMLDialogElement | null;
    if (modal) modal.close();
}

export function closeModal(modalId: string): void {
    const modal = document.getElementById(modalId) as HTMLDialogElement | null;
    if (modal) modal.close();
}

export function handleGlobalSearch(query: string): void {
    const items = document.querySelectorAll('.search-result-item');
    const q = query.toLowerCase().trim();

    items.forEach(item => {
        const text = item.textContent?.toLowerCase() || '';
        if (!q || text.includes(q)) {
            (item as HTMLElement).style.display = 'block';
        } else {
            (item as HTMLElement).style.display = 'none';
        }
    });
}

export function simulateFileUpload(): void {
    const dropzone = document.getElementById('fileDropzone');
    const dropText = document.getElementById('fileDropText');

    if (dropzone && dropText) {
        dropText.innerHTML = `<strong>Incident_Police_Scene_Report_ExhibitA.pdf</strong> (3.4 MB) — Attached`;
        dropzone.style.borderColor = '#10b981';
        dropzone.style.background = 'rgba(16, 185, 129, 0.1)';
    }
}

export function handleConsultationSubmit(e: Event): void {
    e.preventDefault();

    const confirmModal = document.getElementById('confirmModal') as HTMLDialogElement | null;
    if (confirmModal) {
        confirmModal.showModal();
        if ((window as unknown as { lucide?: { createIcons: () => void } }).lucide) {
            (window as unknown as { lucide?: { createIcons: () => void } }).lucide?.createIcons();
        }
    }

    (e.target as HTMLFormElement).reset();
    const dropText = document.getElementById('fileDropText');
    const dropzone = document.getElementById('fileDropzone');
    if (dropText && dropzone) {
        dropText.textContent = 'Click or drag police report, scene photos, or pleadings here';
        dropzone.style.borderColor = '';
        dropzone.style.background = '';
    }
}
