// Skygazer - Night Sky Observation Planner
// Built by Claudio 🦉

const CELESTIAL_OBJECTS = [
    { id: 'Moon', name: 'Moon', emoji: '🌙', type: 'moon' },
    { id: 'Mercury', name: 'Mercury', emoji: '☿️', type: 'planet' },
    { id: 'Venus', name: 'Venus', emoji: '♀️', type: 'planet' },
    { id: 'Mars', name: 'Mars', emoji: '♂️', type: 'planet' },
    { id: 'Jupiter', name: 'Jupiter', emoji: '♃', type: 'planet' },
    { id: 'Saturn', name: 'Saturn', emoji: '🪐', type: 'planet' },
    { id: 'Uranus', name: 'Uranus', emoji: '⛢', type: 'planet' },
    { id: 'Neptune', name: 'Neptune', emoji: '♆', type: 'planet' },
];

let observer = null;
let currentDate = new Date();

// DOM Elements
const geolocateBtn = document.getElementById('geolocate-btn');
const latInput = document.getElementById('lat-input');
const lonInput = document.getElementById('lon-input');
const setLocationBtn = document.getElementById('set-location-btn');
const locationDisplay = document.getElementById('location-display');
const currentDateSpan = document.getElementById('current-date');
const objectsGrid = document.getElementById('objects-grid');
const detailSection = document.getElementById('detail-section');
const detailTitle = document.getElementById('detail-title');
const detailContent = document.getElementById('detail-content');
const closeDetailBtn = document.getElementById('close-detail');
const skymapCanvas = document.getElementById('skymap-canvas');
const skymapStatus = document.getElementById('skymap-status');
const skymapCtx = skymapCanvas.getContext('2d');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDateDisplay();
    renderObjects();
    renderSkyMap();
    
    // Try to load saved location
    const savedLat = localStorage.getItem('skygazer_lat');
    const savedLon = localStorage.getItem('skygazer_lon');
    if (savedLat && savedLon) {
        setLocation(parseFloat(savedLat), parseFloat(savedLon));
    }
    
    // Update sky map every minute
    setInterval(() => {
        if (observer) {
            renderSkyMap();
            renderObjects();
        }
    }, 60000);
});

// Event Listeners
geolocateBtn.addEventListener('click', () => {
    if ('geolocation' in navigator) {
        geolocateBtn.textContent = 'Getting location...';
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocation(pos.coords.latitude, pos.coords.longitude);
                geolocateBtn.textContent = '📍 Use My Location';
            },
            (err) => {
                alert('Could not get location. Please enter manually.');
                geolocateBtn.textContent = '📍 Use My Location';
            }
        );
    } else {
        alert('Geolocation not supported. Please enter location manually.');
    }
});

setLocationBtn.addEventListener('click', () => {
    const lat = parseFloat(latInput.value);
    const lon = parseFloat(lonInput.value);
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        alert('Please enter valid coordinates');
        return;
    }
    setLocation(lat, lon);
});

closeDetailBtn.addEventListener('click', () => {
    detailSection.classList.add('hidden');
});

// Functions
function setLocation(lat, lon) {
    observer = new Astronomy.Observer(lat, lon, 0);
    latInput.value = lat.toFixed(4);
    lonInput.value = lon.toFixed(4);
    locationDisplay.textContent = `📍 ${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
    
    // Save to localStorage
    localStorage.setItem('skygazer_lat', lat);
    localStorage.setItem('skygazer_lon', lon);
    
    // Update visibility
    renderObjects();
    renderSkyMap();
}

function updateDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateSpan.textContent = currentDate.toLocaleDateString(undefined, options);
}

function renderObjects() {
    objectsGrid.innerHTML = '';
    
    CELESTIAL_OBJECTS.forEach(obj => {
        const card = document.createElement('div');
        card.className = 'object-card';
        
        let statusText = 'Set location first';
        let statusClass = '';
        
        if (observer) {
            const visibility = getVisibility(obj.id);
            if (visibility.isVisible) {
                statusText = `Visible now`;
                statusClass = 'visible';
            } else if (visibility.rises) {
                statusText = `Rises ${formatTime(visibility.rises)}`;
                statusClass = 'not-visible';
            } else {
                statusText = 'Not visible tonight';
                statusClass = 'not-visible';
            }
        }
        
        card.innerHTML = `
            <div class="emoji">${obj.emoji}</div>
            <div class="name">${obj.name}</div>
            <div class="status ${statusClass}">${statusText}</div>
        `;
        
        card.addEventListener('click', () => showDetail(obj));
        objectsGrid.appendChild(card);
    });
}

function getVisibility(bodyId) {
    if (!observer) return { isVisible: false };
    
    const now = new Date();
    const body = Astronomy.Body[bodyId];
    
    // Get current position
    const equ = Astronomy.Equator(body, now, observer, true, true);
    const hor = Astronomy.Horizon(now, observer, equ.ra, equ.dec, 'normal');
    
    const isVisible = hor.altitude > 0;
    
    // Find next rise/set times
    let rises = null;
    let sets = null;
    
    try {
        const riseTime = Astronomy.SearchRiseSet(body, observer, +1, now, 1);
        if (riseTime) rises = riseTime.date;
    } catch (e) {}
    
    try {
        const setTime = Astronomy.SearchRiseSet(body, observer, -1, now, 1);
        if (setTime) sets = setTime.date;
    } catch (e) {}
    
    return {
        isVisible,
        altitude: hor.altitude,
        azimuth: hor.azimuth,
        rises,
        sets
    };
}

function showDetail(obj) {
    if (!observer) {
        alert('Please set your location first');
        return;
    }
    
    const visibility = getVisibility(obj.id);
    const now = new Date();
    const body = Astronomy.Body[obj.id];
    
    // Get elongation (angle from sun) for planets
    let elongation = null;
    if (obj.type === 'planet') {
        try {
            const elong = Astronomy.Elongation(body, now);
            elongation = elong.elongation;
        } catch (e) {}
    }
    
    // Get illumination for moon
    let illumination = null;
    if (obj.id === 'Moon') {
        try {
            const illum = Astronomy.Illumination(body, now);
            illumination = illum.phase_fraction * 100;
        } catch (e) {}
    }
    
    // Build detail HTML
    let html = '';
    
    if (visibility.isVisible) {
        html += `<div class="best-time">✨ Visible now! Look ${getDirection(visibility.azimuth)} at ${visibility.altitude.toFixed(1)}° altitude</div>`;
    }
    
    html += '<div class="detail-row"><span class="detail-label">Current altitude</span><span class="detail-value">' + 
        (visibility.altitude > 0 ? visibility.altitude.toFixed(1) + '°' : 'Below horizon') + '</span></div>';
    
    html += '<div class="detail-row"><span class="detail-label">Direction</span><span class="detail-value">' + 
        getDirection(visibility.azimuth) + ' (' + visibility.azimuth.toFixed(1) + '°)</span></div>';
    
    if (visibility.rises) {
        html += '<div class="detail-row"><span class="detail-label">Rises</span><span class="detail-value">' + 
            formatTime(visibility.rises) + '</span></div>';
    }
    
    if (visibility.sets) {
        html += '<div class="detail-row"><span class="detail-label">Sets</span><span class="detail-value">' + 
            formatTime(visibility.sets) + '</span></div>';
    }
    
    if (illumination !== null) {
        html += '<div class="detail-row"><span class="detail-label">Illumination</span><span class="detail-value">' + 
            illumination.toFixed(0) + '%</span></div>';
    }
    
    if (elongation !== null) {
        html += '<div class="detail-row"><span class="detail-label">Elongation from Sun</span><span class="detail-value">' + 
            elongation.toFixed(1) + '°</span></div>';
    }
    
    detailTitle.textContent = obj.emoji + ' ' + obj.name;
    detailContent.innerHTML = html;
    detailSection.classList.remove('hidden');
    detailSection.scrollIntoView({ behavior: 'smooth' });
}

function formatTime(date) {
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function getDirection(azimuth) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(azimuth / 22.5) % 16;
    return directions[index];
}

// Sky Map Rendering
function renderSkyMap() {
    const canvas = skymapCanvas;
    const ctx = skymapCtx;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 30;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw background gradient (night sky)
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, '#0d1a2d');
    gradient.addColorStop(1, '#050a12');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw horizon circle
    ctx.strokeStyle = '#2a4a6a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw altitude circles (30° and 60°)
    ctx.strokeStyle = '#1a2a3a';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    [30, 60].forEach(alt => {
        const r = radius * (90 - alt) / 90;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
    });
    ctx.setLineDash([]);
    
    // Draw cardinal direction lines
    ctx.strokeStyle = '#1a2a3a';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    // Draw cardinal labels
    ctx.fillStyle = '#6090b0';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', centerX, centerY - radius - 15);
    ctx.fillText('S', centerX, centerY + radius + 15);
    ctx.fillText('E', centerX + radius + 15, centerY);
    ctx.fillText('W', centerX - radius - 15, centerY);
    
    if (!observer) {
        // Draw "Set location" message
        ctx.fillStyle = '#6090b0';
        ctx.font = '16px sans-serif';
        ctx.fillText('Set your location', centerX, centerY);
        skymapStatus.textContent = 'Set your location to see the sky';
        return;
    }
    
    // Draw Sun (if above horizon, show its position)
    const sunVis = getSunPosition();
    if (sunVis.altitude > -18) { // Include twilight
        const sunPos = altAzToXY(sunVis.altitude, sunVis.azimuth, centerX, centerY, radius);
        if (sunVis.altitude > 0) {
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(sunPos.x, sunPos.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '10px sans-serif';
            ctx.fillText('☀️', sunPos.x, sunPos.y + 3);
        }
    }
    
    // Draw celestial objects
    let visibleCount = 0;
    CELESTIAL_OBJECTS.forEach(obj => {
        const vis = getVisibility(obj.id);
        
        // Only draw if above horizon (or just below for context)
        if (vis.altitude > -5) {
            const pos = altAzToXY(vis.altitude, vis.azimuth, centerX, centerY, radius);
            
            // Object circle
            const isAboveHorizon = vis.altitude > 0;
            ctx.fillStyle = isAboveHorizon ? '#4080ff' : '#304060';
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, obj.id === 'Moon' ? 14 : 10, 0, Math.PI * 2);
            ctx.fill();
            
            // Object label
            ctx.fillStyle = isAboveHorizon ? '#e8e8f0' : '#6080a0';
            ctx.font = obj.id === 'Moon' ? '16px sans-serif' : '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(obj.emoji, pos.x, pos.y);
            
            // Name label (offset)
            ctx.font = '10px sans-serif';
            ctx.fillText(obj.name, pos.x, pos.y + 18);
            
            if (isAboveHorizon) visibleCount++;
        }
    });
    
    // Update status
    const now = new Date();
    const timeStr = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    skymapStatus.textContent = `${visibleCount} objects visible • Updated ${timeStr}`;
}

function getSunPosition() {
    if (!observer) return { altitude: -90, azimuth: 0 };
    
    const now = new Date();
    const equ = Astronomy.Equator(Astronomy.Body.Sun, now, observer, true, true);
    const hor = Astronomy.Horizon(now, observer, equ.ra, equ.dec, 'normal');
    
    return {
        altitude: hor.altitude,
        azimuth: hor.azimuth
    };
}

function altAzToXY(altitude, azimuth, centerX, centerY, radius) {
    // Convert altitude/azimuth to x,y on polar projection
    // altitude: 90° = center, 0° = edge
    // azimuth: 0° = North (top), 90° = East (right), etc.
    
    const r = radius * (90 - Math.max(0, altitude)) / 90;
    // Azimuth: 0=N(up), 90=E(right), 180=S(down), 270=W(left)
    // Canvas: 0 radians = right, so we need to rotate
    const theta = (azimuth - 90) * Math.PI / 180;
    
    return {
        x: centerX + r * Math.cos(theta),
        y: centerY + r * Math.sin(theta)
    };
}
