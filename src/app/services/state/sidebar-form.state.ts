import { ServiceOption } from '../../models/services';

export interface SidebarFormState {
  capacityMbps: number | null;
  contractTime: number | null;
  initialCapex: number;
  installationCharge: number;
  isDirect: boolean;

  selectedProduct: string | null;
  selectedSubsegment: string | null;
  selectedDepartmentId: string | null;
  selectedMunicipalityId: string | null;

  selectedService: ServiceOption | null;
}