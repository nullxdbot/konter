const ICONS = [
    'apple', 'apricot', 'banana', 'big_win', 'cherry', 'grapes', 'lemon', 'lucky_seven', 'orange', 'pear', 'strawberry', 'watermelon',
];

const BASE_SPINNING_DURATION = 2.7;
const COLUMN_SPINNING_DURATION = 0.3;

let cols;
let credits = 1000;
let currentBet = 10;
let isSpinning = false;

window.addEventListener('DOMContentLoaded', function(event) {
    cols = document.querySelectorAll('.col');
    setInitialItems();
    updateDisplay();
});

function setInitialItems() {
    let baseItemAmount = 40;

    for (let i = 0; i < cols.length; ++i) {
        let col = cols[i];
        let amountOfItems = baseItemAmount + (i * 3);
        let elms = '';
        let firstThreeElms = '';

        for (let x = 0; x < amountOfItems; x++) {
            let icon = getRandomIcon();
            let item = '<div class="icon" data-item="' + icon + '"><img src="items/' + icon + '.png"></div>';
            elms += item;

            if (x < 3) firstThreeElms += item;
        }
        col.innerHTML = elms + firstThreeElms;
    }
}

function spin(elem) {
    if (isSpinning) return;
    
    if (credits < currentBet) {
        alert('Insufficient credits! Please lower your bet.');
        return;
    }

    isSpinning = true;
    credits -= currentBet;
    updateDisplay();

    let duration = BASE_SPINNING_DURATION + randomDuration();

    for (let col of cols) {
        duration += COLUMN_SPINNING_DURATION + randomDuration();
        col.style.animationDuration = duration + "s";
    }

    elem.setAttribute('disabled', true);
    document.getElementById('container').classList.add('spinning');

    window.setTimeout(setResult, BASE_SPINNING_DURATION * 1000 / 2);

    window.setTimeout(function () {
        document.getElementById('container').classList.remove('spinning');
        elem.removeAttribute('disabled');
        isSpinning = false;
        
        // Check for wins
        checkWin();
    }.bind(elem), duration * 1000);
}

function setResult() {
    for (let col of cols) {
        let results = [
            getRandomIcon(),
            getRandomIcon(),
            getRandomIcon()
        ];

        let icons = col.querySelectorAll('.icon img');
        for (let x = 0; x < 3; x++) {
            icons[x].setAttribute('src', 'items/' + results[x] + '.png');
            icons[(icons.length - 3) + x].setAttribute('src', 'items/' + results[x] + '.png');
        }
    }
}

function checkWin() {
    // Get the middle row icons from each column
    let results = [];
    for (let col of cols) {
        let icons = col.querySelectorAll('.icon');
        let middleIcon = icons[1]; // Middle position
        if (middleIcon) {
            results.push(middleIcon.getAttribute('data-item'));
        }
    }

    // Check for matching symbols
    let winAmount = 0;
    let matches = {};
    
    results.forEach(icon => {
        matches[icon] = (matches[icon] || 0) + 1;
    });

    // Calculate winnings based on matches
    for (let icon in matches) {
        let count = matches[icon];
        if (count >= 3) {
            if (icon === 'lucky_seven' || icon === 'big_win') {
                winAmount += currentBet * count * 3; // Higher multiplier for special symbols
            } else {
                winAmount += currentBet * count * 2;
            }
        }
    }

    if (winAmount > 0) {
        credits += winAmount;
        updateDisplay();
        showWin(winAmount);
        
        // Celebration effect
        document.getElementById('container').style.animation = 'celebration 0.5s ease';
        setTimeout(() => {
            document.getElementById('container').style.animation = '';
        }, 500);
    } else {
        document.getElementById('win-amount').textContent = '0';
    }
}

function showWin(amount) {
    const winDisplay = document.getElementById('win-amount');
    winDisplay.textContent = amount;
    winDisplay.parentElement.style.animation = 'winPulse 0.5s ease';
    
    setTimeout(() => {
        winDisplay.parentElement.style.animation = '';
    }, 500);
}

function updateDisplay() {
    document.getElementById('credits').textContent = credits;
    document.getElementById('bet-amount').textContent = currentBet;
}

function increaseBet() {
    if (currentBet < credits && currentBet < 100) {
        currentBet += 10;
        updateDisplay();
    }
}

function decreaseBet() {
    if (currentBet > 10) {
        currentBet -= 10;
        updateDisplay();
    }
}

function getRandomIcon() {
    return ICONS[Math.floor(Math.random() * ICONS.length)];
}

function randomDuration() {
    return Math.floor(Math.random() * 10) / 100;
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes celebration {
        0%, 100% { transform: scale(1); }
        25% { transform: scale(1.02) rotate(1deg); }
        75% { transform: scale(1.02) rotate(-1deg); }
    }
    
    @keyframes winPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }
`;
document.head.appendChild(style);