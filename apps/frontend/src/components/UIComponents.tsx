import React from 'react'

// ============================================================================
// BUTTON COMPONENT
// ============================================================================

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  asChild?: boolean
}

const variantStyles = {
  primary:
    'bg-navy-900 hover:bg-navy-800 text-white dark:bg-gold-500 dark:text-navy-900 dark:hover:bg-gold-400 focus-visible:ring-navy-500',
  secondary:
    'bg-navy-100 hover:bg-navy-200 text-navy-900 dark:bg-navy-700 dark:hover:bg-navy-600 dark:text-white focus-visible:ring-navy-500',
  ghost:
    'bg-transparent hover:bg-slate-100 text-navy-900 dark:hover:bg-navy-700 dark:text-white focus-visible:ring-navy-500',
  danger:
    'bg-red-600 hover:bg-red-700 text-white dark:bg-red-600/80 dark:hover:bg-red-600 focus-visible:ring-red-500',
}

const sizeStyles = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-base px-4 py-2.5',
  lg: 'text-lg px-6 py-3',
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  asChild = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap'

  const classes = [
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && 'w-full',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = isLoading ? (
    <>
      <svg
        className="animate-spin h-5 w-5 mr-2"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {children}
    </>
  ) : (
    <>
      {icon && iconPosition === 'left' && (
        <span className="mr-2 flex">{icon}</span>
      )}
      {children}
      {icon && iconPosition === 'right' && (
        <span className="ml-2 flex">{icon}</span>
      )}
    </>
  )

  if (asChild) {
    return (
      <div className={classes} {...props}>
        {content}
      </div>
    )
  }

  return (
    <button
      className={classes}
      disabled={disabled || isLoading}
      {...props}
    >
      {content}
    </button>
  )
}

// ============================================================================
// CARD COMPONENT
// ============================================================================

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
}

export const Card: React.FC<CardProps> = ({
  hoverable = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 shadow-soft ${
        hoverable
          ? 'transition-all duration-200 hover:shadow-soft-lg hover:border-slate-300 dark:hover:border-navy-600 cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

// ============================================================================
// BADGE COMPONENT
// ============================================================================

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md'
}

const badgeVariantStyles = {
  default: 'bg-slate-100 text-slate-900 dark:bg-navy-700 dark:text-navy-100',
  success: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-900/30 dark:text-cyan-300',
  warning: 'bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300',
  error: 'bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-300',
  info: 'bg-blue-100 text-blue-900 dark:bg-blue-900/30 dark:text-blue-300',
}

const badgeSizeStyles = {
  sm: 'text-xs px-2 py-1',
  md: 'text-sm px-3 py-1.5',
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${badgeVariantStyles[variant]} ${badgeSizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}

// ============================================================================
// AVATAR COMPONENT
// ============================================================================

interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: 'sm' | 'md' | 'lg'
  initials?: string
  status?: 'online' | 'offline' | 'away'
}

const avatarSizeStyles = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
}

export const Avatar: React.FC<AvatarProps> = ({
  size = 'md',
  initials,
  status,
  src,
  alt = 'Avatar',
  className = '',
  ...props
}) => {
  const statusSizeMap = {
    sm: 'h-2.5 w-2.5',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  }

  if (src) {
    return (
      <div className="relative inline-block">
        <img
          src={src}
          alt={alt}
          className={`rounded-full object-cover ${avatarSizeStyles[size]} ${className}`}
          {...props}
        />
        {status && (
          <div
            className={`absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-navy-800 ${statusSizeMap[size]} ${
              status === 'online'
                ? 'bg-green-500'
                : status === 'away'
                  ? 'bg-yellow-500'
                  : 'bg-gray-400'
            }`}
          />
        )}
      </div>
    )
  }

  return (
    <div className="relative inline-block">
      <div
        className={`rounded-full bg-navy-100 dark:bg-navy-700 flex items-center justify-center font-semibold text-navy-900 dark:text-white ${avatarSizeStyles[size]} ${className}`}
      >
        {initials}
      </div>
      {status && (
        <div
          className={`absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-navy-800 ${statusSizeMap[size]} ${
            status === 'online'
              ? 'bg-green-500'
              : status === 'away'
                ? 'bg-yellow-500'
                : 'bg-gray-400'
          }`}
        />
      )}
    </div>
  )
}

// ============================================================================
// FORM INPUT COMPONENT
// ============================================================================

interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  helperText,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random()}`

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-900 dark:text-white mb-2"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center text-slate-500 dark:text-navy-400 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 focus-visible:border-transparent ${
            icon && iconPosition === 'left' ? 'pl-10' : ''
          } ${icon && iconPosition === 'right' ? 'pr-10' : ''} ${
            error
              ? 'border-red-300 dark:border-red-600'
              : 'border-slate-300 dark:border-navy-600'
          } ${className}`}
          {...props}
        />
        {icon && iconPosition === 'right' && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-slate-500 dark:text-navy-400 pointer-events-none">
            {icon}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-slate-500 dark:text-navy-400">
          {helperText}
        </p>
      )}
    </div>
  )
}

// ============================================================================
// CHECKBOX COMPONENT
// ============================================================================

interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  helperText,
  id,
  className = '',
  ...props
}) => {
  const checkboxId = id || `checkbox-${Math.random()}`

  return (
    <div className="flex items-start">
      <div className="flex items-center h-5">
        <input
          id={checkboxId}
          type="checkbox"
          className={`w-4 h-4 rounded border-slate-300 dark:border-navy-600 text-navy-900 dark:text-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 cursor-pointer transition-colors ${className}`}
          {...props}
        />
      </div>
      {label && (
        <div className="ml-2 text-sm">
          <label
            htmlFor={checkboxId}
            className="font-medium text-slate-900 dark:text-white cursor-pointer"
          >
            {label}
          </label>
          {helperText && (
            <p className="text-slate-500 dark:text-navy-400">
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// SELECT COMPONENT
// ============================================================================

interface SelectOption {
  value: string
  label: string
}

interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
  placeholder?: string
  fullWidth?: boolean
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  placeholder,
  fullWidth = false,
  className = '',
  id,
  ...props
}) => {
  const selectId = id || `select-${Math.random()}`

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-slate-900 dark:text-white mb-2"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 focus-visible:border-transparent appearance-none cursor-pointer bg-white dark:bg-navy-800 ${
          error
            ? 'border-red-300 dark:border-red-600'
            : 'border-slate-300 dark:border-navy-600'
        } text-slate-900 dark:text-white ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled defaultValue="">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}

// ============================================================================
// MODAL COMPONENT
// ============================================================================

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
  closeButton?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeModalStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  closeButton = true,
  size = 'md',
}) => {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <div
          className={`relative bg-white dark:bg-navy-800 rounded-xl shadow-2xl w-full ${sizeModalStyles[size]} animate-fade-in`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {(title || closeButton) && (
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-navy-700">
              {title && (
                <h2
                  id="modal-title"
                  className="text-xl font-semibold text-slate-900 dark:text-white"
                >
                  {title}
                </h2>
              )}
              {closeButton && (
                <button
                  onClick={onClose}
                  className="ml-auto text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Body */}
          <div className="p-6">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="px-6 py-4 border-t border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-700/50 rounded-b-xl">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

interface SidebarItemProps {
  icon?: React.ReactNode
  label: string
  href?: string
  onClick?: () => void
  isActive?: boolean
  badge?: React.ReactNode
}

interface SidebarProps {
  items: SidebarItemProps[]
  isOpen?: boolean
  onClose?: () => void
  title?: string
  className?: string
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  isOpen = true,
  onClose,
  title,
  className = '',
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      {!isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-navy-800 border-r border-slate-200 dark:border-navy-700 z-50 transform transition-transform duration-200 md:transform-none ${
          !isOpen ? '-translate-x-full md:translate-x-0' : ''
        } ${className}`}
      >
        <div className="h-full flex flex-col overflow-hidden">
          {/* Header */}
          {title && (
            <div className="px-6 py-4 border-b border-slate-200 dark:border-navy-700 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {title}
              </h2>
              {onClose && (
                <button
                  onClick={onClose}
                  className="md:hidden"
                  aria-label="Close sidebar"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* Items */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
            {items.map((item, index) => (
              <div key={index}>
                {item.href ? (
                  <a
                    href={item.href}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-lg transition-colors ${
                      item.isActive
                        ? 'bg-navy-100 dark:bg-navy-700 text-navy-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-navy-300 hover:bg-slate-100 dark:hover:bg-navy-700/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {item.icon && (
                        <span className="w-5 h-5 flex items-center justify-center">
                          {item.icon}
                        </span>
                      )}
                      <span>{item.label}</span>
                    </div>
                    {item.badge && <div>{item.badge}</div>}
                  </a>
                ) : (
                  <button
                    onClick={item.onClick}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-colors text-left ${
                      item.isActive
                        ? 'bg-navy-100 dark:bg-navy-700 text-navy-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-navy-300 hover:bg-slate-100 dark:hover:bg-navy-700/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {item.icon && (
                        <span className="w-5 h-5 flex items-center justify-center">
                          {item.icon}
                        </span>
                      )}
                      <span>{item.label}</span>
                    </div>
                    {item.badge && <div>{item.badge}</div>}
                  </button>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  )
}
