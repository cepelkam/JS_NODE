const display = document.querySelector("#display");
const previousOperation = document.querySelector("#previous-operation");

let current = "0";
let previous = null;
let operator = null;
let shouldResetDisplay = false;

function render() {
    display.textContent = current.replace(".", ",");
    previousOperation.textContent = previous !== null && operator ? `${previous.replace(".", ",")} ${operator}` : "";
}

function addNumber(value) {
    if (shouldResetDisplay || current === "0" || current === "Chyba") {
        current = value;
        shouldResetDisplay = false;
    } else if (current.length < 16) {
        current += value;
    }
    render();
}

function addDecimal() {
    if (shouldResetDisplay || current === "Chyba") {
        current = "0.";
        shouldResetDisplay = false;
    } else if (!current.includes(".")) {
        current += ".";
    }
    render();
}

function calculate(a, b, operation) {
    if (operation === "+") return a + b;
    if (operation === "−") return a - b;
    if (operation === "×") return a * b;
    if (operation === "÷") return b === 0 ? null : a / b;
    if (operation === "%") return a % b;
    return b;
}

function chooseOperator(value) {
    if (current === "Chyba") return;
    if (previous !== null && operator && !shouldResetDisplay) {
        equals();
    }
    previous = current;
    operator = value;
    shouldResetDisplay = true;
    render();
}

function equals() {
    if (previous === null || !operator) return;
    const result = calculate(Number(previous), Number(current), operator);
    previousOperation.textContent = `${previous.replace(".", ",")} ${operator} ${current.replace(".", ",")} =`;
    current = result === null || !Number.isFinite(result) ? "Chyba" : String(Number(result.toFixed(10)));
    previous = null;
    operator = null;
    shouldResetDisplay = true;
    display.textContent = current.replace(".", ",");
}

function clear() {
    current = "0";
    previous = null;
    operator = null;
    shouldResetDisplay = false;
    render();
}

function backspace() {
    if (shouldResetDisplay || current === "Chyba") return clear();
    current = current.length > 1 ? current.slice(0, -1) : "0";
    render();
}

document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
        const { value, action } = button.dataset;
        if (action === "clear") return clear();
        if (action === "backspace") return backspace();
        if (action === "equals") return equals();
        if (value === ".") return addDecimal();
        if (/[0-9]/.test(value)) return addNumber(value);
        chooseOperator(value);
    });
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) addNumber(event.key);
    else if (event.key === "." || event.key === ",") addDecimal();
    else if (["+", "-", "*", "/", "%"].includes(event.key)) {
        chooseOperator({ "-": "−", "*": "×", "/": "÷" }[event.key] || event.key);
    } else if (event.key === "Enter" || event.key === "=") equals();
    else if (event.key === "Escape") clear();
    else if (event.key === "Backspace") backspace();
});

render();
