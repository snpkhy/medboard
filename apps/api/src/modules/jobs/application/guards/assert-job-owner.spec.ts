import { ForbiddenException } from '@nestjs/common';

import { assertJobOwner } from './assert-job-owner';

describe('assertJobOwner', () => {
  it('passes when the user owns the job', () => {
    expect(() => assertJobOwner({ employerId: 'emp-1' }, 'emp-1')).not.toThrow();
  });

  it('throws Forbidden when the user does not own the job', () => {
    expect(() => assertJobOwner({ employerId: 'emp-1' }, 'emp-2')).toThrow(ForbiddenException);
  });
});
