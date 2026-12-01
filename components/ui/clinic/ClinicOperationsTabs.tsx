"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Department {
  department_id: number;
  department_name: string;
  location: string;
}

interface Doctor {
  doctor_id: number;
  doctor_name: string;
  specialization: string;
  department_id: number;
}

interface Patient {
  patient_id: number;
  patient_name: string;
  age: number;
  gender: string;
  contact_number: string;
}

interface Appointment {
  appointment_id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes?: string;
}

interface ClinicOperationsTabsProps {
  activeTab: "doctors" | "patients" | "appointments";
}

export function ClinicOperationsTabs({ activeTab }: ClinicOperationsTabsProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Doctor Modal States
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<number | null>(null);
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [doctorDepartmentId, setDoctorDepartmentId] = useState<number | "">("");

  // Patient Modal States
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatientId, setEditingPatientId] = useState<number | null>(null);
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [gender, setGender] = useState("Female");
  const [contactNumber, setContactNumber] = useState("");

  // Appointment Modal States
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [editingApptId, setEditingApptId] = useState<number | null>(null);
  const [apptPatientId, setApptPatientId] = useState<number | "">("");
  const [apptDoctorId, setApptDoctorId] = useState<number | "">("");
  const [apptDate, setApptDate] = useState("");
  const [apptTime, setApptTime] = useState("");
  const [apptStatus, setApptStatus] = useState("Scheduled");
  const [apptNotes, setApptNotes] = useState("");

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [deptRes, docRes, patRes, apptRes] = await Promise.allSettled([
        apiClient<Department[]>(CONFIG.ENDPOINTS.DEPARTMENTS, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Doctor[]>("/doctors", {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Patient[]>("/patients", {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Appointment[]>("/appointments", {
          method: "GET",
          requiresAuth: true,
        }),
      ]);

      if (deptRes.status === "fulfilled" && Array.isArray(deptRes.value)) {
        setDepartments(deptRes.value);
      }
      if (docRes.status === "fulfilled" && Array.isArray(docRes.value)) {
        setDoctors(docRes.value);
      }
      if (patRes.status === "fulfilled" && Array.isArray(patRes.value)) {
        setPatients(patRes.value);
      }
      if (apptRes.status === "fulfilled" && Array.isArray(apptRes.value)) {
        setAppointments(apptRes.value);
      }

      if (activeTab === "doctors" && docRes.status === "rejected") {
        setError(docRes.reason?.message || "Failed to load doctors.");
      } else if (activeTab === "patients" && patRes.status === "rejected") {
        setError(patRes.reason?.message || "Failed to load patients.");
      } else if (
        activeTab === "appointments" &&
        apptRes.status === "rejected"
      ) {
        setError(apptRes.reason?.message || "Failed to load appointments.");
      }
    } catch (err: any) {
      setError(err.message || "Error loading clinic records.");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(t);
  }, [success]);

  // Helper lookups
  const getDepartmentName = (id: number) =>
    departments.find((d) => d.department_id === id)?.department_name ||
    `Dept #${id}`;

  const getDoctorName = (id: number) =>
    doctors.find((d) => d.doctor_id === id)?.doctor_name || `Doctor #${id}`;

  const getPatientName = (id: number) =>
    patients.find((p) => p.patient_id === id)?.patient_name || `Patient #${id}`;

  // ================= DOCTORS HANDLERS =================
  const openCreateDoctor = () => {
    setEditingDoctorId(null);
    setDoctorName("");
    setSpecialization("");
    setDoctorDepartmentId(
      departments.length > 0 ? departments[0].department_id : ""
    );
    setError("");
    setDoctorModalOpen(true);
  };

  const openEditDoctor = (doc: Doctor) => {
    setEditingDoctorId(doc.doctor_id);
    setDoctorName(doc.doctor_name || "");
    setSpecialization(doc.specialization || "");
    setDoctorDepartmentId(doc.department_id || "");
    setError("");
    setDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorDepartmentId) {
      setError("Please select a valid Clinic Department first.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        doctor_name: doctorName,
        specialization,
        department_id: Number(doctorDepartmentId),
      };

      if (editingDoctorId !== null) {
        await apiClient(`/doctors/${editingDoctorId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess("Doctor record updated successfully.");
      } else {
        await apiClient("/doctors", {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess(`Dr. ${doctorName} registered successfully.`);
      }
      setDoctorModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to save doctor record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDoctor = async (id: number) => {
    if (!confirm("Remove this doctor from the directory?")) return;
    setError("");
    try {
      await apiClient(`/doctors/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      setSuccess("Doctor removed successfully.");
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to delete doctor.");
    }
  };

  // ================= PATIENTS HANDLERS =================
  const openCreatePatient = () => {
    setEditingPatientId(null);
    setPatientName("");
    setAge("");
    setGender("Female");
    setContactNumber("");
    setError("");
    setPatientModalOpen(true);
  };

  const openEditPatient = (pat: Patient) => {
    setEditingPatientId(pat.patient_id);
    setPatientName(pat.patient_name || "");
    setAge(pat.age ?? "");
    setGender(pat.gender || "Female");
    setContactNumber(pat.contact_number || "");
    setError("");
    setPatientModalOpen(true);
  };

  const handleSavePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        patient_name: patientName,
        age: Number(age),
        gender,
        contact_number: contactNumber,
      };

      if (editingPatientId !== null) {
        await apiClient(`/patients/${editingPatientId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess("Patient record updated successfully.");
      } else {
        await apiClient("/patients", {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess(`Patient "${patientName}" registered successfully.`);
      }
      setPatientModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to save patient record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePatient = async (id: number) => {
    if (!confirm("Remove this patient record?")) return;
    setError("");
    try {
      await apiClient(`/patients/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      setSuccess("Patient removed successfully.");
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to delete patient.");
    }
  };

  // ================= APPOINTMENTS HANDLERS =================
  const openCreateAppt = () => {
    setEditingApptId(null);
    setApptPatientId(patients.length > 0 ? patients[0].patient_id : "");
    setApptDoctorId(doctors.length > 0 ? doctors[0].doctor_id : "");
    setApptDate(new Date().toISOString().split("T")[0]);
    setApptTime("09:00");
    setApptStatus("Scheduled");
    setApptNotes("");
    setError("");
    setApptModalOpen(true);
  };

  const openEditAppt = (appt: Appointment) => {
    setEditingApptId(appt.appointment_id);
    setApptPatientId(appt.patient_id);
    setApptDoctorId(appt.doctor_id);
    setApptDate(
      appt.appointment_date ? appt.appointment_date.split("T")[0] : ""
    );
    setApptTime(appt.appointment_time || "09:00");
    setApptStatus(appt.status || "Scheduled");
    setApptNotes(appt.notes || "");
    setError("");
    setApptModalOpen(true);
  };

  const handleSaveAppt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptPatientId || !apptDoctorId) {
      setError("Please select both a Patient and a Doctor.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        patient_id: Number(apptPatientId),
        doctor_id: Number(apptDoctorId),
        appointment_date: apptDate,
        appointment_time: apptTime,
        status: apptStatus,
        notes: apptNotes,
      };

      if (editingApptId !== null) {
        await apiClient(`/appointments/${editingApptId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess("Appointment updated successfully.");
      } else {
        await apiClient("/appointments", {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify(payload),
        });
        setSuccess("New clinic appointment scheduled.");
      }
      setApptModalOpen(false);
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to save appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAppt = async (id: number) => {
    if (!confirm("Cancel and delete this appointment?")) return;
    setError("");
    try {
      await apiClient(`/appointments/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      setSuccess("Appointment deleted.");
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Failed to delete appointment.");
    }
  };

  return (
    <div className="space-y-6">
      {/* ALERTS */}
      {error && (
        <div className="flex items-center justify-between p-4 text-sm text-red-700 bg-red-50 rounded-2xl border border-red-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError("")}>
            <X className="h-4 w-4 text-red-500" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between p-4 text-sm text-emerald-800 bg-emerald-50 rounded-2xl border border-emerald-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess("")}>
            <X className="h-4 w-4 text-emerald-600" />
          </button>
        </div>
      )}

      {/* ==================== TAB 1: MEDICAL DOCTORS ==================== */}
      {activeTab === "doctors" && (
        <>
          <div className="rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Medical Doctors &amp; Specialists
              </h1>
              <p className="text-sm text-teal-100/90 mt-1">
                Manage attending physicians, specializations, and department
                assignments.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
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
                onClick={openCreateDoctor}
                className="rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-semibold shadow-md"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Doctor
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 w-24">ID</th>
                    <th className="py-3.5 px-6">Doctor Name</th>
                    <th className="py-3.5 px-6">Specialization</th>
                    <th className="py-3.5 px-6">Assigned Department</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {doctors.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-slate-500"
                      >
                        No doctors registered yet. Click &quot;Add Doctor&quot;
                        to add one.
                      </td>
                    </tr>
                  ) : (
                    doctors.map((doc) => (
                      <tr
                        key={doc.doctor_id}
                        className="hover:bg-teal-50/30 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500">
                          #{String(doc.doctor_id).padStart(3, "0")}
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                          <Stethoscope className="h-4 w-4 text-teal-600" />
                          <span>{doc.doctor_name || "Unnamed Doctor"}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 border border-teal-200">
                            {doc.specialization}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                            {getDepartmentName(doc.department_id)}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDoctor(doc)}
                            className="text-amber-700 hover:bg-amber-50"
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDoctor(doc.doctor_id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ==================== TAB 2: PATIENT REGISTRY ==================== */}
      {activeTab === "patients" && (
        <>
          <div className="rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Patient Directory &amp; Records
              </h1>
              <p className="text-sm text-teal-100/90 mt-1">
                View and manage registered outpatient records and contact
                details.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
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
                onClick={openCreatePatient}
                className="rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-semibold shadow-md"
              >
                <Plus className="h-4 w-4 mr-2" />
                Register Patient
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 w-24">ID</th>
                    <th className="py-3.5 px-6">Patient Name</th>
                    <th className="py-3.5 px-6">Age / Gender</th>
                    <th className="py-3.5 px-6">Contact Number</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {patients.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-slate-500"
                      >
                        No patients registered yet. Click &quot;Register
                        Patient&quot; to add one.
                      </td>
                    </tr>
                  ) : (
                    patients.map((pat) => (
                      <tr
                        key={pat.patient_id}
                        className="hover:bg-teal-50/30 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500">
                          #{String(pat.patient_id).padStart(3, "0")}
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                          <Users className="h-4 w-4 text-teal-600" />
                          <span>{pat.patient_name}</span>
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          {pat.age} yrs • {pat.gender}
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {pat.contact_number}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditPatient(pat)}
                            className="text-amber-700 hover:bg-amber-50"
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePatient(pat.patient_id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ==================== TAB 3: APPOINTMENTS ==================== */}
      {activeTab === "appointments" && (
        <>
          <div className="rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Clinic Appointments Schedule
              </h1>
              <p className="text-sm text-teal-100/90 mt-1">
                Book, monitor, and update patient consultations with assigned
                specialists.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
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
                onClick={openCreateAppt}
                className="rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-semibold shadow-md"
              >
                <Plus className="h-4 w-4 mr-2" />
                Book Appointment
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 w-24">ID</th>
                    <th className="py-3.5 px-6">Patient</th>
                    <th className="py-3.5 px-6">Attending Doctor</th>
                    <th className="py-3.5 px-6">Date &amp; Time</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Notes</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {appointments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-slate-500"
                      >
                        No appointments scheduled yet. Click &quot;Book
                        Appointment&quot; to create one.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((appt) => (
                      <tr
                        key={appt.appointment_id}
                        className="hover:bg-teal-50/30 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500">
                          #{String(appt.appointment_id).padStart(3, "0")}
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-900">
                          <span className="inline-flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-teal-600" />
                            {getPatientName(appt.patient_id)}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-700 font-medium">
                          {getDoctorName(appt.doctor_id)}
                        </td>
                        <td className="py-4 px-6 text-slate-600 text-xs">
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <CalendarClock className="h-3.5 w-3.5 text-teal-600" />
                            {appt.appointment_date
                              ? appt.appointment_date.split("T")[0]
                              : "—"}
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500 mt-0.5">
                            <Clock className="h-3 w-3" />
                            {appt.appointment_time}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                              appt.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : appt.status === "Cancelled"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-sky-50 text-sky-700 border-sky-200"
                            }`}
                          >
                            {appt.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-500 text-xs max-w-[180px] truncate">
                          {appt.notes ? (
                            <span className="inline-flex items-center gap-1">
                              <FileText className="h-3 w-3 shrink-0" />
                              {appt.notes}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditAppt(appt)}
                            className="text-amber-700 hover:bg-amber-50"
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDeleteAppt(appt.appointment_id)
                            }
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ==================== DOCTOR MODAL ==================== */}
      {doctorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingDoctorId !== null
                  ? "Edit Doctor Profile"
                  : "Register Medical Doctor"}
              </h3>
              <button
                onClick={() => setDoctorModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDoctor} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Doctor Full Name</Label>
                <Input
                  required
                  placeholder="e.g. Dr. Maria Santos"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Medical Specialization</Label>
                <Input
                  required
                  placeholder="e.g. Cardiology"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Clinic Department</Label>
                <select
                  required
                  value={doctorDepartmentId}
                  onChange={(e) =>
                    setDoctorDepartmentId(Number(e.target.value))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="" disabled>
                    Select Department...
                  </option>
                  {departments.map((dept) => (
                    <option
                      key={dept.department_id}
                      value={dept.department_id}
                    >
                      {dept.department_name} ({dept.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDoctorModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {submitting ? "Saving..." : "Save Doctor"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PATIENT MODAL ==================== */}
      {patientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingPatientId !== null
                  ? "Edit Patient Record"
                  : "Register New Patient"}
              </h3>
              <button
                onClick={() => setPatientModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePatient} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Patient Full Name</Label>
                <Input
                  required
                  placeholder="e.g. Juan Dela Cruz"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    min={0}
                    max={130}
                    required
                    placeholder="e.g. 28"
                    value={age}
                    onChange={(e) =>
                      setAge(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Gender</Label>
                  <select
                    required
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                  required
                  placeholder="e.g. 09171234567"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPatientModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {submitting ? "Saving..." : "Save Patient"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== APPOINTMENT MODAL ==================== */}
      {apptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingApptId !== null
                  ? "Update Appointment"
                  : "Schedule Clinic Appointment"}
              </h3>
              <button
                onClick={() => setApptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAppt} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Select Patient</Label>
                <select
                  required
                  value={apptPatientId}
                  onChange={(e) => setApptPatientId(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="" disabled>
                    Choose Patient...
                  </option>
                  {patients.map((pat) => (
                    <option key={pat.patient_id} value={pat.patient_id}>
                      #{pat.patient_id} — {pat.patient_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Attending Doctor</Label>
                <select
                  required
                  value={apptDoctorId}
                  onChange={(e) => setApptDoctorId(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="" disabled>
                    Choose Doctor...
                  </option>
                  {doctors.map((doc) => (
                    <option key={doc.doctor_id} value={doc.doctor_id}>
                      {doc.doctor_name} ({doc.specialization})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Appointment Date</Label>
                  <Input
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    required
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>
                <select
                  required
                  value={apptStatus}
                  onChange={(e) => setApptStatus(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Clinical Notes (Optional)</Label>
                <Input
                  placeholder="e.g. Initial consultation / follow-up"
                  value={apptNotes}
                  onChange={(e) => setApptNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setApptModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {submitting ? "Saving..." : "Save Appointment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}