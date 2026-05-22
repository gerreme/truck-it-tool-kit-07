function updateClocks() {
    const now = new Date();
    
    // Pacific Time (UTC-8 or UTC-7 during DST)
    const ptOptions12h = {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    const ptOptions24h = {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    const ptDateOptions = {
        timeZone: 'America/Los_Angeles',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    };
    document.getElementById('pacific-time').textContent = now.toLocaleTimeString('en-US', ptOptions12h);
    document.getElementById('pacific-time-24h').textContent = '24h: ' + now.toLocaleTimeString('en-US', ptOptions24h);
    document.getElementById('pacific-date').textContent = now.toLocaleDateString('en-US', ptDateOptions);
    
    // Mountain Time (UTC-7 or UTC-6 during DST)
    const mtOptions12h = {
        timeZone: 'America/Denver',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    const mtOptions24h = {
        timeZone: 'America/Denver',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    const mtDateOptions = {
        timeZone: 'America/Denver',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    };
    document.getElementById('mountain-time').textContent = now.toLocaleTimeString('en-US', mtOptions12h);
    document.getElementById('mountain-time-24h').textContent = '24h: ' + now.toLocaleTimeString('en-US', mtOptions24h);
    document.getElementById('mountain-date').textContent = now.toLocaleDateString('en-US', mtDateOptions);
    
    // Central Time (UTC-6 or UTC-5 during DST)
    const ctOptions12h = {
        timeZone: 'America/Chicago',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    const ctOptions24h = {
        timeZone: 'America/Chicago',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    const ctDateOptions = {
        timeZone: 'America/Chicago',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    };
    document.getElementById('central-time').textContent = now.toLocaleTimeString('en-US', ctOptions12h);
    document.getElementById('central-time-24h').textContent = '24h: ' + now.toLocaleTimeString('en-US', ctOptions24h);
    document.getElementById('central-date').textContent = now.toLocaleDateString('en-US', ctDateOptions);
    
    // Eastern Time (UTC-5 or UTC-4 during DST)
    const etOptions12h = {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    const etOptions24h = {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    const etDateOptions = {
        timeZone: 'America/New_York',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    };
    document.getElementById('eastern-time').textContent = now.toLocaleTimeString('en-US', etOptions12h);
    document.getElementById('eastern-time-24h').textContent = '24h: ' + now.toLocaleTimeString('en-US', etOptions24h);
    document.getElementById('eastern-date').textContent = now.toLocaleDateString('en-US', etDateOptions);
}

function calculateHours() {
    const milesInput = document.getElementById('miles-input');
    const resultElement = document.getElementById('result');
    const exactValueElement = document.getElementById('exact-value');
    
    if (milesInput.value === '') {
        resultElement.textContent = 'Please enter a number';
        exactValueElement.textContent = '';
        return;
    }
    
    const miles = parseFloat(milesInput.value);
    if (isNaN(miles)) {
        resultElement.textContent = 'Please enter a valid number';
        exactValueElement.textContent = '';
        return;
    }
    
    const hours = miles / 55;
    resultElement.textContent = `Result: ${hours.toFixed(6)} hours`;
    exactValueElement.textContent = `Exact: ${miles} ÷ 55 = ${hours}`;
    
    // Auto-copy the result to the compute section
    document.getElementById('hours-input').value = hours.toFixed(6);
}

function fetchCentralTime() {
    const now = new Date();
    const ctOptions12h = {
        timeZone: 'America/Chicago',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    const centralTime = now.toLocaleTimeString('en-US', ctOptions12h);
    document.getElementById('central-time-input').value = centralTime;
}

function calculateArrivalTime() {
    const hoursInput = document.getElementById('hours-input');
    const departureInput = document.getElementById('departure-time-input');
    const arrivalResult = document.getElementById('arrival-result');
    
    if (!hoursInput.value || !departureInput.value) {
        arrivalResult.textContent = 'Please fill both fields';
        return;
    }
    
    const travelHours = parseFloat(hoursInput.value);
    const departureDecimal = parseFloat(departureInput.value);
    
    if (isNaN(travelHours) || isNaN(departureDecimal)) {
        arrivalResult.textContent = 'Please enter valid numbers';
        return;
    }
    
    // Calculate arrival time in decimal
    const arrivalDecimal = departureDecimal + travelHours;
    
    // Display only the sum result
    arrivalResult.textContent = `SUM Result: ${arrivalDecimal.toFixed(6)}`;
}

function adjustForTimezone() {
    const arrivalResult = document.getElementById('arrival-result').textContent;
    const timezoneResult = document.getElementById('timezone-result');
    
    // Check if there's a SUM RESULT to work with
    if (!arrivalResult.includes('SUM Result:')) {
        timezoneResult.textContent = 'Please calculate arrival time first';
        return;
    }
    
    // Extract the numeric value from the SUM RESULT
    const sumValue = parseFloat(arrivalResult.split(':')[1].trim());
    if (isNaN(sumValue)) {
        timezoneResult.textContent = 'Invalid SUM Result';
        return;
    }
    
    // Get the selected timezone adjustment
    const selectedTimezone = document.querySelector('input[name="timezone"]:checked').value;
    const adjustment = parseFloat(selectedTimezone);
    
    // Calculate adjusted time
    const adjustedTime = sumValue + adjustment;
    
    // Display the result
    let timezoneName = '';
    switch (adjustment) {
        case -2: timezoneName = 'Pacific Time'; break;
        case -1: timezoneName = 'Mountain Time'; break;
        case 0: timezoneName = 'Central Time'; break;
        case 1: timezoneName = 'Eastern Time'; break;
    }
    
    timezoneResult.textContent = `${timezoneName} Adjusted: ${adjustedTime.toFixed(6)}`;
}

// Update clocks immediately and then every second
updateClocks();
setInterval(updateClocks, 1000);

// Allow pressing Enter key in input fields
document.getElementById('miles-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calculateHours();
});

document.getElementById('hours-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calculateArrivalTime();
});

document.getElementById('departure-time-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calculateArrivalTime();
});
