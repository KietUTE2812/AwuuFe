import { useQuery } from '@tanstack/react-query';
import { reportsAPI } from '../services/api';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  TrendingUp 
} from 'lucide-react';

export default function Dashboard() {
  const { data: reportData } = useQuery({
    queryKey: ['reports', { page: 1, limit: 100 }],
    queryFn: () => reportsAPI.getReports({ page: 1, limit: 100 }),
  });

  const reports = reportData?.data?.items || [];
  const total = reportData?.data?.total || 0;
  
  const pendingCount = reports.filter(r => r.status === 'pending').length;
  const processedCount = reports.filter(r => r.status === 'processed').length;

  const stats = [
    {
      label: 'Tổng số báo cáo',
      value: total,
      icon: FileText,
      color: 'bg-blue-500',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Chờ xử lý',
      value: pendingCount,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-700',
      bgColor: 'bg-yellow-50'
    },
    {
      label: 'Đã xử lý',
      value: processedCount,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-700',
      bgColor: 'bg-green-50'
    },
    {
      label: 'Tỷ lệ xử lý',
      value: total > 0 ? `${Math.round((processedCount / total) * 100)}%` : '0%',
      icon: TrendingUp,
      color: 'bg-purple-500',
      textColor: 'text-purple-700',
      bgColor: 'bg-purple-50'
    },
  ];

  const recentReports = reports.slice(0, 5);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Tổng quan</h1>
        <p className="text-gray-600 mt-2">Thống kê hệ thống báo cáo bạo lực học đường</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">Báo cáo gần đây</h2>
        </div>
        <div className="p-6">
          {recentReports.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>Chưa có báo cáo nào</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentReports.map((report) => (
                <div 
                  key={report.id} 
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium text-gray-800">{report.display_name}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        report.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {report.status === 'pending' ? 'Chờ xử lý' : 'Đã xử lý'}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        {report.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{report.content}</p>
                  </div>
                  <div className="text-sm text-gray-500 ml-4">
                    {new Date(report.created_at).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
