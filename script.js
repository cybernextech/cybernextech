import {
    db
} from "./firebase-config.js";

import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let membersData = [];

document.addEventListener(
    "DOMContentLoaded",
    function () {
        initMobileMenu();
        initTypingAnimation();
        initScrollReveal();
        initSmoothNavigation();
        initActiveNavigation();
        initImageFallback();
        initDynamicYear();
        initMemberDialog();
        loadTeamMembers();
        initVoiceFeatures();
        initMemberDialog();
        initCyberIntro();
    }
);

/* =================================
   LOAD TEAM MEMBERS
================================= */

function loadTeamMembers() {
    const container =
        document.getElementById("teamMembers");

    if (!container) {
        console.error(
            "HTML mein #teamMembers nahi mila."
        );

        return;
    }

    onSnapshot(
        collection(db, "teamMembers"),
        function (snapshot) {
            membersData = snapshot.docs.map(
                function (item) {
                    return {
                        id: item.id,
                        ...item.data()
                    };
                }
            );

            console.log(
                "Team members loaded:",
                membersData.length
            );

            renderTeamMembers(membersData);
        },
        function (error) {
            console.error(
                "Team member error:",
                error.code,
                error.message
            );

            container.innerHTML = `
                <p class="team-error">
                    Team members load nahi ho paaye.
                </p>
            `;
        }
    );
}

function renderTeamMembers(members) {
    const container =
        document.getElementById("teamMembers");

    if (!container) {
        return;
    }

    if (!members.length) {
        container.innerHTML = `
            <p class="team-loading">
                No team members added yet.
            </p>
        `;

        return;
    }

    container.innerHTML =
        members.map(
            function (member, index) {
                return createMemberCard(
                    member,
                    index
                );
            }
        ).join("");

    bindMemberCards();
}

function createMemberCard(member, index) {
    const name =
        member.name || "Unnamed Member";

    const role =
        member.role || "Team Member";

    const initials =
        getInitials(name);

    const imageHTML = member.image
        ? `
            <img
                class="team-member-image"
                src="${escapeHTML(member.image)}"
                alt="${escapeHTML(name)}"
                loading="lazy"
                onerror="
                    this.style.display='none';
                    this.nextElementSibling
                        .style.display='grid';
                ">

            <div
                class="team-avatar image-fallback"
                style="display:none;">
                ${initials}
            </div>
          `
        : `
            <div class="team-avatar">
                ${initials}
            </div>
          `;

    return `
        <article
            class="glass-card team-card"
            data-member-index="${index}"
            tabindex="0"
            role="button"
            aria-label="Open ${escapeHTML(name)} details">

            <div class="team-member-photo">
                ${imageHTML}

                <span class="view-profile">
                    View profile
                    <span>↗</span>
                </span>
            </div>

            <div class="team-info">
                <h3>
                    ${escapeHTML(name)}
                </h3>

                <p>
                    ${escapeHTML(role)}
                </p>

                ${
                    member.skills
                        ? `
                            <div class="team-card-skills">
                                ${escapeHTML(
                                    member.skills
                                )}
                            </div>
                          `
                        : ""
                }
            </div>
        </article>
    `;
}

function bindMemberCards() {
    document
        .querySelectorAll("[data-member-index]")
        .forEach(
            function (card) {
                card.addEventListener(
                    "click",
                    function () {
                        const index =
                            Number(
                                card.dataset.memberIndex
                            );

                        openMemberDialog(
                            membersData[index]
                        );
                    }
                );

                card.addEventListener(
                    "keydown",
                    function (event) {
                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {
                            event.preventDefault();

                            const index =
                                Number(
                                    card.dataset.memberIndex
                                );

                            openMemberDialog(
                                membersData[index]
                            );
                        }
                    }
                );
            }
        );
}

/* =================================
   MEMBER DETAIL MODAL
================================= */

function initMemberDialog() {
    const dialog =
        document.getElementById("memberDialog");

    const closeButton =
        document.getElementById(
            "closeMemberDialog"
        );

    if (!dialog || !closeButton) {
        return;
    }

    closeButton.addEventListener(
        "click",
        function () {
            dialog.close();
        }
    );

    dialog.addEventListener(
        "click",
        function (event) {
            if (event.target === dialog) {
                dialog.close();
            }
        }
    );

    document.addEventListener(
        "keydown",
        function (event) {
            if (
                event.key === "Escape" &&
                dialog.open
            ) {
                dialog.close();
            }
        }
    );
}

function openMemberDialog(member) {
    const dialog =
        document.getElementById("memberDialog");

    const content =
        document.getElementById(
            "memberDialogContent"
        );

    if (!dialog || !content || !member) {
        return;
    }

    const name =
        member.name || "Unnamed Member";

    const role =
        member.role || "Team Member";

    const initials =
        getInitials(name);

    const photoHTML = member.image
        ? `
            <img
                class="dialog-member-image"
                src="${escapeHTML(member.image)}"
                alt="${escapeHTML(name)}"
                onerror="
                    this.style.display='none';
                    this.nextElementSibling
                        .style.display='grid';
                ">

            <div
                class="dialog-avatar image-fallback"
                style="display:none;">
                ${initials}
            </div>
          `
        : `
            <div class="dialog-avatar">
                ${initials}
            </div>
          `;

    const githubHTML = member.github
        ? `
            <a
                class="profile-link"
                href="${escapeHTML(member.github)}"
                target="_blank"
                rel="noopener noreferrer">

                <span>GitHub</span>
                <span>↗</span>
            </a>
          `
        : "";

    const linkedinHTML = member.linkedin
        ? `
            <a
                class="profile-link"
                href="${escapeHTML(member.linkedin)}"
                target="_blank"
                rel="noopener noreferrer">

                <span>LinkedIn</span>
                <span>↗</span>
            </a>
          `
        : "";

    content.innerHTML = `
        <div class="dialog-member-visual">
            ${photoHTML}
        </div>

        <div class="dialog-member-info">

            <span class="dialog-eyebrow">
                CyberNex_Tech member
            </span>

            <h2>
                ${escapeHTML(name)}
            </h2>

            <p class="dialog-member-role">
                ${escapeHTML(role)}
            </p>

            ${
                member.bio
                    ? `
                        <div class="dialog-block">
                            <h3>About member</h3>

                            <p>
                                ${escapeHTML(
                                    member.bio
                                )}
                            </p>
                        </div>
                      `
                    : ""
            }

            ${
                member.skills
                    ? `
                        <div class="dialog-block">
                            <h3>
                                Skills & technologies
                            </h3>

                            <p class="dialog-skills">
                                ${escapeHTML(
                                    member.skills
                                )}
                            </p>
                        </div>
                      `
                    : ""
            }

            ${
                githubHTML || linkedinHTML
                    ? `
                        <div class="dialog-links">
                            ${githubHTML}
                            ${linkedinHTML}
                        </div>
                      `
                    : ""
            }
        </div>
    `;

    dialog.showModal(); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member); speakMemberIntroduction(member);
}

/* =================================
   MOBILE MENU
================================= */

function initMobileMenu() {
    const menuToggle =
        document.getElementById("menuToggle");

    const navLinks =
        document.getElementById("navLinks");

    if (!menuToggle || !navLinks) {
        return;
    }

    menuToggle.addEventListener(
        "click",
        function () {
            const isOpen =
                navLinks.classList.toggle("active");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Close menu"
                    : "Open menu"
            );
        }
    );

    navLinks
        .querySelectorAll("a")
        .forEach(
            function (link) {
                link.addEventListener(
                    "click",
                    function () {
                        navLinks.classList.remove(
                            "active"
                        );

                        menuToggle.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                        menuToggle.setAttribute(
                            "aria-label",
                            "Open menu"
                        );
                    }
                );
            }
        );

    document.addEventListener(
        "click",
        function (event) {
            const inside =
                navLinks.contains(event.target) ||
                menuToggle.contains(event.target);

            if (!inside) {
                navLinks.classList.remove(
                    "active"
                );

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }
        }
    );

    window.addEventListener(
        "resize",
        function () {
            if (window.innerWidth > 720) {
                navLinks.classList.remove(
                    "active"
                );

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }
        }
    );
}

/* =================================
   TYPING ANIMATION
================================= */

function initTypingAnimation() {
    const typingText =
        document.getElementById("typingText");

    if (!typingText) {
        return;
    }

    const lines = [
        "We create with purpose.",
        "We build innovative projects.",
        "Teamwork. Creativity. Technology.",
        "Defend. Detect. Evolve."
    ];

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    if (reducedMotion) {
        typingText.textContent = lines[0];
        return;
    }

    let lineIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    function typeText() {
        const line = lines[lineIndex];

        if (!deleting) {
            characterIndex += 1;

            typingText.textContent =
                line.slice(
                    0,
                    characterIndex
                );

            if (
                characterIndex >= line.length
            ) {
                deleting = true;

                setTimeout(
                    typeText,
                    1700
                );

                return;
            }

            setTimeout(
                typeText,
                72
            );

            return;
        }

        characterIndex -= 1;

        typingText.textContent =
            line.slice(
                0,
                characterIndex
            );

        if (characterIndex <= 0) {
            deleting = false;

            lineIndex =
                (lineIndex + 1) %
                lines.length;

            setTimeout(
                typeText,
                420
            );

            return;
        }

        setTimeout(
            typeText,
            38
        );
    }

    typeText();
}

/* =================================
   SCROLL REVEAL
================================= */

function initScrollReveal() {
    const elements =
        document.querySelectorAll(
            ".section-heading, .glass-card, .cta-box"
        );

    if (!elements.length) {
        return;
    }

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    if (
        reducedMotion ||
        typeof IntersectionObserver ===
            "undefined"
    ) {
        elements.forEach(
            function (element) {
                element.style.opacity = "1";
                element.style.transform =
                    "translateY(0)";
            }
        );

        return;
    }

    elements.forEach(
        function (element) {
            element.style.opacity = "0";
            element.style.transform =
                "translateY(24px)";

            element.style.transition =
                "opacity 700ms ease, transform 700ms ease";
        }
    );

    const observer =
        new IntersectionObserver(
            function (entries, observer) {
                entries.forEach(
                    function (entry) {
                        if (!entry.isIntersecting) {
                            return;
                        }

                        entry.target.style.opacity =
                            "1";

                        entry.target.style.transform =
                            "translateY(0)";

                        observer.unobserve(
                            entry.target
                        );
                    }
                );
            },
            {
                threshold: 0.12,
                rootMargin:
                    "0px 0px -50px 0px"
            }
        );

    elements.forEach(
        function (element) {
            observer.observe(element);
        }
    );
}

/* =================================
   SMOOTH NAVIGATION
================================= */

function initSmoothNavigation() {
    document
        .querySelectorAll(
            'a[href^="#"]:not([href="#"])'
        )
        .forEach(
            function (link) {
                link.addEventListener(
                    "click",
                    function (event) {
                        const id =
                            link.getAttribute(
                                "href"
                            );

                        const target =
                            document.querySelector(
                                id
                            );

                        if (!target) {
                            return;
                        }

                        event.preventDefault();

                        const header =
                            document.querySelector(
                                ".site-header"
                            );

                        const offset =
                            header
                                ? header.offsetHeight
                                : 0;

                        const top =
                            target
                                .getBoundingClientRect()
                                .top +
                            window.scrollY -
                            offset -
                            12;

                        window.scrollTo({
                            top,
                            behavior: "smooth"
                        });

                        history.replaceState(
                            null,
                            "",
                            id
                        );
                    }
                );
            }
        );
}

/* =================================
   ACTIVE NAVIGATION
================================= */

function initActiveNavigation() {
    const sections =
        document.querySelectorAll(
            "main section[id]"
        );

    const links =
        document.querySelectorAll(
            '.nav-links a[href^="#"]'
        );

    if (
        !sections.length ||
        !links.length ||
        typeof IntersectionObserver ===
            "undefined"
    ) {
        return;
    }

    const observer =
        new IntersectionObserver(
            function (entries) {
                entries.forEach(
                    function (entry) {
                        if (!entry.isIntersecting) {
                            return;
                        }

                        const id =
                            entry.target.id;

                        links.forEach(
                            function (link) {
                                link.classList.toggle(
                                    "active-link",
                                    link.getAttribute(
                                        "href"
                                    ) === "#" + id
                                );
                            }
                        );
                    }
                );
            },
            {
                threshold: 0.25,
                rootMargin:
                    "-20% 0px -60% 0px"
            }
        );

    sections.forEach(
        function (section) {
            observer.observe(section);
        }
    );
}

/* =================================
   IMAGE FALLBACK
================================= */

function initImageFallback() {
    document
        .querySelectorAll("img")
        .forEach(
            function (image) {
                image.addEventListener(
                    "error",
                    function () {
                        image.classList.add(
                            "image-load-error"
                        );

                        image.alt =
                            "Image unavailable";
                    }
                );
            }
        );
}

/* =================================
   DYNAMIC YEAR
================================= */

function initDynamicYear() {
    document
        .querySelectorAll(
            "[data-current-year]"
        )
        .forEach(
            function (element) {
                element.textContent =
                    new Date().getFullYear();
            }
        );
}

/* =================================
   HELPERS
================================= */

function getInitials(name) {
    const words =
        String(name || "CN")
            .trim()
            .split(/s+/)
            .filter(Boolean);

    return words
        .slice(0, 2)
        .map(
            function (word) {
                return word
                    .charAt(0)
                    .toUpperCase();
            }
        )
        .join("") || "CN";
}

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
/* =================================
   VOICE INTRODUCTION SYSTEM
================================= */

let welcomeVoicePlayed = false;

function initVoiceFeatures() {
    if (!("speechSynthesis" in window)) {
        console.warn("Speech synthesis is not supported.");
        return;
    }

    // Create welcome voice button
    const voiceButton = document.createElement("button");

    voiceButton.id = "welcomeVoiceButton";
    voiceButton.type = "button";
    voiceButton.textContent = "🔊 Welcome Voice";

    document.body.appendChild(voiceButton);

    voiceButton.addEventListener("click", function () {
        speakText(
            "Welcome to our community, CyberNex_Tech! " +
            "We create with purpose, build innovative projects, " +
            "and believe in teamwork, creativity, and technology.",
            "female"
        );

        welcomeVoicePlayed = true;
    });

    // Attempt automatic welcome
    setTimeout(function () {
        if (!welcomeVoicePlayed) {
            speakText(
                "Welcome to our community, CyberNex_Tech! " +
                "Defend. Detect. Evolve.",
                "female"
            );
        }
    }, 1200);
}

function speakMemberIntroduction(member) {
    if (!member) return;

    const name = member.name || "Team Member";
    const role = member.role || "Team Member";

    const gender = getMemberVoiceGender(member);

    const introduction =
        "Hello! Welcome to CyberNex_Tech. " +
        "Meet " + name + ". " +
        name + " is our " + role + ". " +
        (member.bio || "Together, we build and innovate.") +
        " Thank you for visiting our community.";

    speakText(introduction, gender);
}

function getMemberVoiceGender(member) {
    if (member.gender) {
        return String(member.gender).toLowerCase();
    }

    const name = String(member.name || "").toLowerCase();

    if (name.includes("sneha")) {
        return "female";
    }

    return "male";
}

function speakText(message, gender = "female") {
    if (!("speechSynthesis" in window)) return;

    // Stop previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);

    const voices = window.speechSynthesis.getVoices();

    const englishVoices = voices.filter(function (voice) {
        return voice.lang.toLowerCase().startsWith("en");
    });

    let preferredVoice;

    if (gender === "female") {
        preferredVoice = englishVoices.find(function (voice) {
            return /female|zira|samantha|susan|karen|google.*female/i
                .test(voice.name);
        });
    } else {
        preferredVoice = englishVoices.find(function (voice) {
            return /male|david|mark|daniel|alex|google.*male/i
                .test(voice.name);
        });
    }

    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    utterance.lang = "en-US";
    utterance.rate = 0.95;
    utterance.pitch = gender === "female" ? 1.08 : 0.92;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
}
/* =================================
   CYBERNEX TECH LOGO LANDING
================================= */

function initCyberIntro() {
    const intro = document.getElementById("cyberIntro");
    const introLogo = document.querySelector(".intro-logo");
    const headerLogo = document.querySelector(".brand img");

    if (!intro || !introLogo || !headerLogo) {
        return;
    }

    // Respect reduced-motion settings
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        intro.remove();
        return;
    }

    // Wait until the 3D spin finishes
    setTimeout(function () {
        const start = introLogo.getBoundingClientRect();
        const target = headerLogo.getBoundingClientRect();

        const startX = start.left + start.width / 2;
        const startY = start.top + start.height / 2;

        const targetX = target.left + target.width / 2;
        const targetY = target.top + target.height / 2;

        const moveX = targetX - startX;
        const moveY = targetY - startY;

        const scale = target.width / start.width;

        introLogo.animate(
            [
                {
                    transform: "rotateY(1080deg) scale(1)"
                },
                {
                    transform:
                        `translate3d(${moveX}px, ${moveY}px, 0) ` +
                        `scale(${scale}) rotateY(1080deg)`
                }
            ],
            {
                duration: 1000,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "forwards"
            }
        );

    }, 3000);

    // Remove the intro after its transition
    setTimeout(function () {
        intro.remove();
    }, 4100);
}
