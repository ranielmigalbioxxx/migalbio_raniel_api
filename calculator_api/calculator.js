/**
 * Simple Calculator Application
 * This calculator performs basic and scientific calculations
 */

// DOM Elements
const currentOperationDisplay = document.getElementById('currentOperation');
const previousOperationDisplay = document.getElementById('previousOperation');
const historyContainer = document.getElementById('historyContainer');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const toggleHistoryBtn = document.getElementById('toggleHistoryBtn');

// Calculator State
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetScreen = false;
let calculationHistory = JSON.parse(localStorage.getItem('calcHistory')) || [];

/**
 * Initialize the calculator
 */
function initCalculator() {
    console.log("Calculator Initializing...");
    
    // Load history
    loadHistory();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update display
    updateDisplay();
}

/**
 * Set up event listeners for all buttons
 */
function setupEventListeners() {
    // Number buttons
    document.querySelectorAll('.btn.number').forEach(button => {
        button.addEventListener('click', () => {
            const number = button.getAttribute('data-number');
            appendNumber(number);
        });
    });
    
    // Operator buttons
    document.querySelectorAll('.btn.operator').forEach(button => {
        button.addEventListener('click', () => {
            const action = button.getAttribute('data-action');
            handleOperator(action);
        });
    });
    
    // Scientific buttons
    document.querySelectorAll('.sci-btn').forEach(button => {
        button.addEventListener('click', () => {
            const action = button.getAttribute('data-action');
            handleScientific(action);
        });
    });
    
    // Equals button
    document.querySelector('.btn.equals').addEventListener('click', evaluate);
    
    // History buttons
    clearHistoryBtn.addEventListener('click', clearHistory);
    toggleHistoryBtn.addEventListener('click', toggleHistory);
    
    // Keyboard support
    document.addEventListener('keydown', handleKeyboardInput);
}

/**
 * Handle keyboard input
 */
function handleKeyboardInput(event) {
    const key = event.key;
    
    // Prevent default for calculator keys
    if (/[0-9+\-*/.=]|Enter|Backspace|Escape/.test(key)) {
        event.preventDefault();
    }
    
    if (key >= '0' && key <= '9') {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber('.');
    } else if (key === '+') {
        handleOperator('add');
    } else if (key === '-') {
        handleOperator('subtract');
    } else if (key === '*') {
        handleOperator('multiply');
    } else if (key === '/') {
        handleOperator('divide');
    } else if (key === 'Enter' || key === '=') {
        evaluate();
    } else if (key === 'Escape' || key === 'Delete') {
        handleOperator('clear');
    } else if (key === 'Backspace') {
        handleOperator('backspace');
    } else if (key === '%') {
        handleOperator('percent');
    }
}

/**
 * Append number to current input
 */
function appendNumber(number) {
    if (currentInput === '0' || shouldResetScreen) {
        currentInput = number;
        shouldResetScreen = false;
    } else {
        // Prevent multiple decimal points
        if (number === '.' && currentInput.includes('.')) {
            return;
        }
        currentInput += number;
    }
    updateDisplay();
}

/**
 * Handle operator buttons
 */
function handleOperator(op) {
    switch (op) {
        case 'clear':
            clearCalculator();
            break;
        case 'backspace':
            backspace();
            break;
        case 'percent':
            percent();
            break;
        case 'add':
        case 'subtract':
        case 'multiply':
        case 'divide':
            chooseOperator(op);
            break;
    }
    updateDisplay();
}

/**
 * Handle scientific functions
 */
function handleScientific(func) {
    let result;
    const current = parseFloat(currentInput);
    
    try {
        switch (func) {
            case 'square':
                result = current * current;
                break;
            case 'sqrt':
                if (current < 0) throw new Error('Cannot calculate square root of negative number');
                result = Math.sqrt(current);
                break;
            case 'pi':
                result = Math.PI;
                break;
            case 'sin':
                result = Math.sin(current * (Math.PI / 180)); // Convert to radians
                break;
            case 'cos':
                result = Math.cos(current * (Math.PI / 180));
                break;
            case 'tan':
                result = Math.tan(current * (Math.PI / 180));
                break;
            case 'log':
                if (current <= 0) throw new Error('Cannot calculate log of non-positive number');
                result = Math.log10(current);
                break;
            case 'ln':
                if (current <= 0) throw new Error('Cannot calculate ln of non-positive number');
                result = Math.log(current);
                break;
        }
        
        // Save to history
        addToHistory(`${func}(${current})`, result);
        
        // Update display
        previousInput = `${func}(${current})`;
        currentInput = result.toString();
        shouldResetScreen = true;
        updateDisplay();
        
    } catch (error) {
        showError(error.message);
    }
}

/**
 * Clear the calculator
 */
function clearCalculator() {
    currentInput = '0';
    previousInput = '';
    operator = null;
}

/**
 * Remove last character (backspace)
 */
function backspace() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
}

/**
 * Convert current number to percentage
 */
function percent() {
    currentInput = (parseFloat(currentInput) / 100).toString();
}

/**
 * Choose operator for calculation
 */
function chooseOperator(op) {
    if (operator !== null) evaluate();
    
    previousInput = currentInput;
    currentInput = '';
    
    // Map operator to symbol
    const operatorSymbols = {
        'add': '+',
        'subtract': '-',
        'multiply': '×',
        'divide': '÷'
    };
    
    operator = op;
    previousOperationDisplay.textContent = `${previousInput} ${operatorSymbols[op]}`;
    shouldResetScreen = true;
}

/**
 * Evaluate the expression
 */
function evaluate() {
    if (operator === null || shouldResetScreen) return;
    
    try {
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        let result;
        
        // Perform calculation based on operator
        switch (operator) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                if (current === 0) throw new Error('Cannot divide by zero');
                result = prev / current;
                break;
        }
        
        // Add to history
        const expression = `${previousInput} ${getOperatorSymbol(operator)} ${currentInput}`;
        addToHistory(expression, result);
        
        // Update display
        currentInput = result.toString();
        previousOperationDisplay.textContent = `${expression} =`;
        operator = null;
        shouldResetScreen = true;
        updateDisplay();
        
    } catch (error) {
        showError(error.message);
    }
}

/**
 * Get operator symbol for display
 */
function getOperatorSymbol(op) {
    const symbols = {
        'add': '+',
        'subtract': '-',
        'multiply': '×',
        'divide': '÷'
    };
    return symbols[op] || op;
}

/**
 * Update the calculator display
 */
function updateDisplay() {
    // Limit display length
    if (currentInput.length > 12) {
        currentOperationDisplay.value = parseFloat(currentInput).toExponential(6);
    } else {
        currentOperationDisplay.value = currentInput;
    }
    
    // Format the display for better readability
    formatDisplay();
}

/**
 * Format display numbers with commas
 */
function formatDisplay() {
    const value = currentOperationDisplay.value;
    
    // Check if it's a number (not exponential notation)
    if (!value.includes('e') && !value.includes('E')) {
        const parts = value.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        currentOperationDisplay.value = parts.join('.');
    }
}

/**
 * Show error message
 */
function showError(message) {
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = `Error: ${message}`;
    
    // Style error element
    errorElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff6b6b;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        font-weight: 600;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(errorElement);
    
    // Remove after 3 seconds
    setTimeout(() => {
        errorElement.style.animation = 'slideOut 0.3s ease';
        errorElement.style.transform = 'translateX(100%)';
        errorElement.style.opacity = '0';
        
        setTimeout(() => {
            if (errorElement.parentNode) {
                errorElement.remove();
            }
        }, 300);
    }, 3000);
}

/**
 * Add calculation to history
 */
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toLocaleTimeString(),
        id: Date.now()
    };
    
    // Add to beginning of array
    calculationHistory.unshift(historyItem);
    
    // Keep only last 10 items
    if (calculationHistory.length > 10) {
        calculationHistory = calculationHistory.slice(0, 10);
    }
    
    // Save to localStorage
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    
    // Update display
    loadHistory();
}

/**
 * Load and display history
 */
function loadHistory() {
    historyContainer.innerHTML = '';
    
    if (calculationHistory.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-history">
                <i class="fas fa-calculator"></i>
                <p>No calculations yet</p>
                <p class="hint">Start calculating to see history</p>
            </div>
        `;
        return;
    }
    
    calculationHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        `;
        
        // Click to reuse expression
        historyItem.addEventListener('click', () => {
            // Extract the numbers from the expression
            const expression = item.expression;
            const equalsIndex = expression.indexOf('=');
            
            if (equalsIndex !== -1) {
                // If it's a full calculation with result
                const beforeEquals = expression.substring(0, equalsIndex).trim();
                const parts = beforeEquals.split(' ');
                
                if (parts.length >= 3) {
                    previousInput = parts[0];
                    operator = parts[1].replace('+', 'add')
                                      .replace('-', 'subtract')
                                      .replace('×', 'multiply')
                                      .replace('÷', 'divide');
                    currentInput = parts[2];
                    
                    previousOperationDisplay.textContent = beforeEquals;
                    updateDisplay();
                }
            } else {
                // If it's a function calculation
                currentInput = item.result.toString();
                updateDisplay();
            }
        });
        
        historyContainer.appendChild(historyItem);
    });
}

/**
 * Clear all history
 */
function clearHistory() {
    calculationHistory = [];
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    loadHistory();
}

/**
 * Toggle history visibility
 */
function toggleHistory() {
    const historySection = document.querySelector('.history-section');
    if (historySection.style.display === 'none') {
        historySection.style.display = 'block';
        toggleHistoryBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide History';
    } else {
        historySection.style.display = 'none';
        toggleHistoryBtn.innerHTML = '<i class="fas fa-eye"></i> Show History';
    }
}

/**
 * Format number with commas
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Initialize calculator when page loads
document.addEventListener('DOMContentLoaded', initCalculator);