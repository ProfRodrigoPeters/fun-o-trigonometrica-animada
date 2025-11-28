const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let centerX, centerY;
let graphX;

const radius = 100;
let angle = 0;
const speed = 0.015;
let isPaused = false;
let showSpring = false;

let wavePath = [];

function resize() {
    width = Math.min(window.innerWidth * 0.95, 1200);
    height = Math.min(window.innerHeight * 0.75, 700);
    canvas.width = width;
    canvas.height = height;
    
    // Reajusta layout
    centerX = width * 0.2;
    centerY = height / 2;
    graphX = width * 0.5;
}

window.addEventListener('resize', resize);
resize();

// Torna a função global para o HTML poder chamar
window.toggleSpring = function() {
    showSpring = document.getElementById('showSpring').checked;
    document.getElementById('app-note').style.display = showSpring ? 'block' : 'none';
}

function drawCoilSpring(ctx, startX, startY, endX, endY, segments, width) {
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    const dx = endX - startX;
    const dy = endY - startY;
    const length = Math.sqrt(dx*dx + dy*dy);
    const segmentLen = length / segments;
    
    const angle = Math.atan2(dy, dx);
    
    ctx.save();
    ctx.translate(startX, startY);
    ctx.rotate(angle);
    
    for (let i = 0; i <= segments; i++) {
        const x = i * segmentLen;
        const y = (i === 0 || i === segments) ? 0 : (i % 2 === 0 ? width/2 : -width/2);
        ctx.lineTo(x, y);
    }
    
    ctx.stroke();
    ctx.restore();
}

function drawArrow(ctx, fromX, fromY, toX, toY) {
    const headlen = 10; 
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
}

function draw() {
    ctx.fillStyle = "#1e1e1e";
    ctx.fillRect(0, 0, width, height);
    
    // --- 1. Círculo Unitário ---
    ctx.strokeStyle = "#888";
    ctx.lineWidth = 2;
    drawArrow(ctx, centerX, centerY + radius + 40, centerX, centerY - radius - 40);
    drawArrow(ctx, centerX - radius - 40, centerY, centerX + radius + 40, centerY);
    
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    
    let displayAngle = angle % (Math.PI * 2); 
    if (displayAngle < 0) displayAngle += Math.PI * 2;
    
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY - Math.sin(angle) * radius; 
    const sinVal = Math.sin(angle);

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#FFFF00"; 
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x, centerY); 
    ctx.lineTo(x, y); 
    ctx.strokeStyle = "#FF5555"; 
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.fillStyle = "#FFFF00";
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = "#00FF00";
    ctx.lineWidth = 1;
    ctx.arc(centerX, centerY, 30, 0, -angle, true); 
    ctx.stroke();

    // --- 2. Aplicação: Mola ---
    if (showSpring) {
        const springX = (centerX + graphX) / 2;
        const springTopY = centerY - radius - 80;
        const massY = y; 
        
        ctx.fillStyle = "#aaa";
        ctx.fillRect(springX - 20, springTopY - 5, 40, 5);
        
        ctx.strokeStyle = "#4CAF50";
        ctx.lineWidth = 2;
        drawCoilSpring(ctx, springX, springTopY, springX, massY - 15, 20, 20);
        
        ctx.fillStyle = "#4CAF50";
        ctx.fillRect(springX - 20, massY - 15, 40, 30);
        
        ctx.fillStyle = "#000";
        ctx.font = "12px Arial";
        ctx.fillText("m", springX - 5, massY + 5);
        
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = "rgba(76, 175, 80, 0.5)";
        ctx.moveTo(x, y);
        ctx.lineTo(springX - 20, massY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(springX + 20, massY);
        ctx.lineTo(graphX, y);
        ctx.stroke();
        ctx.setLineDash([]);
    } else {
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(x, y);
        ctx.lineTo(graphX, y);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // --- 3. Gráfico ---
    ctx.strokeStyle = "#888"; 
    ctx.lineWidth = 2;
    drawArrow(ctx, graphX, centerY + radius + 40, graphX, centerY - radius - 40);
    drawArrow(ctx, graphX, centerY, width - 20, centerY);
    
    if (!isPaused) {
        wavePath.unshift(y);
        if (wavePath.length > (width - graphX)) {
            wavePath.pop();
        }
    }
    
    ctx.beginPath();
    ctx.strokeStyle = "#FF5555";
    ctx.lineWidth = 3;
    for (let i = 0; i < wavePath.length; i++) {
        ctx.lineTo(graphX + i, wavePath[i]);
    }
    ctx.stroke();
    
    ctx.beginPath();
    ctx.fillStyle = "#FFFF00";
    ctx.arc(graphX, y, 4, 0, Math.PI * 2);
    ctx.fill();
    
    const degrees = (displayAngle * (180/Math.PI)).toFixed(0);
    const radians = displayAngle.toFixed(2);
    const piMult = (displayAngle / Math.PI).toFixed(2);
    
    document.getElementById('angle-text-deg').innerText = `θ = ${degrees}°`;
    document.getElementById('angle-text-rad').innerText = `${radians} rad (${piMult}π)`;
    document.getElementById('sin-text').innerText = `sen(θ) = ${sinVal.toFixed(2)}`;

    if (!isPaused) angle += speed;
    
    requestAnimationFrame(draw);
}

// Tornar funções globais
window.togglePause = function() { isPaused = !isPaused; }
window.resetSim = function() { angle = 0; wavePath = []; }

requestAnimationFrame(draw);
