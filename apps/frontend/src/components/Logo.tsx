import logoUrl from '@/assets/logo.png'

interface LogoProps {
  width?: string | number
  height?: string | number
  alt?: string
  className?: string
}

export const Logo: React.FC<LogoProps> = ({
  width = 'h-10',
  height = 'w-auto',
  alt = 'GIVVLY Logo',
  className = ''
}) => {
  return (
    <img
      src={logoUrl}
      alt={alt}
      className={`${width} ${height} ${className}`}
    )
  )
}
