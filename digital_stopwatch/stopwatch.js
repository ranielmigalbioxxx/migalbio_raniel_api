/**
 * Digital Stopwatch Application
 */

// DOM Elements
const hoursTens = document.getElementById('hoursTens');
const hoursOnes = document.getElementById('hoursOnes');
const minutesTens = document.getElementById('minutesTens');
const minutesOnes = document.getElementById('minutesOnes');
const secondsTens = document.getElementById('secondsTens');
const secondsOnes = document.getElementById('secondsOnes');
const millisecondsHundreds = document.getElementById('millisecondsHundreds');
const millisecondsTens = document.getElementById('millisecondsTens');
const millisecondsOnes = document.getElementById('millisecondsOnes');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');

const currentTimeElement = document.getElementById('currentTime');
const lapCountElement = document.getElementById('lapCount');
const fastestLapElement = document.getElementById('fastestLap');
const slowestLapElement = document.getElementById('slowestLap');
const averageLapElement = document.getElementById('averageLap');

const lapTableBody = document.getElementById('lapTableBody');

// Stopwatch State
let startTime = 0;
let elapsedTime = 0;
let isRunning = false;
let intervalId = null;
let laps = [];
let sessionStartTime = Date.now();

/**
 * Initialize the stopwatch
 */
function initStopwatch() {
    console.log("Stopwatch Initializing...");
    
    // Load saved state
    loadFromStorage();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update current time
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    
    // Update display
    updateDisplay();
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Control buttons
    startBtn.addEventListener('click', start);
    pauseBtn.addEventListener('click', pause);
    lapBtn.addEventListener('click', recordLap);
    resetBtn.addEventListener('click', reset);
    clearLapsBtn.addEventListener('click', clearLaps);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(e) {
    // Prevent shortcuts when typing
    if (e.target.tagName === 'INPUT') return;
    
    switch(e.code) {
        case 'Space':
            e.preventDefault();
            if (isRunning) {
                pause();
            } else {
                start();
            }
            break;
        case 'KeyL':
            e.preventDefault();
            if (isRunning) {
                recordLap();
            }
            break;
        case 'KeyR':
            e.preventDefault();
            reset();
            break;
    }
}

/**
 * Start the stopwatch
 */
function start() {
    if (!isRunning) {
        isRunning = true;
        
        if (elapsedTime === 0) {
            startTime = Date.now();
        } else {
            startTime = Date.now() - elapsedTime;
        }
        
        intervalId = setInterval(updateDisplay, 10);
        updateButtonStates();
    }
}

/**
 * Pause the stopwatch
 */
function pause() {
    if (isRunning) {
        isRunning = false;
        elapsedTime = Date.now() - startTime;
        clearInterval(intervalId);
        updateButtonStates();
    }
}

/**
 * Reset the stopwatch
 */
function reset() {
    isRunning = false;
    elapsedTime = 0;
    startTime = 0;
    clearInterval(intervalId);
    
    updateDisplay();
    updateButtonStates();
    clearLaps();
    saveToStorage();
}

/**
 * Record a lap time
 */
function recordLap() {
    if (isRunning) {
        const currentTime = Date.now();
        const lapTime = currentTime - startTime - laps.reduce((sum, lap) => sum + lap.time, 0);
        
        const lap = {
            number: laps.length + 1,
            time: lapTime,
            totalTime: currentTime - startTime,
            timestamp: new Date().toLocaleTimeString()
        };
        
        laps.push(lap);
        updateLapDisplay();
        updateLapStats();
        saveToStorage();
    }
}

/**
 * Clear all lap times
 */
function clearLaps() {
    laps = [];
    updateLapDisplay();
    updateLapStats();
    saveToStorage();
}

/**
 * Update the main time display
 */
function updateDisplay() {
    if (isRunning) {
        elapsedTime = Date.now() - startTime;
    }
    
    const time = formatTime(elapsedTime);
    
    // Update individual digits
    hoursTens.textContent = time.hours[0];
    hoursOnes.textContent = time.hours[1];
    minutesTens.textContent = time.minutes[0];
    minutesOnes.textContent = time.minutes[1];
    secondsTens.textContent = time.seconds[0];
    secondsOnes.textContent = time.seconds[1];
    millisecondsHundreds.textContent = time.milliseconds[0];
    millisecondsTens.textContent = time.milliseconds[1];
    millisecondsOnes.textContent = time.milliseconds[2];
}

/**
 * Format time for display
 */
function formatTime(milliseconds) {
    const hours = Math.floor(milliseconds / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor(milliseconds % 1000);
    
    return {
        hours: hours.toString().padStart(2, '0'),
        minutes: minutes.toString().padStart(2, '0'),
        seconds: seconds.toString().padStart(2, '0'),
        milliseconds: ms.toString().padStart(3, '0')
    };
}

/**
 * Format time for lap display
 */
function formatLapTime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor(milliseconds % 1000);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0').substring(0, 2)}`;
}

/**
 * Update button states
 */
function updateButtonStates() {
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
    lapBtn.disabled = !isRunning;
    
    // Update button text/icons based on state
    if (isRunning) {
        startBtn.innerHTML = '<i class="fas fa-play"></i><span>Running</span>';
        startBtn.style.opacity = '0.7';
    } else {
        startBtn.innerHTML = '<i class="fas fa-play"></i><span>Start</span>';
        startBtn.style.opacity = '1';
    }
}

/**
 * Update current time display
 */
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    currentTimeElement.textContent = timeString;
}

/**
 * Update lap times display
 */
function updateLapDisplay() {
    lapTableBody.innerHTML = '';
    
    if (laps.length === 0) {
        lapTableBody.innerHTML = `
            <div class="empty-laps">
                <i class="fas fa-flag"></i>
                <p>No lap times recorded yet</p>
                <p class="hint">Click the "Lap" button while the stopwatch is running</p>
            </div>
        `;
        lapCountElement.textContent = '0';
        return;
    }
    
    // Find fastest and slowest lap times
    const lapTimes = laps.map(lap => lap.time);
    const fastestTime = Math.min(...lapTimes);
    const slowestTime = Math.max(...lapTimes);
    
    laps.forEach((lap, index) => {
        const lapRow = document.createElement('div');
        lapRow.className = 'lap-row';
        
        // Add classes for fastest/slowest laps
        if (lap.time === fastestTime) {
            lapRow.classList.add('fastest');
        } else if (lap.time === slowestTime) {
            lapRow.classList.add('slowest');
        }
        
        // Calculate difference from previous lap
        let difference = '';
        let diffClass = '';
        
        if (index > 0) {
            const prevLap = laps[index - 1];
            const diff = lap.time - prevLap.time;
            
            if (diff > 0) {
                difference = `+${formatLapTime(diff)}`;
                diffClass = 'positive';
            } else if (diff < 0) {
                difference = `${formatLapTime(diff)}`;
                diffClass = 'negative';
            } else {
                difference = '0.00';
            }
        } else {
            difference = '--:--.--';
        }
        
        lapRow.innerHTML = `
            <div class="lap-cell lap-number">${lap.number}</div>
            <div class="lap-cell lap-time">${formatLapTime(lap.time)}</div>
            <div class="lap-cell total-time">${formatLapTime(lap.totalTime)}</div>
            <div class="lap-cell difference ${diffClass}">${difference}</div>
        `;
        lapTableBody.appendChild(lapRow);
    });
    
    // Update lap count
    lapCountElement.textContent = laps.length;
}

/**
 * Update lap statistics
 */
function updateLapStats() {
    if (laps.length === 0) {
        fastestLapElement.textContent = '--:--.--';
        slowestLapElement.textContent = '--:--.--';
        averageLapElement.textContent = '--:--.--';
        return;
    }
    
    const lapTimes = laps.map(lap => lap.time);
    const fastestTime = Math.min(...lapTimes);
    const slowestTime = Math.max(...lapTimes);
    const averageTime = lapTimes.reduce((sum, time) => sum + time, 0) / lapTimes.length;
    
    fastestLapElement.textContent = formatLapTime(fastestTime);
    slowestLapElement.textContent = formatLapTime(slowestTime);
    averageLapElement.textContent = formatLapTime(averageTime);
}

/**
 * Save stopwatch state to localStorage
 */
function saveToStorage() {
    const state = {
        elapsedTime: elapsedTime,
        isRunning: isRunning,
        laps: laps,
        startTime: startTime,
        saveTime: Date.now()
    };
    
    localStorage.setItem('stopwatchState', JSON.stringify(state));
}

/**
 * Load stopwatch state from localStorage
 */
function loadFromStorage() {
    const saved = localStorage.getItem('stopwatchState');
    
    if (saved) {
        try {
            const state = JSON.parse(saved);
            
            // Check if saved data is not too old (24 hours)
            if (Date.now() - state.saveTime < 24 * 60 * 60 * 1000) {
                elapsedTime = state.elapsedTime;
                isRunning = false; // Always start paused after reload
                laps = state.laps || [];
                startTime = state.startTime;
                
                // Update display
                updateDisplay();
                updateLapDisplay();
                updateLapStats();
                
                console.log("State loaded from storage");
            }
        } catch (e) {
            console.error("Error loading saved state:", e);
        }
    }
}

// Initialize stopwatch when page loads
document.addEventListener('DOMContentLoaded', initStopwatch);