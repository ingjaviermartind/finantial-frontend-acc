import {
  ProjectServiceRow,
  GroupEvaluationResult
} from '../../models/pricing';

import { SidebarFormState } from './sidebar-form.state';

export interface ProjectPageState extends SidebarFormState {
  services: ProjectServiceRow[];
  nextServiceId: number;

  consolidatedResult: GroupEvaluationResult | null;
  consolidationError: string | null;
}