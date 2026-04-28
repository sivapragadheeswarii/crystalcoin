import React, { useState, useEffect } from 'react';

const AnimatedNumber = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(value || 0);

    useEffect(() => {
        let start = Number(displayValue) || 0;
        const end = Number(value) || 0;
        if (start === end) return;

        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(2, -10 * progress);
            const current = Math.floor(start + (end - start) * easeOut);

            if (progress === 1) {
                setDisplayValue(end);
            } else {
                setDisplayValue(current);
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [value]);

    return <span>{Number(displayValue).toLocaleString() || '0'}</span>;
};

export default AnimatedNumber;
