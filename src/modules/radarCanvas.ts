/**
 * Hero Section - Real-time Doppler Sweep Canvas Module
 */

export function initHeroRadarCanvas(): void {
    const canvas = document.getElementById('heroRadarCanvas') as HTMLCanvasElement | null;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // Static radar echoes (supercells and precipitation bands)
    const echoes = [
        { r: 70, theta: 0.8, size: 28, color: 'rgba(34, 197, 94, 0.45)', core: 'rgba(234, 179, 8, 0.8)' },
        { r: 120, theta: 2.1, size: 45, color: 'rgba(249, 115, 22, 0.55)', core: 'rgba(239, 68, 68, 0.95)' },
        { r: 160, theta: 3.6, size: 35, color: 'rgba(34, 197, 94, 0.35)', core: 'rgba(234, 179, 8, 0.6)' },
        { r: 90, theta: 4.8, size: 50, color: 'rgba(239, 68, 68, 0.6)', core: 'rgba(168, 85, 247, 0.9)' },
        { r: 140, theta: 5.4, size: 22, color: 'rgba(56, 189, 248, 0.4)', core: 'rgba(34, 197, 94, 0.7)' }
    ];

    function drawRadar(): void {
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);

        // Radar background grid circles
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.2)';
        ctx.lineWidth = 1;

        for (let r = 40; r <= radius; r += 40) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(centerX - radius, centerY);
        ctx.lineTo(centerX + radius, centerY);
        ctx.moveTo(centerX, centerY - radius);
        ctx.lineTo(centerX, centerY + radius);
        ctx.stroke();

        // Range rings text
        ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.font = '10px "Inter", sans-serif';
        ctx.fillText('25 NM', centerX + 45, centerY - 4);
        ctx.fillText('50 NM', centerX + 85, centerY - 4);
        ctx.fillText('75 NM', centerX + 125, centerY - 4);
        ctx.fillText('100 NM', centerX + 165, centerY - 4);

        // Draw Echoes
        echoes.forEach(echo => {
            const x = centerX + echo.r * Math.cos(echo.theta);
            const y = centerY + echo.r * Math.sin(echo.theta);

            const grad = ctx.createRadialGradient(x, y, 2, x, y, echo.size);
            grad.addColorStop(0, echo.core);
            grad.addColorStop(0.5, echo.color);
            grad.addColorStop(1, 'transparent');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, echo.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Rotating Sweep Beam
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle);

        // Sweep cone gradient
        const sweepGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        sweepGrad.addColorStop(0, 'rgba(240, 85, 20, 0.8)');
        sweepGrad.addColorStop(1, 'rgba(240, 85, 20, 0.05)');

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, 0, Math.PI / 4);
        ctx.closePath();
        ctx.fillStyle = sweepGrad;
        ctx.fill();

        // Leading edge line
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius, 0);
        ctx.strokeStyle = 'rgba(240, 85, 20, 0.9)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();

        // Increment sweep angle
        angle += 0.025;
        if (angle >= Math.PI * 2) {
            angle = 0;
        }

        requestAnimationFrame(drawRadar);
    }

    drawRadar();
}
