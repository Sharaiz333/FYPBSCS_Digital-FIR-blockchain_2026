import { api } from "./api";
import { ComplaintFormValues, ComplaintSubmitResult } from "../types/complaint";

export interface ComplaintRecord {
  complaint_id: string; reference_number: string; station_id: string; crime_category: string;
  incident_date: string; incident_location: string; description: string; status: string;
  complainant_name: string; complainant_phone: string; created_at: string; rejection_reason?: string | null;
  fir_id?: string | null; fir_number?: string | null;
}
export interface FIRRecord {
  fir_id: string; fir_number: string; complaint_id: string; complaint_reference?: string | null;
  station_id: string; crime_category: string; incident_date: string; incident_location: string;
  description: string; status: string; assigned_io?: string | null; assigned_io_name?: string | null;
  created_at: string; updated_at: string;
}
export interface StationRecord { station_id: string; name: string; location?: string | null; is_active: boolean }
export interface UserRecord { user_id: string; full_name: string; username: string; email?: string | null; role: string; is_active: boolean; created_at: string }
export interface AuditRecord { event_id: string; entity_type: string; entity_id: string; action: string; from_status?: string | null; to_status?: string | null; actor_role: string; detail?: string | null; created_at: string }

export async function submitComplaint(values: ComplaintFormValues): Promise<ComplaintSubmitResult> {
  const { data } = await api.post<ComplaintRecord>("/complaints", {
    station_id: values.stationId,
    crime_category: values.crimeCategory,
    incident_date: new Date(values.incidentDateTime).toISOString(),
    incident_location: values.incidentLocation,
    description: values.description,
    suspect_details: values.suspectDetails || null,
    witness_details: values.witnessDetails || null,
    complainant_name: values.complainantName,
    complainant_cnic: values.complainantCnic,
    complainant_phone: values.complainantPhone,
    complainant_address: values.complainantAddress || null,
  });
  return { referenceNumber: data.reference_number };
}
export async function listComplaints() { return (await api.get<ComplaintRecord[]>("/complaints")).data; }
export async function startComplaintReview(id: string) { return (await api.post(`/complaints/${id}/start-review`)).data; }
export async function registerComplaint(id: string) { return (await api.post(`/complaints/${id}/register`)).data; }
export async function rejectComplaint(id: string, reason: string) { return (await api.post(`/complaints/${id}/reject`, { reason })).data; }
export async function listFirs() { return (await api.get<FIRRecord[]>("/firs")).data; }
export async function assignIO(id: string, ioUserId: string) { return (await api.post(`/firs/${id}/assign`, { io_user_id: ioUserId })).data; }
export async function startInvestigation(id: string) { return (await api.post(`/firs/${id}/start-investigation`)).data; }
export async function submitFirForReview(id: string) { return (await api.post(`/firs/${id}/submit-for-review`)).data; }
export async function closeFir(id: string) { return (await api.post(`/firs/${id}/close`)).data; }
export async function returnFirToInvestigation(id: string, reason: string) { return (await api.post(`/firs/${id}/return-to-investigation`, { reason })).data; }
export async function listStations() { return (await api.get<StationRecord[]>("/stations")).data; }
export async function listUsers() { return (await api.get<UserRecord[]>("/users")).data; }
export async function listInvestigators() { return (await api.get<UserRecord[]>("/users/investigating-officers")).data; }
export async function listAudit(entityType: "complaint" | "fir", id: string) { return (await api.get<AuditRecord[]>(`/audit/${entityType}/${id}`)).data; }

export async function createAdminUser(payload: { full_name: string; username: string; email?: string; password: string; role: string }) { return (await api.post<UserRecord>("/users", payload)).data; }
export async function updateAdminUser(id: string, payload: { is_active?: boolean; role?: string }) { return (await api.patch<UserRecord>(`/users/${id}`, payload)).data; }
export async function createPoliceStation(payload: { name: string; location?: string }) { return (await api.post<StationRecord>("/stations", payload)).data; }



export interface FIRTrackingEvent {
  event_id: string;
  title: string;
  status?: string | null;
  created_at: string;
}

export interface FIRTrackingRecord {
  fir_id: string;
  fir_number: string;
  complaint_reference: string;
  current_status: string;
  events: FIRTrackingEvent[];
}

export async function getFIRTracking(id: string): Promise<FIRTrackingRecord> {
  return (await api.get<FIRTrackingRecord>(`/firs/${id}/tracking`)).data;
}
