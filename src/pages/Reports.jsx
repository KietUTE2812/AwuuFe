import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  Filter, 
  Search, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  Clock,
  AlertTriangle,
  Image as ImageIcon,
  X
} from 'lucide-react';

export default function Reports() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showRevealDialog, setShowRevealDialog] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [revealedIdentity, setRevealedIdentity] = useState(null);

  const reportTypes = {
    physical: 'Bạo lực thể chất',
    verbal: 'Lời nói / Tẩy chay',
    cyber: 'Bạo lực mạng',
    other: 'Khác',
  }

  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', { status: statusFilter, page, limit }],
    queryFn: () => reportsAPI.getReports({ 
      status: statusFilter || undefined, 
      page, 
      limit 
    }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => reportsAPI.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports']);
    },
  });

  const revealIdentityMutation = useMutation({
    mutationFn: ({ reportId, adminPassword }) => 
      reportsAPI.revealIdentity(reportId, adminPassword),
    onSuccess: (response) => {
      setRevealedIdentity(response.data);
      setAdminPassword('');
    },
  });

  const reports = data?.data?.items || [];
  const total = data?.data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  const handleStatusChange = (id, newStatus) => {
    if (window.confirm(`Xác nhận đổi trạng thái thành "${newStatus === 'pending' ? 'Chờ xử lý' : 'Đã xử lý'}"?`)) {
      updateStatusMutation.mutate({ id, status: newStatus });
    }
  };

  const handleRevealIdentity = () => {
    if (!adminPassword) {
      alert('Vui lòng nhập mã PIN khẩn cấp');
      return;
    }
    revealIdentityMutation.mutate({
      reportId: selectedReport.id,
      adminPassword,
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Quản lý báo cáo</h1>
        <p className="text-gray-600 mt-2">Xem và xử lý các báo cáo bạo lực học đường</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="processed">Đã xử lý</option>
          </select>
          
          <div className="ml-auto text-sm text-gray-600">
            Tổng: <span className="font-semibold">{total}</span> báo cáo
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Đang tải...</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Không tìm thấy báo cáo nào</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {report.display_name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        report.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {report.status === 'pending' ? 'Chờ xử lý' : 'Đã xử lý'}
                      </span>
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                        {reportTypes[report.type] || 'Khác'}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-3">{report.content}</p>
                    {report.images && report.images.length > 0 && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <ImageIcon className="w-4 h-4" />
                        <span>{report.images.length} hình ảnh đính kèm</span>
                      </div>
                    )}
                  </div>
                  {report.images && report.images.length > 0 && (
                    <div className="ml-6">
                      <img src={report.images[0]} alt="Report" className="max-w-xs rounded-lg" />
                    </div>
                  )}
                  <div className="text-sm text-gray-500">
                    {new Date(report.created_at).toLocaleString('vi-VN')}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {report.status === 'pending' ? (
                    <button
                      onClick={() => handleStatusChange(report.id, 'processed')}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Đánh dấu đã xử lý
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(report.id, 'pending')}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                      <Clock className="w-4 h-4" />
                      Đã xử lý - Đặt lại thành chờ
                    </button>
                  )}

                  {isAdmin && report.has_encrypted_id && (
                    <button
                      onClick={() => {
                        setSelectedReport(report);
                        setShowRevealDialog(true);
                        setRevealedIdentity(null);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                      <Eye className="w-4 h-4" />
                      Giải mã danh tính
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Trước
          </button>
          <span className="px-4 py-2 text-gray-700">
            Trang {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Sau
          </button>
        </div>
      )}

      {/* Reveal Identity Dialog */}
      {showRevealDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">Giải mã danh tính</h3>
                <button
                  onClick={() => setShowRevealDialog(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-800 font-medium mb-2">
                  ⚠️ Cảnh báo bảo mật
                </p>
                <p className="text-sm text-red-700">
                  Hành động này sẽ được ghi lại trong nhật ký hệ thống. 
                  Chỉ sử dụng trong trường hợp khẩn cấp.
                </p>
              </div>

              {!revealedIdentity ? (
                <>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mã PIN khẩn cấp
                  </label>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent mb-4"
                    placeholder="Nhập mã PIN khẩn cấp"
                  />

                  {revealIdentityMutation.isError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                      {revealIdentityMutation.error?.response?.data?.error || 'Có lỗi xảy ra'}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowRevealDialog(false)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Hủy
                    </button>
                    <button
                      onClick={handleRevealIdentity}
                      disabled={revealIdentityMutation.isPending}
                      className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:bg-gray-400"
                    >
                      {revealIdentityMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-green-800 font-medium mb-2">
                      ✓ Giải mã thành công
                    </p>
                    <p className="text-lg font-mono font-bold text-green-900">
                      {revealedIdentity?.realZaloId}
                    </p>
                    <p className="text-lg font-mono font-bold text-green-900">
                      {revealedIdentity.sender_info?.name}
                    </p>
                    <p className="text-lg font-mono font-bold text-green-900">
                      {revealedIdentity.sender_info?.sdt}
                    </p>
                    <img
                      src={revealedIdentity.sender_info?.avatar}
                      alt="Avatar"
                      className="w-16 h-16 rounded-full mt-4"
                    />
                  </div>
                  <button
                    onClick={() => setShowRevealDialog(false)}
                    className="w-full px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                  >
                    Đóng
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
