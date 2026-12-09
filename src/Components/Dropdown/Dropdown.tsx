import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import './Dropdown.css';

export interface DropdownItem {
  id?: string;
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  triggerTitle?: string;
  triggerClassName?: string;
  triggerVariant?: 'primary' | 'secondary' | 'danger';
  triggerSize?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  align?: 'left' | 'right';
}

export const Dropdown = ({
  trigger,
  items,
  triggerTitle,
  triggerClassName = '',
  triggerVariant = 'secondary',
  triggerSize = 'sm',
  disabled = false,
  align = 'right',
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleItemClick = (onClick: () => void) => {
    setIsOpen(false);
    onClick();
  };

  return (
    <div className="dropdown" ref={dropdownRef}>
      <Button
        variant={triggerVariant}
        size={triggerSize}
        disabled={disabled}
        className={triggerClassName}
        title={triggerTitle}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {trigger}
      </Button>

      {isOpen && items.length > 0 && (
        <div className={`dropdown-menu dropdown-menu--${align}`}>
          {items.map((item) => (
            <Button
              key={item.id ?? item.label}
              variant={item.variant ?? 'secondary'}
              size="sm"
              fullWidth
              disabled={item.disabled}
              onClick={() => handleItemClick(item.onClick)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
