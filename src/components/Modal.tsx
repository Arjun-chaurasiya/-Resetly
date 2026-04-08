import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  type?: 'default' | 'danger' | 'warning';
}

export default function Modal({ isOpen, onClose, title, children, footer, type = 'default' }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-brand-border"
          >
            <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between bg-brand-bg/10">
              <div className="flex items-center space-x-2">
                {type === 'danger' && <AlertCircle className="w-5 h-5 text-red-500" />}
                {type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-500" />}
                <h3 className="font-bold text-brand-dark">{title}</h3>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-brand-dark hover:bg-brand-bg rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {children}
            </div>
            {footer && (
              <div className="px-6 py-4 bg-brand-bg/10 border-t border-brand-border flex justify-end space-x-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'default';
  loading?: boolean;
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  type = 'default',
  loading = false
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      type={type}
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-brand-dark transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold text-white transition-all shadow-lg flex items-center space-x-2",
              type === 'danger' ? "bg-red-500 hover:bg-red-600 shadow-red-500/20" : 
              type === 'warning' ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20" : 
              "bg-brand-primary hover:bg-brand-primary/90 shadow-brand-primary/20",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            {loading && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </>
      }
    >
      <p className="text-gray-600 leading-relaxed font-medium">{message}</p>
    </Modal>
  );
}
