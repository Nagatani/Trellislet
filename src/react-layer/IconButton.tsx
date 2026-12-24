// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';

export interface IconButtonProps
  extends Omit<ButtonProps, 'iconOnly' | 'fullWidth' | 'leadingIcon' | 'trailingIcon' | 'children'> {
  /** 読み上げ用の名前。見た目に文字がないため必須。 */
  label: string;
  icon: ReactNode;
}

export function IconButton({ label, icon, variant = 'ghost', ...rest }: IconButtonProps) {
  return (
    <Button {...rest} variant={variant} iconOnly aria-label={label}>
      {icon}
    </Button>
  );
}
