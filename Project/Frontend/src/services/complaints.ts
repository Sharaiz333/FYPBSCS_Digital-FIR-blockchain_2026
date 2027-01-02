import { api } from "./api";
import { ComplaintFormValues, ComplaintSubmitResult } from "../types/complaint";

export interface ComplaintRecord {
  complaint_id: string;
  reference_number: string;
  station_id: string;
  crime_category: string;
  incident_date: string;
  complainant_cnic: string;
  complainant_address?: string | null;
  suspect_details?: string | null;
  witness_details?: string | null;
  filed_on_behalf?: boolean;
  incident_location: string;
  description: string;
  status: string;
  complainant_name: string;
  complainant_phone: string;
  created_at: string;
  rejection_reason?: string | null;
  fir_id?: string | null;
  fir_number?: string | null;
}

export interface FIRRecord {
  fir_id: string;
  fir_number: string;
  complaint_id: string;
  complaint_reference?: string | null;
  station_id: string;
  crime_category: string;
  incident_date: string;
  incident_location: string;
  description: string;
  status: string;
  assigned_io?: string | null;
  assigned_io_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StationRecord {
  station_id: string;
  name: string;
  location?: string | null;
  is_active: boolean;
}

export interface UserRecord {
  user_id: string;
  full_name: string;
  username: string;
  email?: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface AuditRecord {
  event_id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  from_status?: string | null;
  to_status?: string | null;
  actor_role: string;
  detail?: string | null;
  created_at: string;
}

export async function submitComplaint(
  values: ComplaintFormValues,
): Promise<ComplaintSubmitResult> {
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

export async function listComplaints() {
  return (await api.get<ComplaintRecord[]>("/complaints")).data;
}

export async function getComplaintDetails(
  id: string,
): Promise<ComplaintRecord> {
  return (await api.get<ComplaintRecord>(`/complaints/${id}`)).data;
}

export async function startComplaintReview(id: string) {
  return (await api.post(`/complaints/${id}/start-review`)).data;
}

export async function registerComplaint(id: string) {
  return (await api.post(`/complaints/${id}/register`)).data;
}

export async function rejectComplaint(id: string, reason: string) {
  return (await api.post(`/complaints/${id}/reject`, { reason })).data;
}

export async function listFirs() {
  return (await api.get<FIRRecord[]>("/firs")).data;
}

export async function assignIO(id: string, ioUserId: string) {
  return (await api.post(`/firs/${id}/assign`, { io_user_id: ioUserId })).data;
}

export async function startInvestigation(id: string) {
  return (await api.post(`/firs/${id}/start-investigation`)).data;
}

export async function submitFirForReview(id: string) {
  return (await api.post(`/firs/${id}/submit-for-review`)).data;
}

export async function forwardFirToCourt(id: string, comments: string) {
  return (
    await api.post(`/firs/${id}/forward-to-court`, {
      comments: comments.trim(),
    })
  ).data;
}

export async function cancelFir(id: string, reason: string) {
  return (
    await api.post(`/firs/${id}/cancel`, {
      reason: reason.trim(),
    })
  ).data;
}

export async function returnFirToInvestigation(id: string, reason: string) {
  return (await api.post(`/firs/${id}/return-to-investigation`, { reason })).data;
}

export async function listStations() {
  return (await api.get<StationRecord[]>("/stations")).data;
}

export async function listUsers() {
  return (await api.get<UserRecord[]>("/users")).data;
}

export async function listInvestigators() {
  return (await api.get<UserRecord[]>("/users/investigating-officers")).data;
}

export async function listAudit(entityType: "complaint" | "fir", id: string) {
  return (await api.get<AuditRecord[]>(`/audit/${entityType}/${id}`)).data;
}

export async function createAdminUser(payload: {
  full_name: string;
  username: string;
  email?: string;
  password: string;
  role: string;
}) {
  return (await api.post<UserRecord>("/users", payload)).data;
}

export async function updateAdminUser(
  id: string,
  payload: { is_active?: boolean; role?: string },
) {
  return (await api.patch<UserRecord>(`/users/${id}`, payload)).data;
}

export async function createPoliceStation(payload: {
  name: string;
  location?: string;
}) {
  return (await api.post<StationRecord>("/stations", payload)).data;
}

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

export interface MyProfile {
  user_id: string;
  full_name: string;
  cnic: string | null;
  phone: string | null;
  address?: string | null;
  station_id?: string | null;
  station_name?: string | null;
}

export async function fetchMyProfile(): Promise<MyProfile> {
  const { data } = await api.get<MyProfile>("/users/me");
  return data;
}

/* =========================================
   FIR EVIDENCE & INVESTIGATION WORKSPACE
========================================= */

// These fields match the backend EvidenceRead response. The API does not
// currently return file_size, content_type or uploader display names.
export interface EvidenceRecord {
  evidence_id: string;
  fir_id: string;
  evidence_type: string;
  description: string;
  original_filename: string;
  collected_by: string;
  collection_time: string;
  file_hash: string;
  last_verified_at: string | null;
  last_verification_result: boolean | null;
  filename?: string;
  file_name?: string;
  uploaded_by?: string;
  uploaded_at?: string;
}

export interface EvidenceVerifyResult {
  evidence_id: string;
  stored_hash: string;
  recomputed_hash: string;
  match: boolean;
  verified_at: string;
}

export interface InvestigationActivityRecord {
  activity_id: string;
  fir_id: string;
  title: string;
  details?: string | null;
  activity_type: string;
  created_by: string;
  created_by_name: string;
  created_at: string;
}

export interface InvestigationActivityPayload {
  title: string;
  details?: string;
  activity_type: string;
}

export async function getFIRDetails(id: string): Promise<FIRRecord> {
  return (await api.get<FIRRecord>(`/firs/${id}`)).data;
}

export async function listFIREvidence(firId: string): Promise<EvidenceRecord[]> {
  return (await api.get<EvidenceRecord[]>(`/firs/${firId}/evidence`)).data;
}

export async function uploadFIREvidence(
  firId: string,
  file: File,
  description?: string,
): Promise<EvidenceRecord> {
  const formData = new FormData();
  formData.append("file", file);

  if (description?.trim()) {
    formData.append("description", description.trim());
  }

  return (
    await api.post<EvidenceRecord>(`/firs/${firId}/evidence`, formData)
  ).data;
}

export async function downloadFIREvidence(
  firId: string,
  evidenceId: string,
  filename: string,
): Promise<void> {
  const response = await api.get(
    `/firs/${firId}/evidence/${evidenceId}/download`,
    { responseType: "blob" },
  );
  saveDownloadedFile(response.data, filename);
}

export async function verifyFIREvidence(
  firId: string,
  evidenceId: string,
): Promise<EvidenceVerifyResult> {
  return (
    await api.post<EvidenceVerifyResult>(
      `/firs/${firId}/evidence/${evidenceId}/verify`,
    )
  ).data;
}

export async function listInvestigationActivities(
  firId: string,
): Promise<InvestigationActivityRecord[]> {
  return (
    await api.get<InvestigationActivityRecord[]>(
      `/firs/${firId}/activities`,
    )
  ).data;
}

export async function addInvestigationActivity(
  firId: string,
  payload: InvestigationActivityPayload,
): Promise<InvestigationActivityRecord> {
  return (
    await api.post<InvestigationActivityRecord>(
      `/firs/${firId}/activities`,
      payload,
    )
  ).data;
}

export async function downloadFIRPdf(
  firId: string,
  firNumber: string,
): Promise<void> {
  const response = await api.get(`/firs/${firId}/pdf`, {
    responseType: "blob",
  });
  saveDownloadedFile(response.data, `${firNumber}.pdf`);
}

function saveDownloadedFile(data: Blob, filename: string): void {
  const url = window.URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
