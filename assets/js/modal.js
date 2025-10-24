/* Modal System for NovelNest Library Management System */

class ModalSystem {
    constructor() {
        this.activeModals = [];
        this.initStyles();
    }

    initStyles() {
        if (document.getElementById('modal-styles')) return;

        const style = document.createElement('style');
        style.id = 'modal-styles';
        style.textContent = `
            /* Modal System Styles */
            .modal-backdrop {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.6);
                backdrop-filter: blur(4px);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                animation: modalFadeIn 0.3s ease-out;
            }

            .modal {
                background: white;
                border-radius: 16px;
                box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
                max-width: 500px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                animation: modalSlideIn 0.3s ease-out;
                position: relative;
            }

            .modal-header {
                padding: 1.5rem 1.5rem 0 1.5rem;
                display: flex;
                align-items: center;
                gap: 1rem;
            }

            .modal-icon {
                width: 48px;
                height: 48px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                flex-shrink: 0;
            }

            .modal-icon.success {
                background: #D1FAE5;
                color: #10B981;
            }

            .modal-icon.error {
                background: #FEE2E2;
                color: #EF4444;
            }

            .modal-icon.warning {
                background: #FEF3C7;
                color: #F59E0B;
            }

            .modal-icon.info {
                background: #DBEAFE;
                color: #3B82F6;
            }

            .modal-title {
                font-size: 1.25rem;
                font-weight: 600;
                color: #1E293B;
                margin: 0;
                flex: 1;
            }

            .modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                color: #64748B;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 8px;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
            }

            .modal-close:hover {
                background: #F1F5F9;
                color: #1E293B;
            }

            .modal-content {
                padding: 1.5rem;
                color: #64748B;
                line-height: 1.6;
            }

            .modal-actions {
                padding: 0 1.5rem 1.5rem 1.5rem;
                display: flex;
                gap: 0.75rem;
                justify-content: flex-end;
            }

            .modal-btn {
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 8px;
                font-size: 0.9rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                min-width: 80px;
            }

            .modal-btn-primary {
                background: #87CEEB;
                color: white;
            }

            .modal-btn-primary:hover {
                background: #6BB6E8;
                transform: translateY(-1px);
            }

            .modal-btn-secondary {
                background: #F1F5F9;
                color: #64748B;
                border: 1px solid #E2E8F0;
            }

            .modal-btn-secondary:hover {
                background: #E2E8F0;
                color: #1E293B;
            }

            .modal-btn-danger {
                background: #EF4444;
                color: white;
            }

            .modal-btn-danger:hover {
                background: #DC2626;
                transform: translateY(-1px);
            }

            .modal-btn-success {
                background: #10B981;
                color: white;
            }

            .modal-btn-success:hover {
                background: #0DA271;
                transform: translateY(-1px);
            }

            @keyframes modalFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes modalSlideIn {
                from { 
                    opacity: 0;
                    transform: translateY(-20px) scale(0.95);
                }
                to { 
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            /* Responsive */
            @media (max-width: 480px) {
                .modal {
                    margin: 0.5rem;
                    max-width: calc(100% - 1rem);
                }
                
                .modal-header {
                    padding: 1rem 1rem 0 1rem;
                }
                
                .modal-content {
                    padding: 1rem;
                }
                
                .modal-actions {
                    padding: 0 1rem 1rem 1rem;
                    flex-direction: column;
                }
                
                .modal-btn {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(style);
    }

    show(options) {
        const {
            type = 'info',
            title = 'Notification',
            message = '',
            confirmText = 'OK',
            cancelText = 'Cancel',
            showCancel = false,
            onConfirm = null,
            onCancel = null,
            onClose = null
        } = options;

        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.id = `modal-${Date.now()}`;

        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-header">
                <div class="modal-icon ${type}">${iconMap[type]}</div>
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close" onclick="modalSystem.close('${backdrop.id}')">×</button>
            </div>
            <div class="modal-content">${message}</div>
            <div class="modal-actions">
                ${showCancel ? `<button class="modal-btn modal-btn-secondary" onclick="modalSystem.handleCancel('${backdrop.id}')">${cancelText}</button>` : ''}
                <button class="modal-btn modal-btn-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'primary'}" onclick="modalSystem.handleConfirm('${backdrop.id}')">${confirmText}</button>
            </div>
        `;

        backdrop.appendChild(modal);
        document.body.appendChild(backdrop);

        // Store modal data
        this.activeModals.push({
            id: backdrop.id,
            onConfirm,
            onCancel,
            onClose,
            backdrop
        });

        // Close on backdrop click
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                this.close(backdrop.id);
            }
        });

        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.close(backdrop.id);
            }
        };
        document.addEventListener('keydown', handleEscape);
        backdrop._escapeHandler = handleEscape;

        return backdrop.id;
    }

    handleConfirm(modalId) {
        const modal = this.activeModals.find(m => m.id === modalId);
        if (modal && modal.onConfirm) {
            modal.onConfirm();
        }
        this.close(modalId);
    }

    handleCancel(modalId) {
        const modal = this.activeModals.find(m => m.id === modalId);
        if (modal && modal.onCancel) {
            modal.onCancel();
        }
        this.close(modalId);
    }

    close(modalId) {
        const modalIndex = this.activeModals.findIndex(m => m.id === modalId);
        if (modalIndex === -1) return;

        const modal = this.activeModals[modalIndex];
        
        if (modal.onClose) {
            modal.onClose();
        }

        // Remove escape handler
        if (modal.backdrop._escapeHandler) {
            document.removeEventListener('keydown', modal.backdrop._escapeHandler);
        }

        // Remove from DOM
        if (modal.backdrop.parentNode) {
            modal.backdrop.parentNode.removeChild(modal.backdrop);
        }

        // Remove from active modals
        this.activeModals.splice(modalIndex, 1);
    }

    closeAll() {
        this.activeModals.forEach(modal => {
            this.close(modal.id);
        });
    }

    // Convenience methods
    success(title, message, onConfirm = null) {
        return this.show({
            type: 'success',
            title,
            message,
            onConfirm
        });
    }

    error(title, message, onConfirm = null) {
        return this.show({
            type: 'error',
            title,
            message,
            onConfirm
        });
    }

    warning(title, message, onConfirm = null) {
        return this.show({
            type: 'warning',
            title,
            message,
            onConfirm
        });
    }

    info(title, message, onConfirm = null) {
        return this.show({
            type: 'info',
            title,
            message,
            onConfirm
        });
    }

    confirm(title, message, onConfirm = null, onCancel = null) {
        return this.show({
            type: 'warning',
            title,
            message,
            showCancel: true,
            confirmText: 'Yes',
            cancelText: 'No',
            onConfirm,
            onCancel
        });
    }

    prompt(title, message, placeholder = '', onConfirm = null, onCancel = null) {
        const modalId = this.show({
            type: 'info',
            title,
            message: `${message}<br><br><input type="text" id="modal-prompt-input" placeholder="${placeholder}" style="width: 100%; padding: 0.75rem; border: 2px solid #E2E8F0; border-radius: 8px; font-size: 1rem;">`,
            showCancel: true,
            confirmText: 'OK',
            cancelText: 'Cancel',
            onConfirm: () => {
                const input = document.getElementById('modal-prompt-input');
                if (onConfirm && input) {
                    onConfirm(input.value);
                }
            },
            onCancel
        });

        // Focus input after modal is rendered
        setTimeout(() => {
            const input = document.getElementById('modal-prompt-input');
            if (input) {
                input.focus();
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        this.handleConfirm(modalId);
                    }
                });
            }
        }, 100);

        return modalId;
    }
}

// Create global instance
window.modalSystem = new ModalSystem();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModalSystem;
}
