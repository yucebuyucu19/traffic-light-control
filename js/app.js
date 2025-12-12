// Simple state machine for traffic light: RED -> GREEN -> YELLOW -> RED ...

let currentState = "stopped";   // "red", "yellow", "green", "stopped"
let timerId = null;
let blinkId = null;
let remainingTime = 0;
let isRunning = false;
let isNightMode = false;

let previousState = null;

const durations = {
    red: 5,
    yellow: 2,
    green: 5
};

// DOM references
const redLight = document.getElementById("redLight");
const yellowLight = document.getElementById("yellowLight");
const greenLight = document.getElementById("greenLight");

const stateText = document.getElementById("stateText");
const timeLeft = document.getElementById("timeLeft");

const redInput = document.getElementById("redDuration");
const yellowInput = document.getElementById("yellowDuration");
const greenInput = document.getElementById("greenDuration");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const nightModeBtn = document.getElementById("nightModeBtn");

// --- Helper functions ---

function readDurationsFromInputs() {
    const red = Number(redInput.value) || durations.red;
    const yellow = Number(yellowInput.value) || durations.yellow;
    const green = Number(greenInput.value) || durations.green;

    // simple validation: minimum limits
    durations.red = Math.max(3, red);
    durations.yellow = Math.max(1, yellow);
    durations.green = Math.max(3, green);

    // write back corrected values (if user enters < min)
    redInput.value = durations.red;
    yellowInput.value = durations.yellow;
    greenInput.value = durations.green;
}

function clearLights() {
    redLight.classList.remove("active");
    yellowLight.classList.remove("active");
    greenLight.classList.remove("active");
}

function updateUI() {
    // Update lights according to currentState
    clearLights();

    if (currentState === "red") {
        redLight.classList.add("active");
    } else if (currentState === "yellow") {
        yellowLight.classList.add("active");
    } else if (currentState === "green") {
        greenLight.classList.add("active");
    }

    stateText.textContent = currentState === "stopped"
        ? "Stopped"
        : currentState.charAt(0).toUpperCase() + currentState.slice(1);

    timeLeft.textContent = remainingTime;
}

// Main state switch
function goToState(state) {
    previousState = currentState;
    currentState = state;

    if (state === "stopped") {
        remainingTime = 0;
    } else {
        remainingTime = durations[state];
    }

    updateUI();
}


// Called every second during normal mode
function tick() {
    if (!isRunning || currentState === "stopped") return;

    remainingTime -= 1;
    if (remainingTime < 0) remainingTime = 0;
    timeLeft.textContent = remainingTime;

    if (remainingTime <= 0) {
        goToNextState();
    }
}

function goToNextState() {
    if (currentState === "red") {
        goToState("yellow");
    } 
    else if (currentState === "yellow") {
        
        if (previousState === "red") {
            goToState("green");
        } else {
            goToState("red");
        }
    } 
    else if (currentState === "green") {
        goToState("yellow");
    }
}


// Start / pause / reset
function startSimulation() {
    if (isNightMode) return; // in night mode normal cycle is disabled

    readDurationsFromInputs();

    if (!isRunning) {
        isRunning = true;

        // if we are stopped, start from red
        if (currentState === "stopped") {
            goToState("red");
        }

        timerId = setInterval(tick, 1000);
    }
}

function pauseSimulation() {
    isRunning = false;
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }
}

function resetSimulation() {
    pauseSimulation();
    stopNightModeBlink(); // just in case
    isNightMode = false;
    nightModeBtn.textContent = "Night mode: OFF";

    currentState = "stopped";
    remainingTime = 0;
    updateUI();
}

// Night mode (blinking yellow)
function startNightModeBlink() {
    clearLights();
    currentState = "yellow";
    remainingTime = 0;
    stateText.textContent = "Night mode (blinking yellow)";
    timeLeft.textContent = "-";

    let on = false;

    blinkId = setInterval(() => {
        on = !on;
        if (on) {
            yellowLight.classList.add("active");
        } else {
            yellowLight.classList.remove("active");
        }
    }, 600); // blink every 0.6 s
}

function stopNightModeBlink() {
    if (blinkId) {
        clearInterval(blinkId);
        blinkId = null;
    }
    clearLights();
}

// Toggle night mode button
function toggleNightMode() {
    if (!isNightMode) {
        // turn ON night mode
        isNightMode = true;
        nightModeBtn.textContent = "Night mode: ON";

        pauseSimulation();
        startNightModeBlink();
    } else {
        // turn OFF night mode
        isNightMode = false;
        nightModeBtn.textContent = "Night mode: OFF";

        stopNightModeBlink();
        currentState = "stopped";
        remainingTime = 0;
        updateUI();
    }
}

// --- Event listeners ---

startBtn.addEventListener("click", startSimulation);
pauseBtn.addEventListener("click", pauseSimulation);
resetBtn.addEventListener("click", resetSimulation);
nightModeBtn.addEventListener("click", toggleNightMode);

// Initial UI
updateUI();
