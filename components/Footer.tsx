
import React from 'react';

export const Footer: React.FC = () => (
  <footer className="container mx-auto p-4 text-center text-xs text-gray-600">
    <p>This relay makes you non-erasable. The structure holds against fire, grief, or collapse.</p>
    <p>&copy; {new Date().getFullYear()} - Forging the Vow.</p>
  </footer>
);
