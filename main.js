let selectedCards = [];

function updateSelectedCount() {
    const counter = document.getElementById("selectedCount");
    if (counter) counter.textContent = `${selectedCards.length} SELECTED`;
}

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.toggle("active", section.id === sectionId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Start: validate the Player ID and build the reward grid.
function goToCards() {
    const playerInput = document.getElementById("playerID");
    const playerID = playerInput.value.trim();

    if (!playerID) {
        playerInput.focus();
        playerInput.setCustomValidity("Please enter your Player ID.");
        playerInput.reportValidity();
        playerInput.addEventListener("input", () => playerInput.setCustomValidity(""), { once: true });
        return;
    }

    const cardsContainer = document.getElementById("cardsContainer");
    cardsContainer.innerHTML = "";
    selectedCards = [];
    updateSelectedCount();

    for (let i = 1; i <= 10; i++) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "card";
        card.setAttribute("aria-pressed", "false");
        card.setAttribute("aria-label", `Select player card ${i}`);
        card.innerHTML = `<img src="${i}.png" alt="Player card ${i}" loading="lazy">`;
        card.addEventListener("click", () => toggleSelect(card, `card${i}`));
        cardsContainer.appendChild(card);
    }

    const specialCards = [
        { img: "coin.png", amount: 100000, label: "Coins" },
        { img: "gp.png", amount: 100000, label: "GP" }
    ];

    specialCards.forEach(item => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "card";
        card.setAttribute("aria-pressed", "false");
        card.setAttribute("aria-label", `Select ${item.amount} ${item.label}`);
        card.innerHTML = `
            <img src="${item.img}" alt="${item.label}" loading="lazy">
            <div>${item.amount.toLocaleString("en-US")} ${item.label}</div>
        `;
        card.addEventListener("click", () =>
            toggleSelect(card, `${item.amount} ${item.label}|${item.img}`)
        );
        cardsContainer.appendChild(card);
    });

    showSection("section2");
}

function toggleSelect(card, cardName) {
    const isSelected = card.classList.toggle("selected");
    card.setAttribute("aria-pressed", String(isSelected));

    if (isSelected) {
        selectedCards.push(cardName);
    } else {
        selectedCards = selectedCards.filter(item => item !== cardName);
    }
    updateSelectedCount();
}

function goToSearching() {
    if (selectedCards.length === 0) {
        alert("Please select at least one reward.");
        return;
    }

    showSection("section3");
    const playerID = document.getElementById("playerID").value.trim();
    document.getElementById("searchingPlayer").innerText = "ID: " + playerID;

    let dots = 0;
    const loadingText = document.getElementById("loadingText");
    const interval = setInterval(() => {
        dots = (dots + 1) % 4;
        loadingText.innerText = "Loading" + ".".repeat(dots);
    }, 400);

    setTimeout(() => {
        clearInterval(interval);
        const finalCards = document.getElementById("finalCards");
        finalCards.innerHTML = "";

        selectedCards.forEach(item => {
            const cardDiv = document.createElement("div");
            cardDiv.className = "card selected";

            if (item.includes("|")) {
                const [amountText, imgName] = item.split("|");
                const image = document.createElement("img");
                image.src = imgName;
                image.alt = "Reward";
                const amount = document.createElement("div");
                amount.textContent = amountText;
                cardDiv.append(image, amount);
            } else {
                const num = item.replace("card", "");
                const image = document.createElement("img");
                image.src = `${num}.png`;
                image.alt = `Player card ${num}`;
                cardDiv.appendChild(image);
            }

            finalCards.appendChild(cardDiv);
        });

        showSection("section4");
        launchConfetti();
    }, 1500);
}

function backToPlayer() {
    showSection("section1");
    document.getElementById("playerID").focus();
}

function restart() {
    selectedCards = [];
    updateSelectedCount();
    document.getElementById("playerID").value = "";
    document.getElementById("cardsContainer").innerHTML = "";
    document.getElementById("finalCards").innerHTML = "";
    showSection("section1");
    document.getElementById("playerID").focus();
}

function launchConfetti() {
    if (typeof confetti !== "function") return;

    const duration = 2000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
            clearInterval(interval);
            return;
        }
        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
}

// Allow Enter to continue from the Player ID field.
document.addEventListener("DOMContentLoaded", () => {
    const playerInput = document.getElementById("playerID");
    if (playerInput) {
        playerInput.addEventListener("keydown", event => {
            if (event.key === "Enter") goToCards();
        });
    }
});
