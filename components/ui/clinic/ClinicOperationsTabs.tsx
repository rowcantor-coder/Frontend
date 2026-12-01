"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface Doctor {
  doctor_id: number;
  full_name: string;
  specialization: string;
  contact_number?: string;
  department_id?: number;
}

export interface Patient {
  patient_id: number;
  full_name: string;
  age?: number;
  gender?: string;
  contact_number?: string;
  address?: string;
}

export interface Appointment {
  appointment_id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  reason?: string;
  status?: string;
}

type ActiveModule = "doctors" | "patients" | "appointments";

export function ClinicOperationsTabs({
  activeTab,
}: {
  activeTab: ActiveModule;
}) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Doctor form fields
  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docPhone, setDocPhone] = useState("");
  const [docDeptId, setDocDeptId] = useState("1");

  // Patient form fields
  const [patName, setPatName] = useState("");
  const [patAge, setPatAge] = useState("");
  const [patGender, setPatGender] = useState("Female");
  const [patPhone, setPatPhone] = useState("");
  const [patAddress, setPatAddress] = useState("");

  // Appointment form fields
  const [appPatientId, setAppPatientId] = useState("");
  const [appDoctorId, setAppDoctorId] = useState("");
  const [appDate, setAppDate] = useState("");
  const [appReason, setAppReason] = useState("");
  const [appStatus, setAppStatus] = useState("Scheduled");

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [docsData, patsData, appsData] = await Promise.all([
        apiClient<Doctor[]>(CONFIG.ENDPOINTS.DOCTORS, {
          method: "GET",
          requiresAuth: true,
        }).catch(() => []),
        apiClient<Patient[]>(CONFIG.ENDPOINTS.PATIENTS, {
          method: "GET",
          requiresAuth: true,
        }).catch(() => []),
        apiClient<Appointment[]>(CONFIG.ENDPOINTS.APPOINTMENTS, {
          method: "GET",
          requiresAuth: true,
        }).catch(() => []),
      ]);

      setDoctors(Array.isArray(docsData) ? docsData : []);
      setPatients(Array.isArray(patsData) ? patsData : []);
      setAppointments(Array.isArray(appsData) ? appsData : []);
    } catch (err: any) {
      setError(err.message || "Failed to sync clinic records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(t);
  }, [success]);

  const openCreateModal = () => {
    setEditingId(null);
    setError("");
    // Reset Doctor
    setDocName("");
    setDocSpec("");
    setDocPhone("");
    setDocDeptId("1");
    // Reset Patient
    setPatName("");
    setPatAge("");
    setPatGender("Female");
    setPatPhone("");
    setPatAddress("");
    // Reset Appointment
    setAppPatientId(patients[0] ? String(patients[0].patient_id) : "");
    setAppDoctorId(doctors[0] ? String(doctors[0].doctor_id) : "");
    setAppDate("");
    setAppReason("");
    setAppStatus("Scheduled");
    setIsModalOpen(true);
  };

  const openEditDoctor = (d: Doctor) => {
    setEditingId(d.doctor_id);
    setDocName(d.full_name || "");
    setDocSpec(d.specialization || "");
    setDocPhone(d.contact_number || "");
    setDocDeptId(String(d.department_id || 1));
    setIsModalOpen(true);
  };

  const openEditPatient = (p: Patient) => {
    setEditingId(p.patient_id);
    setPatName(p.full_name || "");
    setPatAge(p.age ? String(p.age) : "");
    setPatGender(p.gender || "Female");
    setPatPhone(p.contact_number || "");
    setPatAddress(p.address || "");
    setIsModalOpen(true);
  };

  const openEditAppointment = (a: Appointment) => {
    setEditingId(a.appointment_id);
    setAppPatientId(String(a.patient_id));
    setAppDoctorId(String(a.doctor_id));
    setAppDate(
      a.appointment_date
        ? new Date(a.appointment_date).toISOString().slice(0, 16)
        : ""
    );
    setAppReason(a.reason || "");
    setAppStatus(a.status || "Scheduled");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (activeTab === "doctors") {
        const payload = {
          full_name: docName,
          specialization: docSpec,
          contact_number: docPhone,
          department_id: Number(docDeptId) || 1,
        };
        if (editingId) {
          await apiClient(`${CONFIG.ENDPOINTS.DOCTORS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("Doctor record updated.");
        } else {
          await apiClient(CONFIG.ENDPOINTS.DOCTORS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("New doctor registered.");
        }
      } else if (activeTab === "patients") {
        const payload = {
          full_name: patName,
          age: Number(patAge) || 0,
          gender: patGender,
          contact_number: patPhone,
          address: patAddress,
        };
        if (editingId) {
          await apiClient(`${CONFIG.ENDPOINTS.PATIENTS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("Patient profile updated.");
        } else {
          await apiClient(CONFIG.ENDPOINTS.PATIENTS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("Patient registered successfully.");
        }
      } else if (activeTab === "appointments") {
        const payload = {
          patient_id: Number(appPatientId),
          doctor_id: Number(appDoctorId),
          appointment_date: appDate,
          reason: appReason,
          status: appStatus,
        };
        if (editingId) {
          await apiClient(`${CONFIG.ENDPOINTS.APPOINTMENTS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("Appointment schedule updated.");
        } else {
          await apiClient(CONFIG.ENDPOINTS.APPOINTMENTS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("Appointment booked successfully.");
        }
      }

      setIsModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to save record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    setError("");
    try {
      const endpoint =
        activeTab === "doctors"
          ? CONFIG.ENDPOINTS.DOCTORS
          : activeTab === "patients"
          ? CONFIG.ENDPOINTS.PATIENTS
          : CONFIG.ENDPOINTS.APPOINTMENTS;

      await apiClient(`${endpoint}/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      setSuccess("Record deleted successfully.");
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to delete record.");
    }
  };

  const getPatientName = (id: number) =>
    patients.find((p) => p.patient_id === id)?.full_name || `Patient #${id}`;

  const getDoctorName = (id: number) =>
    doctors.find((d) => d.doctor_id === id)?.full_name || `Doctor #${id}`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight capitalize">
              {activeTab === "doctors" && "Medical Doctors & Specialists"}
              {activeTab === "patients" && "Patient Directory & Records"}
              {activeTab === "appointments" && "Clinic Appointments Schedule"}
            </h1>
            <p className="text-sm text-teal-100 mt-1">
              {activeTab === "doctors" &&
                "Manage attending physicians, specializations, and clinic schedules."}
              {activeTab === "patients" &&
                "View and manage registered outpatient records and contact details."}
              {activeTab === "appointments" &&
                "Book, update, and track patient consultations with clinic doctors."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={fetchAllData}
              disabled={loading}
              variant="secondary"
              className="rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25"
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              onClick={openCreateModal}
              className="rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-semibold shadow-md"
            >
              <Plus className="h-4 w-4 mr-2" />
              {activeTab === "doctors" && "Add Doctor"}
              {activeTab === "patients" && "Register Patient"}
              {activeTab === "appointments" && "Book Appointment"}
            </Button>
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-center justify-between p-4 text-sm text-red-700 bg-red-50 rounded-2xl border border-red-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between p-4 text-sm text-emerald-800 bg-emerald-50 rounded-2xl border border-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* DOCTORS TABLE */}
      {activeTab === "doctors" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3.5 px-6">ID</th>
                  <th className="py-3.5 px-6">Doctor Name</th>
                  <th className="py-3.5 px-6">Specialization</th>
                  <th className="py-3.5 px-6">Contact</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {doctors.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500">
                      No doctors registered yet. Click &quot;Add Doctor&quot; to begin.
                    </td>
                  </tr>
                ) : (
                  doctors.map((doc) => (
                    <tr key={doc.doctor_id} className="hover:bg-teal-50/30">
                      <td className="py-4 px-6 font-mono text-xs text-slate-500">
                        #{String(doc.doctor_id).padStart(3, "0")}
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-teal-600" />
                        {doc.full_name}
                      </td>
                      <td className="py-4 px-6">
                        <span className="rounded-lg bg-teal-50 text-teal-700 px-2.5 py-1 text-xs font-medium border border-teal-200/60">
                          {doc.specialization}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {doc.contact_number || "—"}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditDoctor(doc)}
                          className="text-amber-700 hover:bg-amber-50"
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(doc.doctor_id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PATIENTS TABLE */}
      {activeTab === "patients" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3.5 px-6">ID</th>
                  <th className="py-3.5 px-6">Patient Name</th>
                  <th className="py-3.5 px-6">Age / Gender</th>
                  <th className="py-3.5 px-6">Contact</th>
                  <th className="py-3.5 px-6">Address</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No patients registered yet. Click &quot;Register Patient&quot; to add one.
                    </td>
                  </tr>
                ) : (
                  patients.map((pat) => (
                    <tr key={pat.patient_id} className="hover:bg-teal-50/30">
                      <td className="py-4 px-6 font-mono text-xs text-slate-500">
                        #{String(pat.patient_id).padStart(3, "0")}
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                        <Users className="h-4 w-4 text-teal-600" />
                        {pat.full_name}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {pat.age ? `${pat.age} yrs` : "—"} • {pat.gender || "—"}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {pat.contact_number || "—"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600 max-w-xs truncate">
                        {pat.address || "—"}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditPatient(pat)}
                          className="text-amber-700 hover:bg-amber-50"
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(pat.patient_id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* APPOINTMENTS TABLE */}
      {activeTab === "appointments" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3.5 px-6">Appt ID</th>
                  <th className="py-3.5 px-6">Patient</th>
                  <th className="py-3.5 px-6">Assigned Doctor</th>
                  <th className="py-3.5 px-6">Date &amp; Time</th>
                  <th className="py-3.5 px-6">Reason</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No appointments booked yet. Click &quot;Book Appointment&quot; to schedule one.
                    </td>
                  </tr>
                ) : (
                  appointments.map((app) => (
                    <tr key={app.appointment_id} className="hover:bg-teal-50/30">
                      <td className="py-4 px-6 font-mono text-xs text-slate-500">
                        #{String(app.appointment_id).padStart(3, "0")}
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900">
                        {getPatientName(app.patient_id)}
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        {getDoctorName(app.doctor_id)}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5 text-teal-600" />
                          {app.appointment_date
                            ? new Date(app.appointment_date).toLocaleString()
                            : "—"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600 max-w-xs truncate">
                        {app.reason || "General Consultation"}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            app.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : app.status === "Cancelled"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-sky-50 text-sky-700 border border-sky-200"
                          }`}
                        >
                          {app.status || "Scheduled"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditAppointment(app)}
                          className="text-amber-700 hover:bg-amber-50"
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(app.appointment_id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-teal-600" />
                {editingId ? "Edit" : "New"}{" "}
                {activeTab === "doctors"
                  ? "Doctor"
                  : activeTab === "patients"
                  ? "Patient"
                  : "Appointment"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {activeTab === "doctors" && (
                <>
                  <div className="space-y-1.5">
                    <Label>Doctor Full Name</Label>
                    <Input
                      required
                      placeholder="Dr. Maria Clara Santos"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Specialization</Label>
                    <Input
                      required
                      placeholder="Cardiology / Pediatrics"
                      value={docSpec}
                      onChange={(e) => setDocSpec(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Contact Number</Label>
                    <Input
                      placeholder="0917-123-4567"
                      value={docPhone}
                      onChange={(e) => setDocPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              {activeTab === "patients" && (
                <>
                  <div className="space-y-1.5">
                    <Label>Patient Full Name</Label>
                    <Input
                      required
                      placeholder="Juan Dela Cruz"
                      value={patName}
                      onChange={(e) => setPatName(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Age</Label>
                      <Input
                        type="number"
                        required
                        placeholder="28"
                        value={patAge}
                        onChange={(e) => setPatAge(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Gender</Label>
                      <select
                        value={patGender}
                        onChange={(e) => setPatGender(e.target.value)}
                        className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Contact Number</Label>
                    <Input
                      placeholder="0918-555-0192"
                      value={patPhone}
                      onChange={(e) => setPatPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Address</Label>
                    <Input
                      placeholder="Legazpi City, Albay"
                      value={patAddress}
                      onChange={(e) => setPatAddress(e.target.value)}
                    />
                  </div>
                </>
              )}

              {activeTab === "appointments" && (
                <>
                  <div className="space-y-1.5">
                    <Label>Select Patient</Label>
                    <select
                      required
                      value={appPatientId}
                      onChange={(e) => setAppPatientId(e.target.value)}
                      className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm"
                    >
                      <option value="">-- Choose Patient --</option>
                      {patients.map((p) => (
                        <option key={p.patient_id} value={p.patient_id}>
                          #{p.patient_id} - {p.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Select Doctor</Label>
                    <select
                      required
                      value={appDoctorId}
                      onChange={(e) => setAppDoctorId(e.target.value)}
                      className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm"
                    >
                      <option value="">-- Choose Doctor --</option>
                      {doctors.map((d) => (
                        <option key={d.doctor_id} value={d.doctor_id}>
                          #{d.doctor_id} - {d.full_name} ({d.specialization})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Appointment Date &amp; Time</Label>
                    <Input
                      type="datetime-local"
                      required
                      value={appDate}
                      onChange={(e) => setAppDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Reason for Visit</Label>
                    <Input
                      required
                      placeholder="Annual Checkup / Follow-up"
                      value={appReason}
                      onChange={(e) => setAppReason(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <select
                      value={appStatus}
                      onChange={(e) => setAppStatus(e.target.value)}
                      className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {submitting ? "Saving..." : "Save Record"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}