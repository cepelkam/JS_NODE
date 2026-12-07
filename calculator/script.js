const display = document.querySelector("#display");

let firstNumber = "";
let selectedOperator = "";
let waitingForSecondNumber = false;

function show(value) {
    display.textContent = value.replace(".", ",");
}

function addNumber(number) {
    if (waitingForSecondNumber || display.textContent === "Chyba") {
        show(number);
        waitingForSecondNumber = false;
    } else if (display.textContent === "0") {
        show(number);
    } else if (display.textContent.length < 16) {
        show(display.textContent.replace(",", ".") + number);
    }
}

function addDecimal() {
    if (waitingForSecondNumber || display.textContent === "Chyba") {
        show("0.");
        waitingForSecondNumber = false;
    } else if (!display.textContent.includes(",")) {
        show(display.textContent.replace(",", ".") + ".");
    }
}

function chooseOperator(operator) {
    firstNumber = display.textContent.replace(",", ".");
    selectedOperator = operator;
    waitingForSecondNumber = true;
}

function calculate() {
    if (!selectedOperator || waitingForSecondNumber) return;

    const secondNumber = Number(display.textContent.replace(",", "."));
    const first = Number(firstNumber);
    let result;

    if (selectedOperator === "+") result = first + secondNumber;
    if (selectedOperator === "−") result = first - secondNumber;
    if (selectedOperator === "×") result = first * secondNumber;
    if (selectedOperator === "÷") result = secondNumber === 0 ? null : first / secondNumber;
    if (selectedOperator === "%") result = first % secondNumber;

    show(result === null || !Number.isFinite(result) ? "Chyba" : String(Number(result.toFixed(10))));
    firstNumber = "";
    selectedOperator = "";
    waitingForSecondNumber = true;
}

function clear() {
    firstNumber = "";
    selectedOperator = "";
    waitingForSecondNumber = false;
    show("0");
}

function backspace() {
    if (waitingForSecondNumber || display.textContent === "Chyba") return clear();
    const value = display.textContent.slice(0, -1);
    show(value || "0");
}

document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
        const { value, action } = button.dataset;
        if (action === "clear") return clear();
        if (action === "backspace") return backspace();
        if (action === "equals") return calculate();
        if (value === ".") return addDecimal();
        if (/^[0-9]$/.test(value)) return addNumber(value);
        chooseOperator(value);
    });
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) addNumber(event.key);
    else if (event.key === "." || event.key === ",") addDecimal();
    else if (["+", "-", "*", "/", "%"].includes(event.key)) {
        chooseOperator({ "-": "−", "*": "×", "/": "÷" }[event.key] || event.key);
    } else if (event.key === "Enter" || event.key === "=") calculate();
    else if (event.key === "Escape") clear();
    else if (event.key === "Backspace") backspace();
});
