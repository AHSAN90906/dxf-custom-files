import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { verifyOwnerPassword } from '../utils/whatsapp';

interface OwnerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const OwnerAuthModal: React.FC<OwnerAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyOwnerPassword(password)) {
      setError('Incorrect owner password. Access denied.');
      return;
    }
    setError('');
    onAuthenticated();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="animate-zoom-in w-full max-w-md rounded-xl border border-white/12 bg-[#121216] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#f59e0b]/35 bg-[#f59e0b]/12 text-[#f59e0b]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="owner-auth-title"
                className="font-display text-2xl font-semibold text-[#e2e8f0]"
              >
                Owner Studio Access
              </h2>
              <p className="text-xs text-[#94a3b8]">
                Enter password to manage DXF Custom Files catalog
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner login"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="owner-password-input"
              className="block text-xs font-medium text-[#e2e8f0]"
            >
              Owner Password
            </label>
            <input
              id="owner-password-input"
              type="password"
              autoFocus
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter secret password"
              className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
            />
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-white/12 px-4 py-2 text-xs font-medium text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-laser rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-2 text-xs font-semibold text-[#09090b] cursor-pointer"
            >
              Unlock Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
