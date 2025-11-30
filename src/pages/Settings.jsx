import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsAPI } from '../services/api';
import { Lock, CheckCircle, AlertCircle, Shield } from 'lucide-react';

export default function Settings() {
  const queryClient = useQueryClient();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: pinStatus } = useQuery({
    queryKey: ['pinStatus'],
    queryFn: () => settingsAPI.getPinStatus(),
  });

  const updatePinMutation = useMutation({
    mutationFn: (pin) => settingsAPI.updatePin(pin),
    onSuccess: () => {
      queryClient.invalidateQueries(['pinStatus']);
      setNewPin('');
      setConfirmPin('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (newPin.length < 4) {
      alert('Mã PIN phải có ít nhất 4 ký tự');
      return;
    }

    if (newPin !== confirmPin) {
      alert('Mã PIN xác nhận không khớp');
      return;
    }

    if (window.confirm('Xác nhận thay đổi mã PIN khẩn cấp?')) {
      updatePinMutation.mutate(newPin);
    }
  };

  const isPinConfigured = pinStatus?.data?.configured;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Cài đặt hệ thống</h1>
        <p className="text-gray-600 mt-2">Quản lý mã PIN khẩn cấp và cài đặt bảo mật</p>
      </div>

      <div className="max-w-2xl">
        {/* PIN Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-800">Trạng thái PIN</h2>
          </div>
          
          <div className={`flex items-center gap-3 p-4 rounded-lg ${
            isPinConfigured 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-yellow-50 border border-yellow-200'
          }`}>
            {isPinConfigured ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Đã cấu hình</p>
                  <p className="text-sm text-green-700">
                    Mã PIN khẩn cấp đã được thiết lập trong hệ thống
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-800">Chưa cấu hình</p>
                  <p className="text-sm text-yellow-700">
                    Đang sử dụng mã PIN mặc định từ biến môi trường
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Update PIN Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-800">
              {isPinConfigured ? 'Thay đổi' : 'Thiết lập'} mã PIN khẩn cấp
            </h2>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 font-medium mb-2">
              ℹ️ Về mã PIN khẩn cấp
            </p>
            <p className="text-sm text-blue-700">
              Mã PIN này được sử dụng để giải mã danh tính người báo cáo trong các tình huống khẩn cấp. 
              Chỉ Hiệu trưởng mới có quyền sử dụng tính năng này.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mã PIN mới (tối thiểu 4 ký tự)
              </label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Nhập mã PIN mới"
                minLength={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Xác nhận mã PIN
              </label>
              <input
                type="password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Nhập lại mã PIN"
                minLength={4}
              />
            </div>

            {updatePinMutation.isError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {updatePinMutation.error?.response?.data?.error || 'Có lỗi xảy ra'}
              </div>
            )}

            {showSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Cập nhật mã PIN thành công!
              </div>
            )}

            <button
              type="submit"
              disabled={updatePinMutation.isPending || !newPin || !confirmPin}
              className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {updatePinMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật mã PIN'}
            </button>
          </form>
        </div>

        {/* Security Notice */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mt-6">
          <p className="text-sm text-red-800 font-medium mb-2">
            ⚠️ Lưu ý bảo mật
          </p>
          <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
            <li>Không chia sẻ mã PIN cho bất kỳ ai</li>
            <li>Thay đổi mã PIN định kỳ để đảm bảo an toàn</li>
            <li>Mọi thao tác giải mã danh tính đều được ghi lại</li>
            <li>Chỉ sử dụng tính năng giải mã trong trường hợp khẩn cấp</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
