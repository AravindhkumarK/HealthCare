import { useState, useEffect } from 'react'
import { CheckCircle2, XCircle, Clock, Users, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'

const Admin = () => {
  const [pendingDoctors, setPendingDoctors] = useState([])
  const [allDoctors, setAllDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [approving, setApproving] = useState({})

  useEffect(() => {
    loadPendingDoctors()
    loadAllDoctors()
  }, [])

  const loadPendingDoctors = async () => {
    try {
      setLoading(true)
      const response = await api.get('/admin/pending-doctors/')
      if (response.data && response.data.pending_doctors) {
        setPendingDoctors(response.data.pending_doctors)
      }
    } catch (error) {
      console.error('Error loading pending doctors:', error)
      toast.error(error.response?.data?.error || 'Failed to load pending doctors')
    } finally {
      setLoading(false)
    }
  }

  const loadAllDoctors = async () => {
    try {
      const response = await api.get('/admin/doctors/')
      if (response.data && response.data.doctors) {
        setAllDoctors(response.data.doctors)
      }
    } catch (error) {
      console.error('Error loading all doctors:', error)
    }
  }

  const approveDoctor = async (doctorId) => {
    try {
      setApproving({ ...approving, [doctorId]: true })
      const response = await api.post(`/admin/doctors/${doctorId}/approve/`)
      
      if (response.data) {
        toast.success(`Doctor ${response.data.doctor?.name || 'approved'} successfully!`)
        // Reload both lists
        await loadPendingDoctors()
        await loadAllDoctors()
      }
    } catch (error) {
      console.error('Error approving doctor:', error)
      toast.error(error.response?.data?.error || 'Failed to approve doctor')
    } finally {
      setApproving({ ...approving, [doctorId]: false })
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const approvedCount = allDoctors.filter(d => d.is_approved).length
  const pendingCount = pendingDoctors.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-secondary-900 mb-2">Admin Dashboard</h1>
        <p className="text-secondary-600">Manage doctor approvals and system access</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Pending Approvals</p>
              <p className="text-3xl font-bold text-warning-600 mt-2">{pendingCount}</p>
            </div>
            <div className="p-3 bg-warning-100 rounded-full">
              <Clock className="w-8 h-8 text-warning-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Approved Doctors</p>
              <p className="text-3xl font-bold text-success-600 mt-2">{approvedCount}</p>
            </div>
            <div className="p-3 bg-success-100 rounded-full">
              <CheckCircle2 className="w-8 h-8 text-success-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Total Doctors</p>
              <p className="text-3xl font-bold text-primary-600 mt-2">{allDoctors.length}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-full">
              <Users className="w-8 h-8 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Doctors Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-secondary-200">
          <h2 className="text-2xl font-bold text-secondary-900 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-warning-600" />
            Pending Doctor Approvals
          </h2>
          <p className="text-secondary-600 mt-1">Review and approve doctor accounts</p>
        </div>

        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-secondary-600 mt-2">Loading pending doctors...</p>
          </div>
        ) : pendingDoctors.length === 0 ? (
          <div className="p-6 text-center">
            <UserCheck className="w-12 h-12 text-secondary-400 mx-auto mb-2" />
            <p className="text-secondary-600">No pending doctor approvals</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-secondary-200">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Doctor Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Specialization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Registered
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-secondary-200">
                {pendingDoctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <UserCheck className="w-6 h-6 text-primary-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-secondary-900">
                            {doctor.full_name || 'N/A'}
                          </div>
                          <div className="text-sm text-secondary-500">
                            ID: {doctor.id.substring(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-900">{doctor.email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-900">{doctor.specialization || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-500">{formatDate(doctor.created_at)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => approveDoctor(doctor.id)}
                        disabled={approving[doctor.id]}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-success-600 hover:bg-success-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-success-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {approving[doctor.id] ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Approving...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Approve
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Doctors Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-secondary-200">
          <h2 className="text-2xl font-bold text-secondary-900 flex items-center">
            <Users className="w-6 h-6 mr-2 text-primary-600" />
            All Doctors
          </h2>
          <p className="text-secondary-600 mt-1">Complete list of all registered doctors</p>
        </div>

        {allDoctors.length === 0 ? (
          <div className="p-6 text-center">
            <Users className="w-12 h-12 text-secondary-400 mx-auto mb-2" />
            <p className="text-secondary-600">No doctors registered yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-secondary-200">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Doctor Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Specialization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                    Registered
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-secondary-200">
                {allDoctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <UserCheck className="w-6 h-6 text-primary-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-secondary-900">
                            {doctor.full_name || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-900">{doctor.email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-900">{doctor.specialization || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {doctor.is_approved ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning-100 text-warning-800">
                          <Clock className="w-4 h-4 mr-1" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-secondary-500">{formatDate(doctor.created_at)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Admin
