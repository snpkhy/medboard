import { registerEnumType } from '@nestjs/graphql';

import { EmploymentType } from '../../domain/value-objects/employment-type.vo';
import { SalaryPeriod } from '../../domain/value-objects/salary-period.vo';
import { Shift } from '../../domain/value-objects/shift.vo';

/**
 * Single registration point for the shared work enums. `registerEnumType` throws
 * on a duplicate GraphQL name, and these are now referenced from both the jobs
 * and users schemas — importing this module (idempotent under ES module caching)
 * is how each of them opts in.
 */
registerEnumType(EmploymentType, { name: 'EmploymentType' });
registerEnumType(Shift, { name: 'Shift' });
registerEnumType(SalaryPeriod, { name: 'SalaryPeriod' });

export { EmploymentType, Shift, SalaryPeriod };
