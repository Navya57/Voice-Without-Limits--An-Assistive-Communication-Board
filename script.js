// Run after page loads
window.addEventListener("DOMContentLoaded", function () {
    speechSynthesis.getVoices();

    const languageSelect = document.getElementById("languageSelect");
    const darkToggle = document.getElementById("darkToggle");
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    const statusText = document.getElementById("statusText");
    const cards = document.querySelectorAll(".card");
    const messageDisplay = document.getElementById("messageDisplay");

    /* -------------------------
       LOAD SAVED LANGUAGE
    -------------------------- */

    const savedLang = localStorage.getItem("selectedLang") || "en";

    if (languageSelect) {
        languageSelect.value = savedLang;
        updateCards(savedLang);
    }

    /* -------------------------
       LOAD DARK MODE
    -------------------------- */

    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark-mode");
    }

    /* -------------------------
       CARD CLICK
    -------------------------- */

    cards.forEach(card => {

        card.addEventListener("click", function(){

            const text = this.querySelector("p").innerText;

            // show message
            if(messageDisplay){
                messageDisplay.innerText = text;
            }

            // highlight card
            cards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");

            // speak message
            speak(text);

        });

    });

    /* -------------------------
       LANGUAGE CHANGE
    -------------------------- */

    if (languageSelect) {

        languageSelect.addEventListener("change", function () {

            const lang = this.value;

            updateCards(lang);

            localStorage.setItem("selectedLang", lang);

        });

    }

    /* -------------------------
       DARK MODE
    -------------------------- */

    if (darkToggle) {

        darkToggle.addEventListener("click", function () {

            document.body.classList.toggle("dark-mode");

            const isDark = document.body.classList.contains("dark-mode");

            localStorage.setItem("darkMode", isDark ? "enabled" : "disabled");

        });

    }

    /* -------------------------
       FULLSCREEN
    -------------------------- */

    if (fullscreenBtn) {

        fullscreenBtn.addEventListener("click", function () {

            if (!document.fullscreenElement) {

                document.documentElement.requestFullscreen();

            } else {

                document.exitFullscreen();

            }

        });

    }

});


/* =========================
   SPEAK FUNCTION
========================= */

function speak(text){

    if (!('speechSynthesis' in window)) {
        alert("Speech not supported in this browser");
        return;
    }

    const languageSelect = document.getElementById("languageSelect");
    const statusText = document.getElementById("statusText");

    const lang = languageSelect ? languageSelect.value : "en";

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = (lang === "hi") ? "hi-IN" : "en-US";

    speech.rate = 0.9;

    speech.onstart = function(){

        if(statusText){
            statusText.innerText = "Speaking...";
        }

    };

    speech.onend = function(){

        if(statusText){
            statusText.innerText = "System Active";
        }

    };

    speechSynthesis.cancel();
    speechSynthesis.speak(speech);

}


/* =========================
   UPDATE CARD TEXT
========================= */

function updateCards(lang) {

    const englishTexts = [
        "I am hungry",
        "I need water",
        "Emergency help",
        "I need to take a bath",
        "I want to talk to my family",
        "I need my medicine",
        "I am sleepy",
        "I need to use the washroom",
        "I need to change my clothes"
    ];

    const hindiTexts = [
        "मुझे भूख लगी है",
        "मुझे पानी चाहिए",
        "आपातकालीन सहायता",
        "मुझे नहाना है",
        "मैं अपने परिवार से बात करना चाहता हूँ",
        "मुझे दवा चाहिए",
        "मुझे नींद आ रही है",
        "मुझे शौचालय जाना है",
        "मुझे कपड़े बदलने हैं"
    ];

    const texts = (lang === "hi") ? hindiTexts : englishTexts;

    const cardTexts = document.querySelectorAll(".card p");

    cardTexts.forEach((p, i) => {

        if (texts[i]) {

            p.innerText = texts[i];

        }

    });

}