import React from 'react';

import AuthBrandPanel, { type AuthMode } from './AuthBrandPanel';
import { BrandSlot, FormSide, FormSlot, LayoutRoot } from './styled';

interface AuthLayoutProps {
  mode: AuthMode;
  children: React.ReactNode;
}

export default function AuthLayout({ mode, children }: AuthLayoutProps) {
  return (
    <LayoutRoot>
      <BrandSlot>
        <AuthBrandPanel mode={mode} />
      </BrandSlot>

      <FormSide>
        <FormSlot>{children}</FormSlot>
      </FormSide>
    </LayoutRoot>
  );
}
