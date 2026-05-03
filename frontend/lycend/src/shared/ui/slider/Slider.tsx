import React, { useRef, useState, useCallback, useEffect } from 'react';
import { cn } from '@lib/utils';

interface SliderProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  className?: string;
}

export function Slider({ value, max, onChange, className }: SliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const percentage = max > 0 ? (value / max) * 100 : 0;

  // Handle value change with proper clamping
  const handleValueChange = useCallback((newValue: number) => {
    const clampedValue = Math.max(0, Math.min(max, newValue));
    onChange(clampedValue);
  }, [max, onChange]);

  // Calculate position from event
  const getValueFromEvent = useCallback((e: React.MouseEvent<HTMLDivElement> | MouseEvent) => {
    if (!sliderRef.current) return value;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    return percentage * max;
  }, [max, value]);

  // Handle click on track
  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const newValue = getValueFromEvent(e);
    handleValueChange(newValue);
  }, [getValueFromEvent, handleValueChange]);

  // Handle mouse down to start dragging
  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  // Handle mouse move while dragging
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newValue = getValueFromEvent(e as any);
      handleValueChange(newValue);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, getValueFromEvent, handleValueChange]);

  // Handle keyboard controls
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    const step = max * 0.05; // 5% step
    
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        handleValueChange(value + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        handleValueChange(value - step);
        break;
      case 'Home':
        e.preventDefault();
        handleValueChange(0);
        break;
      case 'End':
        e.preventDefault();
        handleValueChange(max);
        break;
      default:
        break;
    }
  }, [value, max, handleValueChange]);

  return (
    <div 
      ref={sliderRef}
      className={cn("relative w-full group", className)}
      onClick={handleClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onMouseDown={handleMouseDown}
      role="slider"
      aria-label="Controle deslizante"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      tabIndex={0}
      title={`Valor: ${(percentage).toFixed(0)}%`}
    >
      {/* Invisible input for keyboard accessibility */}
      <input
        type="range"
        min="0"
        max={max}
        step={max * 0.01} // 1% steps for smooth control
        value={value}
        onChange={(e) => handleValueChange(Number(e.target.value))}
        onKeyDown={handleKeyDown}
        className="sr-only"
        aria-label="Controle deslizante"
      />

      {/* Track background */}
      <div className="relative w-full h-1 bg-spotify-tinted-highlight rounded-full overflow-hidden cursor-pointer hover:h-1.5 transition-all">
        {/* Filled portion */}
        <div 
          className="h-full bg-white transition-all duration-75 pointer-events-none"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Thumb/Dot */}
      <div 
        className={cn(
          "absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg cursor-pointer transition-all duration-75 pointer-events-none",
          isDragging && "w-4 h-4 -translate-x-0.5",
          (isHovering || isDragging) && "opacity-100",
          !(isHovering || isDragging) && "opacity-0 group-hover:opacity-100"
        )}
        style={{ left: `calc(${percentage}% - 6px)` }}
      />
    </div>
  );
}
