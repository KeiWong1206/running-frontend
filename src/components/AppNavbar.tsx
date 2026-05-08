import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

const NAV_LINKS = [
  { to: '/', label: '首页', end: true },
  { to: '/biomechanics', label: '生物力学', end: false },
  { to: '/reports', label: '评估报告', end: false },
  { to: '/comparison', label: '周期对比', end: false },
  { to: '/suggestions', label: '训练建议', end: false },
  { to: '/tracking', label: '效果追踪', end: false },
  { to: '/team', label: '团队协作', end: false },
  { to: '/knowledge', label: '知识库', end: false },
];

export default function AppNavbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-gradient-to-r from-[#0F172A] to-[#1E293B] border-b border-[#334155] shadow-lg h-[72px]">
      <div className="w-full h-full flex items-center justify-between px-6 lg:px-10 max-w-[1920px] mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-4 min-w-max">
          <NavLink to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <svg
              width="42"
              height="42"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="0" y="0" width="100" height="100" rx="20" fill="#1E293B" stroke="#334155" strokeWidth="2" />
              <circle cx="50" cy="25" r="8" fill="#E2E8F0" />
              <path d="M50 33 L50 55" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
              <path d="M50 40 L30 50" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
              <path d="M50 40 L70 30" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
              <path d="M50 55 L35 75 L45 90" stroke="#34D399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M50 55 L65 70 L80 65" stroke="#34D399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="30" cy="50" r="3" fill="#FBBF24" />
              <circle cx="70" cy="30" r="3" fill="#FBBF24" />
              <circle cx="35" cy="75" r="3" fill="#FBBF24" />
              <circle cx="65" cy="70" r="3" fill="#FBBF24" />
            </svg>
            <span className="text-xl font-bold tracking-wide text-[#E2E8F0] whitespace-nowrap">
              智能跑步体态分析软件
            </span>
          </NavLink>
        </div>

        {/* Divider */}
        <div className="hidden xl:block h-8 w-px bg-[#334155] mx-4" />

        {/* Nav Links */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center space-x-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `relative px-5 py-2 text-sm font-medium tracking-wide transition-all duration-300 border rounded ${
                    isActive
                      ? 'text-[#60A5FA] bg-[#1E293B] border-[#60A5FA] shadow-[0_0_10px_rgba(96,165,250,0.1)]'
                      : 'text-[#E2E8F0] border-transparent hover:text-[#60A5FA] hover:bg-[#1E293B] hover:border-[#334155]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden xl:block h-8 w-px bg-[#334155] mx-4" />

        {/* Right: Search + Bell + User */}
        <div className="flex items-center gap-5 min-w-max">
          <div className="hidden lg:flex items-center relative group">
            <i className="fa-solid fa-magnifying-glass absolute left-3 text-[#64748B] group-focus-within:text-[#60A5FA] transition-colors" />
            <input
              type="text"
              placeholder="搜索知识库..."
              className="pl-9 pr-4 py-1.5 bg-[#0F172A] text-[#E2E8F0] text-sm rounded border border-[#334155] shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] focus:outline-none focus:border-[#60A5FA] focus:ring-1 focus:ring-[#60A5FA] w-48 transition-all placeholder-[#475569]"
              onKeyDown={(e) => { if (e.key === 'Enter') navigate('/knowledge'); }}
              onClick={() => navigate('/knowledge')}
            />
          </div>

          <button className="relative text-[#E2E8F0] hover:text-[#60A5FA] transition-colors p-2">
            <i className="fa-regular fa-bell text-lg" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FBBF24] rounded-full shadow-[0_0_4px_#FBBF24]" />
          </button>

          <Link
            to="/profile"
            className="flex items-center gap-3 pl-2 border-l border-[#334155] group cursor-pointer"
          >
            <div className="text-right hidden xl:block">
              <div className="text-xs text-[#94A3B8] group-hover:text-[#E2E8F0] transition-colors">
                欢迎回来
              </div>
              <div className="text-sm font-bold text-[#E2E8F0] group-hover:text-[#60A5FA] transition-colors">
                {user?.username || 'RunMaster'}
              </div>
            </div>
            <div className="relative w-9 h-9 rounded bg-[#1E293B] border border-[#334155] flex items-center justify-center overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]">
              <i className="fa-solid fa-user text-[#E2E8F0]" />
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="hidden xl:flex items-center gap-1 text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors px-2 py-1 rounded hover:bg-[#1E293B]"
            title="退出登录"
          >
            <i className="fa-solid fa-right-from-bracket" />
          </button>
        </div>
      </div>
    </nav>
  );
}
