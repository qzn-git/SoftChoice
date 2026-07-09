import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-md w-full max-w-xs overflow-hidden animate-scaleIn">
        <div className="p-3 text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-red-50 to-orange-50 rounded-full flex items-center justify-center">
            <span className="text-xl">⚠️</span>
          </div>
          
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {title}
          </h3>
          
          <p className="text-gray-500 text-xs mb-3">
            {message}
          </p>
          
          <div className="flex gap-2">
            <button
              onClick={onCancel}
              className="flex-1 px-3 py-1.5 border border-gray-200 text-gray-600 rounded-md text-xs font-medium hover:bg-gray-50 transition-all duration-200"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-3 py-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md text-xs font-medium hover:shadow-sm hover:scale-[1.02] transition-all duration-200"
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ConfirmModal;