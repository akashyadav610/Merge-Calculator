
const display = document.getElementById("display");
const expression = document.getElementById("expression");
const status = document.getElementById("status");

let current = "0";
let previous = "";
let calculated = false;

function update() {
    display.textContent = current;
}

function notify(text) {
    status.textContent = text;
}

function input(value) {

    if (calculated && /[0-9.]/.test(value)) {
        current = "0";
        previous = "";
    }

    calculated = false;

    if (/^[0-9]$/.test(value)) {

        if (current === "0") {
            current = value;
        } else if (current.length < 16) {
            current += value;
        }

    } else if (value === ".") {

        if (!current.includes(".")) {
            current += ".";
        }

    } else {

        if (previous && /[+\−×÷]$/.test(previous)) {
            previous = previous.slice(0, -1) + value;
        } else {
            previous += (previous ? " " : "") +
                current + " " + value;
            current = "0";
        }

    }

    update();
    expression.textContent = previous;
}

function calculate() {

    if (!previous) return;

    const full = (previous + " " + current).trim();

    const tokens = full.match(
        /(?:\d+\.?\d*|\.\d+|[+\−×÷])/g
    );

    if (!tokens || tokens.length < 3 ||
        tokens.length % 2 === 0) {
        notify("Complete your calculation");
        return;
    }

    let numbers = [];
    let operators = [];

    tokens.forEach((token, index) => {
        if (index % 2 === 0) {
            numbers.push(Number(token));
        } else {
            operators.push(token);
        }
    });

    if (numbers.some(n => !Number.isFinite(n))) {
        notify("Invalid number");
        return;
    }

    // Multiplication and division first

    for (let i = 0; i < operators.length;) {

        if (operators[i] === "×" ||
            operators[i] === "÷") {

            if (operators[i] === "÷" &&
                numbers[i + 1] === 0) {
                notify("Cannot divide by zero");
                return;
            }

            let result =
                operators[i] === "×"
                    ? numbers[i] * numbers[i + 1]
                    : numbers[i] / numbers[i + 1];

            numbers.splice(i, 2, result);
            operators.splice(i, 1);

        } else {
            i++;
        }
    }

    // Addition and subtraction

    let answer = numbers[0];

    operators.forEach((op, i) => {

        if (op === "+") {
            answer += numbers[i + 1];
        }

        if (op === "−") {
            answer -= numbers[i + 1];
        }

    });

    if (!Number.isFinite(answer)) {
        notify("Calculation error");
        return;
    }

    expression.textContent = full + " =";

    current = String(
        Number.parseFloat(answer.toPrecision(12))
    );

    previous = "";
    calculated = true;

    update();
    notify("Calculation successful");
}

// Clear everything

function clearAll() {
    current = "0";
    previous = "";
    calculated = false;
    expression.textContent = "";
    update();
    notify("Calculator cleared");
}

// Clear current entry

function clearEntry() {
    current = "0";
    update();
    notify("Entry cleared");
}

// Backspace

function backspace() {

    if (calculated) {
        clearAll();
        return;
    }

    current = current.length > 1
        ? current.slice(0, -1)
        : "0";

    if (current === "-") current = "0";

    update();
}

// Percentage

function percent() {

    current = String(
        Number(current) / 100
    );

    update();
    notify("Percentage calculated");
}

// Positive / Negative

function sign() {

    if (current !== "0") {
        current = current.startsWith("-")
            ? current.slice(1)
            : "-" + current;
    }

    update();
}

// Button events

document.querySelectorAll("[data-value]")
.forEach(button => {

    button.addEventListener("click", () => {
        input(button.dataset.value);
    });

});

document.querySelectorAll("[data-action]")
.forEach(button => {

    button.addEventListener("click", () => {

        const action = button.dataset.action;

        if (action === "clear") clearAll();
        if (action === "clearEntry") clearEntry();
        if (action === "backspace") backspace();
        if (action === "percent") percent();
        if (action === "sign") sign();
        if (action === "calculate") calculate();

    });

});

// Full keyboard support

document.addEventListener("keydown", event => {

    if (/^[0-9.]$/.test(event.key)) {
        input(event.key);
    }

    else if (event.key === "+") input("+");
    else if (event.key === "-") input("−");
    else if (event.key === "*") input("×");

    else if (event.key === "/") {
        event.preventDefault();
        input("÷");
    }

    else if (event.key === "Enter" ||
             event.key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (event.key === "Backspace") {
        backspace();
    }

    else if (event.key === "Escape") {
        clearAll();
    }

    else if (event.key === "%") {
        percent();
    }

});

// Copy result

document.getElementById("copyBtn")
.addEventListener("click", async () => {

    try {
        await navigator.clipboard.writeText(current);
        notify("Result copied successfully");
    } catch {
        notify("Clipboard unavailable");
    }

});

update();
