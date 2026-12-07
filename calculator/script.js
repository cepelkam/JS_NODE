const display = document.querySelector("#display");

let current = "0";
let expression = [];
let waitingForNumber = false;

function show(value) {
    current = String(value);
    display.textContent = current.replace(".", ",");
}

function addNumber(number) {
    if (waitingForNumber || current === "Chyba") {
        show(number);
        waitingForNumber = false;
    } else if (current === "0") {
        show(number);
    } else if (current.length < 16) {
        show(current + number);
    }
}

function addDecimal() {
    if (waitingForNumber || current === "Chyba") {
        show("0.");
        waitingForNumber = false;
    } else if (!current.includes(".")) {
        show(`${current}.`);
    }
}

function chooseOperator(operator) {
    if (current === "Chyba") return;

    if (expression.length > 0 && !waitingForNumber) {
        const partialResult = calculateExpression([...expression, Number(current)]);
        if (partialResult === null || !Number.isFinite(partialResult)) {
            show("Chyba");
            return;
        }
        show(String(Number(partialResult.toFixed(10))));
        expression = [partialResult];
    } else if (expression.length === 0) {
        expression.push(Number(current));
    }

    if (typeof expression[expression.length - 1] === "string") expression[expression.length - 1] = operator;
    else expression.push(operator);
    waitingForNumber = true;
}

function calculateExpression(parts) {
    let result = Number(parts[0]);
    for (let i = 1; i < parts.length; i += 2) {
        const operator = parts[i];
        const number = Number(parts[i + 1]);
        if (operator === "+") result += number;
        if (operator === "−") result -= number;
        if (operator === "×") result *= number;
        if (operator === "÷") {
            if (number === 0) return null;
            result /= number;
        }
    }
    return result;
}

function calculate() {
    if (expression.length === 0 || waitingForNumber) return;
    const result = calculateExpression([...expression, Number(current)]);
    show(result === null || !Number.isFinite(result) ? "Chyba" : String(Number(result.toFixed(10))));
    expression = [];
    waitingForNumber = true;
}

function unaryAction(action) {
    const number = Number(current);
    let result;
    if (action === "reciprocal") result = number === 0 ? null : 1 / number;
    if (action === "square") result = number ** 2;
    if (action === "sqrt") result = number < 0 ? null : Math.sqrt(number);
    if (action === "percent") result = number / 100;
    show(result === null || !Number.isFinite(result) ? "Chyba" : String(Number(result.toFixed(10))));
    waitingForNumber = false;
}

function clear() {
    current = "0";
    expression = [];
    waitingForNumber = false;
    show("0");
}

function clearEntry() { show("0"); waitingForNumber = false; }
function toggleSign() {
    if (current === "0" || current === "Chyba") return;
    show(current.startsWith("-") ? current.slice(1) : `-${current}`);
}
function backspace() {
    if (waitingForNumber || current === "Chyba") return clear();
    show(current.length > 1 ? current.slice(0, -1) : "0");
}

document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.dataset.game || button.classList.contains("theme-button") || button.closest("#number-game")) return;
        const { value, action } = button.dataset;
        if (action === "clear") return clear();
        if (action === "clear-entry") return clearEntry();
        if (action === "toggle-sign") return toggleSign();
        if (action === "backspace") return backspace();
        if (action === "equals") return calculate();
        if (["percent", "reciprocal", "square", "sqrt"].includes(action)) return unaryAction(action);
        if (value === ".") return addDecimal();
        if (/^[0-9]$/.test(value)) return addNumber(value);
        chooseOperator(value);
    });
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) addNumber(event.key);
    else if (event.key === "." || event.key === ",") addDecimal();
    else if (["+", "-", "*", "/"].includes(event.key)) chooseOperator({ "-": "−", "*": "×", "/": "÷" }[event.key] || event.key);
    else if (event.key === "Enter" || event.key === "=") calculate();
    else if (event.key === "Escape") clear();
    else if (event.key === "Backspace") backspace();
});

const themeButtons = document.querySelectorAll(".theme-button");
function setTheme(theme) {
    document.body.dataset.theme = theme;
    localStorage.setItem("calculator-theme", theme);
    themeButtons.forEach((button) => button.classList.toggle("active", button.dataset.theme === theme));
}
themeButtons.forEach((button) => button.addEventListener("click", () => setTheme(button.dataset.theme)));
setTheme(localStorage.getItem("calculator-theme") || "light");
show("0");

const gameToggle = document.querySelector("#game-toggle");
const gamePanel = document.querySelector("#number-game");
const calculator = document.querySelector("#calculator");
const gameExit = document.querySelector("#game-exit");
const gameQuestion = document.querySelector("#game-question");
const gameAnswer = document.querySelector("#game-answer");
const gameForm = document.querySelector("#game-form");
const gameScore = document.querySelector("#game-score");
const gameStreak = document.querySelector("#game-streak");
const gameLevel = document.querySelector("#game-level");
const gameDifficulty = document.querySelector("#game-difficulty");
const gameMessage = document.querySelector("#game-message");
let gameResult = 0;
let score = 0;
let streak = 0;

function newChallenge() {
    const difficulty = gameDifficulty.value;
    const randomNumber = (max, min = 1) => Math.floor(Math.random() * (max - min + 1)) + min;

    if (difficulty === "extreme") {
        const type = randomNumber(3);
        if (type === 1) {
            const number = randomNumber(12, 2);
            gameResult = number ** 2;
            gameQuestion.textContent = `${number}² = ?`;
        } else if (type === 2) {
            const divisor = randomNumber(9, 2);
            const quotient = randomNumber(12, 2);
            gameResult = quotient;
            gameQuestion.textContent = `${divisor * quotient} ÷ ${divisor} = ?`;
        } else {
            const numeratorA = randomNumber(8, 1);
            const denominatorA = randomNumber(9, 2);
            const numeratorB = randomNumber(8, 1);
            const denominatorB = randomNumber(9, 2);
            gameResult = numeratorA / denominatorA + numeratorB / denominatorB;
            gameQuestion.textContent = `${numeratorA}/${denominatorA} + ${numeratorB}/${denominatorB} = ?`;
        }
    } else {
        const max = difficulty === "easy" ? 20 : difficulty === "medium" ? 40 : 100;
        const first = randomNumber(max);
        const second = randomNumber(max);
        const operations = difficulty === "easy" ? ["+", "−"] : ["+", "−", "×", "÷"];
        const operation = operations[randomNumber(operations.length) - 1];
        if (operation === "÷") {
            const divisor = randomNumber(Math.min(12, max), 2);
            const quotient = randomNumber(Math.min(12, max), 2);
            gameResult = quotient;
            gameQuestion.textContent = `${divisor * quotient} ÷ ${divisor} = ?`;
        } else {
            gameResult = operation === "+" ? first + second : operation === "−" ? first - second : first * second;
            gameQuestion.textContent = `${first} ${operation} ${second} = ?`;
        }
    }
    gameAnswer.value = "";
    gameAnswer.focus();
}

gameToggle.addEventListener("click", () => {
    const isHidden = gamePanel.hidden;
    gamePanel.hidden = !isHidden;
    calculator.classList.toggle("game-mode", isHidden);
    gameToggle.textContent = isHidden ? "🎮 Zavřít hru" : "🎮 Hra s čísly";
    if (isHidden) {
        score = 0;
        streak = 0;
        gameScore.textContent = "0 bodů";
        gameStreak.textContent = "0";
        gameLevel.textContent = "1";
        newChallenge();
    }
});

gameExit.addEventListener("click", () => {
    gamePanel.hidden = true;
    calculator.classList.remove("game-mode");
    gameToggle.textContent = "🎮 Hra s čísly";
});

gameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (Math.abs(Number(gameAnswer.value) - gameResult) < 0.01) {
        score += 1;
        streak += 1;
        gameScore.textContent = `${score} ${score === 1 ? "bod" : "bodů"}`;
        gameStreak.textContent = streak;
        gameLevel.textContent = Math.floor(score / 5) + 1;
        gameMessage.textContent = streak > 2 ? "Combo! Jedeš skvěle 🔥" : "Správně! Další příklad →";
        gameMessage.className = "game-message correct";
    } else {
        score = Math.max(0, score - 1);
        streak = 0;
        gameScore.textContent = `${score} ${score === 1 ? "bod" : "bodů"}`;
        gameStreak.textContent = "0";
        gameMessage.textContent = `Tentokrát ne. Správný výsledek byl ${gameResult}.`;
        gameMessage.className = "game-message wrong";
    }
    setTimeout(newChallenge, 700);
});

gameDifficulty.addEventListener("change", () => {
    score = 0;
    streak = 0;
    gameScore.textContent = "0 bodů";
    gameStreak.textContent = "0";
    gameLevel.textContent = "1";
    gameMessage.textContent = "Nová obtížnost, nový start!";
    gameMessage.className = "game-message";
    newChallenge();
});
