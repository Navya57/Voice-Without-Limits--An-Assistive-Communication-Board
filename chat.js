const keyboard = document.getElementById("keyboard");
const chatInput = document.getElementById("chatInput");

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Create alphabet buttons
letters.split("").forEach(letter => {

    const key = document.createElement("button");
    key.innerText = letter;

    key.onclick = () => {
        chatInput.value += letter;
    };

    keyboard.appendChild(key);

});


// Space and Delete buttons
const specialRow = document.getElementById("specialRow");

const spaceBtn = document.createElement("button");
spaceBtn.innerText = "Space";
spaceBtn.onclick = () => {
    chatInput.value += " ";
};

const deleteBtn = document.createElement("button");
deleteBtn.innerText = "Delete";
deleteBtn.onclick = () => {
    chatInput.value = chatInput.value.slice(0,-1);
};

specialRow.appendChild(spaceBtn);
specialRow.appendChild(deleteBtn);


// Speak message
function speakMessage(){

    const message = chatInput.value;

    if(message === "") return;

    const speech = new SpeechSynthesisUtterance(message);

    // Get language from main board
    const lang = localStorage.getItem("selectedLang") || "en";

    speech.lang = (lang === "hi") ? "hi-IN" : "en-US";

    speech.rate = 0.9;
    speech.pitch = 1;

    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
}


// Clear message
function clearMessage(){
    chatInput.value = "";
}